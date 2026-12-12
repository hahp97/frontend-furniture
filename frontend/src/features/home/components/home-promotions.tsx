import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function HomePromotions() {
  return (
    <div className="mx-auto grid max-w-[1600px] gap-4 px-5 pb-12 sm:px-9 md:grid-cols-[1.45fr_1fr] lg:gap-6 lg:px-14 lg:pb-20">
      <section aria-labelledby="studio-feature" className="relative isolate flex min-h-80 items-end overflow-hidden rounded-3xl bg-stone-700 text-white md:min-h-[26rem]">
        <Image src="/interiors/studio-interior.webp" alt="" fill sizes="(min-width: 768px) 56vw, 100vw" className="-z-20 object-cover" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-black/80 via-black/15 to-transparent" />
        <div className="p-6 sm:p-9">
          <h2 id="studio-feature" className="text-4xl font-medium tracking-tight sm:text-5xl">In the studio</h2>
          <p className="mt-2 max-w-80 text-sm leading-relaxed text-white/90 sm:text-base">Take a closer look at the form behind the furniture.</p>
          <Link href="/studio" className="mt-5 inline-flex min-h-11 items-center gap-3 rounded-full border border-white/45 bg-white/15 px-4 text-sm font-medium backdrop-blur-md hover:bg-white/25">
            Visit the studio <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </section>

      <section aria-labelledby="materials-feature" className="flex flex-col overflow-hidden rounded-3xl border border-black/5 bg-[#e8e7dc]">
        <div className="relative min-h-40 flex-1 overflow-hidden sm:min-h-48">
          <Image src="/studies/walnut-junction.webp" alt="Detail of the round table’s walnut ring beneath the glass top" fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover object-[50%_29%] mix-blend-multiply" />
        </div>
        <div className="px-6 py-5 sm:px-8 sm:py-6">
          <h2 id="materials-feature" className="text-3xl font-medium tracking-tight sm:text-4xl">Walnut meets glass</h2>
          <p className="mt-2 max-w-80 text-sm leading-relaxed text-muted-foreground">Study the grain, the joinery and the edge of the tabletop.</p>
          <Link href="/materials" className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-semibold underline-offset-4 hover:underline">
            Explore the materials <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
