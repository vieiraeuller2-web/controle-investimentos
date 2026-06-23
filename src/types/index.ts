export type PerfilUsuario = 'USUARIO'
export type CategoriaAtivo =
  | 'AÇÃO'
  | 'FII'
  | 'ETF'
  | 'BDR'
  | 'TESOURO_DIRETO'
  | 'RENDA_FIXA'
  | 'FUNDO'
  | 'CRIPTO'
  | 'CAIXA'
  | 'OUTROS'
export type TipoMovimento =
  | 'COMPRA'
  | 'VENDA'
  | 'DIVIDENDO'
  | 'JCP'
  | 'RENDIMENTO_FII'
  | 'APORTE'
  | 'RESGATE'
  | 'TAXA'
  | 'BONIFICACAO'
  | 'DESDOBRAMENTO'
  | 'AGRUPAMENTO'
export type OrigemLancamento = 'APP' | 'TELEGRAM' | 'IMPORTACAO'
export type ImportanciaInsight = 'BAIXA' | 'MEDIA' | 'ALTA' | 'CRITICA'

export interface Usuario {
  id: string
  nome: string
  email: string
  senha?: string
  perfil: PerfilUsuario
  perfilInvestidor: 'CONSERVADOR' | 'MODERADO' | 'ARROJADO'
  objetivo: string
  horizonte: string
  telegramConectado: boolean
  telegramChatId?: string
  codigoVinculacao?: string
  CODIGO_VINCULACAO?: string
  ultimoAcesso: string
}

export interface Ativo {
  ticker: string
  nome: string
  categoria: CategoriaAtivo
  setorSegmento: string
  cotacaoAtual: number
}

export interface Lancamento {
  ID_LANCAMENTO: string
  DATA: string
  ID_USUARIO: string
  TIPO_MOVIMENTO: TipoMovimento
  TICKER: string
  NOME_ATIVO: string
  CATEGORIA: CategoriaAtivo
  SETOR_SEGMENTO: string
  CORRETORA: string
  QUANTIDADE: number
  PRECO_UNITARIO: number
  VALOR_TOTAL: number
  TAXAS: number
  VALOR_LIQUIDO: number
  OBSERVACAO: string
  ORIGEM_LANCAMENTO: OrigemLancamento
  CRIADO_EM: string
  ALTERADO_EM: string
}

export interface Posicao {
  ticker: string
  nomeAtivo: string
  categoria: CategoriaAtivo
  setorSegmento: string
  corretoraPrincipal: string
  quantidadeTotal: number
  precoMedio: number
  valorInvestido: number
  cotacaoAtual: number
  valorAtual: number
  lucroPrejuizo: number
  rentabilidade: number
  proventosRecebidos: number
  pesoCarteira: number
}

export interface Cotacao {
  ticker: string
  preco: number
  variacaoDia: number
  atualizadoEm: string
  fonte: string
}

export interface Insight {
  id: string
  titulo: string
  descricao: string
  importancia: ImportanciaInsight
  tipo: 'CONCENTRACAO' | 'MERCADO' | 'REBALANCEAMENTO' | 'OPORTUNIDADE' | 'RISCO' | 'PROVENTOS'
  ticker?: string
  dataHora: string
  origemDados: string
  lido: boolean
}

export interface DashboardResumo {
  patrimonioTotal: number
  totalInvestido: number
  valorAtualCarteira: number
  lucroPrejuizoTotal: number
  rentabilidadeTotal: number
  dividendosRecebidos: number
  dividendosMes: number
  yieldOnCost: number
  totalAtivos: number
  totalCotasAcoes: number
  totalComprado: number
  totalVendido: number
  melhorAtivo?: Posicao
  piorAtivo?: Posicao
  maiorPosicao?: Posicao
  riscoConcentracao: string | null
}

export interface ConfigAlerta {
  alertaPreco: boolean
  alertaVariacaoDiaria: boolean
  alertaDividendos: boolean
  alertaConcentracao: boolean
  resumoDiario: boolean
  resumoSemanal: boolean
}

export interface Configuracoes extends ConfigAlerta {
  nome?: string
  email?: string
  perfilInvestidor?: string
  objetivo?: string
  horizonte?: string
  telegramConectado: boolean
  telegramChatId: string
  telegramUsername?: string
  codigoVinculacao: string
  diasInsights: string
  horarioInsights: string
}
