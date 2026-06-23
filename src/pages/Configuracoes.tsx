import { useEffect, useState } from 'react'
import { Copy, KeyRound, Save } from 'lucide-react'
import { api, extrairMensagemErro } from '../services/api'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Loading } from '../components/ui/Loading'
import type { Configuracoes as ConfiguracoesTipo, Usuario } from '../types'

const perfis: Usuario['perfilInvestidor'][] = ['CONSERVADOR', 'MODERADO', 'ARROJADO']
const horizontes = ['Curto prazo', 'Médio prazo', 'Longo prazo'] as const
const preferencias: Array<[keyof Pick<ConfiguracoesTipo, 'alertaPreco' | 'alertaVariacaoDiaria' | 'alertaDividendos' | 'alertaConcentracao' | 'resumoDiario' | 'resumoSemanal'>, string]> = [
  ['alertaPreco', 'Alerta de preço'], ['alertaVariacaoDiaria', 'Variação diária'], ['alertaDividendos', 'Dividendos e rendimentos'], ['alertaConcentracao', 'Concentração'], ['resumoDiario', 'Resumo diário'], ['resumoSemanal', 'Resumo semanal'],
]

const normalizarPerfil = (valor?: string): Usuario['perfilInvestidor'] => perfis.includes(valor?.toUpperCase() as Usuario['perfilInvestidor']) ? valor!.toUpperCase() as Usuario['perfilInvestidor'] : 'MODERADO'
const normalizarHorizonte = (valor?: string): typeof horizontes[number] => {
  const texto = valor?.toLowerCase() ?? ''
  if (texto.includes('curto')) return 'Curto prazo'
  if (texto.includes('médio') || texto.includes('medio')) return 'Médio prazo'
  return 'Longo prazo'
}

