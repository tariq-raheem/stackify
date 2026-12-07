import { categoriesApi, productsApi } from './ecommerceApi.js'

const CATEGORY_DESCRIPTIONS = {
  default: 'Live catalog category synced from FreeAPI.',
}

export function normalizeFreeApiProduct(raw, categoryMap = {}) {
  const categoryId = typeof raw.category === 'object' ? raw.category?._id : raw.category
  const categoryName =
    typeof raw.category === 'object'
      ? raw.category?.name || 'Uncategorized'
      : categoryMap[categoryId] || 'Catalog'

  const images = [
    raw.mainImage?.url,
    ...(Array.isArray(raw.subImages) ? raw.subImages.map((img) => img?.url) : []),
  ].filter(Boolean)

  return {
    id: raw._id,
    _id: raw._id,
    slug: raw._id,
    title: raw.name || 'Untitled Product',
    price: Number(raw.price) || 0,
    originalPrice: null,
    category: categoryName,
    categoryId: categoryId || '',
    rating: 4.8,
    reviewCount: 24,
    stock: Number(raw.stock) || 0,
    featured: true,
    isNew: true,
    mainImage: raw.mainImage || null,
    subImages: Array.isArray(raw.subImages) ? raw.subImages : [],
    images,
    description: raw.description || '',
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
    specs: [
      `Product ID: ${raw._id}`,
      `Category: ${categoryName}`,
      `Stock: ${raw.stock ?? 0} units`,
    ],
  }
}

export async function getCategories({ page = 1, limit = 50 } = {}) {
  const res = await categoriesApi.getAll({ page, limit })
  const rawCategories = res?.data?.categories || []

  return {
    categories: rawCategories.map((cat) => ({
      id: cat._id,
      _id: cat._id,
      name: cat.name,
      slug: cat._id,
      description: CATEGORY_DESCRIPTIONS.default,
    })),
    totalCategories: res?.data?.totalCategories ?? rawCategories.length,
  }
}

export async function getProducts(filters = {}) {
  const {
    page = 1,
    limit = 12,
    categoryId = 'all',
    query = '',
    minPrice = 0,
    maxPrice = Infinity,
    sort = 'featured',
  } = filters

  const useCategoryEndpoint = categoryId && categoryId !== 'all'

  const [prodRes, catResult] = await Promise.all([
    useCategoryEndpoint
      ? productsApi.getByCategory(categoryId, { page, limit })
      : productsApi.getAll({ page, limit }),
    getCategories({ page: 1, limit: 100 }).catch(() => ({ categories: [], totalCategories: 0 })),
  ])

  const categoryMap = Object.fromEntries(
    catResult.categories.map((cat) => [cat._id, cat.name]),
  )

  const data = prodRes?.data || {}
  const rawProducts = data.products || []
  let results = rawProducts.map((item) => normalizeFreeApiProduct(item, categoryMap))

  const normalizedQuery = query.trim().toLowerCase()
  if (normalizedQuery) {
    results = results.filter((product) =>
      `${product.title} ${product.category} ${product.description}`
        .toLowerCase()
        .includes(normalizedQuery),
    )
  }

  if (minPrice > 0 || maxPrice < Infinity) {
    results = results.filter(
      (product) => product.price >= minPrice && product.price <= maxPrice,
    )
  }

  switch (sort) {
    case 'price-asc':
      results = [...results].sort((a, b) => a.price - b.price)
      break
    case 'price-desc':
      results = [...results].sort((a, b) => b.price - a.price)
      break
    case 'newest':
      results = [...results].sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0),
      )
      break
    default:
      break
  }

  return {
    products: results,
    total: data.totalProducts ?? results.length,
    categoryInfo: data.category || null,
    categories: catResult.categories,
    pagination: {
      page: data.page ?? page,
      limit: data.limit ?? limit,
      totalPages: data.totalPages ?? 1,
      totalProducts: data.totalProducts ?? results.length,
      hasNextPage: Boolean(data.hasNextPage),
      hasPrevPage: Boolean(data.hasPrevPage),
    },
  }
}

export async function getProductById(productId) {
  const [prodRes, catResult] = await Promise.all([
    productsApi.getById(productId),
    getCategories({ page: 1, limit: 100 }).catch(() => ({ categories: [] })),
  ])
  if (!prodRes?.data) return null
  const categoryMap = Object.fromEntries(
    catResult.categories.map((cat) => [cat._id, cat.name]),
  )
  return normalizeFreeApiProduct(prodRes.data, categoryMap)
}

export async function getRelatedProducts(product, limit = 4) {
  if (!product) return []
  const { products } = await getProducts({
    categoryId: product.categoryId || 'all',
    page: 1,
    limit: limit + 2,
  })
  return products.filter((item) => item.id !== product.id).slice(0, limit)
}
