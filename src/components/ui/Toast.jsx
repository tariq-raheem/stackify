import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { useCart } from '../../hooks/useCart'
import { cn } from '../../utils/format'

const TONE_STYLES = {
  success: {
    icon: CheckCircle2,
    border: 'border-success/40',
    iconColor: 'text-success',
  },
  error: {
    icon: AlertCircle,
    border: 'border-danger/40',
    iconColor: 'text-danger',
  },
  default: {
    icon: Info,
    border: 'border-border-strong',
    iconColor: 'text-accent',
  },
}

export function ToastViewport() {
  const { toasts, dismissToast } = useCart()

  if (toasts.length === 0) return null

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 sm:right-6 sm:bottom-6"
    >
      {toasts.map((toast) => {
        const config = TONE_STYLES[toast.tone] || TONE_STYLES.default
        const Icon = config.icon
        return (
          <div
            key={toast.id}
            role="status"
            className={cn(
              'pointer-events-auto animate-fade-in flex items-center gap-3 rounded-xl border bg-surface-elevated/95 px-4 py-3 text-sm text-ink-primary shadow-2xl backdrop-blur-md',
              config.border,
            )}
          >
            <Icon className={cn('h-4 w-4 shrink-0', config.iconColor)} aria-hidden="true" />
            <p className="flex-1 text-xs font-medium sm:text-sm">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink-primary cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
