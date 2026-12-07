import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowRight, Database, Layers, Plus, RefreshCw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ProductCard } from '../components/product/ProductCard'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { ProductImage } from '../components/ui/ProductImage'
import { Skeleton } from '../components/ui/Skeleton'
import { useCart } from '../hooks/useCart'
import { seedApi } from '../services/ecommerceApi'
import { getProducts } from '../services/productService'
import { cn, formatCurrency } from '../utils/format'

const VALUE_PILLARS = [
  {
    index: '[ 01 ]',
    title: 'LIVE FREEAPI CATALOG',
    description:
      'Every product, category, stock count, and detail view is fetched live from FreeAPI.',
  },
  {
    index: '[ 02 ]',
    title: 'SYNCED CART & COUPONS',
    description:
      'Cart items and discount codes persist on FreeAPI across sessions and checkout.',
  },
  {
    index: '[ 03 ]',
    title: 'END-TO-END ORDER TRACKING',
    description:
      'Razorpay and PayPal orders, address management, and live status updates built in.',
  },
]

export function HomePage() {
  const { addItem, showToast } = useCart()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [totalProducts, setTotalProducts] = useState(0)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [activeHotspot, setActiveHotspot] = useState(0)
  const [setupModalOpen, setSetupModalOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [seeding, setSeeding] = useState(false)
  const [apiError, setApiError] = useState('')

  const loadCatalog = useCallback(async () => {
    setLoading(true)
    setApiError('')
    try {
      const res = await getProducts({ page: 1, limit: 24 })
      setProducts(res.products)
      setCategories(res.categories)
      setTotalProducts(res.total)
    } catch (err) {
      setApiError(err?.message || 'Unable to reach FreeAPI server')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    getProducts({ page: 1, limit: 24 })
      .then((res) => {
        if (!active) return
        setProducts(res.products)
        setCategories(res.categories)
        setTotalProducts(res.total)
        setApiError('')
      })
      .catch((err) => {
        if (active) setApiError(err?.message || 'Unable to reach FreeAPI server')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handleSeedDatabase = async () => {
    setSeeding(true)
    try {
      await seedApi.seedEcommerce()
      showToast('FreeAPI Ecommerce database seeded!', 'success')
      await loadCatalog()
    } catch (err) {
      showToast(err?.message || 'Failed to seed FreeAPI database', 'error')
    } finally {
      setSeeding(false)
    }
  }

  const deskHotspots = useMemo(() => {
    const positions = [
      { number: '01', top: '23%', left: '29%' },
      { number: '02', top: '67%', left: '51%' },
      { number: '03', top: '27%', left: '64%' },
    ]
    return positions.map((pos, idx) => ({
      ...pos,
      product: products[idx] || null,
    }))
  }, [products])

  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'all') return products.slice(0, 5)
    return products
      .filter((item) => item.categoryId === selectedCategory)
      .slice(0, 6)
  }, [products, selectedCategory])

  const setupProducts = useMemo(() => products.slice(0, 3), [products])
  const setupTotal = setupProducts.reduce((sum, item) => sum + item.price, 0)

  const featureCard = filteredProducts[0]
  const topRightCards = filteredProducts.slice(1, 3)
  const bottomCards = filteredProducts.slice(3, 5)

  return (
    <div className="pb-16">
      {/* Hero Bento Section */}
      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-4">
            <div className="flex flex-1 flex-col justify-between rounded-2xl border border-border-subtle bg-surface p-6 sm:p-7">
              <div>
                <Badge tone="accent">STK // FREEAPI LIVE</Badge>

                <h1 className="mt-5 font-display text-3xl font-bold leading-[1.05] tracking-tight text-ink-primary sm:text-4xl">
                  Precision storefront powered by FreeAPI.
                </h1>

                <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                  Live products, categories, cart sync, coupons, addresses, and Razorpay/PayPal
                  checkout integrated end-to-end.
                </p>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-2.5">
                <Link to="/shop">
                  <Button variant="primary" size="md">
                    Explore Catalog
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Link>
                <Link to="/admin">
                  <Button variant="secondary" size="md" className="gap-2">
                    <span>API Studio</span>
                    <span className="rounded border border-border-strong bg-surface-elevated px-1.5 py-0.5 font-mono text-[10px] text-ink-secondary">
                      ADMIN
                    </span>
                  </Button>
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 rounded-2xl border border-border-subtle bg-surface p-5 lg:grid-cols-1 lg:gap-4 lg:p-6">
              <div>
                <p className="font-display text-2xl font-bold tracking-tight text-ink-primary">
                  {totalProducts}
                </p>
                <p className="font-mono text-[10px] font-medium tracking-wider text-accent uppercase">
                  Live Products
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold tracking-tight text-ink-primary">
                  {categories.length}
                </p>
                <p className="font-mono text-[10px] font-medium tracking-wider text-accent uppercase">
                  Categories
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold tracking-tight text-ink-primary">
                  26
                </p>
                <p className="font-mono text-[10px] font-medium tracking-wider text-accent uppercase">
                  E-Commerce APIs
                </p>
              </div>
            </div>
          </div>

          <div className="relative min-h-[340px] overflow-hidden rounded-2xl border border-border-subtle bg-surface-elevated sm:min-h-[440px] lg:col-span-8 lg:min-h-[540px]">
            <img
              src="/images/hero-desk.jpg"
              alt="Stackify studio desk showcase"
              className="h-full w-full object-cover"
            />

            {deskHotspots.map((spot, idx) => {
              if (!spot.product) return null
              const isActive = activeHotspot === idx
              return (
                <div
                  key={spot.number}
                  style={{ top: spot.top, left: spot.left }}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                >
                  <button
                    type="button"
                    onClick={() => setActiveHotspot(idx)}
                    aria-label={`Inspect ${spot.product.title}`}
                    aria-pressed={isActive}
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-full border-2 font-mono text-[11px] font-bold shadow-lg transition-transform duration-150 cursor-pointer',
                      isActive
                        ? 'scale-110 border-white bg-accent text-accent-ink ring-4 ring-accent/25'
                        : 'border-white bg-ink-primary text-canvas hover:scale-105',
                    )}
                  >
                    {spot.number}
                  </button>

                  <Link
                    to={`/product/${spot.product.id}`}
                    className={cn(
                      'mt-1.5 inline-flex max-w-[190px] items-center gap-1.5 truncate rounded-lg border px-2.5 py-1 text-[11px] font-medium shadow-md backdrop-blur-md transition-all',
                      isActive
                        ? 'border-accent/40 bg-canvas/95 text-ink-primary'
                        : 'border-border-subtle bg-canvas/88 text-ink-secondary hover:bg-canvas hover:text-ink-primary',
                    )}
                  >
                    <span className="truncate">{spot.product.title}</span>
                    <span className="font-mono text-ink-muted">//</span>
                    <span className="font-mono font-semibold text-ink-primary">
                      {formatCurrency(spot.product.price)}
                    </span>
                  </Link>
                </div>
              )
            })}

            <div className="absolute bottom-4 left-4 flex flex-wrap gap-2">
              {setupProducts.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setSetupModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-canvas/95 px-3.5 py-2 font-mono text-xs font-medium text-ink-primary shadow-md backdrop-blur-md transition-colors hover:border-accent hover:bg-canvas cursor-pointer"
                >
                  <Layers className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span>Featured Trio // Shop the Setup</span>
                </button>
              ) : (
                <Button variant="primary" size="sm" loading={seeding} onClick={handleSeedDatabase}>
                  <Database className="h-3.5 w-3.5" aria-hidden="true" />
                  Seed FreeAPI Storefront
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Category Filter Pills */}
      <section
        aria-label="Filter featured products by category"
        className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              aria-pressed={selectedCategory === 'all'}
              className={cn(
                'rounded-xl px-3.5 py-1.5 font-mono text-xs font-semibold transition-colors cursor-pointer',
                selectedCategory === 'all'
                  ? 'bg-accent text-accent-ink'
                  : 'border border-border-subtle bg-surface text-ink-secondary hover:border-border-strong hover:text-ink-primary',
              )}
            >
              [ All ]
            </button>

            {categories.slice(0, 7).map((cat) => {
              const active = selectedCategory === cat.id
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  aria-pressed={active}
                  className={cn(
                    'rounded-xl px-3.5 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer',
                    active
                      ? 'bg-accent text-accent-ink font-semibold'
                      : 'border border-border-subtle bg-surface text-ink-secondary hover:border-border-strong hover:text-ink-primary',
                  )}
                >
                  {cat.name}
                </button>
              )
            })}
          </div>

          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-ink-secondary hover:text-accent"
          >
            Full catalog ({totalProducts})
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* Asymmetric Bento Product Showcase */}
      <section className="mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid gap-4 lg:grid-cols-12">
            <Skeleton className="h-[460px] rounded-2xl lg:col-span-7" />
            <div className="grid gap-4 lg:col-span-5">
              <Skeleton className="h-[222px] rounded-2xl" />
              <Skeleton className="h-[222px] rounded-2xl" />
            </div>
          </div>
        ) : apiError ? (
          <div className="flex flex-col items-center rounded-2xl border border-border-subtle bg-surface px-6 py-16 text-center">
            <Badge tone="danger">API Connection Error</Badge>
            <h2 className="mt-4 font-display text-2xl font-bold text-ink-primary">
              Could not load FreeAPI catalog
            </h2>
            <p className="mt-2 max-w-md text-sm text-ink-secondary">{apiError}</p>
            <Button variant="primary" className="mt-6" onClick={loadCatalog}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Retry FreeAPI
            </Button>
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-border-subtle bg-surface px-6 py-20 text-center">
            <Badge tone="accent">0 Products in FreeAPI</Badge>
            <h2 className="mt-4 font-display text-2xl font-bold text-ink-primary">
              Initialize your FreeAPI E-Commerce Database
            </h2>
            <p className="mt-2 max-w-lg text-sm text-ink-secondary">
              Your FreeAPI server currently has 0 products. Click below to call{' '}
              <code className="font-mono text-accent">POST /seed/ecommerce</code> and populate live
              products, categories, coupons, and orders.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button variant="primary" size="lg" loading={seeding} onClick={handleSeedDatabase}>
                <Database className="h-4 w-4" aria-hidden="true" />
                Seed FreeAPI Storefront
              </Button>
              <Link to="/admin">
                <Button variant="secondary" size="lg">
                  Open Admin Studio
                </Button>
              </Link>
            </div>
          </div>
        ) : filteredProducts.length <= 3 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-12">
              {featureCard && (
                <article className="group flex flex-col justify-between rounded-2xl border border-border-subtle bg-surface p-5 transition-colors hover:border-border-strong lg:col-span-7">
                  <Link
                    to={`/product/${featureCard.id}`}
                    className="block aspect-[16/10] overflow-hidden rounded-xl bg-surface-elevated"
                  >
                    <ProductImage
                      src={featureCard.images?.[0]}
                      alt={featureCard.title}
                      category={featureCard.category}
                      priority
                      imgClassName="group-hover:scale-[1.02]"
                    />
                  </Link>

                  <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="accent">{featureCard.category}</Badge>
                        <span className="font-mono text-[11px] text-ink-muted">
                          Stock: {featureCard.stock}
                        </span>
                      </div>

                      <h2 className="font-display text-xl font-bold text-ink-primary sm:text-2xl">
                        <Link to={`/product/${featureCard.id}`} className="hover:text-accent">
                          {featureCard.title}
                        </Link>
                      </h2>

                      <p className="font-mono text-base font-semibold text-ink-primary">
                        {formatCurrency(featureCard.price)}
                      </p>

                      <p className="line-clamp-2 max-w-lg text-xs text-ink-secondary">
                        {featureCard.description}
                      </p>
                    </div>

                    <Button
                      variant="dark"
                      size="md"
                      disabled={featureCard.stock <= 0}
                      onClick={() => addItem(featureCard, 1, { openDrawer: true })}
                      className="shrink-0"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      Add to Bag
                    </Button>
                  </div>
                </article>
              )}

              <div className="grid gap-4 lg:col-span-5">
                {topRightCards.map((product) => (
                  <article
                    key={product.id}
                    className="group grid grid-cols-12 items-center gap-4 rounded-2xl border border-border-subtle bg-surface p-5 transition-colors hover:border-border-strong"
                  >
                    <div className="col-span-7 flex h-full flex-col justify-between">
                      <div>
                        <span className="font-mono text-[10px] text-ink-muted uppercase">
                          {product.category}
                        </span>
                        <h3 className="mt-1 font-display text-lg font-bold leading-snug text-ink-primary">
                          <Link to={`/product/${product.id}`} className="hover:text-accent">
                            {product.title}
                          </Link>
                        </h3>
                        <p className="mt-1 font-mono text-sm font-semibold text-ink-secondary">
                          {formatCurrency(product.price)}
                        </p>
                      </div>

                      <div className="mt-5">
                        <Button
                          variant="dark"
                          size="sm"
                          disabled={product.stock <= 0}
                          onClick={() => addItem(product, 1, { openDrawer: true })}
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          Add
                        </Button>
                      </div>
                    </div>

                    <Link
                      to={`/product/${product.id}`}
                      className="col-span-5 aspect-square overflow-hidden rounded-xl bg-surface-elevated"
                    >
                      <ProductImage
                        src={product.images?.[0]}
                        alt={product.title}
                        category={product.category}
                        imgClassName="group-hover:scale-[1.03]"
                      />
                    </Link>
                  </article>
                ))}
              </div>
            </div>

            {bottomCards.length > 0 && (
              <div className="grid gap-4 lg:grid-cols-2">
                {bottomCards.map((product, idx) => (
                  <article
                    key={product.id}
                    className="group grid grid-cols-12 items-center gap-4 rounded-2xl border border-border-subtle bg-surface p-5 transition-colors hover:border-border-strong"
                  >
                    <div className="col-span-7 flex h-full flex-col justify-between">
                      <div>
                        <span className="font-mono text-[10px] text-ink-muted uppercase">
                          {product.category}
                        </span>
                        <h3 className="mt-1 font-display text-lg font-bold leading-snug text-ink-primary">
                          <Link to={`/product/${product.id}`} className="hover:text-accent">
                            {product.title}
                          </Link>
                        </h3>
                        <p className="mt-1 font-mono text-sm font-semibold text-ink-secondary">
                          {formatCurrency(product.price)}
                        </p>
                        {idx === 0 && (
                          <p className="mt-2 line-clamp-2 text-xs text-ink-secondary">
                            {product.description}
                          </p>
                        )}
                      </div>

                      <div className="mt-5">
                        <Button
                          variant={idx === 0 ? 'primary' : 'dark'}
                          size="sm"
                          disabled={product.stock <= 0}
                          onClick={() => addItem(product, 1, { openDrawer: true })}
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          Add
                        </Button>
                      </div>
                    </div>

                    <Link
                      to={`/product/${product.id}`}
                      className="col-span-5 aspect-[4/3.2] overflow-hidden rounded-xl bg-surface-elevated"
                    >
                      <ProductImage
                        src={product.images?.[0]}
                        alt={product.title}
                        category={product.category}
                        imgClassName="group-hover:scale-[1.03]"
                      />
                    </Link>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* 3-Column Technical Value Strip */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid divide-y divide-border-subtle border-y border-border-subtle md:grid-cols-3 md:divide-x md:divide-y-0">
          {VALUE_PILLARS.map((pillar) => (
            <div key={pillar.index} className="py-7 md:px-8 md:first:pl-0 md:last:pr-0">
              <span className="font-mono text-xs font-semibold text-accent">
                {pillar.index}
              </span>
              <h3 className="mt-2.5 font-display text-sm font-bold tracking-wide text-ink-primary uppercase">
                {pillar.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Trio Modal */}
      <Modal
        isOpen={setupModalOpen}
        onClose={() => setSetupModalOpen(false)}
        title="Featured Trio // Live Setup"
        description="Top 3 live items fetched from FreeAPI /ecommerce/products."
        footer={
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] text-ink-muted uppercase">3-Piece Total</p>
              <p className="font-mono text-lg font-bold text-ink-primary">
                {formatCurrency(setupTotal)}
              </p>
            </div>
            <Link to="/shop" onClick={() => setSetupModalOpen(false)}>
              <Button variant="primary" size="lg">
                Browse Full Catalog
              </Button>
            </Link>
          </div>
        }
      >
        <ul className="divide-y divide-border-subtle">
          {setupProducts.map((product, index) => (
            <li key={product.id} className="flex items-center gap-4 py-3.5 first:pt-0 last:pb-0">
              <span className="font-mono text-xs font-bold text-accent">0{index + 1}</span>
              <Link
                to={`/product/${product.id}`}
                onClick={() => setSetupModalOpen(false)}
                className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-border-subtle"
              >
                <ProductImage
                  src={product.images?.[0]}
                  alt={product.title}
                  category={product.category}
                />
              </Link>
              <div className="min-w-0 flex-1">
                <Link
                  to={`/product/${product.id}`}
                  onClick={() => setSetupModalOpen(false)}
                  className="block truncate font-display text-sm font-semibold text-ink-primary hover:text-accent"
                >
                  {product.title}
                </Link>
                <p className="font-mono text-xs text-ink-secondary">
                  {formatCurrency(product.price)}
                </p>
              </div>
              <Button
                variant="dark"
                size="sm"
                onClick={() => addItem(product, 1, { openDrawer: true })}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add
              </Button>
            </li>
          ))}
        </ul>
      </Modal>
    </div>
  )
}
