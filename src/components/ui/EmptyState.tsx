import { Inbox } from 'lucide-react'
import { Card } from './Card'

export function EmptyState({ title = 'Nada por aqui ainda', description = 'Quando houver dados para mostrar, eles aparecerão nesta área.' }: { title?: string; description?: string }) {
  return <Card className="flex min-h-56 flex-col items-center justify-center text-center"><Inbox className="mb-3 h-9 w-9 text-cyan-500" /><h3 className="font-bold text-slate-800 dark:text-white">{title}</h3><p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p></Card>
}
