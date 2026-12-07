import { cn } from '../../utils/format'

const TONE_CLASSES = {
  default: 'bg-surface-elevated text-ink-secondary border-border-subtle',
  accent: 'bg-accent/15 text-accent border-accent/30',
  success: 'bg-success/15 text-success border-success/30',
  danger: 'bg-danger/15 text-danger border-danger/30',
  solid: 'bg-ink-primary text-canvas border-ink-primary',
}

export function Badge({ children, tone = 'default', className = '' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide uppercase',
        TONE_CLASSES[tone] || TONE_CLASSES.default,
        className,
      )}
    >
      {children}
    </span>
  )
}
