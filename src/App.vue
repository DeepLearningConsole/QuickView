<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import type { Website } from './types/website'
import Sidebar from './components/Sidebar.vue'
import Toolbar from './components/Toolbar.vue'
import WebViewInstance from './components/WebViewInstance.vue'
import WebsiteForm from './components/WebsiteForm.vue'
// 导入内存监控工具（在开发环境下自动启动）
import './utils/memoryMonitor'

// 默认网站列表
const defaultWebsites: Website[] = [
  {
    id: '1',
    name: 'ChatGPT',
    url: 'https://chat.openai.com',
    icon: '🤖',
    description: 'AI Assistant'
  },
  {
    id: '2',
    name: 'GitHub',
    url: 'https://github.com',
    icon: '🐙',
    description: 'Code Repository'
  },
  {
    id: '3',
    name: 'Vercel',
    url: 'https://vercel.com',
    icon: '▲',
    description: 'Deployment Platform'
  },
  {
    id: '4',
    name: 'Figma',
    url: 'https://figma.com',
    icon: '🎨',
    description: 'Design Tool'
  }
]

const websites = ref<Website[]>([])
const currentUrl = ref('https://chat.openai.com')
const showForm = ref(false)
const editingWebsite = ref<Website | null>(null)
const sidebarCollapsed = ref(false)
const draggedIndex = ref<number | null>(null)

// 从本地存储加载数据
const loadWebsites = () => {
  const saved = localStorage.getItem('websites')
  if (saved) {
    websites.value = JSON.parse(saved)
  } else {
    websites.value = [...defaultWebsites]
    saveWebsites()
  }
}

// 保存到本地存储
const saveWebsites = () => {
  localStorage.setItem('websites', JSON.stringify(websites.value))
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

// 保存当前访问的 URL
const saveCurrentUrl = (url: string) => {
  localStorage.setItem('lastVisitedUrl', url)
  console.log('💾 缓存当前网站:', url)
}

// 处理网站点击
const handleWebsiteClick = (url: string) => {
  currentUrl.value = url
  saveCurrentUrl(url) // 保存到缓存
}

// 处理添加网站
const handleAddWebsite = () => {
  editingWebsite.value = null
  showForm.value = true
}

// 处理编辑网站
const handleEditWebsite = (website: Website) => {
  editingWebsite.value = website
  showForm.value = true
}

// 处理删除网站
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
      // 如果没有网站了，清空当前 URL
      currentUrl.value = ''
      localStorage.removeItem('lastVisitedUrl')
    }
  }
  
  saveWebsites()
}

// 处理保存新网站
const handleSaveWebsite = (websiteData: Omit<Website, 'id'>) => {
  const website: Website = {
    id: Date.now().toString(),
    ...websiteData
  }
  websites.value.push(website)
  saveWebsites()
}

// 处理更新网站
const handleUpdateWebsite = (website: Website) => {
  const index = websites.value.findIndex(w => w.id === website.id)
  if (index !== -1) {
    websites.value[index] = website
    saveWebsites()
  }
}

// 处理关闭表单
const handleCloseForm = () => {
  showForm.value = false
  editingWebsite.value = null
}

// 处理侧边栏切换
const toggleSidebar = () => {
  console.log('Toggle sidebar:', sidebarCollapsed.value, '->', !sidebarCollapsed.value)
  sidebarCollapsed.value = !sidebarCollapsed.value
}

// 拖拽排序相关
const handleDragStart = (index: number) => {
  draggedIndex.value = index
}

const handleDragOver = (e: DragEvent, index: number) => {
  e.preventDefault()
  if (draggedIndex.value === null || draggedIndex.value === index) return
  
  // 重新排序
  const newWebsites = [...websites.value]
  const draggedItem = newWebsites[draggedIndex.value]
  newWebsites.splice(draggedIndex.value, 1)
  newWebsites.splice(index, 0, draggedItem)
  
  websites.value = newWebsites
  draggedIndex.value = index
}

const handleDragEnd = () => {
  draggedIndex.value = null
  saveWebsites()
}

// 优化：使用节流的深度监听，避免频繁保存
let saveTimer: number | null = null
watch(websites, () => {
  // 使用防抖，500ms 内只保存一次
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = window.setTimeout(() => {
    saveWebsites()
    saveTimer = null
  }, 500)
}, { deep: true })

// 组件挂载时加载数据
onMounted(() => {
  loadWebsites()
  // 加载上次访问的网站
  loadLastVisitedUrl()
})

// 组件卸载时清理
onBeforeUnmount(() => {
  // 清理防抖定时器
  if (saveTimer) {
    clearTimeout(saveTimer)
    // 立即保存未保存的更改
    saveWebsites()
  }
  console.log('🧹 App 组件卸载，已清理资源')
})

</script>

<template>
  <div class="w-full h-full bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 flex">
    <!-- 侧边栏 -->
    <Sidebar
      :websites="websites"
      :current-url="currentUrl"
      :collapsed="sidebarCollapsed"
      :dragged-index="draggedIndex"
      @website-click="handleWebsiteClick"
      @website-edit="handleEditWebsite"
      @website-delete="handleDeleteWebsite"
      @add-website="handleAddWebsite"
      @toggle="toggleSidebar"
      @drag-start="handleDragStart"
      @drag-over="handleDragOver"
      @drag-end="handleDragEnd"
    />
    
    <!-- 主内容区域 -->
    <div class="flex-1 h-full relative">
      <!-- 顶部工具栏 -->
      <Toolbar :current-url="currentUrl" />
      
      <!-- WebView 容器 -->
      <WebViewInstance :src="currentUrl" />
    </div>
    
    <!-- 网站表单模态框 -->
    <WebsiteForm
      :show="showForm"
      :editing-website="editingWebsite"
      @close="handleCloseForm"
      @save="handleSaveWebsite"
      @update="handleUpdateWebsite"
    />
  </div>
</template>

<style scoped>
/* 隐藏滚动条 */
.overflow-y-auto::-webkit-scrollbar {
  display: none;
}

#webview::-webkit-scrollbar {
  display: none;
}

/* Electron 特定的样式 */
.-webkit-app-region-drag {
  -webkit-app-region: drag;
}

.-webkit-app-region-no-drag {
  -webkit-app-region: no-drag;
}

/* 现代动画效果 */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateX(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

/* 应用动画 */
.group {
  animation: slideIn 0.3s ease-out;
}

.group:nth-child(1) { animation-delay: 0.1s; }
.group:nth-child(2) { animation-delay: 0.2s; }
.group:nth-child(3) { animation-delay: 0.3s; }
.group:nth-child(4) { animation-delay: 0.4s; }

/* 悬停效果增强 */
.group:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
}

/* 选中状态的特殊效果 */
.group.bg-blue-600\/20 {
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(59, 130, 246, 0.05));
  border: 1px solid rgba(59, 130, 246, 0.3);
  box-shadow: 0 0 20px rgba(59, 130, 246, 0.1);
}

/* 毛玻璃效果增强 */
.backdrop-blur-xl {
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
}

/* 渐变背景动画 */
.bg-gradient-to-br {
  background-size: 400% 400%;
  animation: gradientShift 15s ease infinite;
}

@keyframes gradientShift {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

/* 按钮增强效果 */
button {
  position: relative;
  overflow: hidden;
}

button::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
  transition: left 0.5s;
}

button:hover::before {
  left: 100%;
}

/* 编辑/删除按钮特殊效果 */
.group:hover button {
  transform: translateY(-1px);
}



/* 图标动画 */
svg {
  transition: transform 0.2s ease;
}


</style>
