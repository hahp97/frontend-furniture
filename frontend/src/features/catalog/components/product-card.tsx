import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { ProductThumbnail } from "./product-thumbnail";
import type { CatalogAsset } from "@/types/catalog";

const statusDots: Record<CatalogAsset["status"], string> = {
  approved: "bg-primary",
  review: "bg-amber-700",
  draft: "bg-slate-500",
  archived: "bg-stone-400",
};

interface ProductCardProps {
  product: CatalogAsset;
  productPath?: string;
  index: number;
  variant?: "catalog" | "selection";
}

export function ProductCard({ product, index, productPath, variant = "catalog" }: ProductCardProps) {
  const Heading = variant === "selection" ? "h3" : "h2";

  return (
    <Link
      href={`${productPath ?? "/products"}/${product.id}`}
      scroll={productPath ? false : undefined}
      prefetch={false}
      className={`group @container flex h-full min-w-0 flex-col overflow-hidden rounded-xl focus-visible:outline-offset-4 ${variant === "catalog" ? "bg-card ring-1 ring-border transition-shadow hover:shadow-md" : ""}`}
    >
      <div className={`catalog-thumbnail relative aspect-[1.55] shrink-0 overflow-hidden bg-linear-to-br from-card via-muted to-secondary ${variant === "catalog" ? "" : "rounded-xl"}`}>
        <ProductThumbnail key={product.url} product={product} index={index} deferImage={variant === "selection"} />
      </div>
      <div className={`flex min-w-0 flex-1 flex-col ${variant === "catalog" ? "px-2.5 pb-2.5 sm:px-3 sm:pb-3" : ""}`}>
        <Heading className="mt-2.5 flex-1 text-sm leading-tight font-semibold tracking-tight wrap-anywhere underline-offset-4 group-hover:underline group-focus-visible:underline sm:mt-3 sm:text-base">
          {product.name}
        </Heading>
        <p className="mt-1 truncate text-xs leading-4 text-muted-foreground sm:text-[13px]" title={product.project}>{product.project}</p>
        <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-1.5 border-t pt-2">
          <span className="inline-flex items-center gap-1 text-xs font-medium capitalize">
            <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${statusDots[product.status]}`} />
            {product.status}
          </span>
          <span aria-hidden="true" className="inline-flex h-7 min-w-7 items-center justify-center gap-1 rounded-full border border-border/70 bg-card/80 px-1.5 @min-[9rem]:px-2.5 text-xs font-medium transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground group-focus-visible:bg-primary group-focus-visible:text-primary-foreground">
            <span className="hidden @min-[9rem]:inline">View</span><ArrowUpRight className="size-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
