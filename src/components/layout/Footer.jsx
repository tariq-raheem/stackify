import { useState } from 'react'
import { Check } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '../ui/Button'

const CURRENT_YEAR = new Date().getFullYear()

export function Footer() {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const handleSubscribe = (event) => {
    event.preventDefault()
    if (!email.trim()) return
    setSubscribed(true)
    setEmail('')
  }

  return (
    <footer className="border-t border-border-subtle bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 font-display text-base font-bold tracking-tight text-ink-primary"
            >
              <span aria-hidden="true" className="h-3 w-3 rounded-full bg-accent" />
              <span>STACKIFY</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-secondary">
              Precision studio hardware, tactile input tools, and architectural objects engineered
              for focused daily work.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 md:col-span-4">
            <div>
              <h3 className="font-mono text-xs font-semibold tracking-wider text-ink-primary uppercase">
                Catalog
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-ink-secondary">
                <li>
                  <Link to="/shop" className="hover:text-ink-primary">
                    All Products
                  </Link>
                </li>
                <li>
                  <Link to="/shop?category=audio" className="hover:text-ink-primary">
                    Studio Audio
                  </Link>
                </li>
                <li>
                  <Link to="/shop?category=workspace" className="hover:text-ink-primary">
                    Workspace
                  </Link>
                </li>
                <li>
                  <Link to="/shop?category=carry" className="hover:text-ink-primary">
                    Everyday Carry
                  </Link>
                </li>
                <li>
                  <Link to="/shop?category=objects" className="hover:text-ink-primary">
                    Desk Objects
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-xs font-semibold tracking-wider text-ink-primary uppercase">
                Storefront
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-ink-secondary">
                <li>
                  <Link to="/shop?sort=rating" className="hover:text-ink-primary">
                    Top Rated
                  </Link>
                </li>
                <li>
                  <Link to="/shop?sort=newest" className="hover:text-ink-primary">
                    New Releases
                  </Link>
                </li>
                <li>
                  <Link to="/orders" className="hover:text-ink-primary">
                    Order History &amp; Tracker
                  </Link>
                </li>
                <li>
                  <Link to="/checkout" className="hover:text-ink-primary">
                    Checkout
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="md:col-span-4">
            <h3 className="font-mono text-xs font-semibold tracking-wider text-ink-primary uppercase">
              Dispatch Notes
            </h3>
            <p className="mt-4 text-sm text-ink-secondary">
              Early access to small-batch CNC runs and studio restocks.
            </p>
            {subscribed ? (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-success/30 bg-success/10 px-3.5 py-2.5 text-xs font-medium text-success">
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>You are on the dispatch list.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="mt-4 flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email address..."
                  aria-label="Email address for newsletter"
                  className="h-10 min-w-0 flex-1 rounded-xl border border-border-subtle bg-canvas px-3.5 text-xs text-ink-primary placeholder:text-ink-muted focus:border-accent focus:outline-none"
                />
                <Button type="submit" variant="primary" size="md" className="font-mono text-xs">
                  [ JOIN ]
                </Button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-border-subtle pt-6 font-mono text-[11px] text-ink-muted sm:flex-row sm:items-center">
          <p>
            © {CURRENT_YEAR} STACKIFY. ALL RIGHTS RESERVED. // MADE FOR FOCUSED TRANSIT.
          </p>
          <p>FREE EXPRESS SHIPPING OVER $150</p>
        </div>
      </div>
    </footer>
  )
}
