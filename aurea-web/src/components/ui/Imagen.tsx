import { useState, type ImgHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

/* Se omite `src` del tipo base para poder aceptar null: las columnas foto_url
   son nullables y obligar a `?? undefined` en cada llamada sería ruido. */
interface ImagenProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src: string | null | undefined
  /** Clases del marcador que aparece si no hay foto o si falla la carga. */
  claseRespaldo?: string
}

/**
 * Imagen con respaldo.
 *
 * Las fotos del catálogo son enlaces a Unsplash, así que están fuera de
 * nuestro control: si una desaparece, el navegador pinta el icono de imagen
 * rota y la tarjeta se ve estropeada. Aquí se degrada a un marcador con la
 * trama de marca, que pasa desapercibido.
 */
export function Imagen({ src, alt = '', className, claseRespaldo, ...props }: ImagenProps) {
  const [fallida, setFallida] = useState(false)

  if (!src || fallida) {
    return (
      <div
        aria-hidden
        className={cn('trama bg-brand-soft', className, claseRespaldo)}
      />
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFallida(true)}
      className={className}
      {...props}
    />
  )
}
