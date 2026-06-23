export function Loading({ label = 'Carregando dados...' }: { label?: string }) {
  return <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-slate-500"><span className="h-5 w-5 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />{label}</div>
}
