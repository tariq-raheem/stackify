import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, Layers, Plus, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ProductCard } from '../components/product/ProductCard'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { ProductImage } from '../components/ui/ProductImage'
import { Skeleton } from '../components/ui/Skeleton'
import { useCart } from '../hooks/useCart'
import { getCategories, getProducts } from '../services/productService'
import { cn, formatCurrency } from '../utils/format'

const DESK_HOTSPOTS = [
  {
    number: '01',
    slug: 'aether-anc-headphones',
    shortTitle: 'Aether Studio ANC',
    price: 329,
    top: '23%',
    left: '29%',
  },
  {
    number: '02',
    slug: 'monolith-75-mechanical-keyboard',
    shortTitle: 'Monolith 75%',
    price: 245,
    top: '67%',
    left: '51%',
  },
  {
    number: '03',
    slug: 'solis-architect-task-lamp',
    shortTitle: 'Solis Architect',
    price: 165,
    top: '27%',
    left: '64%',
  },
]

const VALUE_PILLARS = [
  {
    index: '[ 01 ]',
    title: '2-YEAR HARDWARE WARRANTY',
    description:
      'Every CNC chassis, switch assembly, and acoustic driver is covered against defects.',
  },
  {
    index: '[ 02 ]',
    title: 'COMPLIMENTARY EXPRESS SHIPPING',
    description: 'Carbon-neutral courier delivery free on orders over $150.',
  },
  {
    index: '[ 03 ]',
    title: '30-DAY STUDIO TRIAL',
    description:
      'Test hardware in your daily workflow. Return effortlessly if it is not a fit.',
  },
]

