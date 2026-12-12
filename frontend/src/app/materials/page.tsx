import type { Metadata } from "next";
import { MaterialsPage } from "@/features/materials/materials-page";

const title = "Materials guide";
const description = "Examine walnut grain, joinery and a clear glass edge through close-up details of the Phiro round table study.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/materials" },
  openGraph: {
    type: "article",
    url: "/materials",
    title: `${title} · Phiro`,
    description,
    images: [{ url: "/studies/walnut-junction.webp", width: 690, height: 460, alt: "Close-up of the walnut leg meeting its support ring" }],
  },
};

export default function Page() {
  return <MaterialsPage />;
}
