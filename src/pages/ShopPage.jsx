import { useCallback, useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Database, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { ProductCard } from '../components/product/ProductCard'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { ProductCardSkeleton } from '../components/ui/Skeleton'
import { useCart } from '../hooks/useCart'
import { seedApi } from '../services/ecommerceApi'
import { getProducts } from '../services/productService'
import { cn, formatCurrency } from '../utils/format'

const SORT_OPTIONS = [
  { value: 'featured', label: 'Default Order' },
  { value: 'newest', label: 'Newest First' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
]

const DEFAULT_MAX_PRICE = 1000

function FilterControls({
  categories,
  activeCategory,
  maxPrice,
  priceCeiling,
  onSelectCategory,
  onChangeMaxPrice,
  onReset,
  hasActiveFilters,
}) {
  return (
    <div className="space-y-7">
      <div>
        <h3 className="font-mono text-xs font-semibold tracking-wider text-ink-primary uppercase">
          Categories
        </h3>
        <div className="mt-3 space-y-1.5" role="radiogroup" aria-label="Filter by category">
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            aria-pressed={activeCategory === 'all'}
            className={cn(
              'flex w-full items-center justify-between rounded-xl px-3 py-2 font-mono text-xs transition-colors cursor-pointer',
              activeCategory === 'all'
                ? 'bg-accent text-accent-ink font-semibold'
                : 'text-ink-secondary hover:bg-surface-elevated hover:text-ink-primary',
            )}
          >
            <span>[ All Products ]</span>
          </button>

          {categories.map((cat) => {
            const selected = activeCategory === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                aria-pressed={selected}
                className={cn(
                  'flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm capitalize transition-colors cursor-pointer',
                  selected
                    ? 'bg-accent text-accent-ink font-semibold'
                    : 'text-ink-secondary hover:bg-surface-elevated hover:text-ink-primary',
                )}
              >
                <span>{cat.name}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="border-t border-border-subtle pt-6">
        <div className="flex items-center justify-between">
          <label
            htmlFor="price-range-slider"
            className="font-mono text-xs font-semibold tracking-wider text-ink-primary uppercase"
          >
            Max Price
          </label>
          <span className="font-mono text-xs font-semibold text-accent">
            {formatCurrency(maxPrice)}
          </span>
        </div>
        <input
          id="price-range-slider"
          type="range"
          min={50}
          max={priceCeiling}
          step={25}
          value={maxPrice}
          onChange={(event) => onChangeMaxPrice(Number(event.target.value))}
          className="mt-4 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-surface-elevated accent-[#FF4D1A]"
        />
        <div className="mt-2 flex justify-between font-mono text-[11px] text-ink-muted">
          <span>$50</span>
          <span>{formatCurrency(priceCeiling)}</span>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="border-t border-border-subtle pt-5">
          <Button variant="secondary" size="sm" className="w-full" onClick={onReset}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset All Filters
          </Button>
        </div>
      )}
    </div>
  )
}

export function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { showToast } = useCart()
  const [catalogState, setCatalogState] = useState({
    key: null,
    products: [],
    categories: [],
    pagination: { page: 1, totalPages: 1, totalProducts: 0, hasNextPage: false, hasPrevPage: false },
    error: '',
  })
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [seeding, setSeeding] = useState(false)

  const query = searchParams.get('q') || ''
  const category = searchParams.get('category') || 'all'
  const sort = searchParams.get('sort') || 'featured'
  const rawPage = Number(searchParams.get('page'))
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1
  const rawMaxPrice = Number(searchParams.get('maxPrice'))
  const maxPrice = Number.isFinite(rawMaxPrice) && rawMaxPrice > 0 ? rawMaxPrice : DEFAULT_MAX_PRICE
  const requestKey = `${page}|${query}|${category}|${maxPrice}|${sort}`

  const loading = catalogState.key !== requestKey
  const { products, categories, pagination, error } = catalogState

  const fetchShopData = useCallback(
    async (keyToStore) => {
      try {
        const res = await getProducts({
          page,
          limit: 12,
          categoryId: category,
          query,
          maxPrice,
          sort,
        })
        setCatalogState({
          key: keyToStore,
          products: res.products,
          categories: res.categories,
          pagination: res.pagination,
          error: '',
        })
      } catch (err) {
        setCatalogState((prev) => ({
          ...prev,
          key: keyToStore,
          products: [],
          error: err?.message || 'Failed to fetch FreeAPI products',
        }))
      }
    },
    [page, category, query, maxPrice, sort],
  )

  useEffect(() => {
    let active = true
    getProducts({
      page,
      limit: 12,
      categoryId: category,
      query,
      maxPrice,
      sort,
    })
      .then((res) => {
        if (!active) return
        setCatalogState({
          key: requestKey,
          products: res.products,
          categories: res.categories,
          pagination: res.pagination,
          error: '',
        })
      })
      .catch((err) => {
        if (!active) return
        setCatalogState((prev) => ({
          ...prev,
          key: requestKey,
          products: [],
          error: err?.message || 'Failed to fetch FreeAPI products',
        }))
      })

    return () => {
      active = false
    }
  }, [page, category, query, maxPrice, sort, requestKey])

  const updateParam = (key, value, defaultValue = '') => {
    const next = new URLSearchParams(searchParams)
    if (!value || value === defaultValue) {
      next.delete(key)
    } else {
      next.set(key, String(value))
    }
    if (key !== 'page') {
      next.delete('page')
    }
    setSearchParams(next, { replace: true })
  }

  const resetAllFilters = () => {
    setSearchParams({}, { replace: true })
  }

  const handleSeedStore = async () => {
    setSeeding(true)
    try {
      await seedApi.seedEcommerce()
      showToast('Seeded FreeAPI catalog!', 'success')
      await fetchShopData(requestKey)
    } catch (err) {
      showToast(err?.message || 'Could not seed FreeAPI database', 'error')
    } finally {
      setSeeding(false)
    }
  }

  const activeCategoryName = useMemo(() => {
    if (category === 'all') return 'All Studio Goods'
    const match = categories.find((c) => c.id === category)
    return match ? match.name : 'Filtered Category'
  }, [category, categories])

  const hasActiveFilters = useMemo(
    () => Boolean(query.trim()) || category !== 'all' || maxPrice < DEFAULT_MAX_PRICE,
    [query, category, maxPrice],
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="flex flex-col justify-between gap-5 border-b border-border-subtle pb-8 md:flex-row md:items-end">
        <div>
          <Badge tone="soft-accent">STK // FreeAPI Catalog</Badge>
          <h1 className="mt-3 font-display text-3xl font-bold capitalize tracking-tight text-ink-primary sm:text-4xl">
            {activeCategoryName}
          </h1>
          <p className="mt-2 font-mono text-xs text-ink-secondary">
            {loading
              ? 'Fetching live products from FreeAPI...'
              : `Page ${pagination.page} of ${pagination.totalPages} · ${pagination.totalProducts} total items`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => updateParam('q', event.target.value)}
              placeholder="Filter current page..."
              aria-label="Filter catalog by keyword"
              className="h-10 w-full rounded-xl border border-border-subtle bg-surface pr-8 pl-9 text-sm text-ink-primary placeholder:text-ink-muted focus:border-accent focus:bg-canvas focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => updateParam('q', '')}
                aria-label="Clear keyword filter"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-ink-muted hover:text-ink-primary cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="sort-select" className="sr-only">
              Sort products
            </label>
            <select
              id="sort-select"
              value={sort}
              onChange={(event) => updateParam('sort', event.target.value, 'featured')}
              className="h-10 rounded-xl border border-border-subtle bg-surface px-3.5 text-sm text-ink-primary focus:border-accent focus:outline-none cursor-pointer"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  Sort: {opt.label}
                </option>
              ))}
            </select>

            <Button
              variant="secondary"
              size="md"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              Filters
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 rounded-2xl border border-border-subtle bg-surface p-6">
            <FilterControls
              categories={categories}
              activeCategory={category}
              maxPrice={maxPrice}
              priceCeiling={DEFAULT_MAX_PRICE}
              onSelectCategory={(id) => updateParam('category', id, 'all')}
              onChangeMaxPrice={(price) => updateParam('maxPrice', price, DEFAULT_MAX_PRICE)}
              onReset={resetAllFilters}
              hasActiveFilters={hasActiveFilters}
            />
          </div>
        </aside>

        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <ProductCardSkeleton key={idx} />
              ))}
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-border-subtle bg-surface px-6 py-20 text-center">
              <Badge tone="danger">API Error</Badge>
              <h2 className="mt-4 font-display text-2xl font-bold text-ink-primary">{error}</h2>
              <Button variant="primary" className="mt-6" onClick={() => fetchShopData(requestKey)}>
                Retry
              </Button>
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-border-subtle bg-surface px-6 py-20 text-center">
              <Badge tone="default">0 Results</Badge>
              <h2 className="mt-4 font-display text-2xl font-bold text-ink-primary">
                {pagination.totalProducts === 0 && !hasActiveFilters
                  ? 'FreeAPI catalog is currently empty'
                  : 'No products match your filters'}
              </h2>
              <p className="mt-2 max-w-md text-sm text-ink-secondary">
                {pagination.totalProducts === 0 && !hasActiveFilters
                  ? 'Seed the FreeAPI database with sample products and categories to begin shopping.'
                  : 'Try broadening your price ceiling, clearing the keyword, or switching categories.'}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {pagination.totalProducts === 0 && !hasActiveFilters ? (
                  <Button variant="primary" loading={seeding} onClick={handleSeedStore}>
                    <Database className="h-4 w-4" aria-hidden="true" />
                    Seed FreeAPI Catalog
                  </Button>
                ) : (
                  <Button variant="primary" onClick={resetAllFilters}>
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Reset Filters
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {pagination.totalPages > 1 && (
                <div className="mt-8 flex items-center justify-between border-t border-border-subtle pt-6">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={!pagination.hasPrevPage}
                    onClick={() => updateParam('page', page - 1, '1')}
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    Previous
                  </Button>
                  <span className="font-mono text-xs text-ink-secondary">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={!pagination.hasNextPage}
                    onClick={() => updateParam('page', page + 1, '1')}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <Modal
        isOpen={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        variant="drawer"
        title="Filter Catalog"
        description="Filter products by FreeAPI category and price."
        footer={
          <Button variant="primary" className="w-full" onClick={() => setMobileFiltersOpen(false)}>
            Show {products.length} Results
          </Button>
        }
      >
        <FilterControls
          categories={categories}
          activeCategory={category}
          maxPrice={maxPrice}
          priceCeiling={DEFAULT_MAX_PRICE}
          onSelectCategory={(id) => updateParam('category', id, 'all')}
          onChangeMaxPrice={(price) => updateParam('maxPrice', price, DEFAULT_MAX_PRICE)}
          onReset={resetAllFilters}
          hasActiveFilters={hasActiveFilters}
        />
      </Modal>
    </div>
  )
}
