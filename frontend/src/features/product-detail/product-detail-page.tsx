"use client";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useProductAsset, useProductFrames } from "@/lib/queries";
import { ProductBreadcrumb } from "./components/product-breadcrumb";
import { ProductInformation } from "./components/product-information";
import { ProductViewer360 } from "./components/product-viewer-360";

const panelClass = "grid overflow-hidden rounded-2xl border border-border bg-card shadow-[0_10px_40px_-26px_#163a38] lg:grid-cols-[minmax(0,1.7fr)_minmax(21rem,1fr)]";

export function ProductDetailPage({ id, catalogHref }: { id: string; catalogHref?: string }) {
  const { data: asset } = useProductAsset(id);
  const { data, isPending, isError, refetch } = useProductFrames(id);

  return (
    <main className="mx-auto w-full max-w-[1440px] px-4 pb-16 sm:px-7 lg:px-12">
      <ProductBreadcrumb catalogHref={catalogHref} name={asset?.name ?? "Product details"} />
      {isPending ? (
        <div role="status" aria-label="Loading product" className={panelClass}>
          <Skeleton className="aspect-square w-full rounded-none sm:aspect-[4/3]" />
          <div aria-hidden="true" className="flex flex-col gap-6 p-5 sm:p-8">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="mt-auto h-10 w-28" />
          </div>
        </div>
      ) : isError || !data?.frames.length ? (
        <section className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-lg border border-border p-6 text-center">
          <h1 className="font-medium text-3xl">Product unavailable</h1>
          <p className="text-sm text-muted-foreground">The 360° view for {id} could not be loaded.</p>
          <Button type="button" variant="outline" onClick={() => refetch()}>Try again</Button>
        </section>
      ) : (
        <div className={panelClass}>
          <ProductViewer360 key={id} frames={data.frames} name={asset?.name ?? id} />
          <ProductInformation id={id} asset={asset} frames={data.frames} />
        </div>
      )}
    </main>
  );
}
