import { mockApi } from './mockApi'
import { auth } from './auth'
import { storage } from './storage'
import type { Configuracoes, DashboardResumo, Insight, Lancamento, Posicao, Usuario } from '../types'

export const APPS_SCRIPT_URL = import.meta.env.VITE_APPS_SCRIPT_URL?.trim() ?? ''
const usarMock = !APPS_SCRIPT_URL

type Registro = Record<string, unknown>
type RespostaApi<T> = { success: boolean; data: T | null; error: string | null }

class ErroApi extends Error {
  constructor(message: string, readonly sessaoInvalida = false) { super(message) }
}

const registro = (valor: unknown): Registro => valor && typeof valor === 'object' && !Array.isArray(valor) ? valor as Registro : {}
const valor = (dados: Registro, ...chaves: string[]) => chaves.map((chave) => dados[chave]).find((item) => item !== undefined && item !== null && item !== '')
const texto = (dados: Registro, ...chaves: string[]) => String(valor(dados, ...chaves) ?? '')
const numero = (dados: Registro, ...chaves: string[]) => {
  const bruto = valor(dados, ...chaves)
  if (typeof bruto === 'number') return bruto
  const textoNumero = String(bruto ?? '0').trim()
  const convertido = Number(textoNumero.includes(',') ? textoNumero.replace(/\./g, '').replace(',', '.') : textoNumero)
  return Number.isFinite(convertido) ? convertido : 0
}
const booleano = (dados: Registro, ...chaves: string[]) => {
  const bruto = valor(dados, ...chaves)
  return bruto === true || bruto === 1 || String(bruto).toLowerCase() === 'true' || String(bruto).toUpperCase() === 'SIM'
}
const lista = (dados: unknown) => {
  if (Array.isArray(dados)) return dados
  const objeto = registro(dados)
  const colecao = valor(objeto, 'items', 'ITEMS', 'lancamentos', 'LANCAMENTOS', 'carteira', 'CARTEIRA', 'insights', 'INSIGHTS')
  return Array.isArray(colecao) ? colecao : []
}

export function extrairMensagemErro(erro: unknown, padrao = 'Não foi possível concluir a operação.'): string {
  if (erro instanceof Error && erro.message) return erro.message
  if (typeof erro === 'string' && erro) return erro
  const dados = registro(erro)
  return texto(dados, 'error', 'message', 'mensagem') || padrao
}

function encerrarSessao() {
  auth.limparSessao()
  window.dispatchEvent(new Event('invest:session-expired'))
}

function erroDeSessao(mensagem: string) {
  return /sess[aã]o|token|expirad|n[aã]o autentic|unauthoriz/i.test(mensagem)
}

function exigirConfiguracao() {
  if (!usarMock && !APPS_SCRIPT_URL) throw new ErroApi('Configure VITE_APPS_SCRIPT_URL no arquivo .env antes de usar a API.')
}

