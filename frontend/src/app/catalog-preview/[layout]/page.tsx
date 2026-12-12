import { notFound, redirect } from "next/navigation";
import { CatalogPage } from "@/features/catalog/catalog-page";
import styles from "@/features/catalog/preview/captions.module.css";

export default async function Page({ params }: PageProps<"/catalog-preview/[layout]">) {
  const { layout } = await params;
  if (layout === "captions") return <div className={styles.gallery}><CatalogPage /></div>;
  if (["filters", "card", "gallery", "index"].includes(layout)) redirect("/catalog");
  notFound();
}
