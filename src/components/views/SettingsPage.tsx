import React from 'react'
import { motion } from 'framer-motion'
import { 
  Settings, 
  Monitor, 
  Palette
} from 'lucide-react'

interface SettingsPageProps {
  sidebarMode: 'expanded' | 'compact' | 'hidden'
  setSidebarMode: (mode: 'expanded' | 'compact' | 'hidden') => void
  showFavoritesBar: boolean
  setShowFavoritesBar: (val: boolean) => void
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ 
  sidebarMode, 
  setSidebarMode,
  showFavoritesBar,
  setShowFavoritesBar
}) => {
  const sections = [
    {
      title: 'Interface',
      icon: <Monitor size={18} />,
      options: [
        { 
          name: 'Modo da Sidebar', 
          desc: 'Escolha como as abas e menus são exibidos', 
          control: (
            <div className="flex bg-white/5 p-1 rounded-xl">
              {['expanded', 'compact', 'hidden'].map((m) => (
                <button
                  key={m}
                  onClick={() => setSidebarMode(m as any)}
                  className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${sidebarMode === m ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/20' : 'text-white/20 hover:text-white/40'}`}
                >
                  {m === 'expanded' ? 'Larga' : m === 'compact' ? 'Slim' : 'Oculta'}
                </button>
              ))}
            </div>
          )
        },
        { 
          name: 'Barra de Favoritos', 
          desc: 'Exibir barra de acesso rápido abaixo da URL', 
          control: (
            <button 
              onClick={() => setShowFavoritesBar(!showFavoritesBar)}
              className={`w-12 h-6 rounded-full relative transition-colors ${showFavoritesBar ? 'bg-purple-600' : 'bg-white/10'}`}
            >
              <motion.div 
                animate={{ x: showFavoritesBar ? 26 : 4 }}
                className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm"
              />
            </button>
          )
        },
      ]
    },
    {
      title: 'Aparência',
      icon: <Palette size={18} />,
      options: [
        { name: 'Tema do Sistema', desc: 'Sincronizar com as cores do OS', control: <span className="text-[10px] font-black text-purple-400">ATIVADO</span> },
        { name: 'Transparência (Glass)', desc: 'Efeito de desfoque premium nas janelas', control: <span className="text-[10px] font-black text-purple-400">BACKDROP-BLUR</span> },
      ]
    }
  ]

  return (
    <div className="flex-1 flex flex-col bg-[#0d0d0f] overflow-y-auto custom-scrollbar p-12">
      <div className="max-w-3xl mx-auto w-full">
        <div className="flex items-center gap-4 mb-16">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400">
            <Settings size={20} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white italic tracking-tighter uppercase">Configurações</h1>
            <p className="text-white/20 text-[10px] font-bold uppercase tracking-[0.2em]">Personalize seu Opta X</p>
          </div>
        </div>

        <div className="space-y-12">
          {sections.map(section => (
            <div key={section.title}>
              <div className="flex items-center gap-3 mb-6 text-white/40">
                {section.icon}
                <h2 className="text-[11px] font-black uppercase tracking-[0.3em]">{section.title}</h2>
              </div>
              <div className="space-y-2">
                {section.options.map(opt => (
                  <div key={opt.name} className="p-6 rounded-3xl bg-white/[0.02] border border-white/5 flex items-center justify-between group hover:bg-white/[0.04] transition-all">
                    <div>
                      <h3 className="text-sm font-bold text-white/90 group-hover:text-white mb-1 transition-colors">{opt.name}</h3>
                      <p className="text-[11px] text-white/20 font-medium uppercase tracking-tight">{opt.desc}</p>
                    </div>
                    <div>{opt.control}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-20 p-8 rounded-[40px] bg-gradient-to-br from-red-500/5 to-transparent border border-red-500/10 flex items-center justify-between">
            <div>
              <h4 className="text-sm font-black text-white/80 mb-1">Zona de Perigo</h4>
              <p className="text-[11px] text-white/20 uppercase tracking-widest font-bold">Limpar todos os dados do navegador</p>
            </div>
            <button className="px-6 py-3 rounded-full bg-red-500/10 hover:bg-red-500/20 text-red-500 text-[10px] font-black uppercase tracking-widest transition-all">Limpar Dados</button>
        </div>
      </div>
    </div>
  )
}
