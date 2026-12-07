import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, KeyRound, Package, RotateCcw, Search, ShoppingBag, Truck, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { ProductImage } from '../components/ui/ProductImage'
import { Skeleton } from '../components/ui/Skeleton'
import { useAuth } from '../hooks/useAuth'
import { useCart } from '../hooks/useCart'
import { ordersApi, profileApi } from '../services/ecommerceApi'
import {
  ORDER_STAGES,
  formatOrderDate,
  getOrderStatusIndex,
  getStatusBadgeTone,
  normalizeFreeApiOrder,
} from '../services/orderService'
import { cn, formatCurrency } from '../utils/format'

export function OrdersPage() {
  const { isAuthenticated, isAdmin, openAuthModal } = useAuth()
  const { addItem, showToast } = useCart()
  const navigate = useNavigate()

  const [scope, setScope] = useState('my')
  const [statusFilter, setStatusFilter] = useState('')
  const requestKey = `${isAuthenticated}|${isAdmin}|${scope}|${statusFilter}`
  const [orderState, setOrderState] = useState({ key: null, orders: [] })
  const loading = isAuthenticated && orderState.key !== requestKey
  const orders = useMemo(
    () => (isAuthenticated ? orderState.orders : []),
    [isAuthenticated, orderState.orders],
  )
  const [lookupInput, setLookupInput] = useState('')
  const [lookupError, setLookupError] = useState('')

  useEffect(() => {
    if (!isAuthenticated) return
    let active = true
    const req =
      scope === 'admin' && isAdmin
        ? ordersApi.getAdminOrders({
            status: statusFilter || undefined,
            page: 1,
            limit: 25,
          })
        : profileApi.getMyOrders({ page: 1, limit: 25 })

    req
      .then((res) => {
        if (!active) return
        const rawList = res?.data?.orders || []
        setOrderState({
          key: requestKey,
          orders: rawList.map(normalizeFreeApiOrder).filter(Boolean),
        })
      })
      .catch((err) => {
        if (!active) return
        setOrderState({ key: requestKey, orders: [] })
        showToast(err?.message || 'Could not load orders from FreeAPI', 'error')
      })

    return () => {
      active = false
    }
  }, [isAuthenticated, isAdmin, scope, statusFilter, requestKey, showToast])

  const stats = useMemo(() => {
    const totalOrders = orders.length
    const activeShipments = orders.filter((o) => o.status === 'PENDING').length
    const lifetimeSpend = orders.reduce((sum, o) => sum + o.discountedOrderPrice, 0)
    return { totalOrders, activeShipments, lifetimeSpend }
  }, [orders])

  const filteredOrders = useMemo(() => {
    const q = lookupInput.trim().toLowerCase()
    if (!q) return orders
    return orders.filter(
      (order) =>
        order.orderNumber.toLowerCase().includes(q) ||
        order.paymentId.toLowerCase().includes(q) ||
        order.items.some((item) => item.title.toLowerCase().includes(q)),
    )
  }, [orders, lookupInput])

  const handleTrackLookup = (event) => {
    event.preventDefault()
    const trimmed = lookupInput.trim()
    if (!trimmed) return
    if (/^[a-f0-9]{24}$/i.test(trimmed)) {
      setLookupError('')
      navigate(`/orders/${trimmed}`)
      return
    }
    const match = orders.find(
      (o) =>
        o.orderNumber.toLowerCase() === trimmed.toLowerCase() ||
        o.paymentId.toLowerCase() === trimmed.toLowerCase(),
    )
    if (match) {
      setLookupError('')
      navigate(`/orders/${match.orderNumber}`)
    } else {
      setLookupError('Enter a valid 24-character FreeAPI Order ID or matching order reference.')
    }
  }

  const handleReorder = async (order) => {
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
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-border-subtle bg-surface text-accent">
          <KeyRound className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="font-display text-3xl font-bold text-ink-primary">
          Sign in to View Orders
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">
          Order history and live shipment tracking are loaded directly from FreeAPI{' '}
          <code className="font-mono text-accent">GET /ecommerce/profile/my-orders</code>.
        </p>
        <Button variant="primary" size="lg" className="mt-6" onClick={openAuthModal}>
          Sign In / Demo Account
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="flex flex-col justify-between gap-6 border-b border-border-subtle pb-8 lg:flex-row lg:items-end">
        <div>
          <Badge tone="soft-accent">STK // FreeAPI Orders</Badge>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink-primary sm:text-4xl">
            Order History &amp; Tracker
          </h1>
          <p className="mt-2 max-w-xl text-sm text-ink-secondary">
            Live orders fetched from FreeAPI. Click any order to inspect status or update
            fulfillment as an Admin.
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
                placeholder="Search or enter FreeAPI Order ID..."
                aria-label="Search orders or enter FreeAPI Order ID"
                className="h-10 w-full rounded-xl border border-border-subtle bg-surface pr-8 pl-9 text-sm text-ink-primary placeholder:text-ink-muted focus:border-accent focus:bg-canvas focus:outline-none"
              />
              {lookupInput && (
                <button
                  type="button"
                  onClick={() => {
                    setLookupInput('')
                    setLookupError('')
                  }}
                  aria-label="Clear search"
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

      {isAdmin && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setScope('my')}
              className={cn(
                'rounded-xl px-3.5 py-1.5 font-mono text-xs font-semibold cursor-pointer',
                scope === 'my'
                  ? 'bg-ink-primary text-canvas'
                  : 'border border-border-subtle bg-surface text-ink-secondary',
              )}
            >
              My Orders
            </button>
            <button
              type="button"
              onClick={() => setScope('admin')}
              className={cn(
                'rounded-xl px-3.5 py-1.5 font-mono text-xs font-semibold cursor-pointer',
                scope === 'admin'
                  ? 'bg-accent text-accent-ink'
                  : 'border border-border-subtle bg-surface text-ink-secondary',
              )}
            >
              Admin: All Store Orders
            </button>
          </div>

          {scope === 'admin' && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter admin orders by status"
              className="h-9 rounded-xl border border-border-subtle bg-surface px-3 font-mono text-xs text-ink-primary"
            >
              <option value="">All Statuses</option>
              <option value="PENDING">PENDING</option>
              <option value="DELIVERED">DELIVERED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          )}
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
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
            Pending Dispatch
          </p>
          <p className="mt-2 font-display text-3xl font-bold text-ink-primary">
            {stats.activeShipments}
          </p>
        </div>
        <div className="rounded-2xl border border-border-subtle bg-surface p-5">
          <p className="font-mono text-[11px] font-medium tracking-wider text-accent uppercase">
            Order Volume
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-ink-primary">
            {formatCurrency(stats.lifetimeSpend)}
          </p>
        </div>
      </div>

      <div className="mt-8">
        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-44 rounded-2xl" />
            <Skeleton className="h-44 rounded-2xl" />
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-border-subtle bg-surface px-6 py-20 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-border-strong bg-canvas text-accent">
              <Package className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="font-display text-2xl font-bold text-ink-primary">No orders found</h2>
            <p className="mt-2 max-w-md text-sm text-ink-secondary">
              No FreeAPI orders matched this account or filter.
            </p>
            <Link to="/shop" className="mt-6">
              <Button variant="primary" size="lg">
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                Explore Catalog
              </Button>
            </Link>
          </div>
        ) : (
          <ul className="space-y-4" aria-label="Order history">
            {filteredOrders.map((order) => {
              const stageIndex = getOrderStatusIndex(order)
              return (
                <li
                  key={order.id}
                  className="rounded-2xl border border-border-subtle bg-surface p-5 transition-colors hover:border-border-strong sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-4 border-b border-border-subtle pb-5 md:flex-row md:items-center">
                    <div className="flex flex-wrap items-center gap-3">
                      <Link
                        to={`/orders/${order.orderNumber}`}
                        className="font-mono text-sm font-bold text-ink-primary hover:text-accent"
                      >
                        {order.orderNumber}
                      </Link>
                      <Badge tone={getStatusBadgeTone(order.status)}>{order.status}</Badge>
                      <span className="font-mono text-xs text-ink-muted">
                        Placed {formatOrderDate(order.createdAt, true)}
                      </span>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-left md:text-right">
                        <p className="font-mono text-[11px] text-ink-muted uppercase">Provider</p>
                        <p className="font-mono text-xs font-semibold text-ink-primary">
                          {order.paymentProvider}
                        </p>
                      </div>
                      <div className="text-left md:text-right">
                        <p className="font-mono text-[11px] text-ink-muted uppercase">Total</p>
                        <p className="font-mono text-sm font-bold text-ink-primary">
                          {formatCurrency(order.discountedOrderPrice)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="grid grid-cols-3 gap-2" aria-hidden="true">
                      {ORDER_STAGES.map((st, idx) => (
                        <div
                          key={st.code}
                          className={cn(
                            'h-1.5 rounded-full transition-colors',
                            order.status === 'CANCELLED'
                              ? 'bg-danger/40'
                              : idx <= stageIndex
                                ? 'bg-accent'
                                : 'bg-surface-elevated',
                          )}
                        />
                      ))}
                    </div>
                    <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-ink-muted">
                      <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                        <Truck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                        Payment: {order.isPaymentDone ? 'Verified' : 'Unpaid'}
                      </span>
                      <span>{order.customer.username}</span>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-col justify-between gap-4 pt-1 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                      {order.items.length > 0 && (
                        <div className="flex -space-x-2">
                          {order.items.slice(0, 3).map((item) => (
                            <div
                              key={item.key}
                              className="h-12 w-12 overflow-hidden rounded-xl border-2 border-surface bg-surface-elevated"
                            >
                              <ProductImage src={item.image} alt={item.title} />
                            </div>
                          ))}
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-semibold text-ink-primary">
                          {order.totalItems} {order.totalItems === 1 ? 'item' : 'items'}
                        </p>
                        <p className="max-w-md truncate text-xs text-ink-secondary">
                          {order.address}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      {order.items.some((i) => i.productId) && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleReorder(order)}
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          Reorder
                        </Button>
                      )}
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
