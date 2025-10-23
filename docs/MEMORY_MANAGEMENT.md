# 内存管理最佳实践

## 🎯 已识别和修复的内存泄漏风险

### 1. ✅ WebView 资源清理
**风险等级：高**

**问题描述：**
- WebView 是 Electron 中最容易造成内存泄漏的组件
- 每次切换 URL 时，旧页面的资源（JavaScript、DOM、事件监听器）可能不会完全释放

**修复方案：**
```typescript
// src/components/WebViewInstance.vue
// 在 URL 变化和组件卸载时清理 WebView 资源
watch(() => props.src, (newSrc, oldSrc) => {
  if (oldSrc && newSrc !== oldSrc) {
    cleanupWebview() // 停止加载、清除历史、移除监听器
  }
})

onBeforeUnmount(() => {
  cleanupWebview()
})
```

---

### 2. ✅ 主进程事件监听器清理
**风险等级：中**

**问题描述：**
- 窗口关闭后，`webContents` 上的事件监听器可能仍然存在
- 累积的监听器会导致内存泄漏

**修复方案：**
```typescript
// electron/main.ts
const didFinishLoadHandler = () => { ... }
win.webContents.on('did-finish-load', didFinishLoadHandler)

win.on('closed', () => {
  win.webContents.removeListener('did-finish-load', didFinishLoadHandler)
  win = null
})
```

---

### 3. ✅ 深度监听优化
**风险等级：低**

**问题描述：**
- `watch(websites, saveWebsites, { deep: true })` 会在每次数组/对象变化时触发
- 频繁的 localStorage 写入会影响性能

**修复方案：**
```typescript
// src/App.vue
// 使用防抖，500ms 内只保存一次
let saveTimer: number | null = null
watch(websites, () => {
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = window.setTimeout(() => {
    saveWebsites()
    saveTimer = null
  }, 500)
}, { deep: true })

onBeforeUnmount(() => {
  if (saveTimer) {
    clearTimeout(saveTimer)
    saveWebsites() // 立即保存未保存的更改
  }
})
```

---

### 4. ✅ IPC 监听器清理
**风险等级：中**

**问题描述：**
- 渲染进程中的 IPC 监听器在组件销毁后可能仍然存在

**修复方案：**
```typescript
// electron/preload.ts
// 添加 removeAllListeners 方法
contextBridge.exposeInMainWorld('ipcRenderer', {
  on: ...,
  off: ...,
  removeAllListeners(channel: string) {
    return ipcRenderer.removeAllListeners(channel)
  }
})

// 在 Vue 组件中使用
onBeforeUnmount(() => {
  window.ipcRenderer?.removeAllListeners('your-channel')
})
```

---

## 🔍 内存监控工具

项目已集成内存监控工具 `src/utils/memoryMonitor.ts`

### 使用方法

**1. 查看当前内存使用：**
```javascript
// 在浏览器控制台
memoryMonitor.getCurrentMemory()
// 输出: { used: '50.23 MB', total: '60.12 MB', limit: '2.10 GB', usagePercent: '2.39%' }
```

**2. 打印完整报告：**
```javascript
memoryMonitor.printReport()
```

**3. 检查内存泄漏：**
```javascript
memoryMonitor.checkForLeaks()
// 如果返回 true，说明检测到可能的内存泄漏
```

**4. 手动控制监控：**
```javascript
// 停止自动监控
memoryMonitor.stop()

// 重新开始（每 5 秒记录一次）
memoryMonitor.start(5000)
```

---

## 📋 其他潜在风险点（需要关注）

### 1. Session 请求拦截器
**位置：** `electron/main.ts`
```typescript
session.defaultSession.webRequest.onHeadersReceived(...)
```

**风险：**
- 每个网络请求都会触发此回调
- 如果应用长时间运行，可能积累大量调用

**建议：**
- 监控此回调的执行频率
- 考虑是否可以使用更轻量的方式处理 CSP

---

### 2. localStorage 存储大小
**位置：** `src/App.vue`
```typescript
localStorage.setItem('websites', JSON.stringify(websites.value))
```

