export const moeda = (valor: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor || 0)

export const numero = (valor: number, casas = 0) =>
  new Intl.NumberFormat('pt-BR', { maximumFractionDigits: casas, minimumFractionDigits: casas }).format(valor || 0)

export const percentual = (valor: number) => `${new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2, minimumFractionDigits: 2 }).format(valor || 0)}%`

export const dataBR = (data?: string) => {
  if (!data) return '—'
  return new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' }).format(new Date(`${data.slice(0, 10)}T12:00:00Z`))
}

export const dataHoraBR = (data?: string) => {
  if (!data) return '—'
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(data))
}
