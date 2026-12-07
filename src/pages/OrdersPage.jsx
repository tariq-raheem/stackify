import { useMemo, useState } from 'react'
import { ArrowRight, Package, RotateCcw, Search, ShoppingBag, Truck, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { ProductImage } from '../components/ui/ProductImage'
import { useCart } from '../hooks/useCart'
import { ORDER_STAGES, formatOrderDate, getStageTone } from '../services/orderService'
import { cn, formatCurrency } from '../utils/format'

export function OrdersPage() {
  const { orders, reorderItems } = useCart()
  const navigate = useNavigate()
  const [lookupInput, setLookupInput] = useState('')
  const [lookupError, setLookupError] = useState('')

  const stats = useMemo(() => {
    const totalOrders = orders.length
    const activeShipments = orders.filter(
      (order) => (order.statusIndex || 0) < ORDER_STAGES.length - 1,
    ).length
    const lifetimeSpend = orders.reduce((sum, order) => sum + (order.total || 0), 0)
    return { totalOrders, activeShipments, lifetimeSpend }
  }, [orders])

  const filteredOrders = useMemo(() => {
    const q = lookupInput.trim().toLowerCase()
    if (!q) return orders
    return orders.filter(
      (order) =>
        order.orderNumber.toLowerCase().includes(q) ||
        (order.trackingCode || '').toLowerCase().includes(q) ||
        order.items.some((item) => item.title.toLowerCase().includes(q)),
    )
  }, [orders, lookupInput])

  const handleTrackLookup = (event) => {
    event.preventDefault()
    const normalized = lookupInput.trim().toUpperCase()
    if (!normalized) return

    const match = orders.find(
      (order) =>
        order.orderNumber.toUpperCase() === normalized ||
        (order.trackingCode || '').toUpperCase() === normalized,
    )

    if (match) {
      setLookupError('')
      navigate(`/orders/${match.orderNumber}`)
    } else {
      setLookupError(`No order or tracking code matched "${lookupInput.trim()}".`)
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      {/* Header & Order Tracker Lookup */}
      <div className="flex flex-col justify-between gap-6 border-b border-border-subtle pb-8 lg:flex-row lg:items-end">
        <div>
          <Badge tone="soft-accent">STK // Dispatch Log</Badge>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink-primary sm:text-4xl">
            Order History &amp; Tracker
          </h1>
          <p className="mt-2 max-w-xl text-sm text-ink-secondary">
            Review past hardware orders, inspect live fulfillment stages, or enter an order
            reference to track its courier status.
          </p>
        </div>

        <form onSubmit={handleTrackLookup} className="w-full max-w-md">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={lookupInput}
                onChange={(event) => {
                  setLookupInput(event.target.value)
                  if (lookupError) setLookupError('')
                }}
                placeholder="Order ID or tracking (e.g. STK-482910)"
                aria-label="Search order history or enter order ID to track"
                className="h-10 w-full rounded-xl border border-border-subtle bg-surface pr-8 pl-9 text-sm text-ink-primary placeholder:text-ink-muted focus:border-accent focus:bg-canvas focus:outline-none"
              />
              {lookupInput && (
                <button
                  type="button"
                  onClick={() => {
                    setLookupInput('')
                    setLookupError('')
                  }}
                  aria-label="Clear order search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-ink-muted hover:text-ink-primary cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
            <Button type="submit" variant="primary" size="md">
              Track
            </Button>
          </div>
          {lookupError && <p className="mt-1.5 text-xs text-danger">{lookupError}</p>}
        </form>
      </div>

      {/* Summary Bento Row */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border-subtle bg-surface p-5">
          <p className="font-mono text-[11px] font-medium tracking-wider text-accent uppercase">
            Total Orders
          </p>
          <p className="mt-2 font-display text-3xl font-bold text-ink-primary">
            {stats.totalOrders}
          </p>
        </div>
        <div className="rounded-2xl border border-border-subtle bg-surface p-5">
          <p className="font-mono text-[11px] font-medium tracking-wider text-accent uppercase">
            Active Shipments
          </p>
          <p className="mt-2 font-display text-3xl font-bold text-ink-primary">
            {stats.activeShipments}
          </p>
        </div>
        <div className="rounded-2xl border border-border-subtle bg-surface p-5">
          <p className="font-mono text-[11px] font-medium tracking-wider text-accent uppercase">
            Lifetime Total
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-ink-primary">
            {formatCurrency(stats.lifetimeSpend)}
          </p>
        </div>
      </div>

      {/* Order List */}
      <div className="mt-8">
        {orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-border-subtle bg-surface px-6 py-20 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-border-strong bg-canvas text-accent">
              <Package className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="font-display text-2xl font-bold text-ink-primary">
              No orders placed yet
            </h2>
            <p className="mt-2 max-w-md text-sm text-ink-secondary">
              Once you complete a checkout, your receipt, live tracking timeline, and reorder
              shortcuts will appear here automatically.
            </p>
            <Link to="/shop" className="mt-6">
              <Button variant="primary" size="lg">
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                Explore Catalog
              </Button>
            </Link>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-border-subtle bg-surface px-6 py-16 text-center">
            <p className="font-display text-lg font-semibold text-ink-primary">
              No matching orders
            </p>
            <p className="mt-1 text-sm text-ink-secondary">
              Try searching by another order number, tracking code, or product name.
            </p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-4"
              onClick={() => {
                setLookupInput('')
                setLookupError('')
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Show All Orders
            </Button>
          </div>
        ) : (
          <ul className="space-y-4" aria-label="Order history">
            {filteredOrders.map((order) => {
              const stageIndex = order.statusIndex || 0
              const stage = ORDER_STAGES[stageIndex] || ORDER_STAGES[0]
              const itemTotalCount = order.items.reduce((sum, item) => sum + item.quantity, 0)

              return (
                <li
                  key={order.id}
                  className="rounded-2xl border border-border-subtle bg-surface p-5 transition-colors hover:border-border-strong sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-4 border-b border-border-subtle pb-5 md:flex-row md:items-center">
                    <div className="flex flex-wrap items-center gap-3">
                      <Link
                        to={`/orders/${order.orderNumber}`}
                        className="font-mono text-base font-bold text-ink-primary hover:text-accent"
                      >
                        {order.orderNumber}
                      </Link>
                      <Badge tone={getStageTone(stageIndex)}>{stage.label}</Badge>
                      <span className="font-mono text-xs text-ink-muted">
                        Placed {formatOrderDate(order.createdAt, true)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                      <div className="text-left md:text-right">
                        <p className="font-mono text-[11px] text-ink-muted uppercase">
                          Est. Delivery
                        </p>
                        <p className="font-mono text-xs font-semibold text-ink-primary">
                          {stageIndex >= ORDER_STAGES.length - 1
                            ? 'Delivered'
                            : order.estimatedDelivery}
                        </p>
                      </div>
                      <div className="text-left md:text-right">
                        <p className="font-mono text-[11px] text-ink-muted uppercase">Total</p>
                        <p className="font-mono text-sm font-bold text-ink-primary">
                          {formatCurrency(order.total)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Mini 5-step progress strip */}
                  <div className="mt-4">
                    <div className="grid grid-cols-5 gap-1.5" aria-hidden="true">
                      {ORDER_STAGES.map((st, idx) => (
                        <div
                          key={st.code}
                          className={cn(
                            'h-1.5 rounded-full transition-colors',
                            idx <= stageIndex ? 'bg-accent' : 'bg-surface-elevated',
                          )}
                        />
                      ))}
                    </div>
                    <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-ink-muted">
                      <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                        <Truck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                        {order.carrier} · {order.trackingCode}
                      </span>
                      <span>
                        Stage {stage.code} / 0{ORDER_STAGES.length}
                      </span>
                    </div>
                  </div>

                  {/* Items & Actions */}
                  <div className="mt-5 flex flex-col justify-between gap-4 pt-1 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                      <div className="flex -space-x-2">
                        {order.items.slice(0, 3).map((item) => (
                          <div
                            key={item.key}
                            className="h-12 w-12 overflow-hidden rounded-xl border-2 border-surface bg-surface-elevated"
                          >
                            <ProductImage
                              src={item.image}
                              alt={item.title}
                              category={item.category}
                            />
                          </div>
                        ))}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-ink-primary">
                          {itemTotalCount} {itemTotalCount === 1 ? 'instrument' : 'instruments'}
                        </p>
                        <p className="max-w-md truncate text-xs text-ink-secondary">
                          {order.items.map((item) => `${item.title} (×${item.quantity})`).join(', ')}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => reorderItems(order.items)}
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        Reorder
                      </Button>
                      <Link to={`/orders/${order.orderNumber}`}>
                        <Button variant="dark" size="sm">
                          Track Order
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
