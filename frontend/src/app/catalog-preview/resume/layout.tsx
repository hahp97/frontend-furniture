import type { ReactNode } from "react";
import { ReturnPreview } from "@/features/catalog/preview/return-preview";

export default function Layout({ children }: { children: ReactNode }) {
  return <ReturnPreview>{children}</ReturnPreview>;
}
