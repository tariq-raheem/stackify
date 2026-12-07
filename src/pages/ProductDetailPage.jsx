import { useEffect, useState } from 'react'
import {
  Check,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { ProductCard } from '../components/product/ProductCard'
import { VariantSelector } from '../components/product/VariantSelector'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { ProductImage } from '../components/ui/ProductImage'
import { ProductDetailSkeleton } from '../components/ui/Skeleton'
import { useCart } from '../hooks/useCart'
import { getProductBySlug, getRelatedProducts } from '../services/productService'
import { cn, formatCurrency } from '../utils/format'

export function ProductDetailPage() {
  const { slug } = useParams()
  const [dataState, setDataState] = useState({ slug: null, product: null, related: [] })

  useEffect(() => {
    let active = true

    getProductBySlug(slug).then(async (found) => {
      if (!active) return
      if (!found) {
        setDataState({ slug, product: null, related: [] })
        return
      }
      const relatedList = await getRelatedProducts(found, 4)
      if (!active) return
      setDataState({ slug, product: found, related: relatedList })
    })

    return () => {
      active = false
    }
  }, [slug])

  const loading = dataState.slug !== slug

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <ProductDetailSkeleton />
      </div>
    )
  }

  if (!dataState.product) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center">
        <Badge tone="danger">404</Badge>
        <h1 className="mt-4 font-display text-3xl font-bold text-ink-primary">
          Product not found
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">
          This item may have been discontinued or moved to another collection.
        </p>
        <Link to="/shop" className="mt-6">
          <Button variant="primary">Back to Catalog</Button>
        </Link>
      </div>
    )
  }

  return (
    <ProductDetailContent
      key={dataState.product.id}
      product={dataState.product}
      related={dataState.related}
    />
  )
}

function ProductDetailContent({ product, related }) {
  const { addItem, toggleWishlist, wishlist } = useCart()

  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [selectedColor, setSelectedColor] = useState(
    () => product.variants?.colors?.[0]?.name || 'Standard',
  )
  const [selectedSize, setSelectedSize] = useState(
    () => product.variants?.sizes?.[0] || 'Standard',
  )
  const [quantity, setQuantity] = useState(1)

  const isWishlisted = wishlist.includes(product.id)
  const isOutOfStock = product.stock <= 0
  const images = product.images?.length ? product.images : ['']

  const discountPercent =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : null

  const handleAddToCart = () => {
    addItem(
      product,
      { color: selectedColor, size: selectedSize },
      quantity,
      { openDrawer: true },
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 font-mono text-xs text-ink-muted">
        <Link to="/" className="hover:text-ink-primary">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link to="/shop" className="hover:text-ink-primary">
          Shop
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link
          to={`/shop?category=${product.category.toLowerCase()}`}
          className="hover:text-ink-primary"
        >
          {product.category}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="truncate text-ink-primary">{product.title}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="aspect-[4/3.8] overflow-hidden rounded-2xl border border-border-subtle bg-surface">
            <ProductImage
              src={images[activeImageIndex]}
              alt={`${product.title} view ${activeImageIndex + 1}`}
              category={product.category}
              priority
            />
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {images.map((src, idx) => (
                <button
                  key={`${src}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  aria-label={`View image ${idx + 1} of ${product.title}`}
                  aria-pressed={idx === activeImageIndex}
                  className={cn(
                    'aspect-square overflow-hidden rounded-xl border transition-all cursor-pointer',
                    idx === activeImageIndex
                      ? 'border-accent ring-2 ring-accent/35'
                      : 'border-border-subtle opacity-75 hover:opacity-100',
                  )}
                >
                  <ProductImage src={src} alt="" category={product.category} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col space-y-6 lg:col-span-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="default">{product.category}</Badge>
              {product.isNew && <Badge tone="accent">New Release</Badge>}
              {discountPercent && <Badge tone="solid">Save {discountPercent}%</Badge>}
            </div>

            <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-ink-primary sm:text-4xl">
              {product.title}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-1.5 text-sm">
                <Star className="h-4 w-4 fill-accent text-accent" aria-hidden="true" />
                <span className="font-semibold text-ink-primary">{product.rating.toFixed(1)}</span>
                <span className="text-ink-muted">({product.reviewCount} reviews)</span>
              </div>

              <span className="text-border-strong">•</span>

              {isOutOfStock ? (
                <span className="font-mono text-xs font-medium text-danger">Out of Stock</span>
              ) : product.stock <= 5 ? (
                <span className="font-mono text-xs font-medium text-accent">
                  Low Stock ({product.stock} remaining)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-success">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  In Stock ({product.stock} ready to ship)
                </span>
              )}
            </div>

            <div className="mt-5 flex items-baseline gap-3">
              <span className="font-mono text-3xl font-bold text-ink-primary">
                {formatCurrency(product.price)}
              </span>
              {product.originalPrice && (
                <span className="font-mono text-lg text-ink-muted line-through">
                  {formatCurrency(product.originalPrice)}
                </span>
              )}
            </div>
          </div>

          <p className="text-sm leading-relaxed text-ink-secondary sm:text-base">
            {product.description}
          </p>

          <div className="border-y border-border-subtle py-6">
            <VariantSelector
              colors={product.variants?.colors}
              sizes={product.variants?.sizes}
              selectedColor={selectedColor}
              selectedSize={selectedSize}
              onSelectColor={setSelectedColor}
              onSelectSize={setSelectedSize}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex h-11 items-center rounded-xl border border-border-subtle bg-surface px-1">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-secondary hover:bg-surface-elevated hover:text-ink-primary cursor-pointer"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <span
                aria-label="Selected quantity"
                className="min-w-10 text-center font-mono text-sm font-semibold text-ink-primary"
              >
                {quantity}
              </span>
              <button
                type="button"
                disabled={quantity >= product.stock}
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                aria-label="Increase quantity"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-secondary hover:bg-surface-elevated hover:text-ink-primary disabled:opacity-35 cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <Button
              variant="primary"
              size="lg"
              disabled={isOutOfStock}
              onClick={handleAddToCart}
              className="flex-1"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              {isOutOfStock ? 'Currently Sold Out' : 'Add to Bag'}
            </Button>

            <Button
              variant="secondary"
              size="lg"
              onClick={() => toggleWishlist(product)}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
              aria-pressed={isWishlisted}
              className={cn(isWishlisted && 'border-accent/50 text-accent')}
            >
              <Heart className={cn('h-4 w-4', isWishlisted && 'fill-current')} aria-hidden="true" />
            </Button>
          </div>

          {product.specs?.length > 0 && (
            <div className="rounded-2xl border border-border-subtle bg-surface p-5">
              <h2 className="font-mono text-xs font-semibold tracking-wider text-ink-primary uppercase">
                Technical Specifications
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-ink-secondary">
                {product.specs.map((spec) => (
                  <li key={spec} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 text-xs text-ink-secondary">
            <div className="flex items-center gap-2.5 rounded-xl border border-border-subtle bg-surface p-3">
              <Truck className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <span>Free shipping over $150</span>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl border border-border-subtle bg-surface p-3">
              <ShieldCheck className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <span>2-year studio warranty</span>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20 border-t border-border-subtle pt-14">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="font-mono text-xs tracking-widest text-accent uppercase">
                STK // Pair With
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-ink-primary">
                Complementary Gear
              </h2>
            </div>
            <Link to="/shop" className="font-mono text-xs font-medium text-ink-secondary hover:text-accent">
              View all
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
