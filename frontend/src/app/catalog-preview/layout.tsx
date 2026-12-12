import type { ReactNode } from "react";
import { PreviewNav } from "@/features/catalog/preview/preview-nav";

export const metadata = { robots: { index: false } };

export default function Layout({ children }: { children: ReactNode }) {
  return <><PreviewNav />{children}</>;
}
