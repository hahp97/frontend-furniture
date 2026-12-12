import type { CatalogAsset } from "@/types/catalog";
import { ProductCard } from "./product-card";
import { ProductCardSkeleton } from "./product-card-skeleton";

interface ProductGridProps {
  products: CatalogAsset[];
  productPath?: string;
  skeletonCount: number;
}

export function ProductGrid({ products, skeletonCount, productPath }: ProductGridProps) {
  return (
    <ul
      aria-label="Products"
      aria-busy={skeletonCount > 0}
      className="catalog-grid grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-5 lg:grid-cols-5"
    >
      {products.map((product, index) => (
        <li key={product.id} className="min-w-0">
          <ProductCard product={product} productPath={productPath} index={index} />
        </li>
      ))}
      {Array.from({ length: skeletonCount }, (_, index) => (
        <li key={index} aria-hidden="true">
          <ProductCardSkeleton />
        </li>
      ))}
    </ul>
  );
}
