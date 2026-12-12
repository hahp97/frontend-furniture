import { fireEvent, render, screen, within } from "@testing-library/react";
import { CatalogFilterFields } from "@/features/catalog/components/catalog-filter-fields";
import { CatalogToolbar } from "@/features/catalog/components/catalog-toolbar";
import { ProductGrid } from "@/features/catalog/components/product-grid";
import type { CatalogAsset } from "@/types/catalog";

const asset: CatalogAsset = {
  id: "ast_08590",
  name: "Stella composition 8590",
  project: "Linden Park",
  status: "review",
  created_at: "2026-01-01T00:00:00Z",
  width: 500,
  height: 500,
  url: "/img/assets/8590.png",
};

test("catalog results always expose product information and a single detail link per card", () => {
  render(<><CatalogToolbar /><ProductGrid products={[asset]} skeletonCount={0} /></>);
  expect(screen.queryByText(/images only/i)).toBeNull();
  const link = screen.getByRole("link", { name: /Stella composition 8590/ });
  expect(link.getAttribute("href")).toBe("/products/ast_08590");
  expect(within(link).getByRole("heading").textContent).toBe(asset.name);
  expect(within(link).getByText(asset.project)).toBeDefined();
  expect(within(link).getByText(asset.status)).toBeDefined();
  expect(within(link).getByText("View")).toBeDefined();
  expect(within(link).queryByRole("button")).toBeNull();
});

test("adding a loading batch keeps existing products visible and accessible", () => {
  const { rerender } = render(<ProductGrid products={[asset]} skeletonCount={5} />);
  const list = screen.getByRole("list", { name: "Products" });
  expect(list.getAttribute("aria-busy")).toBe("true");
  expect(within(list).getAllByRole("listitem")).toHaveLength(1);
  const originalLink = within(list).getByRole("link");
  rerender(<ProductGrid products={[asset, { ...asset, id: "second", name: "Walnut study" }]} skeletonCount={0} />);
  expect(list.getAttribute("aria-busy")).toBe("false");
  expect(within(list).getAllByRole("link")).toHaveLength(2);
  expect(within(list).getByRole("link", { name: /Stella/ })).toBe(originalLink);
});

test("changing a status keeps the selected project and changing a project keeps the status", () => {
  const onChange = jest.fn();
  render(<CatalogFilterFields filters={{ project: "Linden Park", status: "review" }} onChange={onChange} />);
  fireEvent.click(screen.getByRole("radio", { name: /approved/i }));
  expect(onChange).toHaveBeenCalledWith({ project: "Linden Park", status: "approved" });
  fireEvent.change(screen.getByRole("combobox", { name: /project/i }), { target: { value: "Granite Court" } });
  expect(onChange).toHaveBeenCalledWith({ project: "Granite Court", status: "review" });
});
