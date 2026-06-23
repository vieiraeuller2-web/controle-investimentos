import type { Ativo, Configuracoes, Insight, Lancamento, Usuario } from '../types'

export const usuariosMock: Usuario[] = [
  { id: 'usr-investidor', nome: 'Lucas Investidor', email: 'cliente@demo.com', senha: '123456', perfil: 'USUARIO', perfilInvestidor: 'MODERADO', objetivo: 'Construção de patrimônio e geração de renda passiva', horizonte: 'Longo prazo (acima de 5 anos)', telegramConectado: true, telegramChatId: '4412751', ultimoAcesso: '2026-06-21T20:15:00.000Z' },
]

export const ativosMock: Ativo[] = [
  { ticker: 'HGLG11', nome: 'CSHG Logística', categoria: 'FII', setorSegmento: 'Logística', cotacaoAtual: 162.8 },
  { ticker: 'LUQQ3', nome: 'Luqq Participações', categoria: 'AÇÃO', setorSegmento: 'Consumo', cotacaoAtual: 13.45 },
  { ticker: 'KNCR11', nome: 'Kinea Rendimentos', categoria: 'FII', setorSegmento: 'Papel', cotacaoAtual: 108.4 },
  { ticker: 'PETR4', nome: 'Petrobras PN', categoria: 'AÇÃO', setorSegmento: 'Petróleo e Gás', cotacaoAtual: 35.72 },
  { ticker: 'VGIP11', nome: 'Valora CRI Índice de Preço', categoria: 'FII', setorSegmento: 'Papel', cotacaoAtual: 83.65 },
  { ticker: 'HGRU11', nome: 'Pátria Renda Urbana', categoria: 'FII', setorSegmento: 'Renda Urbana', cotacaoAtual: 124.1 },
  { ticker: 'HGCR11', nome: 'Pátria CRI', categoria: 'FII', setorSegmento: 'Papel', cotacaoAtual: 98.25 },
  { ticker: 'HSML11', nome: 'HSI Malls', categoria: 'FII', setorSegmento: 'Shoppings', cotacaoAtual: 86.15 },
  { ticker: 'XPML11', nome: 'XP Malls', categoria: 'FII', setorSegmento: 'Shoppings', cotacaoAtual: 111.2 },
  { ticker: 'BBAS3', nome: 'Banco do Brasil ON', categoria: 'AÇÃO', setorSegmento: 'Financeiro', cotacaoAtual: 28.9 },
  { ticker: 'MXRF11', nome: 'Maxi Renda', categoria: 'FII', setorSegmento: 'Papel', cotacaoAtual: 9.76 },
  { ticker: 'TESOURO_SELIC', nome: 'Tesouro Selic 2029', categoria: 'TESOURO_DIRETO', setorSegmento: 'Tesouro Direto', cotacaoAtual: 135.3 },
  { ticker: 'CDB_DEMO', nome: 'CDB Banco Demo', categoria: 'RENDA_FIXA', setorSegmento: 'Bancário', cotacaoAtual: 108.9 },
]

export const cotacoesMock = Object.fromEntries(ativosMock.map((ativo) => [ativo.ticker, ativo.cotacaoAtual]))
const porTicker = Object.fromEntries(ativosMock.map((ativo) => [ativo.ticker, ativo]))
let sequencia = 1
function movimento(data: string, tipo: Lancamento['TIPO_MOVIMENTO'], ticker: string, quantidade: number, preco: number, taxas: number, corretora: string, usuario = 'usr-investidor'): Lancamento {
  const ativo = porTicker[ticker]
  const valorTotal = quantidade ? quantidade * preco : preco
  const liquido = tipo === 'VENDA' ? valorTotal - taxas : valorTotal + (['COMPRA', 'TAXA'].includes(tipo) ? taxas : 0)
  return {
    ID_LANCAMENTO: `LAN-${String(sequencia++).padStart(3, '0')}`,
    DATA: data,
    ID_USUARIO: usuario,
    TIPO_MOVIMENTO: tipo,
    TICKER: ticker,
    NOME_ATIVO: ativo.nome,
    CATEGORIA: ativo.categoria,
    SETOR_SEGMENTO: ativo.setorSegmento,
    CORRETORA: corretora,
    QUANTIDADE: quantidade,
    PRECO_UNITARIO: preco,
    VALOR_TOTAL: valorTotal,
    TAXAS: taxas,
    VALOR_LIQUIDO: liquido,
    OBSERVACAO: tipo === 'COMPRA' ? 'Aporte programado' : tipo === 'VENDA' ? 'Ajuste de posição' : 'Lançamento importado',
    ORIGEM_LANCAMENTO: sequencia % 5 === 0 ? 'TELEGRAM' : sequencia % 3 === 0 ? 'IMPORTACAO' : 'APP',
    CRIADO_EM: `${data}T12:00:00.000Z`,
    ALTERADO_EM: `${data}T12:00:00.000Z`,
  }
}

