<script setup lang="ts">
import type { Website } from '../types/website'

interface Props {
  website: Website
  isActive: boolean
  collapsed?: boolean
  isDragging?: boolean
}

interface Emits {
  (e: 'click', url: string): void
  (e: 'edit', website: Website): void
  (e: 'delete', id: string): void
  (e: 'drag-start'): void
  (e: 'drag-over', event: DragEvent): void
  (e: 'drag-end'): void
}

defineProps<Props>()
defineEmits<Emits>()
</script>

<template>
  <div 
    draggable="true"
    class="group  rounded-xl transition-all duration-200 -webkit-app-region-no-drag hover:bg-slate-700/50 relative"
    :class="[
      collapsed ? 'p-2.5 aspect-square' : 'p-4',
      { 'bg-blue-600/20 border border-blue-500/30': isActive },
    ]" 
    @click="$emit('click', website.url)"
    @dragstart="$emit('drag-start')"
    @dragover.prevent="$emit('drag-over', $event)"
    @dragend="$emit('drag-end')"
    :title="collapsed ? `${website.name}\n${website.description}` : ''"
  >
    <!-- 折叠状态：只显示图标 -->
    <div v-if="collapsed" class="flex items-center justify-center h-full">
      <div class="text-3xl leading-none transform transition-transform group-hover:scale-110">
        {{ website.icon }}
      </div>
    </div>
    
    <!-- 展开状态：显示完整信息 -->
    <div v-else class="flex items-center space-x-3">
      <!-- 拖拽手柄 -->
      <div class="shrink-0 text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">
        <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path d="M7 2a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 2zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 8zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 14zm6-8a2 2 0 1 0-.001-4.001A2 2 0 0 0 13 6zm0 2a2 2 0 1 0 .001 4.001A2 2 0 0 0 13 8zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 13 14z"></path>
        </svg>
      </div>
      <div class="text-2xl shrink-0">{{ website.icon }}</div>
      <div class="flex-1 min-w-0">
        <h3 class="font-semibold text-white text-sm truncate">{{ website.name }}</h3>
        <p class="text-xs text-slate-400 truncate">{{ website.description }}</p>
      </div>
    </div>
    
    <!-- 编辑/删除按钮（仅在非折叠状态显示） -->
    <div 
      v-if="!collapsed"
      class="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-all duration-300 flex space-x-1"
    >
      <button 
        @click.stop="$emit('edit', website)"
        @dragstart.stop
        class="p-2 rounded-lg bg-slate-700/80 hover:bg-blue-600/80 backdrop-blur-sm border border-slate-600/50 hover:border-blue-500/50 text-slate-300 hover:text-white transition-colors duration-200"
        title="编辑网站"
      >
        <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
        </svg>
      </button>
      <button 
        @click.stop="$emit('delete', website.id)"
        @dragstart.stop
        class="p-2 rounded-lg bg-slate-700/80 hover:bg-red-600/80 backdrop-blur-sm border border-slate-600/50 hover:border-red-500/50 text-slate-300 hover:text-white transition-colors duration-200"
        title="删除网站"
      >
        <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
        </svg>
      </button>
    </div>
  </div>
</template>
