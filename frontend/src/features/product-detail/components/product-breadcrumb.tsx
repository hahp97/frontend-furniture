import Link from "next/link";

export function ProductBreadcrumb({ name, catalogHref }: { name: string; catalogHref?: string }) {
  return (
    <nav aria-label="Breadcrumb" className="py-2 sm:py-3">
      <ol className="flex min-h-10 items-center gap-2.5 text-sm">
        <li className="shrink-0">
          <Link href={catalogHref ?? "/catalog"} scroll={catalogHref ? false : undefined} className="inline-flex min-h-10 items-center text-muted-foreground underline-offset-4 hover:text-primary hover:underline">
            Catalog
          </Link>
        </li>
        <li className="flex min-w-0 items-center gap-2.5">
          <span aria-hidden="true" className="text-muted-foreground/60">/</span>
          <span aria-current="page" className="truncate font-medium">{name}</span>
        </li>
      </ol>
    </nav>
  );
}