export function Configuracoes({ usuario, onUsuarioAtualizado }: { usuario: Usuario; onUsuarioAtualizado: (dados: Pick<Usuario, 'perfilInvestidor' | 'objetivo' | 'horizonte'>) => void }) {
  const [dados, setDados] = useState<ConfiguracoesTipo | null>(null)
  const [erro, setErro] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [gerandoCodigo, setGerandoCodigo] = useState(false)
  const [salvandoAlteracoes, setSalvandoAlteracoes] = useState(false)
  const [edicao, setEdicao] = useState({ perfilInvestidor: normalizarPerfil(usuario.perfilInvestidor), objetivo: usuario.objetivo, horizonte: normalizarHorizonte(usuario.horizonte) })

  const carregar = async () => {
    setErro('')
    try {
      setDados(await api.buscarConfiguracoes())
    } catch (error) {
      setErro(extrairMensagemErro(error, 'Não foi possível carregar as configurações.'))
    }
  }

  useEffect(() => { void carregar() }, [])
  useEffect(() => {
    setEdicao({ perfilInvestidor: normalizarPerfil(dados?.perfilInvestidor || usuario.perfilInvestidor), objetivo: dados?.objetivo || usuario.objetivo, horizonte: normalizarHorizonte(dados?.horizonte || usuario.horizonte) })
  }, [dados, usuario])

  const codigoVinculacao = dados?.codigoVinculacao || usuario.codigoVinculacao || usuario.CODIGO_VINCULACAO || ''

  const copiar = async () => {
    if (!codigoVinculacao) return
    try {
      await navigator.clipboard.writeText(codigoVinculacao)
      setMensagem('Código copiado para a área de transferência.')
    } catch {
      setMensagem(`Código de vinculação: ${codigoVinculacao}`)
    }
  }

  const gerarCodigo = async () => {
    setErro('')
    setMensagem('')
    setGerandoCodigo(true)
    try {
      const gerado = await api.gerarCodigoVinculacao()
      setDados((anterior) => ({ ...(anterior ?? gerado), ...gerado }))
      try { setDados(await api.buscarConfiguracoes()) } catch { /* A resposta de geração já contém o novo código. */ }
      setMensagem('Código de vinculação gerado com sucesso.')
    } catch (error) {
      setErro(extrairMensagemErro(error, 'Não foi possível gerar o código de vinculação.'))
    } finally {
      setGerandoCodigo(false)
    }
  }

  const salvarAlteracoes = async () => {
    setErro('')
    setMensagem('')
    setSalvandoAlteracoes(true)
    const payload = { PERFIL_INVESTIDOR: edicao.perfilInvestidor, OBJETIVO: edicao.objetivo.trim(), HORIZONTE: edicao.horizonte }
    try {
      const salvo = await api.atualizarConfiguracoesUsuario(payload)
      let atualizado: ConfiguracoesTipo = { ...salvo, perfilInvestidor: salvo.perfilInvestidor || payload.PERFIL_INVESTIDOR, objetivo: salvo.objetivo || payload.OBJETIVO, horizonte: salvo.horizonte || payload.HORIZONTE }
      try { atualizado = { ...atualizado, ...(await api.buscarConfiguracoes()) } } catch { /* O salvamento já foi confirmado pela API. */ }
      setDados(atualizado)
      const usuarioAtualizado = { perfilInvestidor: normalizarPerfil(atualizado.perfilInvestidor || payload.PERFIL_INVESTIDOR), objetivo: atualizado.objetivo || payload.OBJETIVO, horizonte: atualizado.horizonte || payload.HORIZONTE }
      onUsuarioAtualizado(usuarioAtualizado)
      setEdicao({ ...usuarioAtualizado, horizonte: normalizarHorizonte(usuarioAtualizado.horizonte) })
      setMensagem('Alterações salvas com sucesso.')
    } catch (error) {
      setErro(extrairMensagemErro(error, 'Não foi possível salvar as alterações.'))
    } finally {
      setSalvandoAlteracoes(false)
    }
  }

  if (!dados && !erro) return <Loading label="Carregando configurações..." />
  if (!dados) return <Card className="border-rose-300 text-sm text-rose-600">{erro}</Card>

  const config = dados
  const chatId = config.telegramChatId || usuario.telegramChatId || ''
  const telegramConectado = Boolean(chatId)

  return <div className="space-y-6"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-cyan-600 dark:text-cyan-400">Sua conta</p><h1 className="mt-1 text-2xl font-black text-slate-900 dark:text-white">Configurações</h1><p className="mt-1 text-sm text-slate-500">Informações sincronizadas com sua conta no Google Sheets.</p></div>{mensagem && <div className="rounded-xl bg-cyan-500/10 px-4 py-3 text-sm text-cyan-800 dark:text-cyan-300">{mensagem}</div>}{erro && <Card className="border-rose-300 text-sm text-rose-600">{erro}</Card>}<div className="grid grid-cols-1 gap-5 lg:grid-cols-2"><Card><h2 className="font-bold text-slate-900 dark:text-white">Dados do investidor</h2><dl className="mt-4 divide-y divide-slate-100 text-sm dark:divide-slate-800"><div className="flex justify-between gap-4 py-3"><dt className="text-slate-500">Nome</dt><dd className="font-semibold text-slate-800 dark:text-white">{config.nome || usuario.nome}</dd></div><div className="flex justify-between gap-4 py-3"><dt className="text-slate-500">E-mail</dt><dd className="font-semibold text-slate-800 dark:text-white">{config.email || usuario.email}</dd></div></dl></Card><Card><h2 className="font-bold text-slate-900 dark:text-white">Rotina de insights</h2><dl className="mt-4 divide-y divide-slate-100 text-sm dark:divide-slate-800"><div className="flex justify-between gap-4 py-3"><dt className="text-slate-500">Dias dos insights</dt><dd className="font-semibold text-slate-800 dark:text-white">{config.diasInsights}</dd></div><div className="flex justify-between gap-4 py-3"><dt className="text-slate-500">Horário dos insights</dt><dd className="font-semibold text-slate-800 dark:text-white">{config.horarioInsights}</dd></div></dl></Card></div><Card><div><h2 className="font-bold text-slate-900 dark:text-white">Perfil e planejamento</h2><p className="mt-1 text-sm text-slate-500">Atualize as informações usadas para contextualizar seus insights.</p></div><div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3"><label className="text-sm font-semibold text-slate-700 dark:text-slate-200">Perfil de investidor<select className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-cyan-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white" value={edicao.perfilInvestidor} onChange={(e) => setEdicao({ ...edicao, perfilInvestidor: e.target.value as Usuario['perfilInvestidor'] })}>{perfis.map((perfil) => <option key={perfil} value={perfil}>{perfil}</option>)}</select></label><label className="text-sm font-semibold text-slate-700 dark:text-slate-200 md:col-span-2">Objetivo<input className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-cyan-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white" value={edicao.objetivo} onChange={(e) => setEdicao({ ...edicao, objetivo: e.target.value })} placeholder="Ex.: Construção de patrimônio" /></label><label className="text-sm font-semibold text-slate-700 dark:text-slate-200">Horizonte / prazo<select className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-cyan-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white" value={edicao.horizonte} onChange={(e) => setEdicao({ ...edicao, horizonte: e.target.value as typeof horizontes[number] })}>{horizontes.map((horizonte) => <option key={horizonte} value={horizonte}>{horizonte}</option>)}</select></label></div><Button className="mt-5" onClick={salvarAlteracoes} disabled={salvandoAlteracoes}><Save className="h-4 w-4" />{salvandoAlteracoes ? 'Salvando alterações...' : 'Salvar alterações'}</Button></Card><Card className="border-cyan-500/30 bg-cyan-500/5 p-6"><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-cyan-700 dark:text-cyan-300">Telegram</p><h2 className="mt-1 text-xl font-black text-slate-900 dark:text-white">Código de vinculação</h2>{codigoVinculacao ? <p className="mt-3 break-all font-mono text-2xl font-black tracking-wider text-cyan-700 dark:text-cyan-300">{codigoVinculacao}</p> : <p className="mt-2 text-sm text-slate-500">Gere um código para vincular sua conta ao bot.</p>}</div>{codigoVinculacao ? <Button onClick={copiar}><Copy className="h-4 w-4" />Copiar código</Button> : <Button onClick={gerarCodigo} disabled={gerandoCodigo}><KeyRound className="h-4 w-4" />{gerandoCodigo ? 'Gerando código...' : 'Gerar código de vinculação'}</Button>}</div></Card><Card><div className="flex items-start justify-between gap-4"><div><h2 className="font-bold text-slate-900 dark:text-white">Conexão Telegram</h2><p className="mt-1 text-sm text-slate-500">Status retornado pela configuração da sua conta.</p></div><Badge tone={telegramConectado ? 'green' : 'slate'}>{telegramConectado ? 'CONECTADO' : 'NÃO CONECTADO'}</Badge></div><dl className="mt-4 divide-y divide-slate-100 text-sm dark:divide-slate-800"><div className="flex justify-between gap-4 py-3"><dt className="text-slate-500">Chat ID</dt><dd className="font-semibold text-slate-800 dark:text-white">{chatId || 'Ainda não vinculado'}</dd></div><div className="flex justify-between gap-4 py-3"><dt className="text-slate-500">Username</dt><dd className="font-semibold text-slate-800 dark:text-white">{config.telegramUsername || 'Não informado'}</dd></div><div className="flex justify-between gap-4 py-3"><dt className="text-slate-500">Código de vinculação</dt><dd className="font-mono font-semibold text-slate-800 dark:text-white">{codigoVinculacao || 'Indisponível'}</dd></div></dl><p className="mt-5 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">Abra o bot no Telegram, envie <strong>/start</strong> e depois envie este código.</p></Card><Card><h2 className="font-bold text-slate-900 dark:text-white">Preferências de alerta</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{preferencias.map(([campo, titulo]) => <div key={campo} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm dark:bg-slate-800"><span className="font-semibold text-slate-800 dark:text-white">{titulo}</span><Badge tone={config[campo] ? 'green' : 'slate'}>{config[campo] ? 'ATIVO' : 'INATIVO'}</Badge></div>)}</div></Card></div>
}
