import { Skeleton } from '@/components/ui/Blocks';

export default function Loading() {
  return (
    <div className="wrap flex flex-col gap-8 pt-8 pb-24" aria-busy="true">
      <Skeleton className="h-6 w-32" />
      <Skeleton className="h-12 w-2/3" />
      <Skeleton className="h-32" />
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-6 lg:col-span-7">
          <Skeleton className="h-8 w-24" />
          <Skeleton className="h-16" />
          <Skeleton className="h-10 w-2/3" />
        </div>
        <div className="flex flex-col gap-3 lg:col-span-5">
          {[0, 1, 2].map((n) => <Skeleton key={n} className="h-36" />)}
        </div>
      </div>
      <p className="sr-only" role="status">Loading the claim analysis</p>
    </div>
  );
}
