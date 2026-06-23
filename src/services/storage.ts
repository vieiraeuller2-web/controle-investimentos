import { configuracoesMock, insightsMock, lancamentosMock, usuariosMock } from '../data/mockData'
import type { Configuracoes, Insight, Lancamento, Usuario } from '../types'

const chaves = {
  token: 'invest_token',
  usuario: 'invest_usuario',
  usuariosMock: 'invest_mock_usuarios',
  lancamentosMock: 'invest_mock_lancamentos',
  insightsMock: 'invest_mock_insights',
  configuracoesMock: 'invest_mock_configuracoes',
  tema: 'invest_tema',
}

const usarMock = !import.meta.env.VITE_APPS_SCRIPT_URL?.trim()

const copiar = <T,>(valor: T): T => JSON.parse(JSON.stringify(valor)) as T
function ler<T>(chave: string, padrao: T): T {
  try {
    const salvo = localStorage.getItem(chave)
    return salvo ? JSON.parse(salvo) as T : copiar(padrao)
  } catch {
    return copiar(padrao)
  }
}
const gravar = <T,>(chave: string, valor: T) => localStorage.setItem(chave, JSON.stringify(valor))

export function inicializarStorage() {
  if (!usarMock) return
  if (!localStorage.getItem(chaves.usuariosMock)) gravar(chaves.usuariosMock, usuariosMock)
  if (!localStorage.getItem(chaves.lancamentosMock)) gravar(chaves.lancamentosMock, lancamentosMock)
  if (!localStorage.getItem(chaves.insightsMock)) gravar(chaves.insightsMock, insightsMock)
  if (!localStorage.getItem(chaves.configuracoesMock)) gravar(chaves.configuracoesMock, { 'usr-investidor': configuracoesMock })
}

export const storage = {
  getToken: () => localStorage.getItem(chaves.token),
  setToken: (token: string) => localStorage.setItem(chaves.token, token),
  getUsuario: () => ler<Usuario | null>(chaves.usuario, null),
  setUsuario: (usuario: Usuario) => gravar(chaves.usuario, usuario),
  limparAutenticacao: () => { localStorage.removeItem(chaves.token); localStorage.removeItem(chaves.usuario) },
  getUsuariosMock: () => ler<Usuario[]>(chaves.usuariosMock, usuariosMock),
  setUsuariosMock: (dados: Usuario[]) => gravar(chaves.usuariosMock, dados),
  getLancamentosMock: () => ler<Lancamento[]>(chaves.lancamentosMock, lancamentosMock),
  setLancamentosMock: (dados: Lancamento[]) => gravar(chaves.lancamentosMock, dados),
  getInsightsMock: () => ler<Insight[]>(chaves.insightsMock, insightsMock),
  setInsightsMock: (dados: Insight[]) => gravar(chaves.insightsMock, dados),
  getConfiguracoesMock: (usuarioId: string) => {
    const todos = ler<Record<string, Configuracoes>>(chaves.configuracoesMock, { 'usr-investidor': configuracoesMock })
    return todos[usuarioId] ?? copiar(configuracoesMock)
  },
  setConfiguracoesMock: (usuarioId: string, dados: Configuracoes) => {
    const todos = ler<Record<string, Configuracoes>>(chaves.configuracoesMock, {})
    gravar(chaves.configuracoesMock, { ...todos, [usuarioId]: dados })
  },
  getTema: () => localStorage.getItem(chaves.tema) ?? 'dark',
  setTema: (tema: 'light' | 'dark') => localStorage.setItem(chaves.tema, tema),
}
