import { useEffect, useState } from 'react'
import { ArrowLeft, Check, CreditCard, MapPin, Package, ShoppingBag, Truck } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { ProductImage } from '../components/ui/ProductImage'
import { Skeleton } from '../components/ui/Skeleton'
import { useAuth } from '../hooks/useAuth'
import { useCart } from '../hooks/useCart'
import { ordersApi } from '../services/ecommerceApi'
import {
  FREEAPI_ORDER_STATUSES,
  ORDER_STAGES,
  formatOrderDate,
  getOrderStatusIndex,
  getStatusBadgeTone,
  normalizeFreeApiOrder,
} from '../services/orderService'
import { cn, formatCurrency } from '../utils/format'

export function OrderTrackerPage() {
  const { orderNumber } = useParams()
  const { isAuthenticated, isAdmin, openAuthModal } = useAuth()
  const { addItem, showToast } = useCart()
  const requestKey = `${isAuthenticated}|${orderNumber}`
  const [orderState, setOrderState] = useState({ key: null, order: null, error: '' })
  const [updating, setUpdating] = useState(false)

  const loading = isAuthenticated && Boolean(orderNumber) && orderState.key !== requestKey
  const order = orderState.order
  const error = orderState.error

  useEffect(() => {
    if (!isAuthenticated || !orderNumber) return
    let active = true
    ordersApi
      .getById(orderNumber)
      .then((res) => {
        if (!active) return
        const normalized = normalizeFreeApiOrder(res?.data?.order || res?.data)
        setOrderState({ key: requestKey, order: normalized, error: '' })
      })
      .catch((err) => {
        if (!active) return
        setOrderState({
          key: requestKey,
          order: null,
          error: err?.message || 'Could not load order details',
        })
      })

    return () => {
      active = false
    }
  }, [isAuthenticated, orderNumber, requestKey])

  const handleStatusChange = async (nextStatus) => {
    if (!order) return
    setUpdating(true)
    try {
      await ordersApi.updateStatus(order.id, nextStatus)
      setOrderState((prev) =>
        prev.order ? { ...prev, order: { ...prev.order, status: nextStatus } } : prev,
      )
      showToast(`Order status updated to ${nextStatus}`, 'success')
    } catch (err) {
      showToast(err?.message || 'Could not update status (Admin role required)', 'error')
    } finally {
      setUpdating(false)
    }
  }

  const handleReorderAll = async () => {
    if (!order) return
    for (let i = 0; i < order.items.length; i += 1) {
      const item = order.items[i]
      if (!item.productId) continue
      await addItem(
        { id: item.productId, title: item.title, stock: 99 },
        item.quantity,
        { openDrawer: i === order.items.length - 1 },
      )
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
        <Badge tone="accent">Authentication Required</Badge>
        <h1 className="mt-4 font-display text-3xl font-bold text-ink-primary">
          Sign in to Track Order
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">
          FreeAPI <code className="font-mono text-accent">GET /ecommerce/orders/{orderNumber}</code>{' '}
          requires an authenticated session.
        </p>
        <Button variant="primary" size="lg" className="mt-6" onClick={openAuthModal}>
          Sign In / Demo Account
        </Button>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
        <Badge tone="danger">Not Found</Badge>
        <h1 className="mt-4 font-display text-3xl font-bold text-ink-primary">
          Order not found
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">
          {error || `Order ${orderNumber} could not be retrieved from FreeAPI.`}
        </p>
        <Link to="/orders" className="mt-6">
          <Button variant="primary">Back to Order History</Button>
        </Link>
      </div>
    )
  }

  const stageIndex = getOrderStatusIndex(order)
  const progressPct =
    order.status === 'CANCELLED'
      ? 0
      : Math.round((stageIndex / (ORDER_STAGES.length - 1)) * 100)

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
              <Badge tone="soft-accent">STK // FreeAPI Order</Badge>
              <Badge tone={getStatusBadgeTone(order.status)}>{order.status}</Badge>
            </div>
            <h1 className="mt-3 break-all font-display text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
              Order {order.orderNumber}
            </h1>
            <p className="mt-2 font-mono text-xs text-ink-secondary">
              Placed {formatOrderDate(order.createdAt, true)} · Payment ID{' '}
              <span className="font-semibold text-ink-primary">
                {order.paymentId || 'N/A'}
              </span>
            </p>
          </div>

          {isAdmin && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs text-ink-muted">Admin Status:</span>
              {FREEAPI_ORDER_STATUSES.map((st) => (
                <Button
                  key={st}
                  variant={order.status === st ? 'primary' : 'secondary'}
                  size="sm"
                  disabled={updating || order.status === st}
                  onClick={() => handleStatusChange(st)}
                >
                  {st}
                </Button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 3-Stage Order Tracker */}
      <section
        aria-label="Order tracking timeline"
        className="rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-5">
          <div className="flex items-center gap-2.5">
            <Truck className="h-5 w-5 text-accent" aria-hidden="true" />
            <div>
              <p className="font-mono text-[11px] font-medium tracking-wider text-accent uppercase">
                Live FreeAPI Order Status
              </p>
              <h2 className="font-display text-lg font-bold text-ink-primary">
                {order.status === 'CANCELLED'
                  ? 'Order Cancelled'
                  : ORDER_STAGES[stageIndex]?.label}
              </h2>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <p className="font-mono text-[11px] text-ink-muted uppercase">Last Updated</p>
            <p className="font-mono text-sm font-bold text-ink-primary">
              {formatOrderDate(order.updatedAt, true)}
            </p>
          </div>
        </div>

        <div className="mt-7">
          <div className="relative mb-6 h-1.5 w-full overflow-hidden rounded-full bg-surface-elevated">
            <div
              className="h-full rounded-full bg-accent transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {ORDER_STAGES.map((stage, idx) => {
              const isCompleted =
                order.status !== 'CANCELLED' &&
                (idx < stageIndex || (order.status === 'DELIVERED' && idx === stageIndex))
              const isCurrent =
                order.status !== 'CANCELLED' &&
                idx === stageIndex &&
                order.status !== 'DELIVERED'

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
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Contents & Destination */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-border-subtle bg-surface p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-3 border-b border-border-subtle pb-4">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-accent" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-ink-primary">
                Order Items ({order.totalItems})
              </h2>
            </div>
            {order.items.some((i) => i.productId) && (
              <Button variant="dark" size="sm" onClick={handleReorderAll}>
                <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                Reorder All
              </Button>
            )}
          </div>

          <ul className="divide-y divide-border-subtle">
            {order.items.map((item) => (
              <li key={item.key} className="flex items-center gap-4 py-4 last:pb-0">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-border-subtle bg-surface-elevated">
                  <ProductImage src={item.image} alt={item.title} />
                </div>
                <div className="min-w-0 flex-1">
                  {item.productId ? (
                    <Link
                      to={`/product/${item.productId}`}
                      className="block truncate font-display text-sm font-semibold text-ink-primary hover:text-accent"
                    >
                      {item.title}
                    </Link>
                  ) : (
                    <p className="truncate font-display text-sm font-semibold text-ink-primary">
                      {item.title}
                    </p>
                  )}
                  <p className="mt-0.5 font-mono text-xs text-ink-secondary">
                    {formatCurrency(item.price)} × {item.quantity}
                  </p>
                </div>
                <span className="font-mono text-sm font-semibold text-ink-primary">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-surface p-6 lg:col-span-5">
          <div className="space-y-4">
            <div>
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-ink-muted uppercase">
                <MapPin className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                Shipping Destination
              </p>
              <p className="mt-2 text-sm font-semibold text-ink-primary">
                {order.customer.username}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">
                {order.address}
              </p>
              {order.customer.email && (
                <p className="mt-0.5 text-xs text-ink-muted">{order.customer.email}</p>
              )}
            </div>

            <div className="border-t border-border-subtle pt-4">
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-ink-muted uppercase">
                <CreditCard className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                Payment Provider
              </p>
              <p className="mt-2 text-sm font-semibold text-ink-primary">
                {order.paymentProvider} · {order.isPaymentDone ? 'Paid' : 'Pending'}
              </p>
            </div>

            <div className="space-y-2 border-t border-border-subtle pt-4 text-sm">
              <div className="flex justify-between text-ink-secondary">
                <span>Order Price</span>
                <span className="font-mono text-ink-primary">
                  {formatCurrency(order.orderPrice)}
                </span>
              </div>
              {order.discountedOrderPrice < order.orderPrice && (
                <div className="flex justify-between text-success">
                  <span>Coupon Discount</span>
                  <span className="font-mono">
                    -{formatCurrency(order.orderPrice - order.discountedOrderPrice)}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-border-subtle pt-3 text-base font-bold text-ink-primary">
                <span>Total Paid</span>
                <span className="font-mono text-accent">
                  {formatCurrency(order.discountedOrderPrice)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
