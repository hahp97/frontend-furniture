"use client";

import Image from "next/image";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { assetUrl } from "@/lib/api";
import type { CatalogAsset } from "@/types/catalog";

interface ProductThumbnailProps {
  product: CatalogAsset;
  index: number;
  deferImage?: boolean;
}

export function ProductThumbnail({ product, index, deferImage }: ProductThumbnailProps) {
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  return (
    <>
      <div className="absolute inset-0 flex items-center justify-center p-2.5 sm:p-4">
        <Image
          src={assetUrl(product.url)}
          alt=""
          unoptimized
          width={product.width}
          height={product.height}
          loading={deferImage || index >= 5 ? "lazy" : "eager"}
          fetchPriority={!deferImage && index === 0 ? "high" : undefined}
          onLoad={() => setState("ready")}
          onError={() => setState("error")}
          className="h-auto max-h-full w-auto max-w-full border-2 border-white object-contain shadow-[0_2px_6px_rgb(42_37_29/0.18)] outline-1 outline-stone-400/70 sm:border-4"
        />
      </div>
      {state === "loading" && <Skeleton aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-none" />}
      {state === "error" && (
        <span className="absolute inset-0 grid place-items-center bg-muted p-2 text-center text-xs text-muted-foreground">
          Preview unavailable
        </span>
      )}
    </>
  );
}
