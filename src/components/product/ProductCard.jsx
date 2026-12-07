import { Heart, Plus } from 'lucide-react'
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

  const handleQuickAdd = (event) => {
    event.preventDefault()
    event.stopPropagation()
    addItem(product, 1, { openDrawer: true })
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
          to={`/product/${product.id}`}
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
          {product.stock > 0 && product.stock <= 5 && (
            <Badge tone="danger">Only {product.stock} left</Badge>
          )}
          {product.stock > 5 && <Badge tone="accent">{product.category}</Badge>}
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
              {product.category}
            </span>
            <span className="font-mono text-[11px] text-ink-secondary">
              {isOutOfStock ? 'Out of stock' : `${product.stock} in stock`}
            </span>
          </div>

          <h3 className="mt-1.5 font-display text-base font-semibold leading-snug text-ink-primary">
            <Link
              to={`/product/${product.id}`}
              className="block transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"
            >
              {product.title}
            </Link>
          </h3>

          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
            {product.description}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-border-subtle pt-3">
          <span className="font-mono text-sm font-semibold text-ink-primary">
            {formatCurrency(product.price)}
          </span>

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
