import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter,
  SheetHeader, SheetTitle, SheetTrigger,
} from "@/components/ui/sheet";
import { CatalogFilterFields, type CatalogFilterFieldsProps } from "./catalog-filter-fields";

export function CatalogFilterDrawer({ filters, onChange }: CatalogFilterFieldsProps) {
  const count = Number(Boolean(filters.project)) + Number(Boolean(filters.status));
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" className="h-11 bg-card">
          <SlidersHorizontal aria-hidden="true" /> Filters
          {count > 0 && <span className="rounded-sm bg-secondary px-1.5 text-xs tabular-nums">{count}</span>}
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[min(24rem,calc(100%-1rem))] gap-0 bg-card">
        <SheetHeader className="border-b px-6 py-5">
          <SheetTitle className="text-xl tracking-tight">Filters</SheetTitle>
          <SheetDescription>Refine the gallery by project and status.</SheetDescription>
        </SheetHeader>
        <div className="flex min-h-0 flex-1 flex-col gap-7 overflow-y-auto p-6">
          <CatalogFilterFields filters={filters} onChange={onChange} />
        </div>
        <SheetFooter className="flex-row items-center justify-between border-t px-6 py-4">
          <Button variant="ghost" disabled={!count} onClick={() => onChange({ project: "", status: "" })}>
            Reset filters
          </Button>
          <SheetClose asChild>
            <Button className="h-11">View results</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
