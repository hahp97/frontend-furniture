import { ProductDetailPage } from "@/features/product-detail/product-detail-page";

export default async function Page({ params }: PageProps<"/catalog-preview/resume/[id]">) {
  const { id } = await params;
  return <ProductDetailPage id={id} catalogHref="/catalog-preview/resume" />;
}
