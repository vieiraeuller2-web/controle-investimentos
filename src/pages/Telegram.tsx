import { useEffect, useState } from 'react'
import { Copy, MessageCircle, ShieldCheck } from 'lucide-react'
import { api, extrairMensagemErro } from '../services/api'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Loading } from '../components/ui/Loading'
import type { Configuracoes } from '../types'

export function Telegram() {
  const [configuracoes, setConfiguracoes] = useState<Configuracoes | null>(null)
  const [mensagem, setMensagem] = useState('')

  useEffect(() => {
    api.buscarConfiguracoes().then(setConfiguracoes).catch((error) => setMensagem(extrairMensagemErro(error, 'Não foi possível carregar a conexão Telegram.')))
  }, [])

  const copiar = async () => {
    if (!configuracoes?.codigoVinculacao) return
    try {
      await navigator.clipboard.writeText(configuracoes.codigoVinculacao)
      setMensagem('Código copiado para a área de transferência.')
    } catch {
      setMensagem(`Código de vinculação: ${configuracoes.codigoVinculacao}`)
    }
  }

  if (!configuracoes && !mensagem) return <Loading label="Carregando conexão Telegram..." />
  if (!configuracoes) return <Card className="border-rose-300 text-sm text-rose-600">{mensagem}</Card>

  return <div className="mx-auto max-w-4xl space-y-6"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-cyan-600 dark:text-cyan-400">Integração</p><h1 className="mt-1 text-2xl font-black text-slate-900 dark:text-white">Conexão Telegram</h1><p className="mt-1 text-sm text-slate-500">Vincule o bot para receber avisos e insights educacionais.</p></div>{mensagem && <div className="rounded-xl bg-cyan-500/10 px-4 py-3 text-sm text-cyan-800 dark:text-cyan-300">{mensagem}</div>}<Card><div className="flex items-start justify-between gap-4"><div className="flex gap-3"><MessageCircle className="h-6 w-6 text-cyan-500" /><div><h2 className="font-bold text-slate-900 dark:text-white">Vinculação da conta</h2><p className="mt-1 text-sm text-slate-500">Use o código abaixo para associar o seu chat.</p></div></div><Badge tone={configuracoes.telegramConectado ? 'green' : 'slate'}>{configuracoes.telegramConectado ? 'CONECTADO' : 'AGUARDANDO CONEXÃO'}</Badge></div><div className="mt-5 grid gap-4 md:grid-cols-2"><div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Código de vinculação</p><p className="mt-2 text-xl font-black text-slate-900 dark:text-white">{configuracoes.codigoVinculacao || 'Indisponível'}</p><Button className="mt-4" size="sm" variant="secondary" disabled={!configuracoes.codigoVinculacao} onClick={copiar}><Copy className="h-4 w-4" />Copiar código</Button></div><div className="rounded-xl bg-slate-50 p-4 text-sm dark:bg-slate-800"><p className="text-slate-500">Chat ID</p><p className="mt-1 font-bold text-slate-900 dark:text-white">{configuracoes.telegramChatId || 'Disponível após a vinculação'}</p><p className="mt-3 text-slate-500">{configuracoes.telegramUsername || 'Usuário do Telegram não informado'}</p></div></div></Card><Card className="flex gap-3 bg-emerald-500/5"><ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600" /><p className="text-sm leading-6 text-slate-600 dark:text-slate-300">Abra o bot no Telegram, envie <strong>/start</strong> e depois envie este código para vincular sua conta. Tokens e credenciais permanecem exclusivamente no Apps Script.</p></Card></div>
}
