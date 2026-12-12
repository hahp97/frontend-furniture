export interface CatalogAsset {
  id: string;
  name: string;
  project: string;
  status: "draft" | "review" | "approved" | "archived";
  created_at: string;
  width: number;
  height: number;
  url: string;
}

export interface CatalogPageResponse {
  items: CatalogAsset[];
  next_cursor: string | null;
  total: number;
}

export type CatalogFilters = { project: string; status: string };
