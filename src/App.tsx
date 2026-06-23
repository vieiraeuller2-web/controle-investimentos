import { useEffect, useState } from 'react'
import { AppLayout, type Pagina } from './layout/AppLayout'
import { Login } from './pages/Login'
import { Dashboard } from './pages/Dashboard'
import { Lancamentos } from './pages/Lancamentos'
import { Carteira } from './pages/Carteira'
import { Insights } from './pages/Insights'
import { Configuracoes } from './pages/Configuracoes'
import { Telegram } from './pages/Telegram'
import { api } from './services/api'
import { storage } from './services/storage'
import { Loading } from './components/ui/Loading'
import type { Usuario } from './types'

export default function App() {
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [pronto, setPronto] = useState(false)
  const [pagina, setPagina] = useState<Pagina>('dashboard')
  const [tema, setTema] = useState<'light' | 'dark'>(() => storage.getTema() as 'light' | 'dark')

  useEffect(() => {
    document.documentElement.classList.toggle('dark', tema === 'dark')
    storage.setTema(tema)
  }, [tema])

  useEffect(() => {
    if (api.isAuthenticated()) setUsuario(api.getUsuario())
    setPronto(true)
    const aoExpirar = () => { setUsuario(null); setPagina('dashboard') }
    window.addEventListener('invest:session-expired', aoExpirar)
    return () => window.removeEventListener('invest:session-expired', aoExpirar)
  }, [])

  const sair = async () => {
    api.logout()
    setUsuario(null)
    setPagina('dashboard')
  }

  if (!pronto) return <main className="min-h-screen bg-slate-100 dark:bg-[#080e1a]"><Loading label="Iniciando Controle de Investimentos..." /></main>
  if (!usuario) return <Login avisoConfiguracao={api.avisoConfiguracao} onLogin={(novoUsuario) => { setUsuario(novoUsuario); setPagina('dashboard') }} />

  const conteudo = pagina === 'lancamentos' ? <Lancamentos />
    : pagina === 'carteira' ? <Carteira />
      : pagina === 'insights' ? <Insights />
        : pagina === 'configuracoes' ? <Configuracoes usuario={usuario} onUsuarioAtualizado={(dados) => setUsuario((atual) => {
          if (!atual) return atual
          const atualizado = { ...atual, ...dados }
          storage.setUsuario(atualizado)
          return atualizado
        })} />
          : pagina === 'telegram' ? <Telegram />
            : <Dashboard />

  return <AppLayout pagina={pagina} onNavegar={setPagina} usuario={usuario} tema={tema} onTema={() => setTema((atual) => atual === 'dark' ? 'light' : 'dark')} onLogout={sair}>{api.avisoConfiguracao && <div className="mb-5 rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">{api.avisoConfiguracao}</div>}{conteudo}</AppLayout>
}
