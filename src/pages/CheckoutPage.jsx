import { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Lock,
  PackageCheck,
  ShoppingBag,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { ProductImage } from '../components/ui/ProductImage'
import { useCart } from '../hooks/useCart'
import { cn, formatCurrency } from '../utils/format'

const STEPS = [
  { id: 1, label: 'Shipping' },
  { id: 2, label: 'Payment' },
  { id: 3, label: 'Review' },
]

const INITIAL_FORM = {
  fullName: '',
  email: '',
  address: '',
  city: '',
  postalCode: '',
  country: 'United States',
  cardName: '',
  cardNumber: '',
  expiry: '',
  cvc: '',
}

function validateShipping(form) {
  const errors = {}
  if (!form.fullName.trim() || form.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.'
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = 'Please enter a valid email address.'
  }
  if (!form.address.trim() || form.address.trim().length < 5) {
    errors.address = 'Please enter a complete street address.'
  }
  if (!form.city.trim()) {
    errors.city = 'City is required.'
  }
  if (!form.postalCode.trim() || form.postalCode.trim().length < 3) {
    errors.postalCode = 'Valid postal code is required.'
  }
  return errors
}

function validatePayment(form) {
  const errors = {}
  const digits = form.cardNumber.replace(/\D/g, '')
  if (!form.cardName.trim()) {
    errors.cardName = 'Name on card is required.'
  }
  if (digits.length < 13 || digits.length > 19) {
    errors.cardNumber = 'Enter a valid 13–19 digit card number.'
  }
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(form.expiry.trim())) {
    errors.expiry = 'Use MM/YY format.'
  }
  if (!/^\d{3,4}$/.test(form.cvc.trim())) {
    errors.cvc = 'Enter a 3 or 4 digit security code.'
  }
  return errors
}

function formatCardDisplay(value) {
  const digits = value.replace(/\D/g, '').slice(0, 16)
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ')
}

