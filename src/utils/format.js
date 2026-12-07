export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function cn(...classes) {
  return classes.filter(Boolean).join(' ')
}

export function buildVariantKey(productId, variant = {}) {
  const color = variant?.color || 'standard'
  const size = variant?.size || 'one-size'
  return `${productId}::${color}::${size}`
}
