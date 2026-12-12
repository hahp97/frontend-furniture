import { Skeleton } from "@/components/ui/skeleton";

export function ProductCardSkeleton() {
  return (
    <div aria-hidden="true">
      <Skeleton className="catalog-thumbnail aspect-[1.55] w-full rounded-xl" />
      <div>
        <Skeleton className="mt-2.5 h-[2lh] w-3/4 rounded-sm text-sm leading-tight sm:mt-3 sm:text-base" />
        <Skeleton className="mt-1 h-4 w-2/5 rounded-sm" />
        <div className="mt-2 flex items-center justify-between gap-1.5 border-t pt-2">
          <Skeleton className="h-3 w-1/3 rounded-sm" />
          <Skeleton className="h-7 w-14 rounded-full" />
        </div>
      </div>
    </div>
  );
}
