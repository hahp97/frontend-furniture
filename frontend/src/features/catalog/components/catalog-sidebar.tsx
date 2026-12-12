import { Button } from "@/components/ui/button";
import { CatalogSearch } from "./catalog-search";
import { CatalogFilterDrawer } from "./catalog-filter-drawer";
import { CatalogFilterFields, type CatalogFilterFieldsProps } from "./catalog-filter-fields";

interface CatalogSidebarProps extends CatalogFilterFieldsProps {
  search: string;
  onSearch: (value: string) => void;
  onClear: () => void;
}

export function CatalogSidebar({ search, onSearch, filters, onChange, onClear }: CatalogSidebarProps) {
  return (
    <aside aria-label="Catalog filters" className="min-w-0 self-start lg:sticky lg:top-4 lg:rounded-xl lg:border lg:bg-card lg:p-4">
      <div className="flex items-center gap-2">
        <CatalogSearch value={search} onChange={onSearch} />
        <div className="lg:hidden"><CatalogFilterDrawer filters={filters} onChange={onChange} /></div>
      </div>
      <div className="mt-4 hidden gap-5 border-t pt-4 lg:grid">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Filters</h2>
          <Button variant="link" size="sm" className="px-1" disabled={!search && !filters.project && !filters.status} onClick={onClear}>Clear all</Button>
        </div>
        <CatalogFilterFields filters={filters} onChange={onChange} />
      </div>
    </aside>
  );
}
