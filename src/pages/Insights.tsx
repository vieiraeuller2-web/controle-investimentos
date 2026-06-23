import { useEffect, useState } from 'react'
import { AlertTriangle, BellRing, BookOpenCheck, Check, CircleGauge, Lightbulb, ShieldAlert, TrendingUp } from 'lucide-react'
import { api, extrairMensagemErro } from '../services/api'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { Loading } from '../components/ui/Loading'
import type { Insight } from '../types'
import { dataHoraBR } from '../utils/formatters'

const icones = { CONCENTRACAO: CircleGauge, MERCADO: TrendingUp, REBALANCEAMENTO: AlertTriangle, OPORTUNIDADE: BookOpenCheck, RISCO: ShieldAlert, PROVENTOS: BellRing }
const tom = (importancia: Insight['importancia']) => importancia === 'CRITICA' ? 'red' : importancia === 'ALTA' ? 'yellow' : importancia === 'MEDIA' ? 'blue' : 'slate' as const

export function Insights() {
  const [insights, setInsights] = useState<Insight[]>([]); const [carregando, setCarregando] = useState(true); const [erro, setErro] = useState('')
  useEffect(() => { api.buscarInsights().then(setInsights).catch((error) => setErro(extrairMensagemErro(error, 'Não foi possível carregar os insights.'))).finally(() => setCarregando(false)) }, [])
  const marcar = (id: string) => setInsights((lista) => lista.map((item) => item.id === id ? { ...item, lido: true } : item))
  if (carregando) return <Loading label="Analisando pontos de atenção da carteira..." />
  return <div className="space-y-6"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-cyan-600 dark:text-cyan-400">Leituras da carteira</p><h1 className="mt-1 text-2xl font-black text-slate-900 dark:text-white">Insights educacionais</h1><p className="mt-1 text-sm text-slate-500">Sinais e comparações para apoiar o seu acompanhamento, sem recomendações individualizadas.</p></div><div className="flex gap-3 rounded-2xl border border-cyan-500/20 bg-cyan-500/5 p-4 text-sm text-slate-600 dark:text-slate-300"><Lightbulb className="h-5 w-5 shrink-0 text-cyan-500" /><p>As informações são educacionais e não representam recomendação individual de investimento.</p></div>{erro && <Card className="border-rose-300 text-sm text-rose-600">{erro}</Card>}{insights.length === 0 ? <EmptyState title="Nenhum insight novo" description="Tudo certo: os próximos pontos de atenção aparecerão aqui." /> : <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">{insights.map((item) => { const Icon = icones[item.tipo] ?? Lightbulb; return <Card key={item.id} className={item.lido ? 'opacity-70' : ''}><div className="flex gap-4"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-300"><Icon className="h-5 w-5" /></span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><Badge tone={tom(item.importancia)}>{item.importancia}</Badge>{item.ticker && <Badge tone="purple">{item.ticker}</Badge>}{item.lido && <Badge tone="slate">LIDO</Badge>}</div><h2 className="mt-3 font-bold text-slate-900 dark:text-white">{item.titulo}</h2><p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">{item.descricao}</p><div className="mt-4 flex flex-col justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 sm:flex-row sm:items-center"><span>{dataHoraBR(item.dataHora)} · {item.origemDados}</span>{!item.lido && <Button size="sm" variant="ghost" onClick={() => marcar(item.id)}><Check className="h-4 w-4" />Marcar como lido</Button>}</div></div></div></Card> })}</div>}</div>
}
