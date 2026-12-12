import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { CatalogAsset } from "@/types/catalog";
import { CreateJobButton } from "@/features/jobs/components/create-job-button";
import { assetUrl } from "@/lib/api";
import type { ProductFrame } from "@/types/product";

interface ProductInformationProps {
  id: string;
  asset?: CatalogAsset | null;
  frames: ProductFrame[];
}

export function ProductInformation({ id, asset, frames }: ProductInformationProps) {
  const first = frames[0];

  return (
    <section aria-labelledby="product-title" className="flex min-w-0 flex-col bg-card">
      <header className="bg-primary px-5 py-6 text-primary-foreground sm:p-8">
        <p className="mb-3 text-xs tracking-wide text-white/80">{asset?.project ?? "Product library"}</p>
        <h1 id="product-title" className="max-w-[16ch] text-3xl leading-[1.07] font-medium tracking-tight text-balance sm:text-4xl xl:text-5xl">
          {asset?.name ?? "Product details"}
        </h1>
        <div className="mt-5 flex flex-wrap items-center gap-3 text-xs">
          <span className="font-mono text-white/85">{id}</span>
          {asset && <span className="rounded-full border border-white/30 px-2.5 py-1 capitalize">{asset.status}</span>}
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-6 px-5 py-5 sm:p-8">
        {asset && (
          <div className="flex items-center gap-4">
            <Image unoptimized src={assetUrl(asset.url)} alt={`Catalog artwork for ${asset.name}`}
              width={asset.width} height={asset.height} className="size-16 rounded-sm object-contain" />
            <div>
              <h2 className="text-sm font-semibold">Catalog artwork</h2>
              <p className="mt-1 text-sm tabular-nums text-muted-foreground">{asset.width} × {asset.height} px</p>
            </div>
          </div>
        )}
        <dl className="grid grid-cols-2 gap-4 border-y border-border py-5">
          <div>
            <dt className="text-xs text-muted-foreground">Rotation sequence</dt>
            <dd className="mt-1 font-medium">{frames.length} frames</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Frame size</dt>
            <dd className="mt-1 font-medium tabular-nums">{first.width} × {first.height} px</dd>
          </div>
        </dl>
        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2">
          <CreateJobButton productId={id} productName={asset?.name} />
          <Link href="/jobs" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline">
            View jobs <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
