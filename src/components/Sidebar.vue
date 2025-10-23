<script setup lang="ts">
import type { Website } from '../types/website'
import WebsiteItem from './WebsiteItem.vue'

interface Props {
  websites: Website[]
  currentUrl: string
  collapsed?: boolean
  draggedIndex?: number | null
}

interface Emits {
  (e: 'website-click', url: string): void
  (e: 'website-edit', website: Website): void
  (e: 'website-delete', id: string): void
  (e: 'add-website'): void
  (e: 'toggle'): void
  (e: 'drag-start', index: number): void
  (e: 'drag-over', event: DragEvent, index: number): void
  (e: 'drag-end'): void
}

defineProps<Props>()
const emit = defineEmits<Emits>()

const handleToggle = () => {
  console.log('Toggle button clicked')
  emit('toggle')
}
</script>

<template>
  <div 
    class="h-full bg-slate-800/50 backdrop-blur-xl border-r border-slate-700/50 overflow-y-auto overflow-x-hidden transition-all duration-300 ease-in-out relative z-20"
    :class="collapsed ? 'w-20' : 'w-64'"
  >
    <!-- 顶部标题区域 -->
    <div 
      class="border-b border-slate-700/50 transition-all duration-300 relative"
      :class="collapsed ? 'px-2 py-6' : 'p-6'"
    >
      <!-- 拖拽区域 -->
      <div 
        style="-webkit-app-region: drag"
        class="cursor-pointer"
        :class="collapsed ? 'mb-1' : ''"
      >
        <h1 
          class="font-bold text-white transition-all duration-300"
          :class="collapsed ? 'text-lg text-center leading-tight' : 'text-xl mb-2'"
        >
          {{ collapsed ? 'Q' : 'Web Navigator' }}
        </h1>
        <p 
          v-if="!collapsed"
          class="text-sm text-slate-400 transition-opacity duration-300"
        >
          Quick access to your favorite sites
        </p>
      </div>
      
      <!-- 折叠/展开按钮 -->
      <button
        @click.stop="handleToggle"
        style="-webkit-app-region: no-drag"
        :class="[
          'absolute z-50 p-1 rounded-lg bg-slate-700/80 hover:bg-slate-600/80 border border-slate-600/50 hover:border-blue-500/50 transition-all duration-200 shadow-lg cursor-pointer',
          collapsed ? 'top-6 right-1' : 'top-3 right-2'
        ]"
        :title="collapsed ? '展开侧边栏' : '收起侧边栏'"
      >
        <svg 
          :class="[
            'text-slate-300 transition-transform duration-200',
            collapsed ? 'w-3 h-3 rotate-180' : 'w-4 h-4'
          ]"
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
        </svg>
      </button>
    </div>
    
    <!-- 导航项目 -->
    <div 
      class="transition-all duration-300"
      :class="collapsed ? 'p-2 space-y-2' : 'p-4 space-y-2'"
    >
      <WebsiteItem
        v-for="(website, index) in websites"
        :key="website.id"
        :website="website"
        :is-active="currentUrl === website.url"
        :collapsed="collapsed"
        :is-dragging="draggedIndex === index"
        @click="$emit('website-click', website.url)"
        @edit="$emit('website-edit', website)"
        @delete="$emit('website-delete', website.id)"
        @drag-start="$emit('drag-start', index)"
        @drag-over="(e) => $emit('drag-over', e, index)"
        @drag-end="$emit('drag-end')"
      />
    </div>
    
    <!-- 添加新网站按钮 -->
    <div 
      class="border-t border-slate-700/50 transition-all duration-300"
      :class="collapsed ? 'p-2' : 'p-4'"
    >
      <button 
        @click="$emit('add-website')"
        :class="[
          'w-full rounded-xl bg-slate-700/50 hover:bg-blue-600/50 border border-slate-600/50 hover:border-blue-500/50 transition-all duration-200 -webkit-app-region-no-drag flex items-center justify-center text-slate-300 hover:text-white hover:shadow-lg hover:shadow-blue-500/10',
          collapsed ? 'p-2 hover:scale-105' : 'p-3 space-x-2'
        ]"
        :title="collapsed ? '添加网站' : ''"
      >
        <svg 
          :class="collapsed ? 'w-5 h-5' : 'w-4 h-4'"
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
        </svg>
        <span v-if="!collapsed" class="text-sm font-medium">添加网站</span>
      </button>
    </div>
  </div>
</template>
