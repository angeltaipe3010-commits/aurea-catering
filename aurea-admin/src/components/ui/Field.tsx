import { useId } from 'react'
import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'
import { cn } from '@/lib/cn'

/* Estilo común a los tres controles: un único punto donde ajustar altura,
   borde y foco para que inputs, selects y textareas no se desalineen. */
const CONTROL = [
  'w-full rounded-md border border-line-strong bg-surface px-3 text-sm text-fg',
  'shadow-xs transition-[border-color,box-shadow] duration-150',
  'hover:border-brand/40',
  'focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25',
  'disabled:cursor-not-allowed disabled:bg-bg-subtle disabled:opacity-60',
  'aria-[invalid=true]:border-danger aria-[invalid=true]:ring-danger/25',
].join(' ')

interface BaseFieldProps {
  etiqueta: string
  /** Texto de ayuda bajo el control. Se oculta cuando hay error. */
  ayuda?: string
  error?: string
  requerido?: boolean
  className?: string
}

/** Envoltorio de etiqueta + control + mensaje, con el cableado ARIA resuelto. */
function Envoltorio({
  etiqueta,
  ayuda,
  error,
  requerido,
  className,
  id,
  descripcionId,
  children,
}: BaseFieldProps & {
  id: string
  descripcionId: string
  children: ReactNode
}) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium text-fg">
        {etiqueta}
        {requerido && (
          <span className="ml-0.5 text-danger" aria-hidden>
            *
          </span>
        )}
      </label>

      {children}

      {/* El error sustituye a la ayuda en lugar de apilarse: dos mensajes bajo
          un mismo campo compiten por la atención. */}
      {error ? (
        <p id={descripcionId} className="text-xs text-danger" role="alert">
          {error}
        </p>
      ) : ayuda ? (
        <p id={descripcionId} className="text-xs text-fg-subtle">
          {ayuda}
        </p>
      ) : null}
    </div>
  )
}

/* ── Input ──────────────────────────────────────────────────────────────── */

export type InputFieldProps = BaseFieldProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, 'className'>

export function InputField({
  etiqueta,
  ayuda,
  error,
  requerido,
  className,
  id: idExterno,
  ...props
}: InputFieldProps) {
  const idAuto = useId()
  const id = idExterno ?? idAuto
  const descripcionId = `${id}-desc`
  const tieneDescripcion = Boolean(error || ayuda)

  return (
    <Envoltorio
      etiqueta={etiqueta}
      ayuda={ayuda}
      error={error}
      requerido={requerido}
      className={className}
      id={id}
      descripcionId={descripcionId}
    >
      <input
        id={id}
        required={requerido}
        aria-invalid={error ? true : undefined}
        aria-describedby={tieneDescripcion ? descripcionId : undefined}
        className={cn(CONTROL, 'h-10')}
        {...props}
      />
    </Envoltorio>
  )
}

/* ── Textarea ───────────────────────────────────────────────────────────── */

export type TextareaFieldProps = BaseFieldProps &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'className'>

export function TextareaField({
  etiqueta,
  ayuda,
  error,
  requerido,
  className,
  id: idExterno,
  rows = 4,
  ...props
}: TextareaFieldProps) {
  const idAuto = useId()
  const id = idExterno ?? idAuto
  const descripcionId = `${id}-desc`
  const tieneDescripcion = Boolean(error || ayuda)

  return (
    <Envoltorio
      etiqueta={etiqueta}
      ayuda={ayuda}
      error={error}
      requerido={requerido}
      className={className}
      id={id}
      descripcionId={descripcionId}
    >
      <textarea
        id={id}
        rows={rows}
        required={requerido}
        aria-invalid={error ? true : undefined}
        aria-describedby={tieneDescripcion ? descripcionId : undefined}
        className={cn(CONTROL, 'resize-y py-2.5 leading-relaxed')}
        {...props}
      />
    </Envoltorio>
  )
}

/* ── Select ─────────────────────────────────────────────────────────────── */

export type SelectFieldProps = BaseFieldProps &
  Omit<SelectHTMLAttributes<HTMLSelectElement>, 'className'>

export function SelectField({
  etiqueta,
  ayuda,
  error,
  requerido,
  className,
  id: idExterno,
  children,
  ...props
}: SelectFieldProps) {
  const idAuto = useId()
  const id = idExterno ?? idAuto
  const descripcionId = `${id}-desc`
  const tieneDescripcion = Boolean(error || ayuda)

  return (
    <Envoltorio
      etiqueta={etiqueta}
      ayuda={ayuda}
      error={error}
      requerido={requerido}
      className={className}
      id={id}
      descripcionId={descripcionId}
    >
      <div className="relative">
        <select
          id={id}
          required={requerido}
          aria-invalid={error ? true : undefined}
          aria-describedby={tieneDescripcion ? descripcionId : undefined}
          className={cn(CONTROL, 'h-10 appearance-none pr-9')}
          {...props}
        >
          {children}
        </select>
        <svg
          aria-hidden
          viewBox="0 0 20 20"
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-fg-subtle"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 8 4 4 4-4" />
        </svg>
      </div>
    </Envoltorio>
  )
}
