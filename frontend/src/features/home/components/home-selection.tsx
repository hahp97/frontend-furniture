"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/features/catalog/components/product-card";
import { ProductCardSkeleton } from "@/features/catalog/components/product-card-skeleton";
import { homeSelectionSize, useHomeSelection } from "@/lib/queries";

export function HomeSelection() {
  const { data: products, isPending, isError, refetch } = useHomeSelection();

  return (
    <section id="selection" aria-labelledby="selection-title" className="mx-auto w-full max-w-[1600px] scroll-mt-5 px-5 py-9 sm:px-9 sm:py-12 lg:px-14 lg:py-14">
      <h2 id="selection-title" className="mb-5 text-3xl leading-tight font-medium tracking-tight sm:mb-7 sm:text-4xl">From the catalog</h2>

      {isError ? (
        <div role="alert" className="flex min-h-32 flex-wrap items-center gap-4 border-t py-5">
          <p>The selection could not be loaded.</p>
          <Button variant="outline" onClick={() => refetch()}>Try again</Button>
        </div>
      ) : !isPending && !products?.length ? (
        <p className="border-t py-6 text-muted-foreground">There are no products to show yet.</p>
      ) : (
        <ul aria-label="Selected products" aria-busy={isPending} className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-9 lg:grid-cols-4 max-sm:[&>li:nth-child(n+5)]:hidden sm:max-lg:[&>li:nth-child(n+7)]:hidden">
          {isPending
            ? Array.from({ length: homeSelectionSize }, (_, index) => <li key={index} aria-hidden="true"><ProductCardSkeleton /></li>)
            : products?.map((product, index) => (
              <li key={product.id} className="min-w-0"><ProductCard product={product} index={index} variant="selection" /></li>
            ))}
        </ul>
      )}
      <div className="mt-7 flex justify-center sm:mt-10">
        <Button asChild variant="outline" size="lg" className="rounded-full bg-card/80">
          <Link href="/catalog">View all <ArrowRight aria-hidden="true" data-icon="inline-end" /></Link>
        </Button>
      </div>
    </section>
  );
}
