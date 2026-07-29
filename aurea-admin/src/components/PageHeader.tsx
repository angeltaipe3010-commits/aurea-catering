import type { ReactNode } from 'react'

export function PageHeader({
  titulo,
  descripcion,
  accion,
}: {
  titulo: string
  descripcion?: string
  accion?: ReactNode
}) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <span className="filete mb-3" />
        <h1 className="font-display text-2xl font-semibold">{titulo}</h1>
        {descripcion && <p className="mt-1 text-sm text-fg-muted">{descripcion}</p>}
      </div>
      {accion}
    </header>
  )
}
