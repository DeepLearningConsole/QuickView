<script setup lang="ts">
interface Props {
  currentUrl: string
}

defineProps<Props>()
</script>

<template>
  <div class="absolute top-0 left-0 right-0 h-12 bg-slate-800/30 backdrop-blur-sm border-b border-slate-700/30 z-10 flex items-center px-4 -webkit-app-region-drag">
    <div class="flex-1">
      <div class="bg-slate-700/50 rounded-lg px-3 py-1 text-sm text-slate-300 truncate">
        {{ currentUrl }}
      </div>
    </div>
  </div>
</template>
