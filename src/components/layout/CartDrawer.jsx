import { useState } from 'react'
import { ArrowRight, KeyRound, Minus, Plus, ShoppingBag, Tag, Trash2, Truck, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useCart } from '../../hooks/useCart'
import { formatCurrency } from '../../utils/format'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { ProductImage } from '../ui/ProductImage'

export function CartDrawer() {
  const { isAuthenticated, openAuthModal } = useAuth()
  const {
    items,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
    appliedCoupon,
    availableCoupons,
    applyCoupon,
    removeCoupon,
    itemCount,
    subtotal,
    discount,
    total,
    freeShippingThreshold,
    amountToFreeShipping,
  } = useCart()
  const navigate = useNavigate()
  const [couponInput, setCouponInput] = useState('')
  const [couponError, setCouponError] = useState('')
  const [couponBusy, setCouponBusy] = useState(false)

  const shippingProgress = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100))

  const handleCheckout = () => {
    closeCart()
    navigate('/checkout')
  }

  const handleApplyCoupon = async (codeToApply) => {
    setCouponError('')
    setCouponBusy(true)
    try {
      await applyCoupon(codeToApply)
      setCouponInput('')
    } catch (err) {
      setCouponError(err?.message || 'Could not apply coupon')
    } finally {
      setCouponBusy(false)
    }
  }

  return (
    <Modal
      isOpen={isCartOpen}
      onClose={closeCart}
      variant="drawer"
      title={`Your Bag (${itemCount})`}
      description={
        !isAuthenticated
          ? 'Sign in to sync your live FreeAPI cart.'
          : amountToFreeShipping > 0
            ? `Add ${formatCurrency(amountToFreeShipping)} more for complimentary shipping`
            : 'Complimentary express shipping unlocked'
      }
      footer={
        isAuthenticated && items.length > 0 ? (
          <div className="space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-ink-secondary">
                <span>Cart Total</span>
                <span className="font-mono text-ink-primary">{formatCurrency(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-success">
                  <span>Coupon ({appliedCoupon?.couponCode})</span>
                  <span className="font-mono">-{formatCurrency(discount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-border-subtle pt-2.5 text-base font-semibold text-ink-primary">
                <span>Discounted Total</span>
                <span className="font-mono">{formatCurrency(total)}</span>
              </div>
            </div>

            <div className="flex gap-2.5">
              <Button variant="primary" size="lg" className="flex-1" onClick={handleCheckout}>
                Checkout
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button
                variant="secondary"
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
      {!isAuthenticated ? (
        <div className="flex h-full flex-col items-center justify-center py-16 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-border-subtle bg-surface text-accent">
            <KeyRound className="h-7 w-7" aria-hidden="true" />
          </div>
          <h3 className="font-display text-lg font-semibold text-ink-primary">
            Sign in to access your FreeAPI Cart
          </h3>
          <p className="mt-1.5 max-w-xs text-sm text-ink-secondary">
            Cart items, coupons, and orders are synced directly with the FreeAPI backend.
          </p>
          <Button
            variant="primary"
            className="mt-6"
            onClick={() => {
              closeCart()
              openAuthModal()
            }}
          >
            Sign In / Demo Account
          </Button>
        </div>
      ) : items.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center py-16 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-border-subtle bg-surface text-ink-muted">
            <ShoppingBag className="h-7 w-7" aria-hidden="true" />
          </div>
          <h3 className="font-display text-lg font-semibold text-ink-primary">
            Your bag is empty
          </h3>
          <p className="mt-1.5 max-w-xs text-sm text-ink-secondary">
            Browse live products from FreeAPI and add items to your cart.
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
          <div className="rounded-xl border border-border-subtle bg-surface p-3.5">
            <div className="mb-2 flex items-center gap-2 text-xs text-ink-secondary">
              <Truck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              <span>
                {amountToFreeShipping > 0
                  ? `${formatCurrency(amountToFreeShipping)} away from free shipping`
                  : 'Free express shipping applied'}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-elevated">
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
                      <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
                        {formatCurrency(item.price)} each
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      aria-label={`Remove ${item.title} from bag`}
                      className="rounded-lg p-1 text-ink-muted transition-colors hover:bg-surface hover:text-danger cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-lg border border-border-subtle bg-surface">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        aria-label={`Decrease quantity of ${item.title}`}
                        className="flex h-7 w-7 items-center justify-center text-ink-secondary hover:text-ink-primary cursor-pointer"
                      >
                        <Minus className="h-3 w-3" aria-hidden="true" />
                      </button>
                      <span
                        aria-label="Quantity"
                        className="min-w-7 text-center font-mono text-xs font-semibold text-ink-primary"
                      >
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={item.quantity >= item.maxStock}
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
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

          {/* FreeAPI Coupon Box */}
          <div className="space-y-2.5 border-t border-border-subtle pt-4">
            {appliedCoupon ? (
              <div className="flex items-center justify-between rounded-xl border border-success/30 bg-success/10 px-3 py-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-success">
                  <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                  {appliedCoupon.couponCode} (-{formatCurrency(discount)})
                </span>
                <button
                  type="button"
                  onClick={removeCoupon}
                  aria-label="Remove coupon code"
                  className="text-ink-secondary hover:text-danger cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  handleApplyCoupon(couponInput)
                }}
                className="space-y-1.5"
              >
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => {
                      setCouponInput(e.target.value)
                      if (couponError) setCouponError('')
                    }}
                    placeholder="Enter FreeAPI coupon code"
                    aria-label="Coupon code"
                    className="h-9 min-w-0 flex-1 rounded-xl border border-border-subtle bg-surface px-3 font-mono text-xs text-ink-primary placeholder:text-ink-muted focus:border-accent focus:bg-canvas focus:outline-none"
                  />
                  <Button type="submit" variant="dark" size="sm" loading={couponBusy}>
                    Apply
                  </Button>
                </div>
                {couponError && <p className="text-[11px] text-danger">{couponError}</p>}
              </form>
            )}

            {availableCoupons.length > 0 && !appliedCoupon && (
              <div>
                <p className="mb-1.5 font-mono text-[10px] text-ink-muted uppercase">
                  Available FreeAPI Coupons
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {availableCoupons.slice(0, 4).map((c) => (
                    <button
                      key={c._id}
                      type="button"
                      onClick={() => handleApplyCoupon(c.couponCode)}
                      className="rounded-lg border border-border-subtle bg-surface px-2 py-1 font-mono text-[10px] font-semibold text-ink-primary hover:border-accent cursor-pointer"
                    >
                      {c.couponCode} (-${c.discountValue} / min ${c.minimumCartValue})
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </Modal>
  )
}
