import { cn } from '../../utils/format'

export function Skeleton({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-pulse rounded-xl bg-surface-elevated/90 border border-border-subtle/40',
        className,
      )}
    />
  )
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col rounded-2xl border border-border-subtle bg-surface p-3">
      <Skeleton className="aspect-[4/4.2] w-full rounded-xl" />
      <div className="mt-3.5 space-y-2.5 px-1 pb-1">
        <div className="flex items-center justify-between">
          <Skeleton className="h-3.5 w-16 rounded-md" />
          <Skeleton className="h-3.5 w-12 rounded-md" />
        </div>
        <Skeleton className="h-5 w-3/4 rounded-md" />
        <div className="flex items-center justify-between pt-1">
          <Skeleton className="h-5 w-20 rounded-md" />
          <Skeleton className="h-8 w-20 rounded-lg" />
        </div>
      </div>
    </div>
  )
}

export function ProductDetailSkeleton() {
  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-7">
        <Skeleton className="aspect-square w-full rounded-3xl" />
        <div className="grid grid-cols-4 gap-3">
          <Skeleton className="aspect-square rounded-xl" />
          <Skeleton className="aspect-square rounded-xl" />
          <Skeleton className="aspect-square rounded-xl" />
          <Skeleton className="aspect-square rounded-xl" />
        </div>
      </div>
      <div className="space-y-6 lg:col-span-5">
        <Skeleton className="h-5 w-24 rounded-full" />
        <Skeleton className="h-10 w-4/5 rounded-lg" />
        <Skeleton className="h-7 w-32 rounded-lg" />
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-12 w-full rounded-xl" />
      </div>
    </div>
  )
}
