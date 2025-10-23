<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'

interface Props {
  src: string
}

const props = defineProps<Props>()
const webviewRef = ref<HTMLElement | null>(null)

// 清理 WebView 资源
const cleanupWebview = () => {
  if (webviewRef.value) {
    const webview = webviewRef.value as any
    try {
      // 停止加载
      webview.stop?.()
      // 清除缓存
      webview.clearHistory?.()
      // 移除所有事件监听器
      const events = ['did-finish-load', 'did-fail-load', 'dom-ready', 'console-message']
      events.forEach(event => {
        webview.removeAllListeners?.(event)
      })
    } catch (error) {
      console.error('清理 WebView 时出错:', error)
    }
  }
}

// 监听 src 变化，在切换前清理
watch(() => props.src, (newSrc, oldSrc) => {
  if (oldSrc && newSrc !== oldSrc) {
    console.log('🧹 清理旧页面:', oldSrc)
    cleanupWebview()
  }
})

// 组件卸载时清理
onBeforeUnmount(() => {
  console.log('🧹 组件卸载，清理 WebView')
  cleanupWebview()
})

onMounted(() => {
  webviewRef.value = document.getElementById('webview')
  
  // 添加 WebView 事件监听
  if (webviewRef.value) {
    const webview = webviewRef.value as any
    
    // 监听加载完成
    webview.addEventListener('did-finish-load', () => {
      console.log('✅ 页面加载完成:', webview.src)
    })
    
    // 监听加载失败（忽略 ERR_ABORTED）
    webview.addEventListener('did-fail-load', (event: any) => {
      if (event.errorCode !== -3) { // -3 是 ERR_ABORTED
        console.error('❌ WebView 加载失败:', {
          errorCode: event.errorCode,
          errorDescription: event.errorDescription,
          url: event.validatedURL
        })
      }
    })
    
    // 监听控制台消息（用于调试）
    webview.addEventListener('console-message', (event: any) => {
      if (event.level === 2) { // 2 = warning
        console.warn('WebView Warning:', event.message)
      } else if (event.level === 3) { // 3 = error
        console.error('WebView Error:', event.message)
      }
    })
  }
})
</script>

<template>
  <div class="pt-12 h-full">
    <webview 
      id="webview" 
      :src="src" 
      allowpopups="true"
      class="w-full h-full border-none rounded-none"
    ></webview>
  </div>
</template>
