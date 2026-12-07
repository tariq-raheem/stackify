import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  MapPin,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { ProductImage } from '../components/ui/ProductImage'
import { useAuth } from '../hooks/useAuth'
import { useCart } from '../hooks/useCart'
import { addressesApi, ordersApi } from '../services/ecommerceApi'
import { cn, formatCurrency } from '../utils/format'

const STEPS = [
  { id: 1, label: 'Address' },
  { id: 2, label: 'Provider & Promo' },
  { id: 3, label: 'Verify Payment' },
]

export function CheckoutPage() {
  const { isAuthenticated, openAuthModal } = useAuth()
  const {
    items,
    subtotal,
    discount,
    total,
    appliedCoupon,
    availableCoupons,
    applyCoupon,
    removeCoupon,
    refreshCart,
    showToast,
  } = useCart()

  const [step, setStep] = useState(1)
  const [addresses, setAddresses] = useState([])
  const [selectedAddressId, setSelectedAddressId] = useState('')
  const [showNewAddress, setShowNewAddress] = useState(false)
  const [addrForm, setAddrForm] = useState({
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India',
  })
  const [addrBusy, setAddrBusy] = useState(false)
  const [provider, setProvider] = useState('razorpay')
  const [couponInput, setCouponInput] = useState('')
  const [couponError, setCouponError] = useState('')
  const [busy, setBusy] = useState(false)
  const [apiError, setApiError] = useState('')
  const [providerOrder, setProviderOrder] = useState(null)
  const [verifyForm, setVerifyForm] = useState({
    razorpay_order_id: '',
    razorpay_payment_id: '',
    razorpay_signature: '',
    paypalOrderId: '',
  })
  const [verifiedResponse, setVerifiedResponse] = useState(null)

  useEffect(() => {
    if (!isAuthenticated) return
    let active = true
    addressesApi
      .getAll({ page: 1, limit: 20 })
      .then((res) => {
        if (!active) return
        const list = res?.data?.addresses || []
        setAddresses(list)
        if (list.length > 0) {
          setSelectedAddressId((prev) => prev || list[0]._id)
        } else {
          setShowNewAddress(true)
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [isAuthenticated])

  const handleCreateAddress = async (event) => {
    event.preventDefault()
    setAddrBusy(true)
    setApiError('')
    try {
      const res = await addressesApi.create(addrForm)
      const created = res?.data
      if (created) {
        setAddresses((prev) => [created, ...prev])
        setSelectedAddressId(created._id)
        setShowNewAddress(false)
        setAddrForm({
          addressLine1: '',
          addressLine2: '',
          city: '',
          state: '',
          pincode: '',
          country: 'India',
        })
        showToast('Saved address to FreeAPI', 'success')
      }
    } catch (err) {
      setApiError(err?.message || 'Failed to save address')
    } finally {
      setAddrBusy(false)
    }
  }

  const handleDeleteAddress = async (id) => {
    setAddrBusy(true)
    try {
      await addressesApi.remove(id)
      setAddresses((prev) => prev.filter((a) => a._id !== id))
      if (selectedAddressId === id) {
        setSelectedAddressId('')
      }
      showToast('Deleted address')
    } catch (err) {
      showToast(err?.message || 'Could not delete address', 'error')
    } finally {
      setAddrBusy(false)
    }
  }

  const handleApplyCoupon = async (code) => {
    setCouponError('')
    try {
      await applyCoupon(code)
      setCouponInput('')
    } catch (err) {
      setCouponError(err?.message || 'Could not apply coupon')
    }
  }

  const handleGenerateProviderOrder = async () => {
    if (!selectedAddressId) {
      setApiError('Select or create a shipping address first.')
      return
    }
    setBusy(true)
    setApiError('')
    try {
      const res =
        provider === 'razorpay'
          ? await ordersApi.createRazorpayOrder(selectedAddressId)
          : await ordersApi.createPaypalOrder(selectedAddressId)

      const data = res?.data || {}
      setProviderOrder(data)
      setVerifyForm((prev) => ({
        ...prev,
        razorpay_order_id: data.id || '',
        paypalOrderId: data.id || '',
      }))
      setStep(3)
      showToast(`Generated ${provider} order on FreeAPI`, 'success')
    } catch (err) {
      setApiError(err?.message || `Failed to generate ${provider} order`)
    } finally {
      setBusy(false)
    }
  }

  const handleVerifyPayment = async (event) => {
    event.preventDefault()
    setBusy(true)
    setApiError('')
    try {
      const res =
        provider === 'razorpay'
          ? await ordersApi.verifyRazorpayPayment({
              razorpay_order_id: verifyForm.razorpay_order_id.trim(),
              razorpay_payment_id: verifyForm.razorpay_payment_id.trim(),
              razorpay_signature: verifyForm.razorpay_signature.trim(),
            })
          : await ordersApi.verifyPaypalPayment(verifyForm.paypalOrderId.trim())

      setVerifiedResponse(res)
      await refreshCart()
      showToast('Payment verified & order confirmed!', 'success')
    } catch (err) {
      setApiError(err?.message || 'Payment verification failed')
    } finally {
      setBusy(false)
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-border-subtle bg-surface text-accent">
          <KeyRound className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="font-display text-3xl font-bold text-ink-primary">
          Sign in to Checkout
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">
          Checkout creates real addresses, applies FreeAPI coupons, and generates Razorpay or
          PayPal orders on your authenticated account.
        </p>
        <Button variant="primary" size="lg" className="mt-6" onClick={openAuthModal}>
          Sign In / Demo Account
        </Button>
      </div>
    )
  }

  if (verifiedResponse) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="rounded-2xl border border-border-subtle bg-surface p-8 text-center sm:p-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-success/30 bg-success/15 text-success">
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          </div>
          <Badge tone="success" className="mt-6">
            Payment Verified via FreeAPI
          </Badge>
          <h1 className="mt-3 font-display text-3xl font-bold text-ink-primary">
            Order Placed Successfully
          </h1>
          <p className="mt-2 text-sm text-ink-secondary">
            {verifiedResponse?.message || 'Your order has been confirmed and your cart was cleared.'}
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/orders">
              <Button variant="primary" size="lg">
                View Order History &amp; Tracker
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
            <Link to="/shop">
              <Button variant="secondary" size="lg">
                Continue Shopping
              </Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-border-subtle bg-surface text-ink-muted">
          <ShoppingBag className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="font-display text-3xl font-bold text-ink-primary">Your FreeAPI cart is empty</h1>
        <p className="mt-2 text-sm text-ink-secondary">
          Add products from the live FreeAPI catalog before generating a checkout order.
        </p>
        <Link to="/shop" className="mt-6">
          <Button variant="primary" size="lg">
            Browse Catalog
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="mb-10">
        <Link
          to="/shop"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-ink-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Return to shop
        </Link>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink-primary">
          FreeAPI Checkout
        </h1>

        <ol aria-label="Checkout progress" className="mt-6 flex items-center gap-3 sm:gap-6">
          {STEPS.map((item, idx) => {
            const isCurrent = step === item.id
            const isComplete = step > item.id
            return (
              <li key={item.id} className="flex items-center gap-2.5">
                <span
                  className={cn(
                    'flex h-7 w-7 items-center justify-center rounded-full font-mono text-xs font-bold transition-colors',
                    isCurrent
                      ? 'bg-accent text-accent-ink'
                      : isComplete
                        ? 'border border-success/40 bg-success/20 text-success'
                        : 'border border-border-strong bg-surface text-ink-muted',
                  )}
                >
                  {isComplete ? '✓' : item.id}
                </span>
                <span
                  className={cn(
                    'text-sm font-medium',
                    isCurrent || isComplete ? 'text-ink-primary' : 'text-ink-muted',
                  )}
                >
                  {item.label}
                </span>
                {idx < STEPS.length - 1 && (
                  <span className="hidden h-px w-10 bg-border-subtle sm:block" />
                )}
              </li>
            )
          })}
        </ol>
      </div>

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8 lg:col-span-7">
          {step === 1 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-xl font-semibold text-ink-primary">
                  Select Shipping Address
                </h2>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setShowNewAddress((prev) => !prev)}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  {showNewAddress ? 'Hide Form' : 'New Address'}
                </Button>
              </div>

              {addresses.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {addresses.map((addr) => {
                    const selected = selectedAddressId === addr._id
                    return (
                      <div
                        key={addr._id}
                        className={cn(
                          'flex items-start justify-between gap-2 rounded-xl border p-4 transition-colors',
                          selected
                            ? 'border-accent bg-canvas ring-1 ring-accent/30'
                            : 'border-border-subtle bg-canvas/60',
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedAddressId(addr._id)}
                          className="flex flex-1 items-start gap-2.5 text-left cursor-pointer"
                        >
                          <MapPin
                            className={cn(
                              'mt-0.5 h-4 w-4 shrink-0',
                              selected ? 'text-accent' : 'text-ink-muted',
                            )}
                            aria-hidden="true"
                          />
                          <div className="text-xs">
                            <p className="font-semibold text-ink-primary">{addr.addressLine1}</p>
                            {addr.addressLine2 && (
                              <p className="text-ink-secondary">{addr.addressLine2}</p>
                            )}
                            <p className="text-ink-secondary">
                              {addr.city}, {addr.state} {addr.pincode}
                            </p>
                            <p className="text-ink-muted">{addr.country}</p>
                          </div>
                        </button>
                        <button
                          type="button"
                          disabled={addrBusy}
                          onClick={() => handleDeleteAddress(addr._id)}
                          aria-label="Delete address"
                          className="rounded-lg p-1 text-ink-muted hover:text-danger cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    )
                  })}
                </div>
              )}

              {showNewAddress && (
                <form
                  onSubmit={handleCreateAddress}
                  className="space-y-4 rounded-xl border border-border-subtle bg-canvas p-5"
                >
                  <p className="font-mono text-xs font-semibold text-ink-primary uppercase">
                    POST /ecommerce/addresses
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field
                      id="addrLine1"
                      label="Address Line 1"
                      required
                      value={addrForm.addressLine1}
                      onChange={(v) => setAddrForm((a) => ({ ...a, addressLine1: v }))}
                      placeholder="New lane central, D-203"
                    />
                    <Field
                      id="addrLine2"
                      label="Address Line 2 (Optional)"
                      value={addrForm.addressLine2}
                      onChange={(v) => setAddrForm((a) => ({ ...a, addressLine2: v }))}
                      placeholder="Opposite central park"
                    />
                    <Field
                      id="addrCity"
                      label="City"
                      required
                      value={addrForm.city}
                      onChange={(v) => setAddrForm((a) => ({ ...a, city: v }))}
                      placeholder="Mumbai"
                    />
                    <Field
                      id="addrState"
                      label="State"
                      required
                      value={addrForm.state}
                      onChange={(v) => setAddrForm((a) => ({ ...a, state: v }))}
                      placeholder="Maharashtra"
                    />
                    <Field
                      id="addrPincode"
                      label="Pincode"
                      required
                      value={addrForm.pincode}
                      onChange={(v) => setAddrForm((a) => ({ ...a, pincode: v }))}
                      placeholder="409209"
                    />
                    <Field
                      id="addrCountry"
                      label="Country"
                      required
                      value={addrForm.country}
                      onChange={(v) => setAddrForm((a) => ({ ...a, country: v }))}
                      placeholder="India"
                    />
                  </div>
                  <Button type="submit" variant="dark" size="md" loading={addrBusy}>
                    Save Address
                  </Button>
                </form>
              )}

              {apiError && <p className="text-xs text-danger">{apiError}</p>}

              <Button
                type="button"
                variant="primary"
                size="lg"
                disabled={!selectedAddressId}
                onClick={() => {
                  setApiError('')
                  setStep(2)
                }}
              >
                Continue to Payment Provider
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <h2 className="font-display text-xl font-semibold text-ink-primary">
                Select Payment Provider
              </h2>

              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  {
                    id: 'razorpay',
                    title: 'Razorpay',
                    endpoint: 'POST /ecommerce/orders/provider/razorpay',
                  },
                  {
                    id: 'paypal',
                    title: 'PayPal',
                    endpoint: 'POST /ecommerce/orders/provider/paypal',
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setProvider(opt.id)}
                    className={cn(
                      'rounded-xl border p-4 text-left transition-colors cursor-pointer',
                      provider === opt.id
                        ? 'border-accent bg-canvas ring-1 ring-accent/30'
                        : 'border-border-subtle bg-canvas/60 hover:border-border-strong',
                    )}
                  >
                    <p className="font-display text-base font-bold text-ink-primary">{opt.title}</p>
                    <p className="mt-1 font-mono text-[11px] text-ink-muted">{opt.endpoint}</p>
                  </button>
                ))}
              </div>

              {apiError && (
                <div className="rounded-xl border border-danger/30 bg-danger/10 p-3.5 text-xs text-danger">
                  {apiError}
                </div>
              )}

              <div className="flex flex-wrap gap-3">
                <Button variant="secondary" size="lg" onClick={() => setStep(1)}>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back
                </Button>
                <Button
                  variant="primary"
                  size="lg"
                  loading={busy}
                  onClick={handleGenerateProviderOrder}
                >
                  Generate {provider === 'razorpay' ? 'Razorpay' : 'PayPal'} Order
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <form onSubmit={handleVerifyPayment} className="space-y-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-xl font-semibold text-ink-primary">
                  Verify {provider === 'razorpay' ? 'Razorpay' : 'PayPal'} Payment
                </h2>
                <Badge tone="accent">{providerOrder?.id || 'Order Created'}</Badge>
              </div>

              {providerOrder && (
                <pre className="max-h-40 overflow-auto rounded-xl border border-border-subtle bg-canvas p-3 font-mono text-[11px] text-ink-secondary">
                  {JSON.stringify(providerOrder, null, 2)}
                </pre>
              )}

              {provider === 'razorpay' ? (
                <div className="grid gap-3 sm:grid-cols-3">
                  <Field
                    id="rp-order-id"
                    label="razorpay_order_id"
                    required
                    value={verifyForm.razorpay_order_id}
                    onChange={(v) => setVerifyForm((p) => ({ ...p, razorpay_order_id: v }))}
                  />
                  <Field
                    id="rp-payment-id"
                    label="razorpay_payment_id"
                    required
                    value={verifyForm.razorpay_payment_id}
                    onChange={(v) => setVerifyForm((p) => ({ ...p, razorpay_payment_id: v }))}
                    placeholder="pay_..."
                  />
                  <Field
                    id="rp-signature"
                    label="razorpay_signature"
                    required
                    value={verifyForm.razorpay_signature}
                    onChange={(v) => setVerifyForm((p) => ({ ...p, razorpay_signature: v }))}
                    placeholder="hmac signature"
                  />
                </div>
              ) : (
                <Field
                  id="pp-order-id"
                  label="PayPal orderId"
                  required
                  value={verifyForm.paypalOrderId}
                  onChange={(v) => setVerifyForm((p) => ({ ...p, paypalOrderId: v }))}
                />
              )}

              {apiError && (
                <div className="rounded-xl border border-danger/30 bg-danger/10 p-3.5 text-xs text-danger">
                  {apiError}
                </div>
              )}

              <div className="flex flex-wrap gap-3">
                <Button type="button" variant="secondary" size="lg" onClick={() => setStep(2)}>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back
                </Button>
                <Button type="submit" variant="primary" size="lg" loading={busy}>
                  Verify &amp; Complete Order
                </Button>
              </div>
            </form>
          )}
        </div>

        {/* Order Summary Sidebar */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-border-subtle bg-surface p-6 sm:p-7">
            <h2 className="font-display text-lg font-semibold text-ink-primary">
              FreeAPI Cart Summary
            </h2>

            <ul className="mt-5 divide-y divide-border-subtle">
              {items.map((item) => (
                <li key={item.key} className="flex items-center gap-3.5 py-3.5 first:pt-0">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-border-subtle">
                    <ProductImage src={item.image} alt={item.title} category={item.category} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink-primary">{item.title}</p>
                    <p className="font-mono text-xs text-ink-muted">Qty {item.quantity}</p>
                  </div>
                  <span className="font-mono text-sm font-medium text-ink-primary">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-2.5 border-t border-border-subtle pt-4">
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
                      placeholder="FreeAPI coupon code"
                      aria-label="Checkout coupon code"
                      className="h-9 min-w-0 flex-1 rounded-xl border border-border-subtle bg-canvas px-3 font-mono text-xs text-ink-primary placeholder:text-ink-muted focus:border-accent focus:outline-none"
                    />
                    <Button type="submit" variant="dark" size="sm">
                      Apply
                    </Button>
                  </div>
                  {couponError && <p className="text-[11px] text-danger">{couponError}</p>}
                </form>
              )}

              {availableCoupons.length > 0 && !appliedCoupon && (
                <div className="flex flex-wrap gap-1.5">
                  {availableCoupons.slice(0, 3).map((c) => (
                    <button
                      key={c._id}
                      type="button"
                      onClick={() => handleApplyCoupon(c.couponCode)}
                      className="rounded-lg border border-border-subtle bg-canvas px-2 py-1 font-mono text-[10px] font-semibold text-ink-primary hover:border-accent cursor-pointer"
                    >
                      {c.couponCode} (-${c.discountValue})
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-5 space-y-2 border-t border-border-subtle pt-5 text-sm">
              <div className="flex justify-between text-ink-secondary">
                <span>Cart Total</span>
                <span className="font-mono text-ink-primary">{formatCurrency(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-success">
                  <span>Coupon Discount</span>
                  <span className="font-mono">-{formatCurrency(discount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-border-subtle pt-3 text-base font-bold text-ink-primary">
                <span>Discounted Total</span>
                <span className="font-mono text-accent">{formatCurrency(total)}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}

function Field({
  id,
  label,
  value,
  onChange,
  placeholder = '',
  required = false,
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-ink-secondary">
        {label}
      </label>
      <input
        id={id}
        name={id}
        type="text"
        required={required}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm text-ink-primary placeholder:text-ink-muted focus:border-accent focus:bg-canvas focus:outline-none"
      />
    </div>
  )
}
