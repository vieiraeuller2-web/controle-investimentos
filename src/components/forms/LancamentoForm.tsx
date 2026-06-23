import { useEffect, useState, type FormEvent } from 'react'
import { Save, X } from 'lucide-react'
import type { CategoriaAtivo, Lancamento, TipoMovimento } from '../../types'
import { validarLancamento } from '../../utils/validators'
import { moeda } from '../../utils/formatters'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'

type Draft = Omit<Lancamento, 'ID_LANCAMENTO' | 'ID_USUARIO' | 'CRIADO_EM' | 'ALTERADO_EM'>
const tipos: TipoMovimento[] = ['COMPRA', 'VENDA', 'DIVIDENDO', 'JCP', 'RENDIMENTO_FII', 'APORTE', 'RESGATE', 'TAXA', 'BONIFICACAO', 'DESDOBRAMENTO', 'AGRUPAMENTO']
const categorias: CategoriaAtivo[] = ['AÇÃO', 'FII', 'ETF', 'BDR', 'TESOURO_DIRETO', 'RENDA_FIXA', 'FUNDO', 'CRIPTO', 'CAIXA', 'OUTROS']
const sugestoesCorretora = ['Nubank', 'Rico', 'XP', 'Inter', 'BTG', 'Clear', 'Itaú', 'Bradesco', 'Santander']
const vazio = (): Draft => ({ DATA: new Date().toISOString().slice(0, 10), TIPO_MOVIMENTO: 'COMPRA', TICKER: '', NOME_ATIVO: '', CATEGORIA: 'AÇÃO', SETOR_SEGMENTO: '', CORRETORA: '', QUANTIDADE: 0, PRECO_UNITARIO: 0, VALOR_TOTAL: 0, TAXAS: 0, VALOR_LIQUIDO: 0, OBSERVACAO: '', ORIGEM_LANCAMENTO: 'APP' })
const ehProvento = (tipo: TipoMovimento) => ['DIVIDENDO', 'JCP', 'RENDIMENTO_FII'].includes(tipo)

