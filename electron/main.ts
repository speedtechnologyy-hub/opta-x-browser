import { app, BrowserWindow, ipcMain, WebContentsView, session, Menu, MenuItem, shell } from 'electron'
import Store from 'electron-store'
import fs from 'fs'
import path from 'path'

// Store initialization
const store = new Store()

let mainWindow: BrowserWindow | null = null
const tabs = new Map<string, WebContentsView>()
let activeTabId: string | null = null
let sidebarWidth = 240
let secondaryView: WebContentsView | null = null
let secondaryId: string | null = null
let rightPanelWidth = 0
let isInternalPageActive = false
let splitRatio = 0.5

const isViewSafe = (view: any): view is WebContentsView => view && !view.webContents.isDestroyed()
const isWindowSafe = () => mainWindow && !mainWindow.isDestroyed()

function createTabView(id: string, url: string = 'https://google.com') {
  console.log(`[Main] Creating tab view: ${id} URL: ${url}`)
  
  const view = new WebContentsView({
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true
    }
  })

  tabs.set(id, view)
  
  // Navigation events
  view.webContents.on('did-finish-load', () => {
    if (isWindowSafe()) {
      mainWindow!.webContents.send('tab-updated', {
        id,
        url: view.webContents.getURL(),
        title: view.webContents.getTitle(),
      })
    }
  })

  view.webContents.on('did-navigate', (_: any, navigateUrl: string) => {
    const title = view.webContents.getTitle()
    if (isWindowSafe()) {
      mainWindow!.webContents.send('tab-updated', { 
        id, 
        url: navigateUrl, 
        title: title
      })
    }
    addToHistory(navigateUrl, title || 'Opta X')
  })

  view.webContents.on('page-favicon-updated', (_: any, favicons: string[]) => {
    if (isWindowSafe()) {
      mainWindow!.webContents.send('tab-updated', {
        id,
        favicon: favicons[0]
      })
    }
  })

  view.webContents.on('did-start-loading', () => {
    if (isWindowSafe()) mainWindow!.webContents.send('tab-updated', { id, loading: true })
  })

  view.webContents.on('did-stop-loading', () => {
    if (isWindowSafe()) mainWindow!.webContents.send('tab-updated', { id, loading: false })
  })

  // Shortcuts within the view
  view.webContents.on('before-input-event', (event: any, input: any) => {
    if (input.type === 'keyDown') {
      if (input.key === 'F12' || (input.control && input.shift && input.key.toLowerCase() === 'i')) {
        view.webContents.openDevTools({ mode: 'detach' })
        event.preventDefault()
      }
      if ((input.control && input.key.toLowerCase() === 'r') || input.key === 'F5') {
        view.webContents.reload()
        event.preventDefault()
      }
      if (input.control && input.key.toLowerCase() === 'l') {
        if (isWindowSafe()) mainWindow!.webContents.send('focus-url')
        event.preventDefault()
      }
      if (input.control && input.key.toLowerCase() === 't') {
        const newId = Date.now().toString()
        createTabView(newId)
        if (isWindowSafe()) mainWindow!.webContents.send('tab-created', { id: newId, active: true })
        event.preventDefault()
      }
    }
  })

  // Context Menu
  view.webContents.on('context-menu', (_e: any, params: any) => {
    const menu = new Menu()
    menu.append(new MenuItem({ label: 'Voltar', enabled: view.webContents.canGoBack(), click: () => view.webContents.goBack() }))
    menu.append(new MenuItem({ label: 'Avançar', enabled: view.webContents.canGoForward(), click: () => view.webContents.goForward() }))
    menu.append(new MenuItem({ label: 'Recarregar', click: () => view.webContents.reload() }))
    menu.append(new MenuItem({ type: 'separator' }))

    if (params.isEditable) {
      menu.append(new MenuItem({ label: 'Desfazer', role: 'undo' }))
      menu.append(new MenuItem({ label: 'Refazer', role: 'redo' }))
      menu.append(new MenuItem({ type: 'separator' }))
      menu.append(new MenuItem({ label: 'Cortar', role: 'cut' }))
      menu.append(new MenuItem({ label: 'Copiar', role: 'copy' }))
      menu.append(new MenuItem({ label: 'Colar', role: 'paste' }))
    } else {
      menu.append(new MenuItem({ label: 'Copiar', role: 'copy', enabled: params.editFlags.canCopy }))
    }

    if (params.linkURL) {
      menu.append(new MenuItem({ type: 'separator' }))
      menu.append(new MenuItem({ label: 'Abrir link em nova aba', click: () => {
        const newId = Date.now().toString()
        createTabView(newId, params.linkURL)
        if (isWindowSafe()) mainWindow!.webContents.send('tab-created', { id: newId, active: true })
      }}))
    }

    menu.append(new MenuItem({ type: 'separator' }))
    menu.append(new MenuItem({ label: 'Inspecionar', click: () => view.webContents.inspectElement(params.x, params.y) }))
    menu.popup()
  })

  try {
    view.webContents.loadURL(url)
  } catch (err) {
    console.error(`Failed to load URL for tab ${id}:`, err)
  }
  return view
}

