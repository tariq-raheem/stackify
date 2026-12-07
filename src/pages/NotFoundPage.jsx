import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'

export function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <Badge tone="accent">404 // Route Not Found</Badge>
      <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-ink-primary">
        Page outside our inventory
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
        The route you requested does not exist. Head back to the storefront to explore studio
        hardware and everyday carry.
      </p>
      <div className="mt-8 flex gap-3">
        <Link to="/">
          <Button variant="primary" size="lg">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Return Home
          </Button>
        </Link>
        <Link to="/shop">
          <Button variant="secondary" size="lg">
            Browse Catalog
          </Button>
        </Link>
      </div>
    </div>
  )
}
