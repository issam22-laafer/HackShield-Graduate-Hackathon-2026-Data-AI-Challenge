import { Skeleton } from '@/components/ui/Blocks';

export default function Loading() {
  return (
    <div className="wrap flex flex-col gap-8 pt-16 pb-24 md:pt-24" aria-busy="true">
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-12 w-72" />
      <Skeleton className="h-6 w-full max-w-xl" />
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => <Skeleton key={i} className="h-28" />)}
      </div>
      <Skeleton className="h-80" />
      <p className="sr-only" role="status">Loading the claims queue</p>
    </div>
  );
}
