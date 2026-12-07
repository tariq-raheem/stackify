import { cn } from '../../utils/format'

const TONE_CLASSES = {
  default: 'bg-surface-elevated text-ink-secondary border-border-subtle',
  accent: 'bg-accent text-accent-ink border-accent font-semibold',
  'soft-accent': 'bg-accent/12 text-accent border-accent/25 font-semibold',
  success: 'bg-success/12 text-success border-success/25',
  danger: 'bg-danger/12 text-danger border-danger/25',
  solid: 'bg-ink-primary text-canvas border-ink-primary',
}

export function Badge({ children, tone = 'default', className = '' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-wider uppercase',
        TONE_CLASSES[tone] || TONE_CLASSES.default,
        className,
      )}
    >
      {children}
    </span>
  )
}
