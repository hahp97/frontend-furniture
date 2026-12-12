import type { Metadata } from "next";
import { HomePage } from "@/features/home/home-page";

const title = "Phiro · Objects for considered spaces";
const description = "Explore a selection from Phiro’s library of artwork and furniture studies, then browse the full product catalog in 360°.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    title,
    description,
    url: "/",
    images: ["/interiors/home-hero.webp"],
  },
};

export default function Page() {
  return <HomePage />;
}
