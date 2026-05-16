const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  // Navigation
  navigate: (url: string) => ipcRenderer.send('navigate', url),
  goBack: () => ipcRenderer.send('go-back'),
  goForward: () => ipcRenderer.send('go-forward'),
  reload: () => ipcRenderer.send('reload'),
  
  // Tabs
  createTab: (url?: string) => ipcRenderer.send('create-tab', url),
  switchTab: (id: string) => ipcRenderer.send('switch-tab', id),
  closeTab: (id: string) => ipcRenderer.send('close-tab', id),
  
  // Data & Persistence
  getHistory: () => ipcRenderer.invoke('get-history'),
  importBrowserData: (browser: string) => ipcRenderer.invoke('import-browser-data', browser),
  
  // Events
  onTabCreated: (callback: (tab: any) => void) => {
    const listener = (_event: any, tab: any) => callback(tab)
    ipcRenderer.on('tab-created', listener)
    return () => ipcRenderer.removeListener('tab-created', listener)
  },
  onTabUpdated: (callback: (tab: any) => void) => {
    const listener = (_event: any, tab: any) => callback(tab)
    ipcRenderer.on('tab-updated', listener)
    return () => ipcRenderer.removeListener('tab-updated', listener)
  },
  onDownloadUpdated: (callback: (download: any) => void) => {
    const listener = (_event: any, download: any) => callback(download)
    ipcRenderer.on('download-updated', listener)
    return () => ipcRenderer.removeListener('download-updated', listener)
  },
  onDownloadsCleared: (callback: () => void) => {
    const listener = () => callback()
    ipcRenderer.on('downloads-cleared', listener)
    return () => ipcRenderer.removeListener('downloads-cleared', listener)
  },
  onInternalPage: (callback: (page: string) => void) => {
    const listener = (_event: any, page: string) => callback(page)
    ipcRenderer.on('open-internal-page', listener)
    return () => ipcRenderer.removeListener('open-internal-page', listener)
  },
  onFocusUrl: (callback: () => void) => {
    const listener = () => callback()
    ipcRenderer.on('focus-url', listener)
    return () => ipcRenderer.removeListener('focus-url', listener)
  },
  onRequestCloseTab: (callback: (id: string) => void) => {
    const listener = (_event: any, id: string) => callback(id)
    ipcRenderer.on('request-close-tab', listener)
    return () => ipcRenderer.removeListener('request-close-tab', listener)
  },
  onTabSwitched: (callback: (id: string) => void) => {
    const listener = (_event: any, id: string) => callback(id)
    ipcRenderer.on('tab-switched', listener)
    return () => ipcRenderer.removeListener('tab-switched', listener)
  },
  
  // State Sync
  setPanelState: (rightWidth: number) => ipcRenderer.send('set-panel-state', { rightWidth }),
  setInternalPageActive: (active: boolean) => ipcRenderer.send('set-internal-page-active', active),
  setSidebarWidth: (width: number) => ipcRenderer.send('set-sidebar-width', width),
  
  // Window
  windowControl: (action: string) => ipcRenderer.send('window-control', action),
  
  // Generic
  send: (channel: string, ...args: any[]) => ipcRenderer.send(channel, ...args),
  invoke: (channel: string, ...args: any[]) => ipcRenderer.invoke(channel, ...args)
})
