import type { Metadata } from "next";
import { StudioPage } from "@/features/studio/studio-page";

const title = "Inside the studio";
const description = "Explore the Phiro product library and learn how to review catalog artwork, rotate a furniture study and inspect details before starting a job.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/studio" },
  openGraph: {
    type: "website",
    url: "/studio",
    title: `${title} · Phiro`,
    description,
    images: [{ url: "/studies/studio-table.webp", width: 1080, height: 720, alt: "Round glass-top table with a walnut base" }],
  },
};

export default function Page() {
  return <StudioPage />;
}
