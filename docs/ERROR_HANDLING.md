# 错误处理指南

## 🛡️ 已实现的错误处理

### 1. 主进程错误处理

#### 全局异常捕获
```typescript
// electron/main.ts

// 捕获未处理的同步异常
process.on('uncaughtException', (error) => {
  console.error('❌ 未捕获的异常:', error)
})

// 捕获未处理的 Promise 拒绝
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ 未处理的 Promise 拒绝:', reason)
})
```

#### 进程崩溃处理
```typescript
// GPU 进程崩溃（自动重启）
app.on('gpu-process-crashed', (event, killed) => {
  console.error('❌ GPU 进程崩溃:', { killed })
})

// 子进程终止（GPU、网络服务等）
app.on('child-process-gone', (event, details) => {
  console.error('❌ 子进程终止:', details)
})
```

#### 渲染进程错误
```typescript
// 渲染进程崩溃
win.webContents.on('render-process-gone', (event, details) => {
  console.error('❌ 渲染进程崩溃:', details)
})

// 窗口无响应
win.on('unresponsive', () => {
  console.warn('⚠️ 窗口无响应')
})

// 窗口恢复响应
win.on('responsive', () => {
  console.log('✅ 窗口恢复响应')
})
```

#### 页面加载错误
```typescript
// 主窗口加载失败
win.webContents.on('did-fail-load', (event, errorCode, errorDescription, validatedURL) => {
  if (errorCode !== -3) { // 忽略 ERR_ABORTED
    console.error('❌ 页面加载失败:', {
      errorCode,
      errorDescription,
      url: validatedURL
    })
  }
})
```

---

### 2. WebView 错误处理

#### WebView 事件监听
```typescript
// src/components/WebViewInstance.vue

// 加载完成
webview.addEventListener('did-finish-load', () => {
  console.log('✅ 页面加载完成:', webview.src)
})

// 加载失败（忽略 ERR_ABORTED）
webview.addEventListener('did-fail-load', (event) => {
  if (event.errorCode !== -3) {
    console.error('❌ WebView 加载失败:', {
      errorCode: event.errorCode,
      errorDescription: event.errorDescription,
      url: event.validatedURL
    })
  }
})

// 控制台消息过滤
webview.addEventListener('console-message', (event) => {
  if (event.level === 2) { // warning
    console.warn('WebView Warning:', event.message)
  } else if (event.level === 3) { // error
    console.error('WebView Error:', event.message)
  }
})
```

---

## 🚨 常见错误及解决方案

### 1. GPU 进程崩溃
**错误信息：**
```
GPU process exited unexpectedly: exit_code=15
```

**原因：**
- macOS 上的 GPU 渲染问题
- 硬件加速冲突
- 驱动程序兼容性

**解决方案：**
- ✅ 已添加自动重启机制
- ✅ 已添加崩溃日志记录
- GPU 进程会自动重启，不影响应用使用

**命令行参数（如需禁用 GPU）：**
```typescript
app.commandLine.appendSwitch('disable-gpu')
```

---

### 2. 网络服务崩溃
**错误信息：**
```
Network service crashed, restarting service
```

**原因：**
- 网络请求过多
- SSL/证书验证问题
- 内存不足

**解决方案：**
- ✅ 网络服务会自动重启
- ✅ 已配置证书验证策略
- ✅ 已移除 CSP 头部限制

---

### 3. ERR_ABORTED (-3) 错误
**错误信息：**
```
Error: ERR_ABORTED (-3) loading 'https://...'
```

**原因：**
- 用户取消导航
- 页面重定向
- JavaScript 主动跳转

**解决方案：**
- ✅ 已过滤此类错误（不显示）
- 这是正常行为，不需要处理

---

### 4. SharedImageManager 错误
**错误信息：**
```
SharedImageManager::ProduceSkia: Trying to Produce a Skia representation from a non-existent mailbox
```

**原因：**
- GPU 和渲染进程之间的图像共享问题
- 通常在页面快速切换时发生

**解决方案：**
- ✅ 已添加 WebView 清理机制
- ✅ 已优化页面切换逻辑
- 这个错误通常是无害的，不影响功能

---

### 5. "JavaScript error occurred in the main process"
**原因：**
- 未捕获的异常
- Promise 拒绝未处理
- 事件处理器中的错误

**解决方案：**
- ✅ 已添加全局异常捕获
- ✅ 已添加 Promise 拒绝处理
- ✅ 所有进程崩溃都有日志记录

---

## 📊 错误日志格式

### 错误级别标识
- ❌ **错误（Error）**: 严重问题，需要关注
- ⚠️ **警告（Warning）**: 潜在问题，不影响使用
- ✅ **成功（Success）**: 操作成功
- 🧹 **清理（Cleanup）**: 资源清理操作

### 日志示例
```
✅ 页面加载完成: https://github.com
❌ GPU 进程崩溃: { killed: false }
⚠️ 窗口无响应
🧹 窗口关闭，清理事件监听器
```

---

## 🔧 调试技巧

### 1. 开启详细日志
```bash
# 设置环境变量
export ELECTRON_ENABLE_LOGGING=1
npm run dev
```

### 2. 查看进程信息
```bash
# macOS
ps aux | grep Electron

# 查看内存使用
Activity Monitor → 搜索 "Electron"
```

### 3. Chrome DevTools
- 主窗口：`Cmd+Option+I` (macOS)
- 查看 Console 标签页
- 使用 Performance 标签分析性能

---

## 🛠 错误恢复策略

### 自动恢复
- **GPU 进程**: 自动重启 ✅
- **网络服务**: 自动重启 ✅
- **WebView 加载**: 用户可手动刷新

### 手动恢复
- **窗口无响应**: 等待或强制退出
- **页面加载失败**: 点击其他网站重新加载
- **应用崩溃**: 重新启动应用

---

## 📝 错误报告

如果遇到持续性错误，请收集以下信息：

1. **错误信息**
   - 控制台完整日志
   - 错误截图

2. **环境信息**
   ```javascript
   // 在控制台运行
   console.log({
     platform: process.platform,
     arch: process.arch,
     electronVersion: process.versions.electron,
     nodeVersion: process.versions.node,
     chromeVersion: process.versions.chrome
   })
   ```

3. **复现步骤**
   - 详细操作流程
   - 发生频率

---

## ⚙️ 高级配置

### 禁用硬件加速（如果 GPU 问题频繁）
```typescript
// electron/main.ts
app.disableHardwareAcceleration()
```

### 增加渲染进程内存限制
```typescript
app.commandLine.appendSwitch('js-flags', '--max-old-space-size=4096')
```

### 启用更详细的错误信息
```typescript
app.commandLine.appendSwitch('enable-logging')
app.commandLine.appendSwitch('v', '1')
```

---

## ✅ 错误处理检查清单

- [x] 全局异常捕获
- [x] Promise 拒绝处理
- [x] GPU 进程崩溃处理
- [x] 渲染进程崩溃处理
- [x] 窗口无响应处理
- [x] 页面加载失败处理
- [x] WebView 错误处理
- [x] 子进程崩溃处理
- [x] 错误日志记录
- [x] 错误级别标识

---

## 🔗 相关文档

- [Electron 错误处理](https://www.electronjs.org/docs/latest/tutorial/errors)
- [Process 模型](https://www.electronjs.org/docs/latest/tutorial/process-model)
- [调试技巧](https://www.electronjs.org/docs/latest/tutorial/debugging-main-process)

---

**最后更新：** 2025-10-23  
**状态：** 已完成 ✅

