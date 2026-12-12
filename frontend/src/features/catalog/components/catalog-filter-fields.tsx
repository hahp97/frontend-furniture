import { useId } from "react";
import type { CatalogFilters } from "@/types/catalog";

const projects = [
  "Atelier North", "Copper Hill", "Fjord House", "Granite Court", "Harbour View",
  "Linden Park", "Maple Residences", "Nordic Loft", "Riverside Studios", "Sunrise Tower",
];
const statuses = ["", "draft", "review", "approved", "archived"];

export interface CatalogFilterFieldsProps {
  filters: CatalogFilters;
  onChange: (filters: CatalogFilters) => void;
}

export function CatalogFilterFields({ filters, onChange }: CatalogFilterFieldsProps) {
  const radioGroup = useId();
  return (
    <>
      <label className="text-sm font-semibold">
        Project
        <select
          className="mt-2 block h-11 w-full rounded-md border border-input bg-card px-3 text-base font-normal sm:text-sm"
          value={filters.project}
          onChange={(event) => onChange({ ...filters, project: event.target.value })}
        >
          <option value="">All projects</option>
          {projects.map((name) => <option key={name}>{name}</option>)}
        </select>
      </label>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">Status</legend>
        {statuses.map((status) => (
          <label key={status} className="flex min-h-9 cursor-pointer items-center gap-3 text-sm capitalize">
            <input
              className="size-4 accent-primary"
              type="radio"
              name={radioGroup}
              value={status}
              checked={filters.status === status}
              onChange={() => onChange({ ...filters, status })}
            />
            {status || "All statuses"}
          </label>
        ))}
      </fieldset>
    </>
  );
}
