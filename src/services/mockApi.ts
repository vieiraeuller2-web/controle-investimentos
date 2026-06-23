import { cotacoesMock } from '../data/mockData'
import type { Configuracoes, DashboardResumo, Insight, Lancamento, Posicao, Usuario } from '../types'
import { calcularDashboard, calcularPosicoes } from '../utils/calculations'
import { storage } from './storage'

const aguardar = <T,>(valor: T, ms = 180): Promise<T> => new Promise((resolve) => setTimeout(() => resolve(valor), ms))
const usuarioAtual = (): Usuario => {
  const usuario = storage.getUsuario()
  if (!usuario) throw new Error('Sua sessão expirou. Entre novamente para continuar.')
  return usuario
}

export const mockApi = {
  async login(email: string, senha: string) {
    const usuario = storage.getUsuariosMock().find((item) => item.email.toLowerCase() === email.toLowerCase().trim() && item.senha === senha)
    if (!usuario) throw new Error('E-mail ou senha inválidos. Use o acesso de demonstração informado.')
    const atualizado = { ...usuario, ultimoAcesso: new Date().toISOString() }
    storage.setUsuariosMock(storage.getUsuariosMock().map((item) => item.id === usuario.id ? atualizado : item))
    return aguardar({ token: `mock-${atualizado.id}`, usuario: atualizado })
  },
  async listarLancamentos(): Promise<Lancamento[]> {
    const usuario = usuarioAtual()
    return aguardar(storage.getLancamentosMock().filter((item) => item.ID_USUARIO === usuario.id).sort((a, b) => b.DATA.localeCompare(a.DATA)))
  },
  async criarLancamento(dados: Omit<Lancamento, 'ID_LANCAMENTO' | 'ID_USUARIO' | 'CRIADO_EM' | 'ALTERADO_EM'>) {
    const usuario = usuarioAtual()
    const agora = new Date().toISOString()
    const novo: Lancamento = { ...dados, ID_LANCAMENTO: `LAN-${crypto.randomUUID().slice(0, 8).toUpperCase()}`, ID_USUARIO: usuario.id, CRIADO_EM: agora, ALTERADO_EM: agora }
    storage.setLancamentosMock([novo, ...storage.getLancamentosMock()])
    return aguardar(novo)
  },
  async editarLancamento(id: string, dados: Partial<Lancamento>) {
    const usuario = usuarioAtual()
    let encontrado: Lancamento | null = null
    const lista = storage.getLancamentosMock().map((item) => {
      if (item.ID_LANCAMENTO !== id || item.ID_USUARIO !== usuario.id) return item
      const atualizado: Lancamento = { ...item, ...dados, ID_LANCAMENTO: item.ID_LANCAMENTO, ID_USUARIO: item.ID_USUARIO, ALTERADO_EM: new Date().toISOString() }
      encontrado = atualizado
      return atualizado
    })
    if (!encontrado) throw new Error('Lançamento não encontrado.')
    storage.setLancamentosMock(lista)
    return aguardar(encontrado)
  },
  async excluirLancamento(id: string) {
    const usuario = usuarioAtual()
    const antes = storage.getLancamentosMock()
    const depois = antes.filter((item) => !(item.ID_LANCAMENTO === id && item.ID_USUARIO === usuario.id))
    if (antes.length === depois.length) throw new Error('Lançamento não encontrado.')
    storage.setLancamentosMock(depois)
    return aguardar(undefined)
  },
  async buscarCarteira(): Promise<Posicao[]> {
    const usuario = usuarioAtual()
    return aguardar(calcularPosicoes(storage.getLancamentosMock().filter((item) => item.ID_USUARIO === usuario.id), cotacoesMock))
  },
  async buscarDashboard(): Promise<DashboardResumo> {
    const usuario = usuarioAtual()
    const lancamentos = storage.getLancamentosMock().filter((item) => item.ID_USUARIO === usuario.id)
    return aguardar(calcularDashboard(lancamentos, calcularPosicoes(lancamentos, cotacoesMock)))
  },
  async buscarInsights(): Promise<Insight[]> { usuarioAtual(); return aguardar(storage.getInsightsMock()) },
  async buscarConfiguracoes(): Promise<Configuracoes> { return aguardar(storage.getConfiguracoesMock(usuarioAtual().id)) },
  async atualizarConfiguracoesUsuario(dados: { PERFIL_INVESTIDOR: string; OBJETIVO: string; HORIZONTE: string }): Promise<Configuracoes> {
    const usuario = usuarioAtual()
    const configuracoes = { ...storage.getConfiguracoesMock(usuario.id), perfilInvestidor: dados.PERFIL_INVESTIDOR, objetivo: dados.OBJETIVO, horizonte: dados.HORIZONTE }
    storage.setConfiguracoesMock(usuario.id, configuracoes)
    return aguardar(configuracoes)
  },
}
