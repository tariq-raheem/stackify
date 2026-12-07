import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, Truck } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../../hooks/useCart'
import { formatCurrency } from '../../utils/format'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { ProductImage } from '../ui/ProductImage'

export function CartDrawer() {
  const {
    items,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
    itemCount,
    subtotal,
    shipping,
    tax,
    total,
    freeShippingThreshold,
    amountToFreeShipping,
  } = useCart()
  const navigate = useNavigate()

  const shippingProgress = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100))

  const handleCheckout = () => {
    closeCart()
    navigate('/checkout')
  }

  return (
    <Modal
      isOpen={isCartOpen}
      onClose={closeCart}
      variant="drawer"
      title={`Your Bag (${itemCount})`}
      description={
        amountToFreeShipping > 0
          ? `Add ${formatCurrency(amountToFreeShipping)} more for complimentary shipping`
          : 'Complimentary express shipping unlocked'
      }
      footer={
        items.length > 0 ? (
          <div className="space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-ink-secondary">
                <span>Subtotal</span>
                <span className="font-mono text-ink-primary">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-ink-secondary">
                <span>Shipping</span>
                <span className="font-mono text-ink-primary">
                  {shipping === 0 ? 'FREE' : formatCurrency(shipping)}
                </span>
              </div>
              <div className="flex justify-between text-ink-secondary">
                <span>Estimated Tax (8%)</span>
                <span className="font-mono text-ink-primary">{formatCurrency(tax)}</span>
              </div>
              <div className="flex justify-between border-t border-border-subtle pt-2.5 text-base font-semibold text-ink-primary">
                <span>Total</span>
                <span className="font-mono">{formatCurrency(total)}</span>
              </div>
            </div>

            <div className="flex gap-2.5">
              <Button variant="primary" size="lg" className="flex-1" onClick={handleCheckout}>
                Checkout
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button
                variant="ghost"
                size="lg"
                onClick={clearCart}
                aria-label="Clear shopping bag"
                title="Clear bag"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        ) : null
      }
    >
      {items.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center py-16 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-border-subtle bg-surface-elevated text-ink-muted">
            <ShoppingBag className="h-7 w-7" aria-hidden="true" />
          </div>
          <h3 className="font-display text-lg font-semibold text-ink-primary">
            Your bag is empty
          </h3>
          <p className="mt-1.5 max-w-xs text-sm text-ink-secondary">
            Explore studio audio, precision input tools, and modular everyday carry.
          </p>
          <Button
            variant="primary"
            className="mt-6"
            onClick={() => {
              closeCart()
              navigate('/shop')
            }}
          >
            Browse Catalog
          </Button>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="rounded-xl border border-border-subtle bg-surface-elevated/60 p-3">
            <div className="mb-2 flex items-center gap-2 text-xs text-ink-secondary">
              <Truck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              <span>
                {amountToFreeShipping > 0
                  ? `${formatCurrency(amountToFreeShipping)} away from free shipping`
                  : 'Free express shipping applied'}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface">
              <div
                className="h-full rounded-full bg-accent transition-all duration-300"
                style={{ width: `${shippingProgress}%` }}
              />
            </div>
          </div>

          <ul className="divide-y divide-border-subtle" aria-label="Cart items">
            {items.map((item) => (
              <li key={item.key} className="flex gap-3.5 py-4 first:pt-0 last:pb-0">
                <Link
                  to={`/product/${item.slug}`}
                  onClick={closeCart}
                  className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-border-subtle bg-surface-elevated"
                >
                  <ProductImage src={item.image} alt={item.title} category={item.category} />
                </Link>

                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={closeCart}
                        className="font-display text-sm font-semibold text-ink-primary hover:text-accent"
                      >
                        {item.title}
                      </Link>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {item.variant.color} · {item.variant.size}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      aria-label={`Remove ${item.title} from bag`}
                      className="rounded-lg p-1 text-ink-muted transition-colors hover:bg-surface-elevated hover:text-danger cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-lg border border-border-subtle bg-surface-elevated">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity - 1)}
                        aria-label={`Decrease quantity of ${item.title}`}
                        className="flex h-7 w-7 items-center justify-center text-ink-secondary hover:text-ink-primary cursor-pointer"
                      >
                        <Minus className="h-3 w-3" aria-hidden="true" />
                      </button>
                      <span
                        aria-label="Quantity"
                        className="min-w-7 text-center font-mono text-xs font-medium text-ink-primary"
                      >
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={item.quantity >= item.maxStock}
                        onClick={() => updateQuantity(item.key, item.quantity + 1)}
                        aria-label={`Increase quantity of ${item.title}`}
                        className="flex h-7 w-7 items-center justify-center text-ink-secondary hover:text-ink-primary disabled:opacity-35 cursor-pointer"
                      >
                        <Plus className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>

                    <span className="font-mono text-sm font-semibold text-ink-primary">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Modal>
  )
}