export function HomePage() {
  const { addItem } = useCart()
  const [allProducts, setAllProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [activeHotspot, setActiveHotspot] = useState('01')
  const [setupModalOpen, setSetupModalOpen] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    Promise.all([getProducts({ sort: 'featured' }), getCategories()])
      .then(([productResult, categoryList]) => {
        if (!active) return
        setAllProducts(productResult.products)
        setCategories(categoryList)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const setupProducts = useMemo(
    () =>
      DESK_HOTSPOTS.map((spot) =>
        allProducts.find((item) => item.slug === spot.slug),
      ).filter(Boolean),
    [allProducts],
  )

  const bentoProducts = useMemo(() => {
    const filtered =
      selectedCategory === 'all'
        ? allProducts
        : allProducts.filter(
            (item) => item.category.toLowerCase() === selectedCategory.toLowerCase(),
          )

    if (selectedCategory === 'all') {
      const preferredOrder = [
        'monolith-75-mechanical-keyboard',
        'datum-precision-mouse',
        'vector-ballistic-pack-24l',
        'resonance-field-speaker',
        'chronos-field-timepiece',
      ]
      const ordered = preferredOrder
        .map((slug) => filtered.find((item) => item.slug === slug))
        .filter(Boolean)
      if (ordered.length === 5) return ordered
    }

    return filtered.slice(0, 5)
  }, [allProducts, selectedCategory])

  const quickAddDefault = (product) => {
    addItem(
      product,
      {
        color: product.variants?.colors?.[0]?.name || 'Standard',
        size: product.variants?.sizes?.[0] || 'Standard',
      },
      1,
      { openDrawer: true },
    )
  }

  const handleAddFullSetup = () => {
    setupProducts.forEach((product, idx) => {
      addItem(
        product,
        {
          color: product.variants?.colors?.[0]?.name || 'Standard',
          size: product.variants?.sizes?.[0] || 'Standard',
        },
        1,
        { openDrawer: idx === setupProducts.length - 1 },
      )
    })
    setSetupModalOpen(false)
  }

  const setupTotal = setupProducts.reduce((sum, item) => sum + item.price, 0)

  const featureCard = bentoProducts[0]
  const topRightCards = bentoProducts.slice(1, 3)
  const bottomCards = bentoProducts.slice(3, 5)

  return (
    <div className="pb-16">
      {/* Hero Bento Section */}
      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
        <div className="grid gap-4 lg:grid-cols-12">
          {/* Left Bento Column */}
          <div className="flex flex-col gap-4 lg:col-span-4">
            <div className="flex flex-1 flex-col justify-between rounded-2xl border border-border-subtle bg-surface p-6 sm:p-7">
              <div>
                <Badge tone="accent">STK // SYSTEM 01</Badge>

                <h1 className="mt-5 font-display text-3xl font-bold leading-[1.05] tracking-tight text-ink-primary sm:text-4xl">
                  Precision tools for focused desks &amp; transit.
                </h1>

                <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                  Machined aluminum input instruments, reference studio acoustics, and
                  weatherproof carry systems engineered for tactile clarity.
                </p>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-2.5">
                <Link to="/shop">
                  <Button variant="primary" size="md">
                    Explore Catalog
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Link>
                <Link to="/shop?category=workspace">
                  <Button variant="secondary" size="md" className="gap-2">
                    <span>Workspace</span>
                    <span className="rounded border border-border-strong bg-surface-elevated px-1.5 py-0.5 font-mono text-[10px] text-ink-secondary">
                      STK
                    </span>
                  </Button>
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 rounded-2xl border border-border-subtle bg-surface p-5 lg:grid-cols-1 lg:gap-4 lg:p-6">
              <div>
                <p className="font-display text-2xl font-bold tracking-tight text-ink-primary">
                  {allProducts.length || 14}
                </p>
                <p className="font-mono text-[10px] font-medium tracking-wider text-accent uppercase">
                  Instruments
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold tracking-tight text-ink-primary">
                  4.8★
                </p>
                <p className="font-mono text-[10px] font-medium tracking-wider text-accent uppercase">
                  Verified Reviews
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold tracking-tight text-ink-primary">
                  48h
                </p>
                <p className="font-mono text-[10px] font-medium tracking-wider text-accent uppercase">
                  Global Dispatch
                </p>
              </div>
            </div>
          </div>

          {/* Right Interactive Desk Stage */}
          <div className="relative min-h-[340px] overflow-hidden rounded-2xl border border-border-subtle bg-surface-elevated sm:min-h-[440px] lg:col-span-8 lg:min-h-[540px]">
            <img
              src="/images/hero-desk.jpg"
              alt="Overhead minimalist studio desk setup with Aether Studio ANC headphones, Monolith 75% mechanical keyboard, and Solis Architect task lamp"
              className="h-full w-full object-cover"
            />

            {/* Interactive Hotspots */}
            {DESK_HOTSPOTS.map((spot) => {
              const isActive = activeHotspot === spot.number
              return (
                <div
                  key={spot.number}
                  style={{ top: spot.top, left: spot.left }}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                >
                  <button
                    type="button"
                    onClick={() => setActiveHotspot(spot.number)}
                    aria-label={`Inspect ${spot.shortTitle}, ${formatCurrency(spot.price)}`}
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
                    to={`/product/${spot.slug}`}
                    className={cn(
                      'mt-1.5 inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-[11px] font-medium shadow-md backdrop-blur-md transition-all',
                      isActive
                        ? 'border-accent/40 bg-canvas/95 text-ink-primary'
                        : 'border-border-subtle bg-canvas/88 text-ink-secondary hover:bg-canvas hover:text-ink-primary',
                    )}
                  >
                    <span>{spot.shortTitle}</span>
                    <span className="font-mono text-ink-muted">//</span>
                    <span className="font-mono font-semibold text-ink-primary">
                      ${spot.price}
                    </span>
                  </Link>
                </div>
              )
            })}

            <div className="absolute bottom-4 left-4">
              <button
                type="button"
                onClick={() => setSetupModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-canvas/95 px-3.5 py-2 font-mono text-xs font-medium text-ink-primary shadow-md backdrop-blur-md transition-colors hover:border-accent hover:bg-canvas cursor-pointer"
              >
                <Layers className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span>Interactive Desk // Shop the Setup</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Category Filter Pills */}
      <section
        aria-label="Filter featured hardware by category"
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

            {categories.map((cat) => {
              const active = selectedCategory === cat.slug
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setSelectedCategory(cat.slug)}
                  aria-pressed={active}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                    active
                      ? 'bg-accent text-accent-ink font-semibold'
                      : 'border border-border-subtle bg-surface text-ink-secondary hover:border-border-strong hover:text-ink-primary',
                  )}
                >
                  <span>{cat.name}</span>
                  <span
                    className={cn(
                      'font-mono text-[11px]',
                      active ? 'text-accent-ink/80' : 'text-ink-muted',
                    )}
                  >
                    {cat.count}
                  </span>
                </button>
              )
            })}
          </div>

          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-ink-secondary hover:text-accent"
          >
            Full catalog ({allProducts.length || 14})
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
        ) : bentoProducts.length <= 3 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {bentoProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Top Bento Row: Large Feature + Two Stacked Split Cards */}
            <div className="grid gap-4 lg:grid-cols-12">
              {featureCard && (
                <article className="group flex flex-col justify-between rounded-2xl border border-border-subtle bg-surface p-5 transition-colors hover:border-border-strong lg:col-span-7">
                  <Link
                    to={`/product/${featureCard.slug}`}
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
                        <Badge tone="accent">
                          {featureCard.isNew ? 'New Release' : 'Featured'}
                        </Badge>
                        <span className="font-mono text-[11px] text-ink-muted">
                          {featureCard.category} // Hardware
                        </span>
                      </div>

                      <h2 className="font-display text-xl font-bold text-ink-primary sm:text-2xl">
                        <Link
                          to={`/product/${featureCard.slug}`}
                          className="hover:text-accent"
                        >
                          {featureCard.title}
                        </Link>
                      </h2>

                      <p className="font-mono text-base font-semibold text-ink-primary">
                        {formatCurrency(featureCard.price)}
                      </p>

                      {featureCard.specs?.length > 0 && (
                        <ul className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-xs text-ink-secondary">
                          {featureCard.specs.slice(0, 2).map((spec) => (
                            <li key={spec} className="flex items-center gap-1.5">
                              <span className="h-1 w-1 rounded-full bg-accent" />
                              <span>{spec}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <Button
                      variant="dark"
                      size="md"
                      onClick={() => quickAddDefault(featureCard)}
                      className="shrink-0"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      Add to Setup
                    </Button>
                  </div>
                </article>
              )}

              <div className="grid gap-4 lg:col-span-5">
                {topRightCards.map((product, index) => (
                  <article
                    key={product.id}
                    className="group grid grid-cols-12 items-center gap-4 rounded-2xl border border-border-subtle bg-surface p-5 transition-colors hover:border-border-strong"
                  >
                    <div className="col-span-7 flex h-full flex-col justify-between">
                      <div>
                        <h3 className="font-display text-lg font-bold leading-snug text-ink-primary">
                          <Link to={`/product/${product.slug}`} className="hover:text-accent">
                            {product.title}
                          </Link>
                        </h3>
                        <p className="mt-1 font-mono text-sm font-semibold text-ink-secondary">
                          {formatCurrency(product.price)}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-2">
                        <Button
                          variant="dark"
                          size="sm"
                          onClick={() => quickAddDefault(product)}
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          Add
                        </Button>

                        {index === 0 && (
                          <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-ink-primary">
                            <Star className="h-3.5 w-3.5 fill-accent text-accent" aria-hidden="true" />
                            {product.rating.toFixed(1)}
                          </span>
                        )}
                      </div>
                    </div>

                    <Link
                      to={`/product/${product.slug}`}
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

            {/* Bottom Bento Row: Two Horizontal Feature Cards */}
            {bottomCards.length > 0 && (
              <div className="grid gap-4 lg:grid-cols-2">
                {bottomCards.map((product, idx) => (
                  <article
                    key={product.id}
                    className="group grid grid-cols-12 items-center gap-4 rounded-2xl border border-border-subtle bg-surface p-5 transition-colors hover:border-border-strong"
                  >
                    <div className="col-span-7 flex h-full flex-col justify-between">
                      <div>
                        <h3 className="font-display text-lg font-bold leading-snug text-ink-primary">
                          <Link to={`/product/${product.slug}`} className="hover:text-accent">
                            {product.title}
                          </Link>
                        </h3>
                        <p className="mt-1 font-mono text-sm font-semibold text-ink-secondary">
                          {formatCurrency(product.price)}
                        </p>

                        {idx === 0 && product.specs?.length > 0 && (
                          <ul className="mt-3 space-y-1 text-xs text-ink-secondary">
                            {product.specs.slice(0, 2).map((spec) => (
                              <li key={spec} className="flex items-center gap-1.5">
                                <span className="h-1 w-1 shrink-0 rounded-full bg-accent" />
                                <span className="truncate">{spec}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="mt-5">
                        <Button
                          variant={idx === 0 ? 'primary' : 'dark'}
                          size="sm"
                          onClick={() => quickAddDefault(product)}
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          Add
                        </Button>
                      </div>
                    </div>

                    <Link
                      to={`/product/${product.slug}`}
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

      {/* Interactive Desk Bundle Modal */}
      <Modal
        isOpen={setupModalOpen}
        onClose={() => setSetupModalOpen(false)}
        title="Interactive Desk // Studio Setup"
        description="The three flagship instruments featured on the studio desk above."
        footer={
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] text-ink-muted uppercase">3-Piece Total</p>
              <p className="font-mono text-lg font-bold text-ink-primary">
                {formatCurrency(setupTotal)}
              </p>
            </div>
            <Button variant="primary" size="lg" onClick={handleAddFullSetup}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Complete Setup
            </Button>
          </div>
        }
      >
        <ul className="divide-y divide-border-subtle">
          {setupProducts.map((product, index) => (
            <li key={product.id} className="flex items-center gap-4 py-3.5 first:pt-0 last:pb-0">
              <span className="font-mono text-xs font-bold text-accent">
                0{index + 1}
              </span>
              <Link
                to={`/product/${product.slug}`}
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
                  to={`/product/${product.slug}`}
                  onClick={() => setSetupModalOpen(false)}
                  className="block truncate font-display text-sm font-semibold text-ink-primary hover:text-accent"
                >
                  {product.title}
                </Link>
                <p className="font-mono text-xs text-ink-secondary">
                  {formatCurrency(product.price)}
                </p>
              </div>
              <Button variant="dark" size="sm" onClick={() => quickAddDefault(product)}>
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
