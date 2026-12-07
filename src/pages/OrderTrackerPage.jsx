import {
  ArrowLeft,
  Check,
  CreditCard,
  MapPin,
  Package,
  RotateCcw,
  ShoppingBag,
  Truck,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { ProductImage } from '../components/ui/ProductImage'
import { useCart } from '../hooks/useCart'
import { ORDER_STAGES, formatOrderDate, getStageTone } from '../services/orderService'
import { cn, formatCurrency } from '../utils/format'

export function OrderTrackerPage() {
  const { orderNumber } = useParams()
  const { orders, advanceOrderStatus, resetOrderStatus, reorderItems } = useCart()

  const order = orders.find(
    (item) => item.orderNumber.toUpperCase() === (orderNumber || '').toUpperCase(),
  )

  if (!order) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
        <Badge tone="danger">Not Found</Badge>
        <h1 className="mt-4 font-display text-3xl font-bold text-ink-primary">
          Order {orderNumber} not found
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">
          This order reference was not found in your local order history. Check your order ID or
          browse past orders.
        </p>
        <div className="mt-6 flex gap-3">
          <Link to="/orders">
            <Button variant="primary">View Order History</Button>
          </Link>
          <Link to="/shop">
            <Button variant="secondary">Browse Catalog</Button>
          </Link>
        </div>
      </div>
    )
  }

  const currentStageIndex = order.statusIndex || 0
  const currentStage = ORDER_STAGES[currentStageIndex] || ORDER_STAGES[0]
  const isDelivered = currentStageIndex >= ORDER_STAGES.length - 1
  const progressPct = Math.round((currentStageIndex / (ORDER_STAGES.length - 1)) * 100)

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="mb-8">
        <Link
          to="/orders"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-ink-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Order History
        </Link>

        <div className="mt-4 flex flex-col justify-between gap-5 border-b border-border-subtle pb-7 lg:flex-row lg:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge tone="soft-accent">STK // Shipment Tracker</Badge>
              <Badge tone={getStageTone(currentStageIndex)}>{currentStage.label}</Badge>
            </div>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink-primary sm:text-4xl">
              Order {order.orderNumber}
            </h1>
            <p className="mt-2 font-mono text-xs text-ink-secondary">
              Placed {formatOrderDate(order.createdAt, true)} · Tracking{' '}
              <span className="font-semibold text-ink-primary">{order.trackingCode}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="primary"
              size="md"
              disabled={isDelivered}
              onClick={() => advanceOrderStatus(order.id)}
            >
              <Truck className="h-4 w-4" aria-hidden="true" />
              {isDelivered ? 'Shipment Delivered' : 'Advance Shipment Stage'}
            </Button>
            {currentStageIndex > 0 && (
              <Button
                variant="secondary"
                size="md"
                onClick={() => resetOrderStatus(order.id)}
                title="Reset simulated tracker"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Reset
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Live 5-Stage Order Tracker */}
      <section
        aria-label="Order tracking timeline"
        className="rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-5">
          <div>
            <p className="font-mono text-[11px] font-medium tracking-wider text-accent uppercase">
              Carrier Telemetry
            </p>
            <h2 className="mt-1 font-display text-lg font-bold text-ink-primary">
              {currentStage.label} — {currentStage.detail}
            </h2>
          </div>

          <div className="text-left sm:text-right">
            <p className="font-mono text-[11px] text-ink-muted uppercase">
              {isDelivered ? 'Delivered On' : 'Estimated Arrival'}
            </p>
            <p className="font-mono text-sm font-bold text-ink-primary">
              {isDelivered
                ? formatOrderDate(order.stageTimestamps?.[ORDER_STAGES.length - 1], true)
                : order.estimatedDelivery}
            </p>
          </div>
        </div>

        {/* Desktop Horizontal Progress Bar */}
        <div className="mt-7 hidden md:block">
          <div className="relative mb-6 h-1.5 w-full overflow-hidden rounded-full bg-surface-elevated">
            <div
              className="h-full rounded-full bg-accent transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="grid grid-cols-5 gap-4">
            {ORDER_STAGES.map((stage, idx) => {
              const isCompleted = idx < currentStageIndex || (isDelivered && idx === currentStageIndex)
              const isCurrent = idx === currentStageIndex && !isDelivered
              const timestamp = order.stageTimestamps?.[idx]

              return (
                <div
                  key={stage.code}
                  className={cn(
                    'rounded-xl border p-4 transition-colors',
                    isCurrent
                      ? 'border-accent bg-canvas'
                      : isCompleted
                        ? 'border-border-strong bg-canvas/70'
                        : 'border-border-subtle bg-surface-elevated/50 opacity-65',
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        'font-mono text-xs font-bold',
                        isCurrent || isCompleted ? 'text-accent' : 'text-ink-muted',
                      )}
                    >
                      [ {stage.code} ]
                    </span>
                    <span
                      className={cn(
                        'flex h-5 w-5 items-center justify-center rounded-full',
                        isCompleted
                          ? 'bg-success text-white'
                          : isCurrent
                            ? 'bg-accent text-accent-ink'
                            : 'border border-border-strong bg-surface',
                      )}
                    >
                      {isCompleted ? (
                        <Check className="h-3 w-3" aria-hidden="true" />
                      ) : isCurrent ? (
                        <span className="h-2 w-2 rounded-full bg-white" />
                      ) : null}
                    </span>
                  </div>

                  <p className="mt-3 font-display text-sm font-bold text-ink-primary">
                    {stage.label}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                    {stage.detail}
                  </p>
                  <p className="mt-3 font-mono text-[10px] text-ink-muted">
                    {timestamp ? formatOrderDate(timestamp, true) : 'Pending'}
                  </p>
                </div>
              )
            })}
          </div>
        </div>

        {/* Mobile Vertical Timeline */}
        <ol className="mt-6 space-y-4 md:hidden">
          {ORDER_STAGES.map((stage, idx) => {
            const isCompleted = idx < currentStageIndex || (isDelivered && idx === currentStageIndex)
            const isCurrent = idx === currentStageIndex && !isDelivered
            const timestamp = order.stageTimestamps?.[idx]

            return (
              <li
                key={stage.code}
                className={cn(
                  'flex gap-3.5 rounded-xl border p-4',
                  isCurrent
                    ? 'border-accent bg-canvas'
                    : isCompleted
                      ? 'border-border-strong bg-canvas/70'
                      : 'border-border-subtle bg-surface-elevated/50 opacity-70',
                )}
              >
                <span
                  className={cn(
                    'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold',
                    isCompleted
                      ? 'bg-success text-white'
                      : isCurrent
                        ? 'bg-accent text-accent-ink'
                        : 'border border-border-strong bg-surface text-ink-muted',
                  )}
                >
                  {isCompleted ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : stage.code}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-display text-sm font-bold text-ink-primary">
                      {stage.label}
                    </p>
                    <span className="font-mono text-[10px] text-ink-muted">
                      {timestamp ? formatOrderDate(timestamp, true) : 'Pending'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-ink-secondary">{stage.detail}</p>
                </div>
              </li>
            )
          })}
        </ol>
      </section>

      {/* Receipt & Destination Grid */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-border-subtle bg-surface p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-3 border-b border-border-subtle pb-4">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-accent" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-ink-primary">
                Shipment Contents ({order.items.reduce((s, i) => s + i.quantity, 0)})
              </h2>
            </div>
            <Button variant="dark" size="sm" onClick={() => reorderItems(order.items)}>
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              Reorder All
            </Button>
          </div>

          <ul className="divide-y divide-border-subtle">
            {order.items.map((item) => (
              <li key={item.key} className="flex items-center gap-4 py-4 last:pb-0">
                <Link
                  to={`/product/${item.slug}`}
                  className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-border-subtle bg-surface-elevated"
                >
                  <ProductImage src={item.image} alt={item.title} category={item.category} />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link
                    to={`/product/${item.slug}`}
                    className="block truncate font-display text-sm font-semibold text-ink-primary hover:text-accent"
                  >
                    {item.title}
                  </Link>
                  <p className="mt-0.5 text-xs text-ink-secondary">
                    {item.variant.color} · {item.variant.size} · Qty {item.quantity}
                  </p>
                </div>
                <span className="font-mono text-sm font-semibold text-ink-primary">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-border-subtle bg-surface p-6">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-ink-muted uppercase">
                  <MapPin className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  Shipping Destination
                </p>
                <p className="mt-2 text-sm font-semibold text-ink-primary">{order.fullName}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">
                  {order.address}
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">{order.email}</p>
              </div>

              <div className="border-t border-border-subtle pt-4 sm:border-t-0 sm:pt-0 lg:border-t lg:pt-4">
                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-ink-muted uppercase">
                  <CreditCard className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  Payment &amp; Carrier
                </p>
                <p className="mt-2 text-sm font-semibold text-ink-primary">
                  Card ending in {order.lastFour}
                </p>
                <p className="mt-0.5 text-xs text-ink-secondary">{order.carrier}</p>
              </div>
            </div>

            <div className="mt-5 space-y-2 border-t border-border-subtle pt-5 text-sm">
              <div className="flex justify-between text-ink-secondary">
                <span>Subtotal</span>
                <span className="font-mono text-ink-primary">{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-ink-secondary">
                <span>Express Shipping</span>
                <span className="font-mono text-ink-primary">
                  {order.shipping === 0 ? 'FREE' : formatCurrency(order.shipping)}
                </span>
              </div>
              <div className="flex justify-between text-ink-secondary">
                <span>Tax</span>
                <span className="font-mono text-ink-primary">{formatCurrency(order.tax)}</span>
              </div>
              <div className="flex justify-between border-t border-border-subtle pt-3 text-base font-bold text-ink-primary">
                <span>Total Paid</span>
                <span className="font-mono text-accent">{formatCurrency(order.total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
