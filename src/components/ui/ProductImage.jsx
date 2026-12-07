import { useState } from 'react'
import { Package } from 'lucide-react'
import { cn } from '../../utils/format'

export function ProductImage({
  src,
  alt,
  category = 'Hardware',
  className = '',
  imgClassName = '',
  priority = false,
}) {
  const [hasError, setHasError] = useState(false)
  const [isLoaded, setIsLoaded] = useState(false)

  if (!src || hasError) {
    return (
      <div
        className={cn(
          'relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-surface-elevated via-surface to-canvas p-6 text-center',
          className,
        )}
      >
        <div
          aria-hidden="true"
          className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-border-strong bg-surface-elevated text-accent"
        >
          <Package className="h-5 w-5" />
        </div>
        <span className="font-mono text-[10px] tracking-widest text-ink-muted uppercase">
          {category}
        </span>
        <span className="mt-1 line-clamp-2 max-w-[14rem] text-xs font-medium text-ink-secondary">
          {alt}
        </span>
      </div>
    )
  }

  return (
    <div className={cn('relative h-full w-full overflow-hidden bg-surface-elevated', className)}>
      {!isLoaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-surface-elevated"
        />
      )}
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setIsLoaded(true)}
        onError={() => setHasError(true)}
        className={cn(
          'h-full w-full object-cover transition-all duration-500',
          isLoaded ? 'opacity-100' : 'opacity-0',
          imgClassName,
        )}
      />
    </div>
  )
}
