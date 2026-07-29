import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Imagen } from '@/components/ui/Imagen'
import { etiquetaEnfoque, moneda } from '@/lib/constants'
import type { Paquete } from '@/types/database'

export function PaqueteCard({ paquete }: { paquete: Paquete }) {
  return (
    <Link
      to={`/paquete/${paquete.id}`}
      className="panel-interactivo group flex flex-col overflow-hidden"
    >
      <div className="relative h-44 overflow-hidden">
        <Imagen
          src={paquete.foto_url}
          className="size-full object-cover transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:scale-105"
        />
        {/* Sobre la foto va la variante opaca: un relleno tenue se mezclaría
            con la imagen y dejaría de leerse. */}
        <span className="absolute top-3 left-3">
          <Badge tono="acento" variante="superficie">
            {etiquetaEnfoque(paquete.enfoque)}
          </Badge>
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-base font-semibold">{paquete.nombre}</h3>
        {paquete.descripcion && (
          <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-fg-muted">
            {paquete.descripcion}
          </p>
        )}

        {/* mt-auto ancla el precio abajo: en una grilla las tarjetas tienen
            descripciones de distinto largo y si no, los precios bailan. */}
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="font-display text-xl font-semibold text-brand">
              {moneda(paquete.precio_por_persona)}
            </p>
            <p className="text-xs text-fg-subtle">por persona</p>
          </div>
          <p className="text-xs text-fg-subtle">
            desde {paquete.minimo_personas} personas
          </p>
        </div>
      </div>
    </Link>
  )
}
