import { cn } from '../../utils/format'

export function VariantSelector({
  colors = [],
  sizes = [],
  selectedColor,
  selectedSize,
  onSelectColor,
  onSelectSize,
}) {
  return (
    <div className="space-y-5">
      {colors.length > 0 && (
        <div>
          <div className="mb-2.5 flex items-center justify-between text-xs">
            <span className="font-mono font-medium tracking-wider text-ink-secondary uppercase">
              Finish
            </span>
            <span className="font-medium text-ink-primary">{selectedColor}</span>
          </div>
          <div className="flex flex-wrap gap-2.5" role="group" aria-label="Select finish color">
            {colors.map((color) => {
              const isSelected = color.name === selectedColor
              return (
                <button
                  key={color.name}
                  type="button"
                  onClick={() => onSelectColor(color.name)}
                  aria-pressed={isSelected}
                  aria-label={`Finish: ${color.name}`}
                  className={cn(
                    'flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-all cursor-pointer',
                    isSelected
                      ? 'border-accent bg-accent/8 text-ink-primary ring-1 ring-accent/30'
                      : 'border-border-subtle bg-surface text-ink-secondary hover:border-border-strong hover:text-ink-primary',
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-3.5 rounded-full border border-black/15 shadow-inner"
                    style={{ backgroundColor: color.hex }}
                  />
                  <span>{color.name}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {sizes.length > 0 && (
        <div>
          <div className="mb-2.5 flex items-center justify-between text-xs">
            <span className="font-mono font-medium tracking-wider text-ink-secondary uppercase">
              Configuration
            </span>
            <span className="font-medium text-ink-primary">{selectedSize}</span>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Select configuration">
            {sizes.map((size) => {
              const isSelected = size === selectedSize
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => onSelectSize(size)}
                  aria-pressed={isSelected}
                  className={cn(
                    'rounded-xl border px-3.5 py-2 text-xs font-medium transition-all cursor-pointer',
                    isSelected
                      ? 'border-ink-primary bg-ink-primary text-canvas'
                      : 'border-border-subtle bg-surface text-ink-secondary hover:border-border-strong hover:text-ink-primary',
                  )}
                >
                  {size}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