async function post<T>(action: string, corpo: Registro = {}, incluirToken = true): Promise<T> {
  exigirConfiguracao()
  const token = incluirToken ? auth.getToken() : null
  if (incluirToken && !token) {
    encerrarSessao()
    throw new ErroApi('Sua sessão expirou. Entre novamente para continuar.', true)
  }
  const separador = APPS_SCRIPT_URL.includes('?') ? '&' : '?'
  let resposta: Response
  try {
    resposta = await fetch(`${APPS_SCRIPT_URL}${separador}action=${encodeURIComponent(action)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(incluirToken ? { ...corpo, token } : corpo),
    })
  } catch {
    throw new ErroApi('Não foi possível conectar à API. Verifique sua conexão e a URL do Apps Script.')
  }
  let retorno: RespostaApi<T>
  try {
    retorno = JSON.parse(await resposta.text()) as RespostaApi<T>
  } catch {
    throw new ErroApi('A API retornou uma resposta inválida. Verifique a publicação do Apps Script.')
  }
  if (!resposta.ok || !retorno?.success) {
    const mensagem = retorno?.error || 'A API não conseguiu concluir a operação.'
    const sessaoInvalida = erroDeSessao(mensagem)
    if (sessaoInvalida) encerrarSessao()
    throw new ErroApi(mensagem, sessaoInvalida)
  }
  return retorno.data as T
}

function normalizarUsuario(bruto: unknown): Usuario {
  const dados = registro(bruto)
  const perfil = texto(dados, 'perfilInvestidor', 'PERFIL_INVESTIDOR', 'PERFIL') || 'MODERADO'
  return {
    id: texto(dados, 'id', 'ID_USUARIO', 'ID', 'usuarioId') || 'usuario-atual',
    nome: texto(dados, 'nome', 'NOME', 'NOME_USUARIO') || 'Investidor',
    email: texto(dados, 'email', 'EMAIL') || '',
    perfil: 'USUARIO',
    perfilInvestidor: ['CONSERVADOR', 'MODERADO', 'ARROJADO'].includes(perfil.toUpperCase()) ? perfil.toUpperCase() as Usuario['perfilInvestidor'] : 'MODERADO',
    objetivo: texto(dados, 'objetivo', 'OBJETIVO') || 'Não informado',
    horizonte: texto(dados, 'horizonte', 'HORIZONTE') || 'Não informado',
    telegramConectado: booleano(dados, 'telegramConectado', 'TELEGRAM_CONECTADO'),
    telegramChatId: texto(dados, 'telegramChatId', 'TELEGRAM_CHAT_ID'),
    codigoVinculacao: texto(dados, 'codigoVinculacao', 'CODIGO_VINCULACAO') || undefined,
    CODIGO_VINCULACAO: texto(dados, 'CODIGO_VINCULACAO', 'codigoVinculacao') || undefined,
    ultimoAcesso: texto(dados, 'ultimoAcesso', 'ULTIMO_ACESSO') || new Date().toISOString(),
  }
}

function normalizarLancamento(bruto: unknown): Lancamento {
  const dados = registro(bruto)
  const quantidade = numero(dados, 'QUANTIDADE', 'quantidade')
  const preco = numero(dados, 'PRECO_UNITARIO', 'precoUnitario')
  const taxas = numero(dados, 'TAXAS', 'taxas')
  const total = numero(dados, 'VALOR_TOTAL', 'valorTotal') || quantidade * preco
  const tipoMovimento = texto(dados, 'TIPO_MOVIMENTO', 'tipoMovimento') as Lancamento['TIPO_MOVIMENTO']
  return {
    ID_LANCAMENTO: texto(dados, 'ID_LANCAMENTO', 'idLancamento', 'id'),
    DATA: texto(dados, 'DATA', 'data').slice(0, 10),
    ID_USUARIO: texto(dados, 'ID_USUARIO', 'idUsuario'),
    TIPO_MOVIMENTO: tipoMovimento,
    TICKER: texto(dados, 'TICKER', 'ticker'),
    NOME_ATIVO: texto(dados, 'NOME_ATIVO', 'nomeAtivo'),
    CATEGORIA: texto(dados, 'CATEGORIA', 'categoria') as Lancamento['CATEGORIA'],
    SETOR_SEGMENTO: texto(dados, 'SETOR_SEGMENTO', 'setorSegmento'),
    CORRETORA: texto(dados, 'CORRETORA', 'corretora'),
    QUANTIDADE: quantidade,
    PRECO_UNITARIO: preco,
    VALOR_TOTAL: total,
    TAXAS: taxas,
    VALOR_LIQUIDO: numero(dados, 'VALOR_LIQUIDO', 'valorLiquido') || (tipoMovimento === 'VENDA' ? total - taxas : total + taxas),
    OBSERVACAO: texto(dados, 'OBSERVACAO', 'observacao'),
    ORIGEM_LANCAMENTO: (texto(dados, 'ORIGEM_LANCAMENTO', 'origemLancamento') || 'APP') as Lancamento['ORIGEM_LANCAMENTO'],
    CRIADO_EM: texto(dados, 'CRIADO_EM', 'criadoEm'),
    ALTERADO_EM: texto(dados, 'ALTERADO_EM', 'alteradoEm'),
  }
}

function paraLancamentoApi(dados: Partial<Lancamento>): Registro {
  const normalizado = normalizarLancamento(dados)
  return {
    DATA: normalizado.DATA,
    TIPO_MOVIMENTO: normalizado.TIPO_MOVIMENTO,
    TICKER: normalizado.TICKER,
    NOME_ATIVO: normalizado.NOME_ATIVO,
    CATEGORIA: normalizado.CATEGORIA,
    SETOR_SEGMENTO: normalizado.SETOR_SEGMENTO,
    CORRETORA: normalizado.CORRETORA,
    QUANTIDADE: normalizado.QUANTIDADE,
    PRECO_UNITARIO: normalizado.PRECO_UNITARIO,
    TAXAS: normalizado.TAXAS,
    OBSERVACAO: normalizado.OBSERVACAO,
    ORIGEM_LANCAMENTO: normalizado.ORIGEM_LANCAMENTO || 'APP',
  }
}

function normalizarPosicao(bruto: unknown): Posicao {
  const dados = registro(bruto)
  return {
    ticker: texto(dados, 'ticker', 'TICKER'), nomeAtivo: texto(dados, 'nomeAtivo', 'NOME_ATIVO'), categoria: texto(dados, 'categoria', 'CATEGORIA') as Posicao['categoria'], setorSegmento: texto(dados, 'setorSegmento', 'SETOR_SEGMENTO'), corretoraPrincipal: texto(dados, 'corretoraPrincipal', 'CORRETORA_PRINCIPAL', 'CORRETORA'), quantidadeTotal: numero(dados, 'quantidadeTotal', 'QUANTIDADE_TOTAL'), precoMedio: numero(dados, 'precoMedio', 'PRECO_MEDIO'), valorInvestido: numero(dados, 'valorInvestido', 'VALOR_INVESTIDO'), cotacaoAtual: numero(dados, 'cotacaoAtual', 'COTACAO_ATUAL', 'PRECO_ATUAL'), valorAtual: numero(dados, 'valorAtual', 'VALOR_ATUAL'), lucroPrejuizo: numero(dados, 'lucroPrejuizo', 'LUCRO_PREJUIZO'), rentabilidade: numero(dados, 'rentabilidade', 'RENTABILIDADE'), proventosRecebidos: numero(dados, 'proventosRecebidos', 'PROVENTOS_RECEBIDOS'), pesoCarteira: numero(dados, 'pesoCarteira', 'PESO_CARTEIRA'),
  }
}

function normalizarDashboard(bruto: unknown): DashboardResumo | null {
  if (!bruto) return null
  const dados = registro(bruto)
  if (!Object.keys(dados).length) return null
  const posicao = (campo: string, campoApi: string) => { const item = valor(dados, campo, campoApi); return item ? normalizarPosicao(item) : undefined }
  return {
    patrimonioTotal: numero(dados, 'patrimonioTotal', 'PATRIMONIO_TOTAL', 'PATRIMONIO'), totalInvestido: numero(dados, 'totalInvestido', 'TOTAL_INVESTIDO'), valorAtualCarteira: numero(dados, 'valorAtualCarteira', 'VALOR_ATUAL_CARTEIRA', 'PATRIMONIO_TOTAL'), lucroPrejuizoTotal: numero(dados, 'lucroPrejuizoTotal', 'LUCRO_PREJUIZO_TOTAL', 'LUCRO_PREJUIZO'), rentabilidadeTotal: numero(dados, 'rentabilidadeTotal', 'RENTABILIDADE_TOTAL', 'RENTABILIDADE'), dividendosRecebidos: numero(dados, 'dividendosRecebidos', 'DIVIDENDOS_RECEBIDOS', 'TOTAL_PROVENTOS'), dividendosMes: numero(dados, 'dividendosMes', 'DIVIDENDOS_MES'), yieldOnCost: numero(dados, 'yieldOnCost', 'YIELD_ON_COST'), totalAtivos: numero(dados, 'totalAtivos', 'TOTAL_ATIVOS'), totalCotasAcoes: numero(dados, 'totalCotasAcoes', 'TOTAL_COTAS_ACOES'), totalComprado: numero(dados, 'totalComprado', 'TOTAL_COMPRADO'), totalVendido: numero(dados, 'totalVendido', 'TOTAL_VENDIDO'), melhorAtivo: posicao('melhorAtivo', 'MELHOR_ATIVO'), piorAtivo: posicao('piorAtivo', 'PIOR_ATIVO'), maiorPosicao: posicao('maiorPosicao', 'MAIOR_POSICAO'), riscoConcentracao: texto(dados, 'riscoConcentracao', 'RISCO_CONCENTRACAO') || null,
  }
}

function normalizarInsight(bruto: unknown): Insight {
  const dados = registro(bruto)
  return { id: texto(dados, 'id', 'ID_INSIGHT'), titulo: texto(dados, 'titulo', 'TITULO'), descricao: texto(dados, 'descricao', 'DESCRICAO'), importancia: (texto(dados, 'importancia', 'IMPORTANCIA') || 'MEDIA') as Insight['importancia'], tipo: (texto(dados, 'tipo', 'TIPO') || 'MERCADO') as Insight['tipo'], ticker: texto(dados, 'ticker', 'TICKER') || undefined, dataHora: texto(dados, 'dataHora', 'DATA_HORA', 'DATA') || new Date().toISOString(), origemDados: texto(dados, 'origemDados', 'ORIGEM_DADOS') || 'Google Sheets', lido: booleano(dados, 'lido', 'LIDO') }
}

function normalizarConfiguracoes(bruto: unknown): Configuracoes {
  const resposta = registro(bruto)
  const usuario = registro(valor(resposta, 'usuario', 'USUARIO'))
  const dados = { ...resposta, ...usuario }
  const telegramChatId = texto(dados, 'telegramChatId', 'TELEGRAM_CHAT_ID')
  return { nome: texto(dados, 'nome', 'NOME') || undefined, email: texto(dados, 'email', 'EMAIL') || undefined, perfilInvestidor: texto(dados, 'perfilInvestidor', 'PERFIL_INVESTIDOR') || undefined, objetivo: texto(dados, 'objetivo', 'OBJETIVO') || undefined, horizonte: texto(dados, 'horizonte', 'HORIZONTE') || undefined, telegramConectado: Boolean(telegramChatId) || booleano(dados, 'telegramConectado', 'TELEGRAM_CONECTADO'), telegramChatId, telegramUsername: texto(dados, 'telegramUsername', 'TELEGRAM_USERNAME') || undefined, codigoVinculacao: texto(dados, 'codigoVinculacao', 'CODIGO_VINCULACAO'), diasInsights: texto(dados, 'diasInsights', 'DIAS_INSIGHTS') || 'Terça e sexta-feira', horarioInsights: texto(dados, 'horarioInsights', 'HORARIO_INSIGHTS') || '08:00', alertaPreco: booleano(dados, 'alertaPreco', 'ALERTA_PRECO'), alertaVariacaoDiaria: booleano(dados, 'alertaVariacaoDiaria', 'ALERTA_VARIACAO_DIARIA'), alertaDividendos: booleano(dados, 'alertaDividendos', 'ALERTA_DIVIDENDOS'), alertaConcentracao: booleano(dados, 'alertaConcentracao', 'ALERTA_CONCENTRACAO'), resumoDiario: booleano(dados, 'resumoDiario', 'RESUMO_DIARIO'), resumoSemanal: booleano(dados, 'resumoSemanal', 'RESUMO_SEMANAL') }
}

const avisarAtualizacao = () => window.dispatchEvent(new Event('invest:lancamentos-updated'))

export const api = {
  modoMock: usarMock,
  avisoConfiguracao: !APPS_SCRIPT_URL && import.meta.env.DEV ? 'Configure VITE_APPS_SCRIPT_URL no arquivo .env. Enquanto isso, o app usa dados mockados locais.' : null,
  getToken: () => auth.getToken(),
  isAuthenticated: () => auth.isAuthenticated(),
  getUsuario: () => auth.getUsuario(),
  async login(email: string, senha: string): Promise<Usuario> {
    const retorno = usarMock ? await mockApi.login(email, senha) : await post<unknown>('login', { email, senha }, false)
    const dados = registro(retorno)
    const token = texto(dados, 'token', 'TOKEN', 'sessionToken')
    const usuario = normalizarUsuario(valor(dados, 'usuario', 'USUARIO', 'user') ?? dados)
    if (!token) throw new ErroApi('A API não retornou um token de sessão válido.')
    storage.setToken(token)
    storage.setUsuario(usuario)
    return usuario
  },
  logout() { auth.limparSessao() },
  async listarLancamentos(): Promise<Lancamento[]> {
    const retorno = usarMock ? await mockApi.listarLancamentos() : await post<unknown>('listarLancamentos')
    return lista(retorno).map(normalizarLancamento)
  },
  async criarLancamento(lancamento: Omit<Lancamento, 'ID_LANCAMENTO' | 'ID_USUARIO' | 'CRIADO_EM' | 'ALTERADO_EM'>): Promise<Lancamento> {
    const retorno = usarMock ? await mockApi.criarLancamento(lancamento) : await post<unknown>('criarLancamento', paraLancamentoApi({ ...lancamento, ORIGEM_LANCAMENTO: 'APP' }))
    avisarAtualizacao()
    return normalizarLancamento(retorno)
  },
  async editarLancamento(idLancamento: string, dados: Partial<Lancamento>): Promise<Lancamento> {
    const retorno = usarMock ? await mockApi.editarLancamento(idLancamento, dados) : await post<unknown>('editarLancamento', { ID_LANCAMENTO: idLancamento, ...paraLancamentoApi(dados) })
    avisarAtualizacao()
    return normalizarLancamento(retorno)
  },
  async excluirLancamento(idLancamento: string): Promise<void> {
    if (usarMock) await mockApi.excluirLancamento(idLancamento)
    else await post<unknown>('excluirLancamento', { ID_LANCAMENTO: idLancamento })
    avisarAtualizacao()
  },
  async buscarDashboard(): Promise<DashboardResumo | null> {
    return usarMock ? mockApi.buscarDashboard() : normalizarDashboard(await post<unknown>('dashboard'))
  },
  async buscarCarteira(): Promise<Posicao[]> {
    const retorno = usarMock ? await mockApi.buscarCarteira() : await post<unknown>('carteira')
    return lista(retorno).map(normalizarPosicao)
  },
  async buscarInsights(): Promise<Insight[]> {
    const retorno = usarMock ? await mockApi.buscarInsights() : await post<unknown>('insights')
    return lista(retorno).map(normalizarInsight)
  },
  async buscarConfiguracoes(): Promise<Configuracoes> {
    const retorno = usarMock ? await mockApi.buscarConfiguracoes() : await post<unknown>('configuracoes')
    return normalizarConfiguracoes(retorno)
  },
  async gerarCodigoVinculacao(): Promise<Configuracoes> {
    if (usarMock) throw new ErroApi('Configure VITE_APPS_SCRIPT_URL para gerar um código de vinculação.')
    return normalizarConfiguracoes(await post<unknown>('gerarCodigoVinculacao'))
  },
  async atualizarConfiguracoesUsuario(dados: { PERFIL_INVESTIDOR: string; OBJETIVO: string; HORIZONTE: string }): Promise<Configuracoes> {
    const payload = { PERFIL_INVESTIDOR: dados.PERFIL_INVESTIDOR, OBJETIVO: dados.OBJETIVO, HORIZONTE: dados.HORIZONTE }
    const retorno = usarMock ? await mockApi.atualizarConfiguracoesUsuario(payload) : await post<unknown>('atualizarConfiguracoesUsuario', payload)
    return normalizarConfiguracoes(retorno)
  },
}
