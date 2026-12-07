import { Heart, ShoppingBag, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../../hooks/useCart'
import { getProducts } from '../../services/productService'
import { formatCurrency } from '../../utils/format'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { ProductImage } from '../ui/ProductImage'

export function WishlistModal() {
  const { wishlist, isWishlistOpen, closeWishlist, toggleWishlist, addItem } = useCart()
  const [savedProducts, setSavedProducts] = useState([])

  useEffect(() => {
    if (!isWishlistOpen) return
    let active = true
    getProducts().then(({ products }) => {
      if (active) {
        setSavedProducts(products.filter((product) => wishlist.includes(product.id)))
      }
    })
    return () => {
      active = false
    }
  }, [isWishlistOpen, wishlist])

  const handleMoveToBag = (product) => {
    const defaultVariant = {
      color: product.variants?.colors?.[0]?.name || 'Standard',
      size: product.variants?.sizes?.[0] || 'Standard',
    }
    addItem(product, defaultVariant, 1, { openDrawer: true })
  }

  return (
    <Modal
      isOpen={isWishlistOpen}
      onClose={closeWishlist}
      title={`Saved Items (${wishlist.length})`}
      description="Items bookmarked for your workspace or carry setup."
    >
      {savedProducts.length === 0 ? (
        <div className="flex flex-col items-center py-12 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-border-subtle bg-surface-elevated text-ink-muted">
            <Heart className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="font-display text-base font-medium text-ink-primary">
            No saved items yet
          </p>
          <p className="mt-1 text-xs text-ink-secondary">
            Tap the heart icon on any product to keep track of it here.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-border-subtle">
          {savedProducts.map((product) => (
            <li key={product.id} className="flex items-center gap-3.5 py-3.5 first:pt-0 last:pb-0">
              <Link
                to={`/product/${product.slug}`}
                onClick={closeWishlist}
                className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-border-subtle"
              >
                <ProductImage
                  src={product.images?.[0]}
                  alt={product.title}
                  category={product.category}
                />
              </Link>
              <div className="min-w-0 flex-1">
                <Link
                  to={`/product/${product.slug}`}
                  onClick={closeWishlist}
                  className="block truncate font-display text-sm font-semibold text-ink-primary hover:text-accent"
                >
                  {product.title}
                </Link>
                <p className="mt-0.5 font-mono text-xs text-ink-secondary">
                  {formatCurrency(product.price)}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={product.stock <= 0}
                  onClick={() => handleMoveToBag(product)}
                >
                  <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                  Add
                </Button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  aria-label={`Remove ${product.title} from wishlist`}
                  className="rounded-lg p-2 text-ink-muted hover:bg-surface-elevated hover:text-danger cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  )
}