export function LancamentoForm({ lancamento, onSave, onCancel }: { lancamento?: Lancamento | null; onSave: (dados: Draft, id?: string) => Promise<void>; onCancel?: () => void }) {
  const [dados, setDados] = useState<Draft>(vazio())
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    if (lancamento) {
      const { ID_LANCAMENTO: _id, ID_USUARIO: _user, CRIADO_EM: _created, ALTERADO_EM: _edited, ...resto } = lancamento
      setDados(resto)
    } else setDados(vazio())
  }, [lancamento])

  const atualizar = <K extends keyof Draft>(campo: K, valor: Draft[K]) => {
    const proximo = { ...dados, [campo]: valor }
    if (campo === 'TIPO_MOVIMENTO' && ehProvento(proximo.TIPO_MOVIMENTO) && proximo.QUANTIDADE <= 0) proximo.QUANTIDADE = 1
    if (campo === 'QUANTIDADE' || campo === 'PRECO_UNITARIO' || campo === 'TAXAS' || campo === 'TIPO_MOVIMENTO') {
      const total = Number(proximo.QUANTIDADE) * Number(proximo.PRECO_UNITARIO)
      proximo.VALOR_TOTAL = total
      proximo.VALOR_LIQUIDO = proximo.TIPO_MOVIMENTO === 'VENDA' ? total - Number(proximo.TAXAS) : total + Number(proximo.TAXAS)
    }
    setDados(proximo)
  }

  const enviar = async (event: FormEvent) => {
    event.preventDefault()
    const validacao = validarLancamento(dados)
    if (validacao) { setErro(validacao); return }
    setErro('')
    setSalvando(true)
    try {
      await onSave(dados, lancamento?.ID_LANCAMENTO)
      if (!lancamento) setDados(vazio())
    } catch (error) {
      setErro(error instanceof Error ? error.message : 'Não foi possível salvar o lançamento.')
    } finally {
      setSalvando(false)
    }
  }

  const input = 'mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white'

  return <Card><div className="mb-5 flex items-center justify-between"><div><h2 className="font-bold text-slate-900 dark:text-white">{lancamento ? 'Editar lançamento' : 'Novo lançamento'}</h2><p className="text-sm text-slate-500">Registre movimentações e mantenha sua carteira atualizada.</p></div>{lancamento && <Button variant="ghost" size="sm" onClick={onCancel}><X className="h-4 w-4" />Cancelar</Button>}</div><form onSubmit={enviar} className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4"><label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Data<input className={input} type="date" value={dados.DATA} onChange={(e) => atualizar('DATA', e.target.value)} /></label><label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Tipo de movimento<select className={input} value={dados.TIPO_MOVIMENTO} onChange={(e) => atualizar('TIPO_MOVIMENTO', e.target.value as TipoMovimento)}>{tipos.map((item) => <option key={item}>{item}</option>)}</select></label><label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Ticker<input className={input} value={dados.TICKER} onChange={(e) => atualizar('TICKER', e.target.value.toUpperCase())} placeholder="Ex.: HGLG11" /></label><label className="text-xs font-semibold text-slate-600 dark:text-slate-300 md:col-span-2">Nome do ativo<input className={input} value={dados.NOME_ATIVO} onChange={(e) => atualizar('NOME_ATIVO', e.target.value)} /></label><label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Categoria<select className={input} value={dados.CATEGORIA} onChange={(e) => atualizar('CATEGORIA', e.target.value as CategoriaAtivo)}>{categorias.map((item) => <option key={item}>{item}</option>)}</select></label><label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Setor / Segmento<input className={input} value={dados.SETOR_SEGMENTO} onChange={(e) => atualizar('SETOR_SEGMENTO', e.target.value)} /></label><label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Corretora<input className={input} list="sugestoes-corretora" value={dados.CORRETORA} onChange={(e) => atualizar('CORRETORA', e.target.value)} placeholder="Digite ou escolha uma corretora" /><datalist id="sugestoes-corretora">{sugestoesCorretora.map((corretora) => <option key={corretora} value={corretora} />)}</datalist></label><label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Quantidade<input className={input} type="number" min="0.01" step="0.01" value={dados.QUANTIDADE || ''} onChange={(e) => atualizar('QUANTIDADE', Number(e.target.value))} /></label><label className="text-xs font-semibold text-slate-600 dark:text-slate-300">{ehProvento(dados.TIPO_MOVIMENTO) ? 'Valor recebido' : 'Preço unitário'}<input className={input} type="number" min="0.01" step="0.01" value={dados.PRECO_UNITARIO || ''} onChange={(e) => atualizar('PRECO_UNITARIO', Number(e.target.value))} /></label><label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Taxas<input className={input} type="number" min="0" step="0.01" value={dados.TAXAS || ''} onChange={(e) => atualizar('TAXAS', Number(e.target.value))} /></label><input type="hidden" value={dados.ORIGEM_LANCAMENTO} /><label className="text-xs font-semibold text-slate-600 dark:text-slate-300 md:col-span-2 xl:col-span-3">Observação<input className={input} value={dados.OBSERVACAO} onChange={(e) => atualizar('OBSERVACAO', e.target.value)} placeholder="Opcional" /></label><div className="flex flex-col justify-end rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/70"><span className="text-xs font-semibold text-slate-500">Valor total calculado</span><strong className="text-sm text-slate-900 dark:text-white">{moeda(dados.VALOR_LIQUIDO)}</strong></div>{erro && <p className="text-sm text-rose-600 md:col-span-2 xl:col-span-4">{erro}</p>}<div className="md:col-span-2 xl:col-span-4"><Button disabled={salvando} type="submit"><Save className="h-4 w-4" />{salvando ? 'Salvando...' : lancamento ? 'Salvar alterações' : 'Adicionar lançamento'}</Button></div></form></Card>
}