const updateViewBounds = () => {
  if (!isWindowSafe()) return
  
  const [width, height] = mainWindow!.getContentSize()
  const y = 42 // Header height
  const x = sidebarWidth
  const w = width - x - rightPanelWidth
  const h = height - y

  if (isInternalPageActive || tabs.size === 0) {
    tabs.forEach(v => { if (isViewSafe(v)) v.setBounds({ x: 0, y: 0, width: 0, height: 0 }) })
    if (isViewSafe(secondaryView)) secondaryView.setBounds({ x: 0, y: 0, width: 0, height: 0 })
    return
  }

  const activeView = activeTabId ? tabs.get(activeTabId) : null
  
  if (secondaryView && isViewSafe(secondaryView) && activeView && isViewSafe(activeView)) {
    const splitX = Math.floor(w * splitRatio)
    activeView.setBounds({ x, y, width: splitX, height: h })
    secondaryView.setBounds({ x: x + splitX, y, width: w - splitX, height: h })
  } else if (activeView && isViewSafe(activeView)) {
    activeView.setBounds({ x, y, width: w, height: h })
    // Hide others
    tabs.forEach((v, id) => {
      if (id !== activeTabId && isViewSafe(v)) v.setBounds({ x: 0, y: 0, width: 0, height: 0 })
    })
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    frame: false,
    backgroundColor: '#0d0d0f',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
  })

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  mainWindow.on('resize', updateViewBounds)

  // IPC Handlers
  ipcMain.on('window-control', (_: any, action: string) => {
    if (!isWindowSafe()) return
    switch (action) {
      case 'close': mainWindow!.close(); break
      case 'minimize': mainWindow!.minimize(); break
      case 'maximize': 
        if (mainWindow!.isMaximized()) mainWindow!.unmaximize()
        else mainWindow!.maximize()
        break
      case 'restart': app.relaunch(); app.exit(); break
    }
  })

  ipcMain.on('create-tab', (_: any, url?: string) => {
    const id = Date.now().toString()
    createTabView(id, url)
    if (isWindowSafe()) mainWindow!.webContents.send('tab-created', { id, active: true })
  })

  ipcMain.on('switch-tab', (_: any, id: string) => {
    if (activeTabId === id) return
    const newView = tabs.get(id)
    if (isViewSafe(newView) && isWindowSafe()) {
      // Remove old view if not in split
      const oldView = activeTabId ? tabs.get(activeTabId) : null
      if (oldView && oldView !== secondaryView) {
        try { mainWindow!.contentView.removeChildView(oldView) } catch (e) {}
      }
      
      activeTabId = id
      if (!mainWindow!.contentView.children.includes(newView)) {
        mainWindow!.contentView.addChildView(newView)
      }
      updateViewBounds()
    }
  })

  ipcMain.on('close-tab', (_: any, id: string) => {
    const view = tabs.get(id)
    if (view) {
      if (isWindowSafe()) {
        try { mainWindow!.contentView.removeChildView(view) } catch (e) {}
      }
      if (!view.webContents.isDestroyed()) view.webContents.destroy()
      tabs.delete(id)
    }
    
    if (activeTabId === id) activeTabId = null
    if (secondaryId === id) {
      secondaryId = null
      secondaryView = null
    }

    if (tabs.size === 0) {
      const newId = Date.now().toString()
      createTabView(newId)
      if (isWindowSafe()) mainWindow!.webContents.send('tab-created', { id: newId, active: true })
    } else if (!activeTabId) {
      const nextId = tabs.keys().next().value
      if (nextId) {
        activeTabId = nextId
        const nextView = tabs.get(nextId)!
        if (isWindowSafe()) {
          mainWindow!.contentView.addChildView(nextView)
          updateViewBounds()
          mainWindow!.webContents.send('tab-switched', nextId)
        }
      }
    }
    updateViewBounds()
  })

  ipcMain.on('navigate', (_: any, url: string) => {
    let finalUrl = url
    if (!finalUrl.startsWith('http') && !finalUrl.startsWith('opta://')) {
      finalUrl = finalUrl.includes('.') && !finalUrl.includes(' ') ? `https://${finalUrl}` : `https://google.com/search?q=${encodeURIComponent(finalUrl)}`
    }

    if (!activeTabId || !tabs.has(activeTabId)) {
      const id = Date.now().toString()
      createTabView(id, finalUrl)
      return
    }

    const view = tabs.get(activeTabId)
    if (isViewSafe(view)) view.webContents.loadURL(finalUrl)
  })

  ipcMain.on('set-split-view', (_: any, { id, enabled }: { id: string | null, enabled: boolean }) => {
    if (enabled && id && tabs.has(id)) {
      secondaryId = id
      secondaryView = tabs.get(id)!
      if (isWindowSafe() && !mainWindow!.contentView.children.includes(secondaryView)) {
        mainWindow!.contentView.addChildView(secondaryView)
      }
    } else {
      if (secondaryView && isWindowSafe()) {
        try { mainWindow!.contentView.removeChildView(secondaryView) } catch (e) {}
      }
      secondaryView = null
      secondaryId = null
    }
    updateViewBounds()
  })

  ipcMain.on('resize-split-view', (_: any, ratio: number) => {
    splitRatio = ratio
    updateViewBounds()
  })

  ipcMain.on('set-sidebar-width', (_: any, width: number) => {
    sidebarWidth = width
    updateViewBounds()
  })

  ipcMain.on('set-panel-state', (_: any, { rightWidth }: { rightWidth: number }) => {
    rightPanelWidth = rightWidth
    updateViewBounds()
  })

  ipcMain.on('set-internal-page-active', (_: any, active: boolean) => {
    isInternalPageActive = active
    updateViewBounds()
  })

  ipcMain.handle('get-history', () => {
    const histPath = path.join(app.getPath('userData'), 'history.json')
    if (fs.existsSync(histPath)) {
      return JSON.parse(fs.readFileSync(histPath, 'utf-8'))
    }
    return []
  })

  ipcMain.handle('get-all-downloads', () => store.get('downloads', []))
  
  ipcMain.on('download-action', (_: any, { id, action }: { id: string, action: string }) => {
    if (action === 'clear-history') {
      store.set('downloads', [])
      if (isWindowSafe()) mainWindow!.webContents.send('downloads-cleared')
    }
    // Other download actions would be implemented here
  })

  // Basic navigation IPCs
  ipcMain.on('go-back', () => { if (activeTabId && isViewSafe(tabs.get(activeTabId))) tabs.get(activeTabId)!.webContents.goBack() })
  ipcMain.on('go-forward', () => { if (activeTabId && isViewSafe(tabs.get(activeTabId))) tabs.get(activeTabId)!.webContents.goForward() })
  ipcMain.on('reload', () => { if (activeTabId && isViewSafe(tabs.get(activeTabId))) tabs.get(activeTabId)!.webContents.reload() })
}

function addToHistory(url: string, title: string) {
  if (url.startsWith('opta://') || url === 'about:blank') return
  const histPath = path.join(app.getPath('userData'), 'history.json')
  let history: any[] = []
  try {
    if (fs.existsSync(histPath)) history = JSON.parse(fs.readFileSync(histPath, 'utf-8'))
    history.unshift({ url, title, timestamp: Date.now() })
    fs.writeFileSync(histPath, JSON.stringify(history.slice(0, 1000)))
  } catch (e) {}
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})
