export const ORDER_STAGES = [
  {
    code: '01',
    key: 'confirmed',
    label: 'Order Confirmed',
    shortLabel: 'Confirmed',
    detail: 'Order logged and payment authorized at Stackify Dispatch.',
  },
  {
    code: '02',
    key: 'prep',
    label: 'Studio Prep & QC',
    shortLabel: 'QC & Pack',
    detail: 'Hardware bench-inspected, serialized, and sealed for transit.',
  },
  {
    code: '03',
    key: 'dispatched',
    label: 'Carrier Dispatched',
    shortLabel: 'In Transit',
    detail: 'Handed over to DHL Express Carbon-Neutral courier.',
  },
  {
    code: '04',
    key: 'out_for_delivery',
    label: 'Out for Delivery',
    shortLabel: 'Out Soon',
    detail: 'Arrived at local distribution hub; courier en route.',
  },
  {
    code: '05',
    key: 'delivered',
    label: 'Delivered',
    shortLabel: 'Delivered',
    detail: 'Package delivered to shipping destination.',
  },
]

function addDays(date, days) {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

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

export function createOrderRecord(snapshot) {
  const now = new Date()
  const estimated = addDays(now, 4)
  const numericSuffix = Math.floor(100000 + Math.random() * 900000)

  return {
    id: snapshot.orderNumber,
    orderNumber: snapshot.orderNumber,
    createdAt: now.toISOString(),
    estimatedDelivery: formatOrderDate(estimated.toISOString()),
    carrier: 'DHL Express Carbon-Neutral',
    trackingCode: `STK-TRK-${numericSuffix}`,
    statusIndex: 0,
    stageTimestamps: [now.toISOString(), null, null, null, null],
    fullName: snapshot.fullName,
    email: snapshot.email,
    address: snapshot.address,
    lastFour: snapshot.lastFour,
    items: snapshot.items,
    subtotal: snapshot.subtotal,
    shipping: snapshot.shipping,
    tax: snapshot.tax,
    total: snapshot.total,
  }
}

export function getStageTone(statusIndex) {
  if (statusIndex >= ORDER_STAGES.length - 1) return 'success'
  if (statusIndex >= 2) return 'accent'
  return 'soft-accent'
}
