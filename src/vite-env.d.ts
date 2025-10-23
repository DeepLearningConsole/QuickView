/// <reference types="vite/client" />

// Electron API 类型定义
declare global {
  interface Window {
    electronAPI?: {
      openExternal: (url: string) => Promise<void>
    }
  }
}

export {}