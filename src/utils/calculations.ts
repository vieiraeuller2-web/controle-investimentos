import type { DashboardResumo, Lancamento, Posicao } from '../types'

const compra = (tipo: string) => tipo === 'COMPRA' || tipo === 'BONIFICACAO'
const venda = (tipo: string) => tipo === 'VENDA'
const provento = (tipo: string) => ['DIVIDENDO', 'JCP', 'RENDIMENTO_FII'].includes(tipo)

export function calcularPosicoes(lancamentos: Lancamento[], cotacoes: Record<string, number>): Posicao[] {
  const agrupado = new Map<string, {
    base: Lancamento; quantidade: number; quantidadeComprada: number; custoComprado: number; proventos: number; corretoras: Map<string, number>
  }>()

  for (const lancamento of lancamentos) {
    if (!lancamento.TICKER) continue
    const atual = agrupado.get(lancamento.TICKER) ?? {
      base: lancamento, quantidade: 0, quantidadeComprada: 0, custoComprado: 0, proventos: 0, corretoras: new Map<string, number>(),
    }
    if (compra(lancamento.TIPO_MOVIMENTO)) {
      atual.quantidade += lancamento.QUANTIDADE
      atual.quantidadeComprada += lancamento.QUANTIDADE
      atual.custoComprado += lancamento.VALOR_LIQUIDO
      atual.corretoras.set(lancamento.CORRETORA, (atual.corretoras.get(lancamento.CORRETORA) ?? 0) + lancamento.QUANTIDADE)
    }
    if (venda(lancamento.TIPO_MOVIMENTO)) atual.quantidade = Math.max(0, atual.quantidade - lancamento.QUANTIDADE)
    if (provento(lancamento.TIPO_MOVIMENTO)) atual.proventos += lancamento.VALOR_LIQUIDO
    agrupado.set(lancamento.TICKER, atual)
  }

  const semPeso = [...agrupado.values()].filter((item) => item.quantidade > 0).map((item) => {
    const precoMedio = item.quantidadeComprada ? item.custoComprado / item.quantidadeComprada : 0
    const valorInvestido = item.quantidade * precoMedio
    const cotacaoAtual = cotacoes[item.base.TICKER] ?? precoMedio
    const valorAtual = item.quantidade * cotacaoAtual
    const lucroPrejuizo = valorAtual - valorInvestido + item.proventos
    const rentabilidade = valorInvestido ? (lucroPrejuizo / valorInvestido) * 100 : 0
    const corretoraPrincipal = [...item.corretoras.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? item.base.CORRETORA
    return {
      ticker: item.base.TICKER,
      nomeAtivo: item.base.NOME_ATIVO,
      categoria: item.base.CATEGORIA,
      setorSegmento: item.base.SETOR_SEGMENTO,
      corretoraPrincipal,
      quantidadeTotal: item.quantidade,
      precoMedio,
      valorInvestido,
      cotacaoAtual,
      valorAtual,
      lucroPrejuizo,
      rentabilidade,
      proventosRecebidos: item.proventos,
      pesoCarteira: 0,
    }
  })
  const patrimonio = semPeso.reduce((total, item) => total + item.valorAtual, 0)
  return semPeso.map((item) => ({ ...item, pesoCarteira: patrimonio ? (item.valorAtual / patrimonio) * 100 : 0 })).sort((a, b) => b.valorAtual - a.valorAtual)
}

export function calcularDashboard(lancamentos: Lancamento[], posicoes: Posicao[]): DashboardResumo {
  const totalInvestido = posicoes.reduce((total, item) => total + item.valorInvestido, 0)
  const valorAtualCarteira = posicoes.reduce((total, item) => total + item.valorAtual, 0)
  const dividendosRecebidos = posicoes.reduce((total, item) => total + item.proventosRecebidos, 0)
  const mesAtual = '2026-06'
  const dividendosMes = lancamentos.filter((item) => provento(item.TIPO_MOVIMENTO) && item.DATA.startsWith(mesAtual)).reduce((total, item) => total + item.VALOR_LIQUIDO, 0)
  const totalComprado = lancamentos.filter((item) => item.TIPO_MOVIMENTO === 'COMPRA').reduce((total, item) => total + item.VALOR_LIQUIDO, 0)
  const totalVendido = lancamentos.filter((item) => item.TIPO_MOVIMENTO === 'VENDA').reduce((total, item) => total + item.VALOR_LIQUIDO, 0)
  const lucroPrejuizoTotal = valorAtualCarteira - totalInvestido + dividendosRecebidos
  const categorias = new Map<string, number>()
  posicoes.forEach((item) => categorias.set(item.categoria, (categorias.get(item.categoria) ?? 0) + item.valorAtual))
  const ativoConcentrado = posicoes.find((item) => item.pesoCarteira > 25)
  const categoriaConcentrada = [...categorias.entries()].find(([, valor]) => valorAtualCarteira && (valor / valorAtualCarteira) * 100 > 50)
  return {
    patrimonioTotal: valorAtualCarteira,
    totalInvestido,
    valorAtualCarteira,
    lucroPrejuizoTotal,
    rentabilidadeTotal: totalInvestido ? (lucroPrejuizoTotal / totalInvestido) * 100 : 0,
    dividendosRecebidos,
    dividendosMes,
    yieldOnCost: totalInvestido ? (dividendosRecebidos / totalInvestido) * 100 : 0,
    totalAtivos: posicoes.length,
    totalCotasAcoes: posicoes.reduce((total, item) => total + item.quantidadeTotal, 0),
    totalComprado,
    totalVendido,
    melhorAtivo: [...posicoes].sort((a, b) => b.rentabilidade - a.rentabilidade)[0],
    piorAtivo: [...posicoes].sort((a, b) => a.rentabilidade - b.rentabilidade)[0],
    maiorPosicao: posicoes[0],
    riscoConcentracao: ativoConcentrado ? `${ativoConcentrado.ticker} representa ${ativoConcentrado.pesoCarteira.toFixed(1)}% da carteira.` : categoriaConcentrada ? `${categoriaConcentrada[0]} representa ${((categoriaConcentrada[1] / valorAtualCarteira) * 100).toFixed(1)}% da carteira.` : null,
  }
}

export const ehProvento = provento
