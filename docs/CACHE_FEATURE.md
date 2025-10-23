# 缓存功能说明

## 🔖 已实现的缓存功能

### 1. 上次访问网站缓存

**功能描述：**
- 点击侧边栏网站时，自动缓存当前访问的 URL
- 应用重启后，自动恢复到上次访问的网站
- 如果没有缓存，则显示第一个网站

**实现位置：** `src/App.vue`

**关键代码：**
```typescript
// 保存当前访问的 URL
const saveCurrentUrl = (url: string) => {
  localStorage.setItem('lastVisitedUrl', url)
  console.log('💾 缓存当前网站:', url)
}

// 加载上次访问的 URL
const loadLastVisitedUrl = () => {
  const lastUrl = localStorage.getItem('lastVisitedUrl')
  if (lastUrl) {
    currentUrl.value = lastUrl
    console.log('🔖 恢复上次访问的网站:', lastUrl)
  } else {
    // 如果没有缓存，使用默认的第一个网站
    if (websites.value.length > 0) {
      currentUrl.value = websites.value[0].url
    }
  }
}

// 处理网站点击
const handleWebsiteClick = (url: string) => {
  currentUrl.value = url
  saveCurrentUrl(url) // 保存到缓存
}
```

---

### 2. 智能删除处理

**功能描述：**
- 删除网站时，检查是否删除的是当前正在访问的网站
- 如果是，自动切换到列表中的第一个网站
- 如果删除后没有网站了，清空缓存

**关键代码：**
```typescript
const handleDeleteWebsite = (id: string) => {
  const deletedWebsite = websites.value.find(w => w.id === id)
  websites.value = websites.value.filter(w => w.id !== id)
  
  // 如果删除的是当前正在访问的网站，切换到第一个网站
  if (deletedWebsite && deletedWebsite.url === currentUrl.value) {
    if (websites.value.length > 0) {
      currentUrl.value = websites.value[0].url
      saveCurrentUrl(websites.value[0].url)
      console.log('⚠️ 删除了当前网站，已切换到:', websites.value[0].name)
    } else {
      currentUrl.value = ''
      localStorage.removeItem('lastVisitedUrl')
    }
  }
  
  saveWebsites()
}
```

---

## 📊 缓存数据结构

### LocalStorage 键值对

| 键 | 值类型 | 说明 | 示例 |
|---|--------|------|------|
| `lastVisitedUrl` | string | 上次访问的网站 URL | `"https://github.com"` |
| `websites` | JSON string | 网站列表 | `[{id, name, url, icon, description}]` |

---

## 🔄 生命周期流程

### 应用启动
```
1. onMounted()
   ↓
2. loadWebsites()
   - 从 localStorage 读取网站列表
   ↓
3. loadLastVisitedUrl()
   - 从 localStorage 读取上次访问的 URL
   - 如果有：恢复到该 URL ✅
   - 如果没有：使用第一个网站 URL
   ↓
4. WebView 加载 currentUrl
```

### 点击网站
```
1. 用户点击侧边栏网站
   ↓
2. handleWebsiteClick(url)
   - 更新 currentUrl.value
   - 调用 saveCurrentUrl(url)
   ↓
3. saveCurrentUrl(url)
   - localStorage.setItem('lastVisitedUrl', url)
   - 打印日志: 💾 缓存当前网站
   ↓
4. WebView 切换到新 URL
```

### 删除网站
```
1. 用户点击删除按钮
   ↓
2. handleDeleteWebsite(id)
   - 找到要删除的网站
   - 从列表中移除
   ↓
3. 检查是否删除的是当前网站
   - 是 → 切换到第一个网站
   - 否 → 不做处理
   ↓
4. 保存更新后的列表
```

---

## 🧪 测试场景

### ✅ 测试 1: 基本缓存功能
1. 启动应用
2. 点击侧边栏的 "GitHub"
3. 关闭应用
4. 重新启动应用
5. **预期结果**: 自动打开 GitHub