function formatExpiryDisplay(value) {
  const digits = value.replace(/\D/g, '').slice(0, 4)
  if (digits.length <= 2) return digits
  return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

export function CheckoutPage() {
  const { items, subtotal, shipping, tax, total, placeOrder } = useCart()

  const [step, setStep] = useState(1)
  const [form, setForm] = useState(INITIAL_FORM)
  const [errors, setErrors] = useState({})
  const [confirmedOrder, setConfirmedOrder] = useState(null)

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const handleNextStep = () => {
    if (step === 1) {
      const shippingErrors = validateShipping(form)
      if (Object.keys(shippingErrors).length > 0) {
        setErrors(shippingErrors)
        return
      }
      setErrors({})
      setStep(2)
      return
    }

    if (step === 2) {
      const paymentErrors = validatePayment(form)
      if (Object.keys(paymentErrors).length > 0) {
        setErrors(paymentErrors)
        return
      }
      setErrors({})
      setStep(3)
    }
  }

  const handlePlaceOrder = (event) => {
    event.preventDefault()
    const allErrors = { ...validateShipping(form), ...validatePayment(form) }
    if (Object.keys(allErrors).length > 0) {
      setErrors(allErrors)
      return
    }

    const orderNumber = `STK-${Math.floor(100000 + Math.random() * 900000)}`
    const snapshot = {
      orderNumber,
      email: form.email,
      fullName: form.fullName,
      address: `${form.address}, ${form.city} ${form.postalCode}, ${form.country}`,
      lastFour: form.cardNumber.replace(/\D/g, '').slice(-4),
      items: [...items],
      subtotal,
      shipping,
      tax,
      total,
    }

    const savedOrder = placeOrder(snapshot)
    setConfirmedOrder(savedOrder)
  }

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="rounded-2xl border border-border-subtle bg-surface p-8 text-center sm:p-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-success/30 bg-success/15 text-success">
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          </div>

          <Badge tone="success" className="mt-6">
            Order Confirmed
          </Badge>
          <h1 className="mt-3 font-display text-3xl font-bold text-ink-primary">
            Thank you, {confirmedOrder.fullName}
          </h1>
          <p className="mt-2 text-sm text-ink-secondary">
            Confirmation sent to{' '}
            <span className="font-medium text-ink-primary">{confirmedOrder.email}</span>. Reference{' '}
            <span className="font-mono font-semibold text-accent">
              {confirmedOrder.orderNumber}
            </span>
          </p>
          <p className="mt-1 font-mono text-xs text-ink-muted">
            Tracking {confirmedOrder.trackingCode} · Est. delivery {confirmedOrder.estimatedDelivery}
          </p>

          <div className="mt-8 rounded-2xl border border-border-subtle bg-canvas p-6 text-left">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-4 text-xs text-ink-secondary">
              <span className="inline-flex items-center gap-2">
                <PackageCheck className="h-4 w-4 text-accent" aria-hidden="true" />
                Shipping to: <strong className="text-ink-primary">{confirmedOrder.address}</strong>
              </span>
              <span className="font-mono">Card •••• {confirmedOrder.lastFour}</span>
            </div>

            <ul className="divide-y divide-border-subtle py-2">
              {confirmedOrder.items.map((item) => (
                <li key={item.key} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-medium text-ink-primary">
                      {item.title} × {item.quantity}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {item.variant.color} · {item.variant.size}
                    </p>
                  </div>
                  <span className="font-mono text-ink-primary">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="space-y-1.5 border-t border-border-subtle pt-4 text-sm">
              <div className="flex justify-between text-ink-secondary">
                <span>Subtotal</span>
                <span className="font-mono">{formatCurrency(confirmedOrder.subtotal)}</span>
              </div>
              <div className="flex justify-between text-ink-secondary">
                <span>Shipping</span>
                <span className="font-mono">
                  {confirmedOrder.shipping === 0 ? 'FREE' : formatCurrency(confirmedOrder.shipping)}
                </span>
              </div>
              <div className="flex justify-between text-ink-secondary">
                <span>Tax</span>
                <span className="font-mono">{formatCurrency(confirmedOrder.tax)}</span>
              </div>
              <div className="flex justify-between pt-2 text-base font-semibold text-ink-primary">
                <span>Total Charged</span>
                <span className="font-mono text-accent">
                  {formatCurrency(confirmedOrder.total)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to={`/orders/${confirmedOrder.orderNumber}`}>
              <Button variant="primary" size="lg">
                Track This Order
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
            <Link to="/orders">
              <Button variant="dark" size="lg">
                Order History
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
        <h1 className="font-display text-3xl font-bold text-ink-primary">Your bag is empty</h1>
        <p className="mt-2 text-sm text-ink-secondary">
          Add studio hardware or carry goods to your bag before checking out.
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
          Checkout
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
                        ? 'bg-success/20 text-success border border-success/40'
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
        <form
          onSubmit={handlePlaceOrder}
          noValidate
          className="rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8 lg:col-span-7"
        >
          {step === 1 && (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-semibold text-ink-primary">
                Shipping Destination
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  id="fullName"
                  label="Full Name"
                  value={form.fullName}
                  error={errors.fullName}
                  placeholder="Alex Mercer"
                  onChange={(val) => handleFieldChange('fullName', val)}
                />
                <Field
                  id="email"
                  type="email"
                  label="Email Address"
                  value={form.email}
                  error={errors.email}
                  placeholder="alex@studio.com"
                  onChange={(val) => handleFieldChange('email', val)}
                />
              </div>

              <Field
                id="address"
                label="Street Address"
                value={form.address}
                error={errors.address}
                placeholder="742 Evergreen Terrace, Suite 4B"
                onChange={(val) => handleFieldChange('address', val)}
              />

              <div className="grid gap-4 sm:grid-cols-3">
                <Field
                  id="city"
                  label="City"
                  value={form.city}
                  error={errors.city}
                  placeholder="San Francisco"
                  onChange={(val) => handleFieldChange('city', val)}
                />
                <Field
                  id="postalCode"
                  label="Postal Code"
                  value={form.postalCode}
                  error={errors.postalCode}
                  placeholder="94107"
                  onChange={(val) => handleFieldChange('postalCode', val)}
                />
                <Field
                  id="country"
                  label="Country"
                  value={form.country}
                  onChange={(val) => handleFieldChange('country', val)}
                />
              </div>

              <div className="pt-4">
                <Button type="button" variant="primary" size="lg" onClick={handleNextStep}>
                  Continue to Payment
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold text-ink-primary">
                  Payment Details
                </h2>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-muted">
                  <Lock className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  Simulated Encrypted Form
                </span>
              </div>

              <Field
                id="cardName"
                label="Cardholder Name"
                value={form.cardName}
                error={errors.cardName}
                placeholder="ALEX MERCER"
                onChange={(val) => handleFieldChange('cardName', val)}
              />

              <Field
                id="cardNumber"
                label="Card Number"
                value={form.cardNumber}
                error={errors.cardNumber}
                placeholder="4242 4242 4242 4242"
                inputMode="numeric"
                onChange={(val) => handleFieldChange('cardNumber', formatCardDisplay(val))}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  id="expiry"
                  label="Expiration (MM/YY)"
                  value={form.expiry}
                  error={errors.expiry}
                  placeholder="09/28"
                  inputMode="numeric"
                  onChange={(val) => handleFieldChange('expiry', formatExpiryDisplay(val))}
                />
                <Field
                  id="cvc"
                  label="Security Code (CVC)"
                  value={form.cvc}
                  error={errors.cvc}
                  placeholder="424"
                  inputMode="numeric"
                  maxLength={4}
                  onChange={(val) => handleFieldChange('cvc', val.replace(/\D/g, '').slice(0, 4))}
                />
              </div>

              <div className="flex flex-wrap gap-3 pt-4">
                <Button type="button" variant="secondary" size="lg" onClick={() => setStep(1)}>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back
                </Button>
                <Button type="button" variant="primary" size="lg" onClick={handleNextStep}>
                  Review Order
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <h2 className="font-display text-xl font-semibold text-ink-primary">
                Review &amp; Confirm
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-border-subtle bg-canvas p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-ink-muted uppercase">Ship To</span>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-xs font-medium text-accent hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-ink-primary">{form.fullName}</p>
                  <p className="mt-1 text-xs text-ink-secondary">{form.address}</p>
                  <p className="text-xs text-ink-secondary">
                    {form.city}, {form.postalCode} · {form.country}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">{form.email}</p>
                </div>

                <div className="rounded-2xl border border-border-subtle bg-canvas p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-ink-muted uppercase">Payment</span>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="text-xs font-medium text-accent hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-ink-primary">
                    <CreditCard className="h-4 w-4 text-accent" aria-hidden="true" />
                    <span>Card ending in {form.cardNumber.replace(/\D/g, '').slice(-4)}</span>
                  </div>
                  <p className="mt-1 text-xs text-ink-secondary">{form.cardName}</p>
                  <p className="text-xs text-ink-muted">Expires {form.expiry}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Button type="button" variant="secondary" size="lg" onClick={() => setStep(2)}>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back
                </Button>
                <Button type="submit" variant="primary" size="lg" className="flex-1 sm:flex-none">
                  Place Order ({formatCurrency(total)})
                </Button>
              </div>
            </div>
          )}
        </form>

        {/* Order Summary Sidebar */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-border-subtle bg-surface p-6 sm:p-7">
            <h2 className="font-display text-lg font-semibold text-ink-primary">
              Order Summary
            </h2>

            <ul className="mt-5 divide-y divide-border-subtle">
              {items.map((item) => (
                <li key={item.key} className="flex items-center gap-3.5 py-3.5 first:pt-0">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-border-subtle">
                    <ProductImage
                      src={item.image}
                      alt={item.title}
                      category={item.category}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink-primary">{item.title}</p>
                    <p className="text-xs text-ink-muted">
                      {item.variant.color} · Qty {item.quantity}
                    </p>
                  </div>
                  <span className="font-mono text-sm font-medium text-ink-primary">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-5 space-y-2 border-t border-border-subtle pt-5 text-sm">
              <div className="flex justify-between text-ink-secondary">
                <span>Subtotal</span>
                <span className="font-mono text-ink-primary">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-ink-secondary">
                <span>Express Shipping</span>
                <span className="font-mono text-ink-primary">
                  {shipping === 0 ? 'FREE' : formatCurrency(shipping)}
                </span>
              </div>
              <div className="flex justify-between text-ink-secondary">
                <span>Estimated Tax (8%)</span>
                <span className="font-mono text-ink-primary">{formatCurrency(tax)}</span>
              </div>
              <div className="flex justify-between border-t border-border-subtle pt-3 text-base font-bold text-ink-primary">
                <span>Total</span>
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
  error,
  type = 'text',
  placeholder = '',
  inputMode,
  maxLength,
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-ink-secondary">
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        placeholder={placeholder}
        inputMode={inputMode}
        maxLength={maxLength}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          'h-11 w-full rounded-xl border bg-canvas px-3.5 text-sm text-ink-primary placeholder:text-ink-muted transition-colors focus:outline-none',
          error
            ? 'border-danger focus:border-danger'
            : 'border-border-subtle focus:border-accent',
        )}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
