import React, { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

import { Sidebar } from './components/layout/Sidebar'
import { Header } from './components/layout/Header'
import { CommandPalette } from './components/palette/CommandPalette'
import { ContextMenu } from './components/menu/ContextMenu'
import { DownloadsPanel } from './components/downloads/DownloadsPanel'
import { HistoryPanel } from './components/history/HistoryPanel'
import { FavoritesPanel } from './components/favorites/FavoritesPanel'
import { FavoritesBar } from './components/favorites/FavoritesBar'
import { NewTabPage } from './components/views/NewTabPage'

import { Hub } from './components/views/Hub'
import { SettingsPage } from './components/views/SettingsPage'
import { ExtensionsPage } from './components/views/ExtensionsPage'
import { useBrowserStore } from './store/useBrowserStore'
import { MainMenu } from './components/menu/MainMenu'

export default function App() {
  const {
    tabs, setTabs,
    activeTabId, setActiveTabId,
    history, setHistory,
    favorites, setFavorites,
    downloads, setDownloads,
    sidebarMode, setSidebarMode,
    showFavoritesBar, setShowFavoritesBar,
    currentInternalPage, setCurrentInternalPage,
    splitTabId, setSplitTabId,
    splitRatio, setSplitRatio
  } = useBrowserStore()

  const [url, setUrl] = useState('https://google.com')
  const [isDownloadsOpen, setIsDownloadsOpen] = useState(false)
  const [isHistoryOpen, setIsHistoryOpen] = useState(false)
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const [showCommandPalette, setShowCommandPalette] = useState(false)
  const [isDraggingSplit, setIsDraggingSplit] = useState(false)
  const [isMainMenuOpen, setIsMainMenuOpen] = useState(false)
  const [closedTabs, setClosedTabs] = useState<any[]>([])
  const [mousePos, setMousePos] = useState({ x: -1000, y: -1000 })

  const [contextMenu, setContextMenu] = useState<{ x: number, y: number, tabId: string } | null>(null)

  const containerRef = useRef<HTMLDivElement>(null)

  // Sync sidebar width with main process
  useEffect(() => {
    const widths = { expanded: 240, compact: 64, hidden: 0 }
    ;(window as any).electronAPI?.setSidebarWidth(widths[sidebarMode])
  }, [sidebarMode])

  const toggleFavorite = (targetUrl: string) => {
    setFavorites(prev => {
      const exists = prev.includes(targetUrl);
      if (exists) return prev.filter(u => u !== targetUrl);
      return [...prev, targetUrl];
    });
  };

  // Sync Panel States with Main Process
  useEffect(() => {
    const rightWidth = (isDownloadsOpen || isHistoryOpen || isFavoritesOpen) ? 320 : 0
    ;(window as any).electronAPI?.setPanelState(rightWidth)
  }, [isDownloadsOpen, isHistoryOpen, isFavoritesOpen])

  useEffect(() => {
    const isInternal = !!currentInternalPage || tabs.length === 0
    ;(window as any).electronAPI?.setInternalPageActive(isInternal)
  }, [currentInternalPage, tabs.length])

  // IPC Event Listeners
  useEffect(() => {
    const cleanups: any[] = []
    
    const api = (window as any).electronAPI
    if (api) {
      cleanups.push(api.onTabCreated((tabData: any) => {
        setTabs(prev => {
          const exists = prev.find(t => t.id === tabData.id)
          if (exists) return prev
          const newTabs = [...prev, { ...tabData, title: tabData.title || 'Nova Aba', url: tabData.url || '' }]
          if (tabData.active) setActiveTabId(tabData.id)
          return newTabs
        })
      }))

      cleanups.push(api.onTabUpdated((updatedInfo: any) => {
        setTabs(prev => prev.map(tab => {
          if (tab.id === updatedInfo.id) {
            const newTab = { ...tab, ...updatedInfo }
            if (tab.id === activeTabId && updatedInfo.url !== undefined && !isFocused) {
                 setUrl(updatedInfo.url)
            }
            return newTab
          }
          return tab
        }))
      }))

      cleanups.push(api.onDownloadUpdated((download: any) => {
        setDownloads(prev => {
          const index = prev.findIndex(d => d.id === download.id)
          if (index > -1) {
            const newDownloads = [...prev]
            newDownloads[index] = { ...newDownloads[index], ...download }
            return newDownloads
          }
          setIsDownloadsOpen(true)
          return [download, ...prev]
        })
      }))

      cleanups.push(api.onDownloadsCleared(() => {
        setDownloads([])
      }))

      cleanups.push(api.onInternalPage?.((page: string) => {
        if (page === 'history') setIsHistoryOpen(true)
        if (page === 'favorites') setIsFavoritesOpen(true)
        if (page === 'downloads') setIsDownloadsOpen(true)
      }))

      cleanups.push(api.onFocusUrl?.(() => {
        setIsFocused(true)
      }))

      cleanups.push(api.onRequestCloseTab?.((id: string) => {
        closeTab(null, id)
      }))

      cleanups.push(api.onTabSwitched?.((id: string) => {
        setActiveTabId(id)
      }))

      api.invoke('get-all-downloads').then((all: any) => {
        if (all) setDownloads(all)
      })
    }

    return () => cleanups.forEach(fn => typeof fn === 'function' && fn())
  }, [activeTabId, isFocused])

  // Sync URL bar when switching tabs
  useEffect(() => {
    const activeTab = tabs.find(t => t.id === activeTabId)
    if (activeTab && !isFocused) {
      setUrl(activeTab.url)
    }
  }, [activeTabId, tabs, isFocused])

  const createTab = (initialUrl?: string) => {
    ;(window as any).electronAPI?.send('create-tab', initialUrl)
  }

  const switchTab = (id: string) => {
    setActiveTabId(id)
    ;(window as any).electronAPI?.switchTab(id)
  }

  const closeTab = (e?: React.MouseEvent | null, id?: string) => {
    if (e) e.stopPropagation()
    const targetId = id || activeTabId
    if (!targetId) return
    
    const tabToClose = tabs.find(t => t.id === targetId)
    if (tabToClose) {
      setClosedTabs(prev => [tabToClose, ...prev].slice(0, 50))
    }

    ;(window as any).electronAPI?.closeTab(targetId)
    setTabs(prev => {
      const filtered = prev.filter(t => t.id !== targetId)
      if (filtered.length === 0) {
        setActiveTabId('')
        setSplitTabId(null)
      } else if (activeTabId === targetId) {
        const nextTab = filtered[filtered.length - 1]
        setActiveTabId(nextTab.id)
        ;(window as any).electronAPI?.switchTab(nextTab.id)
      }
      return filtered
    })
  }

  const handleCloseOthers = (id: string) => {
    const others = tabs.filter(t => t.id !== id && !t.pinned)
    others.forEach(t => (window as any).electronAPI?.send('close-tab', t.id))
    setTabs(tabs.filter(t => t.id === id || t.pinned))
    if (activeTabId !== id) {
      setActiveTabId(id)
      ;(window as any).electronAPI?.switchTab(id)
    }
  }

  const handleReopenTab = () => {
    if (closedTabs.length > 0) {
      const [last, ...rest] = closedTabs
      setClosedTabs(rest)
      createTab(last.url)
    }
  }

  const togglePin = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setTabs(prev => prev.map(t => t.id === id ? { ...t, pinned: !t.pinned } : t))
  }

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey)) {
        if (e.key === 't') { e.preventDefault(); createTab(); }
        if (e.key === 'w') { e.preventDefault(); activeTabId && closeTab(null, activeTabId); }
        if (e.key === 'k') { e.preventDefault(); setShowCommandPalette(prev => !prev); }
        if (e.key === 'j') { e.preventDefault(); setIsDownloadsOpen(prev => !prev); }
        if (e.key === 'h') { e.preventDefault(); setIsHistoryOpen(prev => !prev); }
        if (e.key === 'l') { e.preventDefault(); setIsFocused(true); }
        if (e.key === 'Tab') {
          e.preventDefault()
          if (tabs.length > 1) {
            const currentIndex = tabs.findIndex(t => t.id === activeTabId)
            const nextIndex = e.shiftKey 
              ? (currentIndex - 1 + tabs.length) % tabs.length
              : (currentIndex + 1) % tabs.length
            switchTab(tabs[nextIndex].id)
          }
        }
      }
      if (e.key === 'Escape') setShowCommandPalette(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [tabs, activeTabId])

  // Split View Resizing Logic
  useEffect(() => {
    const handleMouseMoveSplit = (e: MouseEvent) => {
      if (isDraggingSplit && containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const sidebarW = sidebarMode === 'expanded' ? 240 : sidebarMode === 'compact' ? 64 : 0;
        const availableW = rect.width - sidebarW;
        if (availableW > 0) {
          const newRatio = Math.max(0.2, Math.min(0.8, (e.clientX - sidebarW) / availableW));
          setSplitRatio(newRatio);
          (window as any).electronAPI?.send('resize-split-view', newRatio);
        }
      }
    };
    const handleMouseUp = () => setIsDraggingSplit(false);
    if (isDraggingSplit) {
      window.addEventListener('mousemove', handleMouseMoveSplit);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMoveSplit);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDraggingSplit, sidebarMode]);

  const handleNavigateURL = (urlStr: string) => {
    const finalUrl = urlStr.trim()
    if (finalUrl) {
      if (finalUrl.startsWith('opta://')) {
        const page = finalUrl.replace('opta://', '')
        setCurrentInternalPage(page)
        ;(window as any).electronAPI?.setInternalPageActive(true)
      } else {
        setCurrentInternalPage(null)
        ;(window as any).electronAPI?.navigate(finalUrl)
        ;(window as any).electronAPI?.setInternalPageActive(false)
      }
      setIsFocused(false)
    }
  }

  const handleNavigateEvent = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleNavigateURL(url)
    }
  }

  const openPanel = (panel: 'downloads' | 'history' | 'favorites') => {
    if (panel === 'downloads') setIsDownloadsOpen(true)
    if (panel === 'history') setIsHistoryOpen(true)
    if (panel === 'favorites') setIsFavoritesOpen(true)
  }

  return (
    <div 
      ref={containerRef}
      onMouseMove={(e) => {
        if (!containerRef.current) return
        const rect = containerRef.current.getBoundingClientRect()
        setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top })
      }}
      className="flex h-screen w-screen bg-[#0d0d0f] text-gray-100 overflow-hidden font-sans select-none antialiased"
    >
      <Sidebar 
        sidebarMode={sidebarMode}
        tabs={tabs}
        setTabs={setTabs}
        activeTabId={activeTabId || ''}
        onSwitchTab={switchTab}
        onCloseTab={(e, id) => closeTab(e, id)}
        onCreateTab={createTab}
        onTogglePin={togglePin}
        onContextMenu={(e, id) => { e.preventDefault(); setContextMenu({ x: e.clientX, y: e.clientY, tabId: id }); }}
      />

      <div className="flex-1 flex flex-col min-w-0 bg-[#0d0d0f] relative shadow-[-1px_0_60px_rgba(0,0,0,0.9)] z-10 inner-glow">
        <Header 
          sidebarMode={sidebarMode}
          onToggleSidebar={() => setSidebarMode(prev => prev === 'expanded' ? 'compact' : prev === 'compact' ? 'hidden' : 'expanded')}
          onGoBack={() => (window as any).electronAPI?.goBack()}
          onGoForward={() => (window as any).electronAPI?.goForward()}
          onReload={() => (window as any).electronAPI?.reload()}
          onSplitViewToggle={() => {
            if (splitTabId) {
              setSplitTabId(null)
              ;(window as any).electronAPI?.send('set-split-view', { enabled: false })
            } else if (tabs.length > 1) {
              const target = tabs.find(t => t.id !== activeTabId)?.id || null
              setSplitTabId(target)
              ;(window as any).electronAPI?.send('set-split-view', { id: target, enabled: true })
            }
          }}
          isSplitEnabled={!!splitTabId}
          url={url}
          setUrl={setUrl}
          isFocused={isFocused}
          setIsFocused={setIsFocused}
          onNavigate={handleNavigateEvent}
          onToggleFavorite={toggleFavorite}
          isFavorite={favorites.includes(url)}
          mousePos={mousePos}
          onToggleDownloads={() => setIsDownloadsOpen(prev => !prev)}
          isAnyDownloading={downloads.some(d => d.state === 'progressing')}
          onOpenHub={() => handleNavigateURL('opta://hub')}
          onOpenMenu={() => setIsMainMenuOpen(true)}
        />

        <MainMenu 
          isOpen={isMainMenuOpen}
          onClose={() => setIsMainMenuOpen(false)}
          onNavigate={handleNavigateURL}
          onAction={(action) => {
            if (action === 'new-tab') createTab()
            if (action === 'new-window') (window as any).electronAPI?.send('window-control', 'new-window')
            if (action === 'restart') (window as any).electronAPI?.send('window-control', 'restart')
            if (action === 'quit') (window as any).electronAPI?.send('window-control', 'close')
            if (action === 'reopen-closed') handleReopenTab()
          }}
        />

        <FavoritesBar 
          favorites={favorites}
          onNavigate={handleNavigateURL}
          isVisible={showFavoritesBar}
        />

        {/* Loading Bar */}
        <div className="h-[1.5px] w-full bg-white/[0.03] relative overflow-hidden z-50">
          {tabs.find(t => t.id === activeTabId)?.loading && (
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: '100%' }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
              className="absolute inset-0 bg-gradient-to-r from-transparent via-purple-500 to-transparent w-1/2"
            />
          )}
        </div>

        <main className="flex-1 relative overflow-hidden bg-[#0d0d0f]">
          {currentInternalPage === 'hub' && <Hub onNavigate={handleNavigateURL} onOpenPanel={openPanel} />}
          {currentInternalPage === 'settings' && (
            <SettingsPage 
              sidebarMode={sidebarMode} 
              setSidebarMode={setSidebarMode} 
              showFavoritesBar={showFavoritesBar} 
              setShowFavoritesBar={setShowFavoritesBar} 
            />
          )}
          {currentInternalPage === 'extensions' && <ExtensionsPage />}
          {(tabs.length === 0 || (!currentInternalPage && tabs.find(t => t.id === activeTabId)?.url === 'about:blank')) && (
            <NewTabPage onNavigate={handleNavigateURL} onCreateTab={createTab} />
          )}

          {splitTabId && (
            <div 
              className="absolute top-0 bottom-0 w-1 bg-white/5 hover:bg-purple-500/50 cursor-col-resize z-40 transition-colors"
              style={{ left: `calc(${splitRatio * 100}% - 0.5px)` }}
              onMouseDown={() => setIsDraggingSplit(true)}
            />
          )}
        </main>

        <DownloadsPanel isOpen={isDownloadsOpen} onClose={() => setIsDownloadsOpen(false)} downloads={downloads} />
        <HistoryPanel isOpen={isHistoryOpen} onClose={() => setIsHistoryOpen(false)} onNavigate={handleNavigateURL} />
        <FavoritesPanel 
          isOpen={isFavoritesOpen} 
          onClose={() => setIsFavoritesOpen(false)} 
          onNavigate={handleNavigateURL} 
          favorites={favorites}
          onRemoveFavorite={(u) => setFavorites(prev => prev.filter(x => x !== u))}
          onImport={() => {}}
        />
        
        <CommandPalette 
          isOpen={showCommandPalette} 
          onClose={() => setShowCommandPalette(false)}
          tabs={tabs}
          history={history}
          activeTabId={activeTabId || ''}
          onSwitchTab={switchTab}
          onCreateTab={createTab}
          onContextMenu={(e, id) => { e.preventDefault(); setContextMenu({ x: e.clientX, y: e.clientY, tabId: id }); }}
        />

        {contextMenu && (
          <ContextMenu 
            state={{ x: contextMenu.x, y: contextMenu.y, tabId: contextMenu.tabId }}
            onClose={() => setContextMenu(null)}
            onCloseTab={(id) => closeTab(null, id)}
            onTogglePin={(id, e) => togglePin(id, e)}
            onDuplicateTab={(url) => createTab(url)}
            onCloseOthers={handleCloseOthers}
            tabs={tabs}
          />
        )}
      </div>
    </div>
  )
}
