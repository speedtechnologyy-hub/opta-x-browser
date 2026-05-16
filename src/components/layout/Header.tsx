import React from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, RotateCw, PanelLeft, Columns, Search, ShieldCheck, Star, Download } from 'lucide-react'
import type { SidebarMode } from '../../types'

interface HeaderProps {
  sidebarMode: SidebarMode
  onToggleSidebar: () => void
  onGoBack: () => void
  onGoForward: () => void
  onReload: () => void
  onSplitViewToggle: () => void
  isSplitEnabled: boolean
  url: string
  setUrl: (val: string) => void
  isFocused: boolean
  setIsFocused: (val: boolean) => void
  onNavigate: (e: React.KeyboardEvent<HTMLInputElement>) => void
  onToggleFavorite: (url: string) => void
  isFavorite: boolean
  mousePos: { x: number, y: number }
  onToggleDownloads: () => void
  isAnyDownloading: boolean
  onOpenHub: () => void
  onOpenMenu: () => void
}


export const Header: React.FC<HeaderProps> = ({
  sidebarMode,
  onToggleSidebar,
  onGoBack,
  onGoForward,
  onReload,
  onSplitViewToggle,
  isSplitEnabled,
  url,
  setUrl,
  isFocused,
  setIsFocused,
  onNavigate,
  onToggleFavorite,
  isFavorite,
  mousePos,
  onToggleDownloads,
  isAnyDownloading,
  onOpenHub,
  onOpenMenu
}) => {

  return (
    <div 
      className="h-[42px] flex items-center px-4 gap-4 relative shrink-0 z-50 transition-all duration-500"
      style={{ 
        WebkitAppRegion: 'drag',
        boxShadow: '0 4px 30px rgba(0, 0, 0, 0.4)' 
      } as any}
    >
      <div className="absolute inset-0 bg-[#0d0d0f]/98 backdrop-blur-[40px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/5 to-transparent pointer-events-none" />
      
      <div 
        className="absolute inset-0 opacity-20 pointer-events-none transition-opacity duration-500"
        style={{
          background: `radial-gradient(800px circle at ${mousePos.x}px ${mousePos.y}px, rgba(59,130,246,0.05), transparent 100%)`
        }}
      />

      {/* Traffic Lights */}
      <div className="flex items-center gap-2 z-10 mr-1" style={{ WebkitAppRegion: 'no-drag' } as any}>
        <button onClick={() => (window as any).electronAPI?.windowControl('close')} className="w-3 h-3 rounded-full bg-[#ff5f56] border border-black/10 hover:brightness-110 active:scale-95 transition-all" />
        <button onClick={() => (window as any).electronAPI?.windowControl('minimize')} className="w-3 h-3 rounded-full bg-[#ffbd2e] border border-black/10 hover:brightness-110 active:scale-95 transition-all" />
        <button onClick={() => (window as any).electronAPI?.windowControl('maximize')} className="w-3 h-3 rounded-full bg-[#27c93f] border border-black/10 hover:brightness-110 active:scale-95 transition-all" />
      </div>

      <div className="w-[1px] h-3 bg-white/5 mx-0.5 z-10" />

      {/* Sidebar Toggle */}
      <button 
        style={{ WebkitAppRegion: 'no-drag' } as any}
        onClick={onToggleSidebar}
        className={`p-1 z-10 rounded-lg transition-all duration-500 ${sidebarMode !== 'hidden' ? 'text-white/20 hover:text-white/80 hover:bg-white/[0.05]' : 'text-blue-500 bg-blue-500/5 shadow-[0_0_20px_rgba(59,130,246,0.2)]'}`}
      >
        <PanelLeft size={16} />
      </button>

      {/* Navigation Tools */}
      <div className="flex items-center gap-0 z-10 ml-10" style={{ WebkitAppRegion: 'no-drag' } as any}>
        <motion.button 
          whileHover={{ scale: 1.1, backgroundColor: 'rgba(168, 85, 247, 0.1)', textShadow: '0 0 8px rgba(168, 85, 247, 0.8)' }}
          whileTap={{ scale: 0.95 }}
          onClick={onGoBack}
          className="p-2 text-white/40 hover:text-purple-400 transition-colors"
        >
          <ChevronLeft size={16} />
        </motion.button>
        <motion.button 
          whileHover={{ scale: 1.1, backgroundColor: 'rgba(168, 85, 247, 0.1)', textShadow: '0 0 8px rgba(168, 85, 247, 0.8)' }}
          whileTap={{ scale: 0.95 }}
          onClick={onGoForward}
          className="p-2 text-white/40 hover:text-purple-400 transition-colors"
        >
          <ChevronRight size={16} />
        </motion.button>
        <motion.button 
          whileHover={{ scale: 1.1, backgroundColor: 'rgba(168, 85, 247, 0.1)', textShadow: '0 0 8px rgba(168, 85, 247, 0.8)' }}
          whileTap={{ scale: 0.95 }}
          onClick={onReload}
          className="p-2 text-white/40 hover:text-purple-400 transition-colors"
        >
          <RotateCw size={15} />
        </motion.button>
        <motion.button 
          whileHover={{ scale: 1.1, backgroundColor: 'rgba(59, 130, 246, 0.1)', textShadow: '0 0 8px rgba(59, 130, 246, 0.8)' }}
          whileTap={{ scale: 0.95 }}
          onClick={onOpenHub}
          className="p-2 text-white/40 hover:text-blue-400 transition-colors"
          title="Central Opta X"
        >
          <PanelLeft size={16} className="rotate-180" />
        </motion.button>
      </div>

      <div className="flex items-center gap-0 z-10" style={{ WebkitAppRegion: 'no-drag' } as any}>
        <button 
          onClick={onSplitViewToggle}
          className={`p-1 rounded-lg transition-all active:scale-90 ml-1 ${isSplitEnabled ? 'text-indigo-500 bg-indigo-500/10' : 'text-white/20 hover:text-white/70 hover:bg-white/5'}`}
          title="Tela Dividida (Beta)"
        >
          <Columns size={14} />
        </button>
        <button 
          onClick={onToggleDownloads}
          className={`p-1 rounded-lg transition-all active:scale-90 ml-1 relative ${isAnyDownloading ? 'text-purple-400 bg-purple-400/10 shadow-[0_0_15px_rgba(168,85,247,0.2)]' : 'text-white/20 hover:text-white/70 hover:bg-white/5'}`}
          title="Downloads"
        >
          <Download size={14} className={isAnyDownloading ? 'animate-pulse' : ''} />
          {isAnyDownloading && (
            <motion.div 
              layoutId="downloadActive"
              className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-purple-500 rounded-full shadow-[0_0_8px_rgba(168,85,247,1)]"
            />
          )}
        </button>
      </div>

      {/* URL Bar */}
      <div 
        className="flex-1 max-w-[650px] h-full flex items-center justify-center mx-auto z-10" 
        style={{ WebkitAppRegion: 'no-drag' } as any}
      >
        <motion.div 
          animate={{ scale: isFocused ? 1.002 : 1.0 }}
          className="relative w-full group"
        >
          <div className={`absolute inset-0 rounded-xl transition-all duration-700 pointer-events-none
            ${isFocused 
              ? 'bg-black/90 shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_15px_50px_rgba(0,0,0,0.9)]' 
              : 'bg-white/[0.03] shadow-[inset_0_1px_1px_rgba(255,255,255,0.02),0_0_0_1px_rgba(255,255,255,0.01)] group-hover:bg-white/[0.05] group-hover:shadow-[0_8px_20px_rgba(0,0,0,0.3)]'
            }`} 
          />

          <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
            <Search size={12} className={`transition-all duration-500 ${isFocused ? 'text-indigo-500 scale-110 shadow-[0_0_8px_rgba(99,102,241,0.5)]' : 'text-white/10'}`} />
          </div>

          <input 
            type="text" 
            className="w-full h-[30px] pl-9 pr-9 bg-transparent outline-none text-[11px] font-bold tracking-tight text-white/70 placeholder:text-white/5"
            value={url}
            onChange={e => setUrl(e.target.value)}
            onKeyDown={onNavigate}
            onFocus={e => { setIsFocused(true); e.target.select() }}
            onBlur={() => setIsFocused(false)}
            placeholder="Pesquisar mundo afora..."
            spellCheck={false}
          />

          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2.5">
             <ShieldCheck size={13} className={`transition-all duration-500 ${isFocused ? 'text-indigo-400 drop-shadow-[0_0_5px_rgba(129,140,248,0.5)]' : 'text-white/10'}`} />
             <div className="w-[1px] h-3 bg-white/5" />
             <button 
                onClick={() => onToggleFavorite(url)}
                className={`p-1.5 rounded-lg transition-all duration-500 relative group overflow-hidden
                  ${isFavorite 
                    ? 'text-yellow-400 bg-yellow-400/10 shadow-[0_0_15px_rgba(250,204,21,0.2)] border border-yellow-400/20' 
                    : 'text-white/20 hover:text-white/60 hover:bg-white/5 border border-transparent'}`}
             >
               <Star 
                size={13} 
                className={`transition-all duration-500 ${isFavorite ? 'fill-yellow-400 scale-110' : 'group-hover:scale-110'}`} 
               />
               {isFavorite && (
                 <motion.div 
                   layoutId="starGlow"
                   className="absolute inset-0 bg-yellow-400/5 animate-pulse"
                 />
               )}
             </button>
          </div>

        </motion.div>
      </div>

      {/* User Profile / Menu */}
      <div className="flex items-center gap-2 z-10" style={{ WebkitAppRegion: 'no-drag' } as any}>
        <button 
          onClick={onOpenMenu}
          className="w-[28px] h-[28px] rounded-lg bg-white/[0.03] border border-white/[0.05] hover:bg-white/10 hover:border-white/10 transition-all flex items-center justify-center text-[9px] text-white/30 hover:text-white/80 font-black tracking-tighter"
        >
          OX
        </button>
      </div>
    </div>

  )
}