### ✅ 测试 2: 删除当前网站
1. 启动应用，访问 "ChatGPT"
2. 删除 "ChatGPT"
3. **预期结果**: 自动切换到列表中的第一个网站

### ✅ 测试 3: 删除其他网站
1. 启动应用，访问 "ChatGPT"
2. 删除 "GitHub"（非当前网站）
3. **预期结果**: 继续显示 "ChatGPT"，不受影响

### ✅ 测试 4: 删除所有网站
1. 启动应用
2. 依次删除所有网站
3. **预期结果**: 清空 currentUrl，移除缓存

### ✅ 测试 5: 首次启动（无缓存）
1. 清除浏览器缓存（localStorage）
2. 启动应用
3. **预期结果**: 显示列表中的第一个网站

---

## 💡 扩展功能建议

### 1. 访问历史记录（可选）
```typescript
// 保存访问历史（最近 10 个）
const saveToHistory = (url: string) => {
  const history = JSON.parse(localStorage.getItem('visitHistory') || '[]')
  
  // 移除重复项
  const filtered = history.filter((item: any) => item.url !== url)
  
  // 添加到开头
  filtered.unshift({
    url,
    timestamp: Date.now(),
    name: websites.value.find(w => w.url === url)?.name
  })
  
  // 只保留最近 10 个
  const recent = filtered.slice(0, 10)
  
  localStorage.setItem('visitHistory', JSON.stringify(recent))
}
```

### 2. 访问次数统计（可选）
```typescript
// 记录每个网站的访问次数
const incrementVisitCount = (url: string) => {
  const stats = JSON.parse(localStorage.getItem('visitStats') || '{}')
  stats[url] = (stats[url] || 0) + 1
  localStorage.setItem('visitStats', JSON.stringify(stats))
}

// 按访问次数排序网站
const sortByVisitCount = () => {
  const stats = JSON.parse(localStorage.getItem('visitStats') || '{}')
  websites.value.sort((a, b) => 
    (stats[b.url] || 0) - (stats[a.url] || 0)
  )
}
```

### 3. 收藏夹（可选）
```typescript
// 标记常用网站
interface Website {
  id: string
  name: string
  url: string
  icon: string
  description: string
  isFavorite?: boolean // 新增
}

// 置顶收藏的网站
const sortWebsites = () => {
  websites.value.sort((a, b) => {
    if (a.isFavorite && !b.isFavorite) return -1
    if (!a.isFavorite && b.isFavorite) return 1
    return 0
  })
}
```

---

## 🔍 调试技巧

### 查看缓存数据
在浏览器控制台运行：
```javascript
// 查看上次访问的 URL
console.log('上次访问:', localStorage.getItem('lastVisitedUrl'))

// 查看网站列表
console.log('网站列表:', JSON.parse(localStorage.getItem('websites')))

// 清除缓存（测试用）
localStorage.removeItem('lastVisitedUrl')
```

### 监控缓存操作
应用已经添加了日志：
- `💾 缓存当前网站:` - 保存 URL 时
- `🔖 恢复上次访问的网站:` - 加载 URL 时
- `⚠️ 删除了当前网站，已切换到:` - 删除当前网站时

---

## ✅ 功能检查清单

- [x] 点击网站时保存 URL
- [x] 应用启动时恢复上次访问的 URL
- [x] 删除当前网站时自动切换
- [x] 删除所有网站时清除缓存
- [x] 首次启动显示第一个网站
- [x] 添加日志便于调试
- [ ] 访问历史记录（可选）
- [ ] 访问次数统计（可选）
- [ ] 收藏夹功能（可选）

---

## 📝 注意事项

1. **隐私模式**: 如果用户在隐私模式下使用，localStorage 可能无效
2. **跨设备**: localStorage 不会跨设备同步，每个设备都有独立的缓存
3. **存储限制**: localStorage 有 5-10MB 的限制（目前使用量很小，无需担心）
4. **浏览器清理**: 用户清理浏览器缓存时，localStorage 会被清空

---

**最后更新：** 2025-10-23  
**状态：** 已完成 ✅

