import { Loader2 } from 'lucide-react'
import { cn } from '../../utils/format'

const VARIANT_CLASSES = {
  primary:
    'bg-accent text-accent-ink font-semibold hover:bg-accent-hover active:translate-y-px shadow-xs',
  dark:
    'bg-ink-primary text-canvas font-semibold hover:bg-ink-primary/88 active:translate-y-px shadow-xs',
  secondary:
    'bg-canvas text-ink-primary border border-border-strong hover:bg-surface-elevated hover:border-ink-primary/40',
  outline:
    'bg-transparent text-ink-primary border border-border-strong hover:border-ink-primary hover:bg-surface',
  ghost:
    'bg-transparent text-ink-secondary hover:text-ink-primary hover:bg-surface-elevated',
  danger:
    'bg-danger/10 text-danger border border-danger/30 hover:bg-danger/20',
}

const SIZE_CLASSES = {
  sm: 'h-8 px-3 text-xs rounded-lg gap-1.5',
  md: 'h-10 px-4 text-sm rounded-xl gap-2',
  lg: 'h-11 px-5 text-sm rounded-xl gap-2',
  icon: 'h-10 w-10 rounded-xl p-0 justify-center',
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  type = 'button',
  className = '',
  ref,
  ...props
}) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center whitespace-nowrap font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-45 cursor-pointer',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        className,
      )}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />}
      {children}
    </button>
  )
}
