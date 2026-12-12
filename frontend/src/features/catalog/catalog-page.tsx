"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CatalogHeader } from "./components/catalog-header";
import { useCatalogQuery } from "@/lib/queries";
import type { CatalogFilters } from "@/types/catalog";
import { CatalogSidebar } from "./components/catalog-sidebar";
import { CatalogLoadMore } from "./components/catalog-load-more";
import { CatalogToolbar } from "./components/catalog-toolbar";
import { ProductGrid } from "./components/product-grid";

const catalogLayout = "mx-auto w-full max-w-[1600px] flex-1 px-4 pt-4 pb-12 sm:px-7 sm:pt-5 lg:px-12";

const resultsLayout = "grid items-start gap-4 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-6 xl:grid-cols-[15rem_minmax(0,1fr)]";

function updateLocation(changes: Record<string, string>) {
  const url = new URL(window.location.href);
  for (const [key, value] of Object.entries(changes)) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  if (url.href === window.location.href) return;
  window.history.replaceState(null, "", url);
}

function CatalogResults({ productPath }: { productPath?: string }) {
  const params = useSearchParams();
  const search = params.get("q") ?? "";
  const filters: CatalogFilters = { project: params.get("project") ?? "", status: params.get("status") ?? "" };
  const [input, setInput] = useState(search);
  const [lastSearch, setLastSearch] = useState(search);
  const debounce = useRef<number | undefined>(undefined);
  const query = useCatalogQuery(search, filters);
  const products = query.data?.pages.flatMap(({ items }) => items) ?? [];

  if (search !== lastSearch) {
    setLastSearch(search);
    setInput(search);
  }

  useEffect(() => {
    const restoreSearch = () => {
      window.clearTimeout(debounce.current);
      setInput(new URLSearchParams(window.location.search).get("q") ?? "");
    };
    window.addEventListener("popstate", restoreSearch);
    return () => {
      window.clearTimeout(debounce.current);
      window.removeEventListener("popstate", restoreSearch);
    };
  }, []);

  function editSearch(value: string) {
    setInput(value);
    window.clearTimeout(debounce.current);
    debounce.current = window.setTimeout(() => {
      if (value.trim() !== search) updateLocation({ q: value.trim(), page: "" });
    }, 250);
  }

  return (
    <div className={resultsLayout}>
      <CatalogSidebar
        search={input}
        onSearch={editSearch}
        filters={filters}
        onChange={(next) => updateLocation({ ...next, page: "" })}
        onClear={() => {
          window.clearTimeout(debounce.current);
          setInput("");
          updateLocation({ q: "", project: "", status: "", page: "" });
        }}
      />
      <section aria-label="Catalog results" className="min-w-0">
        <CatalogToolbar />
        {query.isError && !query.data ? (
          <div role="alert" className="grid justify-items-start gap-4 py-12">
            <p>The catalog could not be loaded.</p>
            <Button variant="outline" onClick={() => query.refetch()}>Try again</Button>
          </div>
        ) : query.isSuccess && products.length === 0 ? (
          <div className="grid justify-items-start gap-4 py-12">
            <p className="max-w-full text-2xl font-medium wrap-anywhere">
              {search ? `No products match “${search}”.` : filters.project || filters.status ? "No products match these filters." : "There are no products yet."}
            </p>
            {search && <Button variant="outline" onClick={() => editSearch("")}>Clear search</Button>}
          </div>
        ) : (
          <>
            <ProductGrid products={products} productPath={productPath} skeletonCount={query.isPending ? 10 : query.isFetchingNextPage ? 5 : 0} />
            {query.hasNextPage && (
              <CatalogLoadMore
                busy={query.isFetching}
                failed={query.isFetchNextPageError}
                load={query.fetchNextPage}
              />
            )}
          </>
        )}
      </section>
    </div>
  );
}

export function CatalogPage({ productPath }: { productPath?: string }) {
  return (
    <main className={catalogLayout}>
      <CatalogHeader />
      <Suspense fallback={
        <div className={resultsLayout}>
          <Skeleton className="h-11 w-full rounded-lg" />
          <div className="min-w-0">
            <Skeleton className="mb-3 h-11 w-full" />
            <ProductGrid products={[]} skeletonCount={10} />
          </div>
        </div>
      }>
        <CatalogResults productPath={productPath} />
      </Suspense>
    </main>
  );
}
