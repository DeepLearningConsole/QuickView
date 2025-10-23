/**
 * 内存监控工具
 * 用于追踪和记录内存使用情况
 */

export class MemoryMonitor {
  private startTime: number
  private logs: Array<{ time: number; usage: any }> = []
  private intervalId: number | null = null

  constructor() {
    this.startTime = Date.now()
  }

  /**
   * 开始监控内存
   * @param interval 监控间隔（毫秒）
   */
  start(interval: number = 5000) {
    this.intervalId = window.setInterval(() => {
      this.recordMemory()
    }, interval)
    console.log('🔍 内存监控已启动')
  }

  /**
   * 停止监控
   */
  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
      console.log('🛑 内存监控已停止')
    }
  }

  /**
   * 记录当前内存使用
   */
  recordMemory() {
    if ('memory' in performance) {
      const memory = (performance as any).memory
      const usage = {
        // 已使用的 JavaScript 堆大小（字节）
        usedJSHeapSize: this.formatBytes(memory.usedJSHeapSize),
        // JavaScript 堆大小限制（字节）
        totalJSHeapSize: this.formatBytes(memory.totalJSHeapSize),
        // JavaScript 堆大小上限（字节）
        jsHeapSizeLimit: this.formatBytes(memory.jsHeapSizeLimit),
        // 使用率
        usagePercent: ((memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100).toFixed(2) + '%'
      }
      
      this.logs.push({
        time: Date.now() - this.startTime,
        usage
      })

      // 只保留最近 20 条记录
      if (this.logs.length > 20) {
        this.logs.shift()
      }

      return usage
    }
    return null
  }

  /**
   * 获取当前内存使用
   */
  getCurrentMemory() {
    if ('memory' in performance) {
      const memory = (performance as any).memory
      return {
        used: this.formatBytes(memory.usedJSHeapSize),
        total: this.formatBytes(memory.totalJSHeapSize),
        limit: this.formatBytes(memory.jsHeapSizeLimit),
        usagePercent: ((memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100).toFixed(2) + '%'
      }
    }
    return null
  }

  /**
   * 打印内存使用报告
   */
  printReport() {
    console.group('📊 内存使用报告')
    
    const current = this.getCurrentMemory()
    if (current) {
      console.log('当前使用:', current.used)
      console.log('总量:', current.total)
      console.log('限制:', current.limit)
      console.log('使用率:', current.usagePercent)
    }

    if (this.logs.length > 0) {
      console.log('\n历史记录:')
      console.table(this.logs.map(log => ({
        '运行时间(秒)': (log.time / 1000).toFixed(1),
        '已使用': log.usage.usedJSHeapSize,
        '使用率': log.usage.usagePercent
      })))
    }

    console.groupEnd()
  }

  /**
   * 检查是否有内存泄漏迹象
   */
  checkForLeaks(): boolean {
    if (this.logs.length < 5) {
      return false
    }

    // 检查最近 5 次记录的内存是否持续增长
    const recent = this.logs.slice(-5)
    let increasing = 0
    
    for (let i = 1; i < recent.length; i++) {
      if ('memory' in performance) {
        const prev = this.logs[this.logs.length - i - 1]
        const curr = this.logs[this.logs.length - i]
        
        if (curr.usage.usedJSHeapSize > prev.usage.usedJSHeapSize) {
          increasing++
        }
      }
    }

    // 如果 4 次都在增长，可能有泄漏
    if (increasing >= 4) {
      console.warn('⚠️ 检测到可能的内存泄漏：内存持续增长')
      return true
    }

    return false
  }

  /**
   * 格式化字节数
   */
  private formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return (bytes / Math.pow(k, i)).toFixed(2) + ' ' + sizes[i]
  }
}

// 创建全局实例
export const memoryMonitor = new MemoryMonitor()

// 在开发环境下自动启动
if (import.meta.env.DEV) {
  memoryMonitor.start(10000) // 每 10 秒记录一次
  
  // 暴露到 window 方便调试
  ;(window as any).memoryMonitor = memoryMonitor
  
  console.log('💡 提示：可以在控制台使用 memoryMonitor.printReport() 查看内存报告')
}

