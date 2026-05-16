import React from 'react'
import { motion } from 'framer-motion'
import { Puzzle, Plus, RefreshCw, ShieldAlert, Code } from 'lucide-react'

export const ExtensionsPage: React.FC = () => {
  const [devMode, setDevMode] = React.useState(false)
  const [extensions, setExtensions] = React.useState<any[]>([])

  React.useEffect(() => {
    (window as any).electronAPI?.invoke('get-extensions').then((exts: any) => {
      setExtensions(exts || [])
    })
  }, [])

  const handleLoadUnpacked = async () => {
    const newExt = await (window as any).electronAPI?.invoke('load-extension')
    if (newExt && !newExt.error) {
      setExtensions(prev => [...prev, newExt])
    }
  }

  const handleToggle = (id: string, active: boolean) => {
     (window as any).electronAPI?.send('toggle-extension', { id, active })
     setExtensions(prev => prev.map(e => e.id === id ? { ...e, active } : e))
  }


  return (
    <div className="flex-1 flex flex-col bg-[#0d0d0f] overflow-y-auto custom-scrollbar p-12">
      <div className="max-w-4xl mx-auto w-full">
        <div className="flex items-center justify-between mb-16">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
              <Puzzle size={20} />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white italic tracking-tighter uppercase">Extensões</h1>
              <p className="text-white/20 text-[10px] font-bold uppercase tracking-[0.2em]">Funcionalidades Extra</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-1.5 bg-white/5 rounded-2xl border border-white/5">
             <span className="text-[10px] font-black uppercase tracking-widest text-white/30 ml-3">Modo Desenvolvedor</span>
             <button 
                onClick={() => setDevMode(!devMode)}
                className={`w-10 h-5 rounded-full relative transition-colors ${devMode ? 'bg-indigo-500' : 'bg-white/10'}`}
              >
                <div className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-all ${devMode ? 'left-6' : 'left-1'}`} />
              </button>
          </div>
        </div>

        {devMode && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-4 mb-12"
          >
            <button 
              onClick={handleLoadUnpacked}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest hover:bg-indigo-500 transition-all"
            >
              <Plus size={14} /> Carregar Unpacked
            </button>

            <button className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white/5 text-white/40 text-[10px] font-black uppercase tracking-widest hover:bg-white/10 border border-white/5 transition-all">
              <Code size={14} /> Pack Extension
            </button>
            <button className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white/5 text-white/40 text-[10px] font-black uppercase tracking-widest hover:bg-white/10 border border-white/5 transition-all">
              <RefreshCw size={14} /> Atualizar All
            </button>
          </motion.div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {extensions.map(ext => (
            <div key={ext.id} className="p-6 rounded-[32px] bg-white/[0.02] border border-white/5 flex flex-col gap-6 hover:bg-white/[0.04] transition-all group">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center text-indigo-400 border border-white/5">
                    <Puzzle size={24} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-white tracking-tight">{ext.name}</h3>
                      <span className="text-[9px] font-black text-white/20 uppercase">{ext.version}</span>
                    </div>
                    <p className="text-[11px] text-white/30 uppercase tracking-widest font-medium mt-0.5">{ext.desc}</p>
                  </div>
                </div>
                <button 
                  onClick={() => handleToggle(ext.id, !ext.active)}
                  className={`w-10 h-5 rounded-full relative transition-colors ${ext.active ? 'bg-purple-600' : 'bg-white/10'}`}
                >
                  <div className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-all ${ext.active ? 'left-6' : 'left-1'}`} />
                </button>

              </div>

              <div className="flex items-center justify-between pt-4 border-t border-white/[0.03]">
                <div className="flex gap-4">
                  <button className="text-[10px] font-black text-white/20 hover:text-white uppercase tracking-widest transition-colors">Detalhes</button>
                  <button className="text-[10px] font-black text-white/20 hover:text-red-400 uppercase tracking-widest transition-colors">Remover</button>
                </div>
                {ext.official && (
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 text-purple-400 text-[8px] font-black uppercase tracking-[0.2em]">
                    <ShieldAlert size={10} /> Official
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-20 flex flex-col items-center p-12 rounded-[40px] bg-white/[0.01] border border-dashed border-white/10">
           <Puzzle size={40} className="text-white/10 mb-6" />
           <p className="text-[11px] font-black text-white/20 uppercase tracking-[0.3em] mb-4">Procurando mais extensões?</p>
           <button className="text-[10px] font-black text-indigo-400 hover:text-white transition-colors uppercase tracking-[0.2em]">Visitar Opta Store (Em breve)</button>
        </div>
      </div>
    </div>
  )
}
