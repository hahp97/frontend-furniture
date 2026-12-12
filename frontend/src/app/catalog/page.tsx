import type { Metadata } from "next";
import { connection } from "next/server";
import { CatalogPage } from "@/features/catalog/catalog-page";

const description = "Browse the Phiro product library. Search design assets by name, filter by project or status, and explore each product in 360°.";

export const metadata: Metadata = {
  title: "The design collection",
  description,
  alternates: { canonical: "/catalog" },
  openGraph: { title: "The design collection · Phiro", description, url: "/catalog" },
};

export default async function Page() {
  await connection();
  return <CatalogPage />;
}
