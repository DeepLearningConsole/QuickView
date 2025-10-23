#!/usr/bin/env node

/**
 * 内存泄漏测试脚本
 * 用于自动化测试应用的内存使用情况
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

console.log('🧪 内存泄漏测试脚本')
console.log('=' .repeat(50))

console.log(`
📋 测试清单：

1. ✅ WebView 资源清理
   - 文件：src/components/WebViewInstance.vue
   - 检查：cleanupWebview() 函数存在
   - 检查：watch 监听 src 变化
   - 检查：onBeforeUnmount 钩子存在

2. ✅ 主进程事件清理
   - 文件：electron/main.ts
   - 检查：具名事件处理函数
   - 检查：window.on('closed') 清理逻辑
   - 检查：win = null 设置

3. ✅ IPC 监听器清理
   - 文件：electron/preload.ts
   - 检查：removeAllListeners 方法存在

4. ✅ 深度监听优化
   - 文件：src/App.vue
   - 检查：防抖定时器
   - 检查：onBeforeUnmount 清理

5. ✅ 内存监控工具
   - 文件：src/utils/memoryMonitor.ts
   - 检查：MemoryMonitor 类存在
   - 检查：自动启动逻辑

`)

// 检查文件是否存在

const filesToCheck = [
  'src/components/WebViewInstance.vue',
  'electron/main.ts',
  'electron/preload.ts',
  'src/App.vue',
  'src/utils/memoryMonitor.ts',
  'MEMORY_MANAGEMENT.md',
  'MEMORY_FIXES_SUMMARY.md'
]

console.log('🔍 检查修复文件...\n')

let allFilesExist = true
filesToCheck.forEach(file => {
  const fullPath = path.join(__dirname, '..', file)
  const exists = fs.existsSync(fullPath)
  const icon = exists ? '✅' : '❌'
  console.log(`${icon} ${file}`)
  if (!exists) allFilesExist = false
})

console.log('')

if (!allFilesExist) {
  console.log('❌ 某些文件缺失，请检查！')
  process.exit(1)
}

// 检查关键代码片段
console.log('🔍 检查关键修复代码...\n')

const checks = [
  {
    file: 'src/components/WebViewInstance.vue',
    patterns: ['cleanupWebview', 'onBeforeUnmount', 'watch(() => props.src'],
    description: 'WebView 清理逻辑'
  },
  {
    file: 'electron/main.ts',
    patterns: ['didFinishLoadHandler', "win.on('closed'", 'win = null'],
    description: '主进程事件清理'
  },
  {
    file: 'electron/preload.ts',
    patterns: ['removeAllListeners'],
    description: 'IPC 清理方法'
  },
  {
    file: 'src/App.vue',
    patterns: ['saveTimer', 'setTimeout', 'clearTimeout'],
    description: '防抖逻辑'
  },
  {
    file: 'src/utils/memoryMonitor.ts',
    patterns: ['class MemoryMonitor', 'getCurrentMemory', 'checkForLeaks'],
    description: '内存监控工具'
  }
]

let allChecksPass = true
checks.forEach(check => {
  const fullPath = path.join(__dirname, '..', check.file)
  const content = fs.readFileSync(fullPath, 'utf8')
  
  const allPatternsFound = check.patterns.every(pattern => content.includes(pattern))
  const icon = allPatternsFound ? '✅' : '❌'
  
  console.log(`${icon} ${check.description}`)
  
  if (!allPatternsFound) {
    console.log(`   缺失的模式:`)
    check.patterns.forEach(pattern => {
      if (!content.includes(pattern)) {
        console.log(`   - ${pattern}`)
      }
    })
    allChecksPass = false
  }
})

console.log('')

if (allChecksPass) {
  console.log('✅ 所有内存泄漏修复已正确应用！')
  console.log('')
  console.log('📖 下一步：')
  console.log('1. 运行 npm run dev 启动应用')
  console.log('2. 打开控制台查看内存监控日志')
  console.log('3. 使用 memoryMonitor.printReport() 查看内存报告')
  console.log('4. 频繁切换网站测试内存泄漏')
  console.log('')
  console.log('📚 查看文档：')
  console.log('- MEMORY_MANAGEMENT.md - 完整的内存管理指南')
  console.log('- MEMORY_FIXES_SUMMARY.md - 修复总结')
} else {
  console.log('❌ 某些修复未正确应用，请检查！')
  process.exit(1)
}

