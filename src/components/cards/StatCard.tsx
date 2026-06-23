import type { LucideIcon } from 'lucide-react'
import { TrendingDown, TrendingUp } from 'lucide-react'
import { Card } from '../ui/Card'
import { cn } from '../../utils/cn'

export function StatCard({ label, value, icon: Icon, tone = 'cyan', helper, trend }: { label: string; value: string; icon: LucideIcon; tone?: 'cyan' | 'green' | 'red' | 'violet'; helper?: string; trend?: number }) {
  const tones = { cyan: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300', green: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300', red: 'bg-rose-500/15 text-rose-600 dark:text-rose-300', violet: 'bg-violet-500/15 text-violet-600 dark:text-violet-300' }
  return <Card className="p-4"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p><p className="mt-2 text-xl font-bold tracking-tight text-slate-900 dark:text-white">{value}</p></div><span className={cn('rounded-xl p-2.5', tones[tone])}><Icon className="h-5 w-5" /></span></div>{(helper || trend !== undefined) && <div className="mt-3 flex items-center gap-1 text-xs text-slate-500">{trend !== undefined && (trend >= 0 ? <TrendingUp className="h-3.5 w-3.5 text-emerald-500" /> : <TrendingDown className="h-3.5 w-3.5 text-rose-500" />)}<span className={trend !== undefined ? (trend >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400') : ''}>{helper ?? (trend === undefined ? '' : `${trend.toFixed(2)}%`)}</span></div>}</Card>
}