export const lancamentosMock: Lancamento[] = [
  movimento('2024-01-12', 'COMPRA', 'HGLG11', 8, 154.2, 2.5, 'XP', 'usr-investidor'),
  movimento('2024-01-25', 'COMPRA', 'PETR4', 30, 31.8, 1.2, 'Rico', 'usr-investidor'),
  movimento('2024-02-08', 'COMPRA', 'KNCR11', 12, 101.4, 2.1, 'Nubank', 'usr-investidor'),
  movimento('2024-02-20', 'COMPRA', 'BBAS3', 25, 25.6, 1.1, 'Inter', 'usr-investidor'),
  movimento('2024-03-05', 'RENDIMENTO_FII', 'HGLG11', 0, 8.8, 0, 'XP', 'usr-investidor'),
  movimento('2024-03-12', 'DIVIDENDO', 'PETR4', 0, 16.4, 0, 'Rico', 'usr-investidor'),
  movimento('2024-03-28', 'COMPRA', 'MXRF11', 100, 10.24, 2.5, 'Nubank', 'usr-investidor'),
  movimento('2024-04-16', 'COMPRA', 'TESOURO_SELIC', 10, 124.6, 0, 'Inter', 'usr-investidor'),
  movimento('2024-05-03', 'COMPRA', 'VGIP11', 14, 80.3, 1.9, 'XP', 'usr-investidor'),
  movimento('2024-05-24', 'RENDIMENTO_FII', 'KNCR11', 0, 12.72, 0, 'Nubank', 'usr-investidor'),
  movimento('2024-06-11', 'COMPRA', 'HGRU11', 9, 115.4, 1.8, 'Rico', 'usr-investidor'),
  movimento('2024-06-27', 'JCP', 'BBAS3', 0, 10.25, 0, 'Inter', 'usr-investidor'),
  movimento('2024-07-09', 'COMPRA', 'CDB_DEMO', 15, 100, 0, 'Nubank', 'usr-investidor'),
  movimento('2024-07-22', 'COMPRA', 'HSML11', 10, 80.7, 1.5, 'XP', 'usr-investidor'),
  movimento('2024-08-08', 'RENDIMENTO_FII', 'MXRF11', 0, 10.2, 0, 'Nubank', 'usr-investidor'),
  movimento('2024-08-21', 'COMPRA', 'XPML11', 8, 103.3, 1.7, 'Rico', 'usr-investidor'),
  movimento('2024-09-04', 'COMPRA', 'HGCR11', 11, 93.8, 1.6, 'Inter', 'usr-investidor'),
  movimento('2024-09-18', 'DIVIDENDO', 'PETR4', 0, 18.3, 0, 'Rico', 'usr-investidor'),
  movimento('2024-10-07', 'VENDA', 'PETR4', 8, 37.2, 1.2, 'Rico', 'usr-investidor'),
  movimento('2024-10-25', 'RENDIMENTO_FII', 'HGRU11', 0, 9.36, 0, 'Rico', 'usr-investidor'),
  movimento('2024-11-14', 'COMPRA', 'LUQQ3', 50, 11.9, 1.4, 'Inter', 'usr-investidor'),
  movimento('2024-12-19', 'RENDIMENTO_FII', 'XPML11', 0, 7.2, 0, 'Rico', 'usr-investidor'),
  movimento('2025-01-15', 'COMPRA', 'HGLG11', 6, 157.8, 2.1, 'XP'),
  movimento('2025-02-10', 'COMPRA', 'PETR4', 20, 33.9, 1.2, 'Nubank'),
  movimento('2025-02-28', 'RENDIMENTO_FII', 'VGIP11', 0, 11.62, 0, 'XP'),
  movimento('2025-03-13', 'COMPRA', 'KNCR11', 10, 105.6, 1.8, 'Nubank'),
  movimento('2025-04-02', 'RENDIMENTO_FII', 'HGCR11', 0, 10.01, 0, 'Inter'),
  movimento('2025-04-24', 'COMPRA', 'BBAS3', 20, 26.4, 1.1, 'Inter'),
  movimento('2025-05-16', 'VENDA', 'LUQQ3', 10, 14.2, 1.1, 'Inter'),
  movimento('2025-06-05', 'DIVIDENDO', 'BBAS3', 0, 14.62, 0, 'Inter'),
  movimento('2025-07-18', 'COMPRA', 'TESOURO_SELIC', 8, 129.2, 0, 'Inter'),
  movimento('2025-08-12', 'RENDIMENTO_FII', 'HSML11', 0, 8.3, 0, 'XP'),
  movimento('2025-09-09', 'COMPRA', 'MXRF11', 80, 9.94, 2, 'Nubank'),
  movimento('2025-10-23', 'RENDIMENTO_FII', 'HGLG11', 0, 10.64, 0, 'XP'),
  movimento('2025-11-11', 'COMPRA', 'CDB_DEMO', 12, 102.5, 0, 'Nubank'),
  movimento('2025-12-16', 'RENDIMENTO_FII', 'KNCR11', 0, 13.82, 0, 'Nubank'),
  movimento('2026-01-14', 'COMPRA', 'XPML11', 6, 107.5, 1.5, 'Rico'),
  movimento('2026-02-20', 'DIVIDENDO', 'PETR4', 0, 22.1, 0, 'Nubank'),
  movimento('2026-03-18', 'COMPRA', 'HGRU11', 5, 121.3, 1.4, 'Rico'),
  movimento('2026-04-08', 'RENDIMENTO_FII', 'MXRF11', 0, 15.3, 0, 'Nubank'),
  movimento('2026-05-07', 'VENDA', 'BBAS3', 10, 29.4, 1.1, 'Inter'),
  movimento('2026-05-28', 'RENDIMENTO_FII', 'VGIP11', 0, 12.23, 0, 'XP'),
  movimento('2026-06-04', 'DIVIDENDO', 'BBAS3', 0, 16.8, 0, 'Inter'),
  movimento('2026-06-18', 'RENDIMENTO_FII', 'HGLG11', 0, 11.2, 0, 'XP'),
  movimento('2025-10-11', 'COMPRA', 'PETR4', 15, 34.4, 1.2, 'XP'),
  movimento('2025-12-08', 'COMPRA', 'HGLG11', 10, 159.2, 1.9, 'XP'),
  movimento('2026-03-11', 'RENDIMENTO_FII', 'HGLG11', 0, 12.4, 0, 'XP'),
  movimento('2026-04-22', 'COMPRA', 'TESOURO_SELIC', 10, 132.6, 0, 'Inter'),
  movimento('2025-04-10', 'COMPRA', 'MXRF11', 50, 10.1, 1, 'Nubank'),
]

