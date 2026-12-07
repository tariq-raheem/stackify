import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { cn } from '../../utils/format'

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  variant = 'dialog',
  children,
  footer,
  className = '',
}) {
  const panelRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return undefined

    const previousActive = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const focusTimer = window.setTimeout(() => {
      panelRef.current?.focus()
    }, 10)

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.clearTimeout(focusTimer)
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      if (previousActive && typeof previousActive.focus === 'function') {
        previousActive.focus()
      }
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const isDrawer = variant === 'drawer'

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex',
        isDrawer ? 'justify-end' : 'items-center justify-center p-4',
      )}
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity"
      />

      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          'relative z-10 flex flex-col border-border-subtle bg-surface text-ink-primary shadow-2xl outline-none',
          isDrawer
            ? 'animate-slide-in-right h-full w-full max-w-md border-l'
            : 'animate-fade-in max-h-[90vh] w-full max-w-lg rounded-2xl border',
          className,
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border-subtle px-6 py-5">
          <div>
            <h2 className="font-display text-lg font-semibold tracking-tight text-ink-primary">
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-xs text-ink-secondary">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="rounded-xl p-2 text-ink-secondary transition-colors hover:bg-surface-elevated hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-accent cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>

        {footer && (
          <div className="border-t border-border-subtle bg-surface-elevated/50 px-6 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
