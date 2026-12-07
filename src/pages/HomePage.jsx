import { useEffect, useState } from 'react'
import { ArrowRight, RotateCcw, ShieldCheck, Sparkles, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ProductCard } from '../components/product/ProductCard'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { ProductImage } from '../components/ui/ProductImage'
import { ProductCardSkeleton } from '../components/ui/Skeleton'
import { getCategories, getProducts } from '../services/productService'
import { formatCurrency } from '../utils/format'

const VALUE_PILLARS = [
  {
    icon: ShieldCheck,
    title: '2-Year Hardware Warranty',
    description: 'Every CNC chassis, switch assembly, and driver is covered against defects.',
  },
  {
    icon: Truck,
    title: 'Complimentary Express Shipping',
    description: 'Carbon-neutral courier delivery free on every order over $150.',
  },
  {
    icon: RotateCcw,
    title: '30-Day Studio Trial',
    description: 'Test hardware in your daily workflow. Return effortlessly if it is not a fit.',
  },
]

export function HomePage() {
  const [featured, setFeatured] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    Promise.all([getProducts({ featuredOnly: true }), getCategories()])
      .then(([productResult, categoryList]) => {
        if (!active) return
        setFeatured(productResult.products.slice(0, 8))
        setCategories(categoryList)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const heroProduct = featured[0]

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border-subtle bg-gradient-to-b from-surface via-canvas to-canvas">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-accent/10 blur-3xl"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-12 lg:px-8">
          <div className="space-y-7 lg:col-span-7">
            <Badge tone="accent">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              2026 Studio Edition Drop
            </Badge>

            <h1 className="font-display text-4xl font-bold tracking-tight text-ink-primary sm:text-5xl lg:text-6xl">
              Precision tools for focused desks &amp; transit.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-ink-secondary sm:text-lg">
              Machined aluminum input instruments, reference studio acoustics, and weatherproof
              carry systems engineered for longevity and tactile clarity.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link to="/shop">
                <Button variant="primary" size="lg">
                  Explore Catalog
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
              <Link to="/shop?category=workspace">
                <Button variant="outline" size="lg">
                  Shop Workspace
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-6 border-t border-border-subtle pt-6 sm:max-w-lg">
              <div>
                <p className="font-display text-2xl font-bold text-ink-primary">14</p>
                <p className="text-xs text-ink-muted">Curated Instruments</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-ink-primary">4.8★</p>
                <p className="text-xs text-ink-muted">Verified Average</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-ink-primary">48h</p>
                <p className="text-xs text-ink-muted">Studio Dispatch</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            {heroProduct ? (
              <Link
                to={`/product/${heroProduct.slug}`}
                className="group block overflow-hidden rounded-3xl border border-border-subtle bg-surface p-3.5 shadow-2xl transition-all hover:border-border-strong"
              >
                <div className="relative aspect-[4/4.2] overflow-hidden rounded-2xl bg-surface-elevated">
                  <ProductImage
                    src={heroProduct.images?.[0]}
                    alt={heroProduct.title}
                    category={heroProduct.category}
                    priority
                    imgClassName="group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-5">
                    <span className="font-mono text-[11px] tracking-widest text-accent uppercase">
                      Flagship Pick
                    </span>
                    <div className="mt-1 flex items-end justify-between gap-3">
                      <div>
                        <h2 className="font-display text-lg font-semibold text-white">
                          {heroProduct.title}
                        </h2>
                        <p className="text-xs text-zinc-300">{heroProduct.category}</p>
                      </div>
                      <span className="rounded-lg bg-white/10 px-2.5 py-1 font-mono text-sm font-semibold text-white backdrop-blur-md">
                        {formatCurrency(heroProduct.price)}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ) : (
              <div className="aspect-[4/4.2] animate-pulse rounded-3xl border border-border-subtle bg-surface" />
            )}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs tracking-widest text-accent uppercase">
              Departments
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
              Shop by Discipline
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-accent"
          >
            View full catalog
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              to={`/shop?category=${cat.slug}`}
              className="group flex flex-col justify-between rounded-2xl border border-border-subtle bg-surface p-6 transition-all hover:border-accent/50 hover:bg-surface-elevated"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-ink-muted">
                    {String(cat.count).padStart(2, '0')} ITEMS
                  </span>
                  <ArrowRight
                    className="h-4 w-4 text-ink-muted transition-transform group-hover:translate-x-1 group-hover:text-accent"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-4 font-display text-xl font-semibold text-ink-primary">
                  {cat.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  {cat.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs tracking-widest text-accent uppercase">
              Curated Selection
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
              Featured Studio Hardware
            </h2>
          </div>
          <Link
            to="/shop?sort=featured"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-accent"
          >
            Browse all featured
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {loading
            ? Array.from({ length: 4 }).map((_, idx) => <ProductCardSkeleton key={idx} />)
            : featured.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>

      {/* Value Pillars */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-5 rounded-3xl border border-border-subtle bg-surface p-6 sm:p-10 md:grid-cols-3">
          {VALUE_PILLARS.map((pillar) => {
            const Icon = pillar.icon
            return (
              <div key={pillar.title} className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border-strong bg-surface-elevated text-accent">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-ink-primary">
                    {pillar.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                    {pillar.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
