export const ORDER_STAGES = [
  {
    code: '01',
    key: 'placed',
    label: 'Order Placed',
    detail: 'Order record created via FreeAPI checkout.',
  },
  {
    code: '02',
    key: 'PENDING',
    label: 'Pending Dispatch',
    detail: 'Payment verified and awaiting warehouse fulfillment.',
  },
  {
    code: '03',
    key: 'DELIVERED',
    label: 'Delivered',
    detail: 'Order status marked DELIVERED via FreeAPI.',
  },
]

export const FREEAPI_ORDER_STATUSES = ['PENDING', 'CANCELLED', 'DELIVERED']

export function formatOrderDate(isoString, includeTime = false) {
  if (!isoString) return 'Pending'
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return 'Pending'
  if (includeTime) {
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    })
  }
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function normalizeFreeApiOrder(raw) {
  if (!raw) return null
  const status = raw.status || 'PENDING'
  const addr = raw.address
  const addressLines = addr
    ? [addr.addressLine1, addr.addressLine2, addr.city, addr.state, addr.pincode, addr.country]
        .filter(Boolean)
        .join(', ')
    : 'Address unavailable'

  const items = Array.isArray(raw.items)
    ? raw.items.map((entry, idx) => {
        const product = entry.product || {}
        return {
          key: entry._id || `${product._id || idx}`,
          productId: product._id || '',
          title: product.name || 'Product',
          price: Number(product.price) || 0,
          image: product.mainImage?.url || '',
          quantity: Number(entry.quantity) || 1,
        }
      })
    : []

  const totalItems =
    typeof raw.totalOrderItems === 'number'
      ? raw.totalOrderItems
      : items.reduce((sum, item) => sum + item.quantity, 0)

  return {
    id: raw._id,
    orderNumber: raw._id,
    status,
    isPaymentDone: Boolean(raw.isPaymentDone),
    paymentProvider: raw.paymentProvider || 'UNKNOWN',
    paymentId: raw.paymentId || '',
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
    customer: {
      username: raw.customer?.username || 'Customer',
      email: raw.customer?.email || '',
    },
    address: addressLines,
    coupon: raw.coupon || null,
    items,
    totalItems,
    orderPrice: Number(raw.orderPrice) || 0,
    discountedOrderPrice: Number(raw.discountedOrderPrice ?? raw.orderPrice) || 0,
  }
}

export function getOrderStatusIndex(order) {
  if (!order) return 0
  if (order.status === 'DELIVERED') return 2
  if (order.status === 'PENDING') return order.isPaymentDone ? 1 : 0
  return 0
}

export function getStatusBadgeTone(status) {
  if (status === 'DELIVERED') return 'success'
  if (status === 'CANCELLED') return 'danger'
  return 'soft-accent'
}
