import type { Lancamento } from '../types'

export function validarLancamento(dados: Partial<Lancamento>): string | null {
  if (!dados.DATA) return 'Informe a data do lançamento.'
  if (!dados.TIPO_MOVIMENTO) return 'Escolha o tipo de movimento.'
  if (!dados.TICKER?.trim()) return 'Informe o ticker ou identificação do ativo.'
  if (!dados.NOME_ATIVO?.trim()) return 'Informe o nome do ativo.'
  if (!dados.CATEGORIA) return 'Escolha a categoria.'
  if (!dados.CORRETORA?.trim()) return 'Informe a corretora.'
  if ((dados.QUANTIDADE ?? 0) <= 0) return 'Informe uma quantidade maior que zero.'
  if ((dados.PRECO_UNITARIO ?? 0) <= 0) return 'Informe um preço ou valor recebido maior que zero.'
  return null
}
