import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Folder, Globe, ChevronRight } from 'lucide-react'


interface FavoritesBarProps {
  favorites: string[]
  onNavigate: (url: string) => void
  isVisible: boolean
}

export const FavoritesBar: React.FC<FavoritesBarProps> = ({ favorites, onNavigate, isVisible }) => {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div 
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 32, opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="bg-[#0d0d0f] border-b border-white/5 flex items-center px-4 gap-2 overflow-hidden z-20 shrink-0"
        >
          <div className="flex items-center gap-1.5 mr-2 pr-2 border-r border-white/5">
            <Folder size={12} className="text-white/20" />
            <span className="text-[9px] font-black text-white/10 uppercase tracking-widest">Barra</span>
            <ChevronRight size={10} className="text-white/5" />
          </div>

          <div className="flex-1 flex items-center gap-1 overflow-x-auto no-scrollbar">
            {favorites.map((fav, i) => (
              <motion.button
                key={fav}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => onNavigate(fav)}
                className="flex items-center gap-2 px-2.5 py-1 rounded-lg hover:bg-white/5 transition-all shrink-0 group"
              >
                <div className="w-4 h-4 rounded-md bg-white/5 flex items-center justify-center group-hover:bg-yellow-400/20 transition-all">
                  <Globe size={10} className="text-white/20 group-hover:text-yellow-400 transition-all" />
                </div>
                <span className="text-[10px] font-bold text-white/40 group-hover:text-white/80 transition-all truncate max-w-[150px]">
                  {new URL(fav).hostname.replace('www.', '')}
                </span>
              </motion.button>
            ))}

            {favorites.length === 0 && (
              <span className="text-[9px] font-bold text-white/5 uppercase tracking-widest px-2">Nenhum favorito para exibir</span>
            )}
          </div>
          
          <button className="p-1 px-2 rounded-lg bg-white/5 hover:bg-white/10 text-[9px] font-black text-white/20 hover:text-white transition-all uppercase tracking-widest">
            Gerenciar
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