**风险：**
- localStorage 有 5-10MB 的限制
- 如果用户添加大量网站，可能超限

**建议：**
- 添加数据大小检查
- 考虑使用 IndexedDB 或 Electron 的本地文件存储

---

### 3. WebView 数量限制
**风险：**
- 虽然当前只有一个 WebView，但如果未来扩展为多标签页
- 多个 WebView 会快速消耗内存

**建议：**
- 限制同时存在的 WebView 数量
- 实现标签页卸载/重载机制

---

## 🛠 开发调试建议

### 1. Chrome DevTools 内存分析

**打开方式：**
- 主窗口：`Cmd+Option+I` (macOS) / `Ctrl+Shift+I` (Windows/Linux)
- 选择 "Memory" 标签

**步骤：**
1. 进行操作前拍摄 Heap Snapshot
2. 执行可能导致泄漏的操作（如频繁切换网站）
3. 手动触发 GC（垃圾回收）
4. 再次拍摄 Heap Snapshot
5. 对比两次快照，查看是否有内存未释放

### 2. Electron 进程监控

```bash
# 运行应用时查看进程内存
ps aux | grep Electron

# 或使用 Activity Monitor (macOS) / Task Manager (Windows)
```

### 3. 长时间测试

建议进行以下测试：
- ✅ **切换测试：** 快速切换 50+ 次网站，观察内存是否持续增长
- ✅ **空闲测试：** 应用运行 1 小时不操作，内存是否稳定
- ✅ **长时间浏览：** 在单个网站停留 30 分钟，观察 WebView 内存

---

## 📊 内存使用基准

**正常范围（参考值）：**
- 应用启动：60-100 MB
- 加载单个网站后：100-200 MB
- 长时间运行（1小时）：应保持在 300 MB 以下
- WebView 切换后：内存增长应在 20 MB 以内

**警告信号：**
- 🚨 内存持续增长，不回落
- 🚨 切换网站后内存每次增加 > 50 MB
- 🚨 应用运行 30 分钟内存超过 500 MB
- 🚨 CPU 使用率异常高（> 30%）且持续不降

---

## 🎓 最佳实践总结

### ✅ DO（应该做）

1. **总是清理事件监听器**
   ```typescript
   onBeforeUnmount(() => {
     element.removeEventListener('event', handler)
   })
   ```

2. **使用防抖/节流优化高频操作**
   ```typescript
   const debouncedSave = debounce(save, 500)
   ```

3. **定期检查内存使用**
   ```typescript
   memoryMonitor.printReport()
   ```

4. **避免不必要的深度监听**
   ```typescript
   // ❌ 不好
   watch(largeObject, handler, { deep: true })
   
   // ✅ 更好
   watch(() => largeObject.specificProp, handler)
   ```

5. **及时释放大对象**
   ```typescript
   let largeData = fetchLargeData()
   processData(largeData)
   largeData = null // 帮助 GC
   ```

---

### ❌ DON'T（不应该做）

1. **不要在循环中创建闭包**
   ```typescript
   // ❌ 不好
   for (let i = 0; i < 1000; i++) {
     element.addEventListener('click', () => console.log(i))
   }
   ```

2. **不要忘记清理定时器**
   ```typescript
   // ❌ 不好
   setInterval(() => { ... })
   
   // ✅ 更好
   const id = setInterval(() => { ... })
   onBeforeUnmount(() => clearInterval(id))
   ```

3. **不要在全局作用域累积数据**
   ```typescript
   // ❌ 不好
   const globalCache = []
   function addToCache(data) {
     globalCache.push(data) // 永远不清理
   }
   ```

4. **不要创建循环引用**
   ```typescript
   // ❌ 不好
   const obj1 = { ref: null }
   const obj2 = { ref: obj1 }
   obj1.ref = obj2 // 循环引用
   ```

---

## 🔗 相关资源

- [Electron 性能优化](https://www.electronjs.org/docs/latest/tutorial/performance)
- [Chrome DevTools 内存分析](https://developer.chrome.com/docs/devtools/memory-problems/)
- [JavaScript 内存管理](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Memory_Management)

---

**最后更新：** 2025-10-23
**维护者：** 项目团队

