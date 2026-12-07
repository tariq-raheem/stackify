import catalog from '../data/products.json'

const SIMULATED_LATENCY_MS = 160

function delay(ms = SIMULATED_LATENCY_MS) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

const CATEGORY_DESCRIPTIONS = {
  Audio: 'Reference-grade acoustics and wireless studio monitors.',
  Workspace: 'Precision aluminum hardware and tactile input tools.',
  Carry: 'Weatherproof packs and modular sleeves built for transit.',
  Objects: 'Architectural lighting, desk vessels, and daily essentials.',
}

export async function getProducts(filters = {}) {
  await delay()

  const {
    category = 'all',
    query = '',
    minPrice = 0,
    maxPrice = Infinity,
    sort = 'featured',
    featuredOnly = false,
  } = filters

  const normalizedQuery = query.trim().toLowerCase()
  const normalizedCategory = category.trim().toLowerCase()

  const prices = catalog.map((item) => item.price)
  const priceBounds = {
    min: Math.min(...prices),
    max: Math.max(...prices),
  }

  let results = catalog.filter((product) => {
    if (featuredOnly && !product.featured) return false

    if (
      normalizedCategory &&
      normalizedCategory !== 'all' &&
      product.category.toLowerCase() !== normalizedCategory
    ) {
      return false
    }

    if (product.price < minPrice || product.price > maxPrice) {
      return false
    }

    if (normalizedQuery) {
      const searchable = [
        product.title,
        product.category,
        product.description,
        ...(product.tags || []),
      ]
        .join(' ')
        .toLowerCase()

      if (!searchable.includes(normalizedQuery)) {
        return false
      }
    }

    return true
  })

  switch (sort) {
    case 'price-asc':
      results = [...results].sort((a, b) => a.price - b.price)
      break
    case 'price-desc':
      results = [...results].sort((a, b) => b.price - a.price)
      break
    case 'rating':
      results = [...results].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
      break
    case 'newest':
      results = [...results].sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0))
      break
    case 'featured':
    default:
      results = [...results].sort(
        (a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.rating - a.rating,
      )
      break
  }

  return {
    products: results,
    total: results.length,
    priceBounds,
  }
}

export async function getProductBySlug(slug) {
  await delay(120)
  return catalog.find((product) => product.slug === slug) || null
}

export async function getRelatedProducts(product, limit = 4) {
  await delay(100)
  if (!product) return []

  const sameCategory = catalog.filter(
    (item) => item.id !== product.id && item.category === product.category,
  )
  const others = catalog.filter(
    (item) => item.id !== product.id && item.category !== product.category,
  )

  return [...sameCategory, ...others].slice(0, limit)
}

export async function getCategories() {
  await delay(80)
  const counts = catalog.reduce((acc, product) => {
    acc[product.category] = (acc[product.category] || 0) + 1
    return acc
  }, {})

  return Object.entries(counts).map(([name, count]) => ({
    name,
    slug: name.toLowerCase(),
    count,
    description: CATEGORY_DESCRIPTIONS[name] || 'Precision essentials for daily work.',
  }))
}
