import { useEffect, useMemo, useState } from 'react'
import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { ProductCard } from '../components/product/ProductCard'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { ProductCardSkeleton } from '../components/ui/Skeleton'
import { getCategories, getProducts } from '../services/productService'
import { cn, formatCurrency } from '../utils/format'

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'New Arrivals' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
]

const DEFAULT_MAX_PRICE = 450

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
          Category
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
            <span>[ All Hardware ]</span>
          </button>

          {categories.map((cat) => {
            const selected = activeCategory === cat.slug
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => onSelectCategory(cat.slug)}
                aria-pressed={selected}
                className={cn(
                  'flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors cursor-pointer',
                  selected
                    ? 'bg-accent text-accent-ink font-semibold'
                    : 'text-ink-secondary hover:bg-surface-elevated hover:text-ink-primary',
                )}
              >
                <span>{cat.name}</span>
                <span
                  className={cn(
                    'font-mono text-xs',
                    selected ? 'text-accent-ink/85' : 'text-ink-muted',
                  )}
                >
                  {cat.count}
                </span>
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
          min={40}
          max={priceCeiling}
          step={10}
          value={maxPrice}
          onChange={(event) => onChangeMaxPrice(Number(event.target.value))}
          className="mt-4 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-surface-elevated accent-[#FF4D1A]"
        />
        <div className="mt-2 flex justify-between font-mono text-[11px] text-ink-muted">
          <span>$40</span>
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
  const [categories, setCategories] = useState([])
  const [catalogState, setCatalogState] = useState({ key: null, products: [] })
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const query = searchParams.get('q') || ''
  const category = (searchParams.get('category') || 'all').toLowerCase()
  const sort = searchParams.get('sort') || 'featured'
  const rawMaxPrice = Number(searchParams.get('maxPrice'))
  const maxPrice = Number.isFinite(rawMaxPrice) && rawMaxPrice > 0 ? rawMaxPrice : DEFAULT_MAX_PRICE
  const requestKey = `${query}|${category}|${maxPrice}|${sort}`
  const loading = catalogState.key !== requestKey
  const products = catalogState.products

  useEffect(() => {
    let active = true
    getCategories().then((list) => {
      if (active) setCategories(list)
    })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true

    getProducts({
      query,
      category,
      maxPrice,
      sort,
    }).then(({ products: list }) => {
      if (active) {
        setCatalogState({ key: requestKey, products: list })
      }
    })

    return () => {
      active = false
    }
  }, [query, category, maxPrice, sort, requestKey])

  const updateParam = (key, value, defaultValue = '') => {
    const next = new URLSearchParams(searchParams)
    if (!value || value === defaultValue) {
      next.delete(key)
    } else {
      next.set(key, String(value))
    }
    setSearchParams(next, { replace: true })
  }

  const resetAllFilters = () => {
    setSearchParams({}, { replace: true })
  }

  const hasActiveFilters = useMemo(
    () => Boolean(query.trim()) || category !== 'all' || maxPrice < DEFAULT_MAX_PRICE,
    [query, category, maxPrice],
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="flex flex-col justify-between gap-5 border-b border-border-subtle pb-8 md:flex-row md:items-end">
        <div>
          <Badge tone="soft-accent">STK // Catalog</Badge>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink-primary sm:text-4xl">
            {category === 'all'
              ? 'All Studio Goods'
              : `${category.charAt(0).toUpperCase()}${category.slice(1)}`}
          </h1>
          <p className="mt-2 font-mono text-xs text-ink-secondary">
            {loading
              ? 'Loading inventory...'
              : `Showing ${products.length} ${products.length === 1 ? 'instrument' : 'instruments'}`}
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
              placeholder="Filter by keyword..."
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

      {hasActiveFilters && (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs text-ink-muted">Active filters:</span>
          {category !== 'all' && (
            <button
              type="button"
              onClick={() => updateParam('category', 'all', 'all')}
              className="inline-flex items-center gap-1.5 rounded-full border border-border-strong bg-surface px-3 py-1 text-xs font-medium text-ink-primary hover:border-accent cursor-pointer"
            >
              Category: {category}
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          )}
          {query.trim() && (
            <button
              type="button"
              onClick={() => updateParam('q', '')}
              className="inline-flex items-center gap-1.5 rounded-full border border-border-strong bg-surface px-3 py-1 text-xs font-medium text-ink-primary hover:border-accent cursor-pointer"
            >
              Search: &ldquo;{query}&rdquo;
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          )}
          {maxPrice < DEFAULT_MAX_PRICE && (
            <button
              type="button"
              onClick={() => updateParam('maxPrice', DEFAULT_MAX_PRICE, DEFAULT_MAX_PRICE)}
              className="inline-flex items-center gap-1.5 rounded-full border border-border-strong bg-surface px-3 py-1 text-xs font-medium text-ink-primary hover:border-accent cursor-pointer"
            >
              Under {formatCurrency(maxPrice)}
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={resetAllFilters}
            className="ml-1 text-xs font-semibold text-accent hover:underline cursor-pointer"
          >
            Clear all
          </button>
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 rounded-2xl border border-border-subtle bg-surface p-6">
            <FilterControls
              categories={categories}
              activeCategory={category}
              maxPrice={maxPrice}
              priceCeiling={DEFAULT_MAX_PRICE}
              onSelectCategory={(slug) => updateParam('category', slug, 'all')}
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
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-border-subtle bg-surface px-6 py-20 text-center">
              <Badge tone="default">0 Results</Badge>
              <h2 className="mt-4 font-display text-2xl font-bold text-ink-primary">
                No gear matches your filters
              </h2>
              <p className="mt-2 max-w-md text-sm text-ink-secondary">
                Try broadening your price ceiling, clearing the search term, or switching
                departments.
              </p>
              <Button variant="primary" className="mt-6" onClick={resetAllFilters}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Reset Filters
              </Button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal
        isOpen={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        variant="drawer"
        title="Filter Catalog"
        description="Narrow down products by discipline and budget."
        footer={
          <Button
            variant="primary"
            className="w-full"
            onClick={() => setMobileFiltersOpen(false)}
          >
            Show {products.length} Results
          </Button>
        }
      >
        <FilterControls
          categories={categories}
          activeCategory={category}
          maxPrice={maxPrice}
          priceCeiling={DEFAULT_MAX_PRICE}
          onSelectCategory={(slug) => updateParam('category', slug, 'all')}
          onChangeMaxPrice={(price) => updateParam('maxPrice', price, DEFAULT_MAX_PRICE)}
          onReset={resetAllFilters}
          hasActiveFilters={hasActiveFilters}
        />
      </Modal>
    </div>
  )
}
