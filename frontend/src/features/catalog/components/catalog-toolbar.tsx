import { ArrowDownWideNarrow } from "lucide-react";

export function CatalogToolbar() {
  return (
    <div className="mb-3 flex min-h-11 items-center justify-between gap-3">
      <h2 className="text-lg font-semibold tracking-tight">All products</h2>
      <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
        <ArrowDownWideNarrow aria-hidden="true" className="size-4" />Newest first
      </span>
    </div>
  );
}
