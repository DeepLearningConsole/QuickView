<script setup lang="ts">
import { ref, watch } from 'vue'
import type { Website } from '../types/website'

interface Props {
  show: boolean
  editingWebsite?: Website | null
}

interface Emits {
  (e: 'close'): void
  (e: 'save', website: Omit<Website, 'id'>): void
  (e: 'update', website: Website): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const formData = ref({
  name: '',
  url: '',
  icon: '🌐',
  description: ''
})
const resetForm = () => {
  formData.value = {
    name: '',
    url: '',
    icon: '🌐',
    description: ''
  }
}
// 监听编辑网站变化，更新表单数据
watch(() => props.editingWebsite, (newWebsite) => {
  if (newWebsite) {
    formData.value = { ...newWebsite }
  } else {
    resetForm()
  }
}, { immediate: true })



const handleSubmit = () => {
  if (!formData.value.name || !formData.value.url) return
  
  const websiteData = {
    ...formData.value,
    url: formData.value.url.startsWith('http') ? formData.value.url : `https://${formData.value.url}`
  }
  
  if (props.editingWebsite) {
    emit('update', { ...websiteData, id: props.editingWebsite.id })
  } else {
    emit('save', websiteData)
  }
  
  emit('close')
}

const handleClose = () => {
  resetForm()
  emit('close')
}
</script>

<template>
  <div 
    v-if="show" 
    class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 -webkit-app-region-no-drag"
    @click.self="handleClose"
  >
    <div class="bg-slate-800 rounded-2xl p-6 w-96 max-w-[90vw] shadow-2xl border border-slate-700/50">
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-xl font-bold text-white">
          {{ editingWebsite ? '编辑网站' : '添加新网站' }}
        </h2>
        <button 
          @click="handleClose"
          class="p-2 rounded-lg bg-slate-700/50 hover:bg-slate-600/50 text-slate-400 hover:text-white"
          title="关闭"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
      </div>
      
      <form @submit.prevent="handleSubmit" class="space-y-4">
        <!-- 网站名称 -->
        <div>
          <label class="block text-sm font-medium text-slate-300 mb-2">网站名称</label>
          <input 
            v-model="formData.name"
            type="text" 
            required
            class="w-full px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all"
            placeholder="例如：Google"
          />
        </div>
        
        <!-- 网站URL -->
        <div>
          <label class="block text-sm font-medium text-slate-300 mb-2">网站地址</label>
          <input 
            v-model="formData.url"
            type="url" 
            required
            class="w-full px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all"
            placeholder="例如：google.com 或 https://google.com"
          />
        </div>
        
        <!-- 图标 -->
        <div>
          <label class="block text-sm font-medium text-slate-300 mb-2">图标</label>
          <div class="flex space-x-2">
            <input 
              v-model="formData.icon"
              type="text" 
              class="flex-1 px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all"
              placeholder="🌐"
            />
            <div class="flex space-x-1">
              <button 
                type="button"
                @click="formData.icon = '🌐'"
                class="px-2 py-1 bg-slate-600/50 hover:bg-slate-500/50 rounded text-sm transition-colors"
              >🌐</button>
              <button 
                type="button"
                @click="formData.icon = '🔍'"
                class="px-2 py-1 bg-slate-600/50 hover:bg-slate-500/50 rounded text-sm transition-colors"
              >🔍</button>
              <button 
                type="button"
                @click="formData.icon = '📚'"
                class="px-2 py-1 bg-slate-600/50 hover:bg-slate-500/50 rounded text-sm transition-colors"
              >📚</button>
              <button 
                type="button"
                @click="formData.icon = '💼'"
                class="px-2 py-1 bg-slate-600/50 hover:bg-slate-500/50 rounded text-sm transition-colors"
              >💼</button>
            </div>
          </div>
        </div>
        
        <!-- 描述 -->
        <div>
          <label class="block text-sm font-medium text-slate-300 mb-2">描述（可选）</label>
          <input 
            v-model="formData.description"
            type="text" 
            class="w-full px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all"
            placeholder="简短描述这个网站"
          />
        </div>
        
        <!-- 按钮 -->
        <div class="flex space-x-3 pt-4">
          <button 
            type="button"
            @click="handleClose"
            class="flex-1 px-4 py-2 bg-slate-600/50 hover:bg-slate-500/50 text-slate-300 hover:text-white rounded-lg transition-colors"
          >
            取消
          </button>
          <button 
            type="submit"
            class="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors"
          >
            {{ editingWebsite ? '更新' : '添加' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
