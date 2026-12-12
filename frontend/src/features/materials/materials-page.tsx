import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { MaterialStudy } from "./components/material-study";

export function MaterialsPage() {
  return (
    <main className="mx-auto w-full max-w-[1600px] px-4 pt-6 pb-12 sm:px-7 sm:pt-8 lg:px-12">
      <header className="grid gap-4 border-b pb-6 lg:grid-cols-[1fr_1.2fr] lg:items-end lg:pb-8">
        <h1 className="text-4xl leading-none font-medium tracking-tight sm:text-5xl lg:text-6xl">Materials guide</h1>
        <p className="max-w-[65ch] leading-relaxed text-muted-foreground">
          Two details from the round table study bring its construction into focus. Follow the wood grain around the support ring, then trace the glass edge beyond it.
        </p>
      </header>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:gap-7">
        <MaterialStudy
          name="Walnut"
          image="/studies/walnut-junction.webp"
          imageWidth={690}
          imageHeight={460}
          alt="Dark walnut grain running around the support ring and down a table leg"
          description="The grain runs lengthwise down the leg. At the ring it follows the curve in short sections. Trace the change in direction where the leg meets the underside of the ring."
        />
        <MaterialStudy
          name="Clear glass"
          image="/studies/glass-edge.webp"
          imageWidth={720}
          imageHeight={479}
          alt="Thin curved glass rim extending beyond the timber ring"
          description="Look for the thin outer line beyond the wooden ring. The gap between those two curves reveals how far the clear top extends past its support."
        />
      </div>
      <Link href="/studio" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-medium text-primary underline-offset-4 hover:underline">
        See the whole table in the studio <ArrowRight aria-hidden="true" className="size-4" />
      </Link>
    </main>
  );
}
