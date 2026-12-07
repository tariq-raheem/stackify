import { Heart, Plus, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCart } from '../../hooks/useCart'
import { cn, formatCurrency } from '../../utils/format'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { ProductImage } from '../ui/ProductImage'

export function ProductCard({ product }) {
  const { addItem, toggleWishlist, wishlist } = useCart()
  const isWishlisted = wishlist.includes(product.id)
  const isOutOfStock = product.stock <= 0

  const discountPercent =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : null

  const defaultVariant = {
    color: product.variants?.colors?.[0]?.name || 'Standard',
    size: product.variants?.sizes?.[0] || 'Standard',
  }

  const handleQuickAdd = (event) => {
    event.preventDefault()
    event.stopPropagation()
    addItem(product, defaultVariant, 1, { openDrawer: true })
  }

  const handleToggleWishlist = (event) => {
    event.preventDefault()
    event.stopPropagation()
    toggleWishlist(product)
  }

  return (
    <article className="group flex flex-col rounded-2xl border border-border-subtle bg-surface p-3.5 transition-all duration-200 hover:border-border-strong">
      <div className="relative aspect-[4/4.1] overflow-hidden rounded-xl bg-surface-elevated">
        <Link
          to={`/product/${product.slug}`}
          className="block h-full w-full focus-visible:outline-2 focus-visible:outline-accent"
          aria-label={`View ${product.title}`}
        >
          <ProductImage
            src={product.images?.[0]}
            alt={product.title}
            category={product.category}
            imgClassName="group-hover:scale-[1.03]"
          />
        </Link>

        <div className="pointer-events-none absolute top-2.5 right-13 left-2.5 flex flex-wrap gap-1.5">
          {product.isNew && <Badge tone="accent">New Release</Badge>}
          {discountPercent && <Badge tone="solid">-{discountPercent}%</Badge>}
          {product.stock > 0 && product.stock <= 5 && (
            <Badge tone="danger">Only {product.stock} left</Badge>
          )}
        </div>

        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={isWishlisted ? `Remove ${product.title} from wishlist` : `Save ${product.title} to wishlist`}
          aria-pressed={isWishlisted}
          className={cn(
            'absolute top-2.5 right-2.5 flex h-9 w-9 items-center justify-center rounded-xl border backdrop-blur-md transition-all cursor-pointer',
            isWishlisted
              ? 'border-accent/40 bg-canvas/95 text-accent'
              : 'border-border-subtle bg-canvas/85 text-ink-secondary hover:border-border-strong hover:text-ink-primary',
          )}
        >
          <Heart className={cn('h-4 w-4', isWishlisted && 'fill-current')} aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between px-0.5 pt-3.5 pb-0.5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] tracking-wider text-ink-muted uppercase">
              {product.category} // Hardware
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink-primary">
              <Star className="h-3.5 w-3.5 fill-accent text-accent" aria-hidden="true" />
              {product.rating.toFixed(1)}
            </span>
          </div>

          <h3 className="mt-1.5 font-display text-base font-semibold leading-snug text-ink-primary">
            <Link
              to={`/product/${product.slug}`}
              className="block transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"
            >
              {product.title}
            </Link>
          </h3>

          {product.variants?.colors?.length > 0 && (
            <div className="mt-2.5 flex items-center gap-1.5" aria-label="Available finishes">
              {product.variants.colors.map((color) => (
                <span
                  key={color.name}
                  title={color.name}
                  className="h-2.5 w-2.5 rounded-full border border-black/20"
                  style={{ backgroundColor: color.hex }}
                />
              ))}
            </div>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-border-subtle pt-3">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-sm font-semibold text-ink-primary">
              {formatCurrency(product.price)}
            </span>
            {product.originalPrice && (
              <span className="font-mono text-xs text-ink-muted line-through">
                {formatCurrency(product.originalPrice)}
              </span>
            )}
          </div>

          <Button
            variant="dark"
            size="sm"
            disabled={isOutOfStock}
            onClick={handleQuickAdd}
            aria-label={`Add ${product.title} to bag`}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {isOutOfStock ? 'Sold Out' : 'Add'}
          </Button>
        </div>
      </div>
    </article>
  )
}