export const insightsMock: Insight[] = [
  { id: 'ins-1', titulo: 'Concentração em renda variável', descricao: 'Ponto de atenção: a exposição combinada em FIIs de papel merece comparação com sua estratégia e adequação ao perfil.', importancia: 'ALTA', tipo: 'CONCENTRACAO', dataHora: '2026-06-22T08:30:00.000Z', origemDados: 'Cálculo da carteira', lido: false },
  { id: 'ins-2', titulo: 'Variação relevante em PETR4', descricao: 'O ativo apresentou oscilação recente. Use o cenário como sugestão de estudo, considerando fundamentos e horizonte de investimento.', importancia: 'MEDIA', tipo: 'MERCADO', ticker: 'PETR4', dataHora: '2026-06-21T17:15:00.000Z', origemDados: 'Cotações mockadas', lido: false },
  { id: 'ins-3', titulo: 'Rebalanceamento em observação', descricao: 'Uma comparação entre peso atual e alocação-alvo pode ajudar a identificar desvios sem caracterizar recomendação individual.', importancia: 'MEDIA', tipo: 'REBALANCEAMENTO', dataHora: '2026-06-20T09:00:00.000Z', origemDados: 'Motor de alocação', lido: false },
  { id: 'ins-4', titulo: 'Proventos recebidos no mês', descricao: 'Foram identificados novos proventos em junho. Acompanhe a recorrência e o impacto no seu yield on cost.', importancia: 'BAIXA', tipo: 'PROVENTOS', ticker: 'HGLG11', dataHora: '2026-06-18T13:00:00.000Z', origemDados: 'Lançamentos', lido: true },
  { id: 'ins-5', titulo: 'Risco por categoria', descricao: 'Cenário de atenção: avalie se uma única categoria está acima do limite de risco que você definiu para a carteira.', importancia: 'CRITICA', tipo: 'RISCO', dataHora: '2026-06-17T10:20:00.000Z', origemDados: 'Matriz de risco', lido: false },
  { id: 'ins-6', titulo: 'Agenda de estudos', descricao: 'Sugestão de estudo: acompanhe indicadores de inflação e seus possíveis reflexos nos ativos de renda fixa.', importancia: 'BAIXA', tipo: 'OPORTUNIDADE', dataHora: '2026-06-16T14:10:00.000Z', origemDados: 'Conteúdo educacional', lido: false },
]

export const configuracoesMock: Configuracoes = {
  telegramConectado: true,
  telegramChatId: '4412751',
  telegramUsername: '@investidor_demo',
  codigoVinculacao: 'INVEST-8F2K-4L9M',
  diasInsights: 'Terça e sexta-feira',
  horarioInsights: '08:00',
  alertaPreco: true,
  alertaVariacaoDiaria: true,
  alertaDividendos: true,
  alertaConcentracao: true,
  resumoDiario: false,
  resumoSemanal: true,
}
