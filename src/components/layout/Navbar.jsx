import { useState } from 'react'
import { Heart, Layers, Menu, Search, ShoppingBag, X } from 'lucide-react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useCart } from '../../hooks/useCart'
import { cn } from '../../utils/format'

const NAV_LINKS = [
  { label: 'Shop All', to: '/shop', category: null },
  { label: 'Audio', to: '/shop?category=audio', category: 'audio' },
  { label: 'Workspace', to: '/shop?category=workspace', category: 'workspace' },
  { label: 'Carry', to: '/shop?category=carry', category: 'carry' },
  { label: 'Objects', to: '/shop?category=objects', category: 'objects' },
]

export function Navbar() {
  const { itemCount, wishlist, openCart, openWishlist } = useCart()
  const location = useLocation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const isShopPage = location.pathname === '/shop'
  const urlQuery = isShopPage ? searchParams.get('q') || '' : ''
  const [draftQuery, setDraftQuery] = useState('')
  const [menuOpenForPath, setMenuOpenForPath] = useState(null)

  const currentPathKey = `${location.pathname}${location.search}`
  const mobileMenuOpen = menuOpenForPath === currentPathKey
  const queryValue = isShopPage ? urlQuery : draftQuery

  const activeCategory = isShopPage
    ? (searchParams.get('category') || 'all').toLowerCase()
    : null

  const handleSearchChange = (event) => {
    const nextValue = event.target.value
    if (isShopPage) {
      const params = new URLSearchParams(searchParams)
      if (nextValue.trim()) {
        params.set('q', nextValue)
      } else {
        params.delete('q')
      }
      const qs = params.toString()
      navigate(qs ? `/shop?${qs}` : '/shop', { replace: true })
    } else {
      setDraftQuery(nextValue)
    }
  }

  const handleSearchSubmit = (event) => {
    event.preventDefault()
    const trimmed = queryValue.trim()
    const params = new URLSearchParams(isShopPage ? searchParams : '')
    if (trimmed) {
      params.set('q', trimmed)
    } else {
      params.delete('q')
    }
    const qs = params.toString()
    setMenuOpenForPath(null)
    navigate(qs ? `/shop?${qs}` : '/shop')
  }

  const clearSearch = () => {
    if (isShopPage) {
      const params = new URLSearchParams(searchParams)
      params.delete('q')
      const qs = params.toString()
      navigate(qs ? `/shop?${qs}` : '/shop', { replace: true })
    } else {
      setDraftQuery('')
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-canvas/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link
            to="/"
            className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-ink-primary focus-visible:outline-2 focus-visible:outline-accent"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-ink">
              <Layers className="h-4 w-4 stroke-[2.4]" aria-hidden="true" />
            </span>
            <span>STACKIFY</span>
          </Link>

          <nav aria-label="Primary categories" className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => {
              const isActive =
                isShopPage &&
                ((link.category === null && activeCategory === 'all') ||
                  link.category === activeCategory)

              return (
                <Link
                  key={link.label}
                  to={link.to}
                  className={cn(
                    'rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-surface-elevated text-ink-primary'
                      : 'text-ink-secondary hover:bg-surface-elevated/60 hover:text-ink-primary',
                  )}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="flex flex-1 items-center justify-end gap-2.5 sm:gap-3">
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            className="relative hidden w-full max-w-xs md:block"
          >
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={queryValue}
              onChange={handleSearchChange}
              placeholder="Search hardware, bags..."
              aria-label="Search products"
              className="h-9 w-full rounded-xl border border-border-subtle bg-surface pr-8 pl-9 text-xs text-ink-primary placeholder:text-ink-muted transition-colors focus:border-accent focus:outline-none"
            />
            {queryValue && (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-0.5 text-ink-muted hover:text-ink-primary cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </form>

          <button
            type="button"
            onClick={openWishlist}
            aria-label={`Open wishlist (${wishlist.length} saved)`}
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle bg-surface text-ink-secondary transition-colors hover:border-border-strong hover:text-ink-primary cursor-pointer"
          >
            <Heart className="h-4 w-4" aria-hidden="true" />
            {wishlist.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-surface-hover px-1 font-mono text-[10px] font-semibold text-ink-primary ring-1 ring-border-strong">
                {wishlist.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={openCart}
            aria-label={`Open shopping bag (${itemCount} items)`}
            className="relative flex h-10 items-center gap-2 rounded-xl border border-border-subtle bg-surface px-3 text-sm font-medium text-ink-primary transition-colors hover:border-border-strong hover:bg-surface-elevated cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4 text-accent" aria-hidden="true" />
            <span className="hidden sm:inline">Bag</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 font-mono text-[11px] font-bold text-accent-ink">
              {itemCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              setMenuOpenForPath((prev) => (prev === currentPathKey ? null : currentPathKey))
            }
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle bg-surface text-ink-secondary hover:text-ink-primary lg:hidden cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-border-subtle bg-surface px-4 py-4 lg:hidden">
          <form onSubmit={handleSearchSubmit} role="search" className="relative mb-3 md:hidden">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={queryValue}
              onChange={handleSearchChange}
              placeholder="Search products..."
              aria-label="Search products"
              className="h-10 w-full rounded-xl border border-border-subtle bg-canvas pr-9 pl-9 text-sm text-ink-primary placeholder:text-ink-muted focus:border-accent focus:outline-none"
            />
          </form>
          <nav aria-label="Mobile categories" className="grid grid-cols-2 gap-1.5">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                onClick={() => setMenuOpenForPath(null)}
                className="rounded-xl border border-border-subtle bg-surface-elevated/60 px-3 py-2 text-sm font-medium text-ink-secondary hover:text-ink-primary"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  )
}
