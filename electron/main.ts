import { app, BrowserWindow, session } from 'electron'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// 禁用 GPU 相关功能以避免在 macOS 上的崩溃问题
app.commandLine.appendSwitch('disable-gpu-sandbox')
app.commandLine.appendSwitch('disable-software-rasterizer')

// SSL 和证书相关配置
app.commandLine.appendSwitch('ignore-certificate-errors')
app.commandLine.appendSwitch('ignore-ssl-errors')
app.commandLine.appendSwitch('ignore-certificate-errors-spki-list')
app.commandLine.appendSwitch('allow-running-insecure-content')
app.commandLine.appendSwitch('disable-web-security')

// The built directory structure
//
// ├─┬─┬ dist
// │ │ └── index.html
// │ │
// │ ├─┬ dist-electron
// │ │ ├── main.js
// │ │ └── preload.mjs
// │
process.env.APP_ROOT = path.join(__dirname, '..')

// 🚧 Use ['ENV_NAME'] avoid vite:define plugin - Vite@2.x
export const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']
export const MAIN_DIST = path.join(process.env.APP_ROOT, 'dist-electron')
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist')

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(process.env.APP_ROOT, 'public') : RENDERER_DIST

let win: BrowserWindow | null

// 全局错误处理
process.on('uncaughtException', (error) => {
  console.error('❌ 未捕获的异常:', error)
  // 不要让应用崩溃，只记录错误
})

process.on('unhandledRejection', (reason) => {
  console.error('❌ 未处理的 Promise 拒绝:', reason)
})

function createWindow() {
  win = new BrowserWindow({
    icon: path.join(process.env.APP_ROOT, 'build', 'icon.png'),
    titleBarStyle: 'hidden', // 隐藏标题栏，保留窗口控制按钮
    titleBarOverlay: false, // 不使用标题栏叠加层
    webPreferences: {
      preload: path.join(__dirname, 'preload.mjs'),
      webviewTag: true, // 启用 webview 标签
      nodeIntegration: false,
      contextIsolation: true,
      allowRunningInsecureContent: true,
      experimentalFeatures: true,
    },
  })

  // Test active push message to Renderer-process.
  const didFinishLoadHandler = () => {
    win?.webContents.send('main-process-message', (new Date).toLocaleString())
  }
  win.webContents.on('did-finish-load', didFinishLoadHandler)

  // 窗口关闭时清理事件监听器
  win.on('closed', () => {
    console.log('🧹 窗口关闭，清理事件监听器')
    // 注意：closed 事件触发时，webContents 已经被销毁
    // 所以不需要手动移除监听器，它们会自动清理
    win = null
  })

  // 处理渲染进程崩溃
  win.webContents.on('render-process-gone', (_event, details) => {
    console.error('❌ 渲染进程崩溃:', details)
    if (details.reason !== 'clean-exit') {
      // 非正常退出，显示错误信息
      console.error('渲染进程异常终止，原因:', details.reason)
    }
  })

  // 处理渲染进程无响应
  win.on('unresponsive', () => {
    console.warn('⚠️ 窗口无响应')
  })

  // 处理渲染进程恢复响应
  win.on('responsive', () => {
    console.log('✅ 窗口恢复响应')
  })

  // 处理页面加载失败
  win.webContents.on('did-fail-load', (_event, errorCode, errorDescription, validatedURL) => {
    if (errorCode !== -3) { // -3 是 ERR_ABORTED，通常是用户取消或页面跳转
      console.error('❌ 页面加载失败:', {
        errorCode,
        errorDescription,
        url: validatedURL
      })
    }
  })

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL)
  } else {
    // win.loadFile('dist/index.html')
    win.loadFile(path.join(RENDERER_DIST, 'index.html'))
  }
}

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
    win = null
  }
})

app.on('activate', () => {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

// 配置应用菜单
import { Menu, MenuItemConstructorOptions } from 'electron'

function createAppMenu() {
  if (process.platform === 'darwin') {
    const template: MenuItemConstructorOptions[] = [
      {
        label: '速览',
        submenu: [
          { role: 'about', label: '关于速览' },
          { type: 'separator' },
          { role: 'services', label: '服务' },
          { type: 'separator' },
          { role: 'hide', label: '隐藏速览' },
          { role: 'hideOthers', label: '隐藏其他' },
          { role: 'unhide', label: '显示全部' },
          { type: 'separator' },
          { role: 'quit', label: '退出速览' }
        ]
      },
      // 编辑菜单
      {
        label: '编辑',
        submenu: [
          { role: 'undo', label: '撤销' },
          { role: 'redo', label: '重做' },
          { type: 'separator' },
          { role: 'cut', label: '剪切' },
          { role: 'copy', label: '复制' },
          { role: 'paste', label: '粘贴' },
          { role: 'selectAll', label: '全选' }
        ]
      },
      // 视图菜单
      {
        label: '视图',
        submenu: [
          { role: 'reload', label: '刷新' },
          { role: 'toggleDevTools', label: '开发者工具' },
          { type: 'separator' },
          { role: 'resetZoom', label: '实际大小' },
          { role: 'zoomIn', label: '放大' },
          { role: 'zoomOut', label: '缩小' },
          { type: 'separator' },
          { role: 'togglefullscreen', label: '切换全屏' }
        ]
      },
      // 窗口菜单
      {
        label: '窗口',
        submenu: [
          { role: 'minimize', label: '最小化' },
          { role: 'zoom', label: '缩放' },
          { type: 'separator' },
          { role: 'front', label: '前置全部窗口' }
        ]
      }
    ]
    Menu.setApplicationMenu(Menu.buildFromTemplate(template))
  }
}

// 处理子进程崩溃（包括 GPU、网络服务等）
app.on('child-process-gone', (_event, details) => {
  console.error('❌ 子进程终止:', details)
  if (details.type === 'GPU') {
    console.error('GPU 进程崩溃，将自动重启')
  }
})

app.whenReady().then(() => {
  createAppMenu() // 创建应用菜单
  
  // 配置 session 以处理 CSP 和其他安全策略
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    // 移除或修改 CSP 相关的响应头
    const responseHeaders = { ...details.responseHeaders }
    
    // 删除可能导致问题的 CSP 头
    delete responseHeaders['content-security-policy']
    delete responseHeaders['content-security-policy-report-only']
    delete responseHeaders['x-frame-options']
    
    callback({ responseHeaders })
  })

  // 处理证书错误
  session.defaultSession.setCertificateVerifyProc((_request, callback) => {
    // 对于开发环境，我们可以接受所有证书
    // 在生产环境中，您应该实现适当的证书验证逻辑
    callback(0) // 0 表示接受证书
  })

  // 设置权限策略
  session.defaultSession.setPermissionRequestHandler((_webContents, _permission, callback) => {
    // 允许所有权限请求（仅用于开发）
    callback(true)
  })
  
  createWindow()
})
