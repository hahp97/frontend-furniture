import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function StudioPage() {
  return (
    <main className="mx-auto w-full max-w-[1600px] px-4 pt-6 pb-12 sm:px-7 sm:pt-8 lg:px-12">
      <section aria-labelledby="studio-title" className="grid overflow-hidden rounded-xl border bg-card lg:grid-cols-[0.86fr_1.14fr]">
        <div className="flex flex-col items-start justify-center gap-5 p-6 sm:p-9 lg:p-12">
          <h1 id="studio-title" className="max-w-[12ch] text-4xl leading-none font-medium tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Inside the studio
          </h1>
          <p className="max-w-[44ch] leading-relaxed text-muted-foreground">
            Use the Phiro library to review a design from two perspectives. Start with its flat artwork, then turn the furniture study to see how its outline and materials change with the angle.
          </p>
          <Button asChild size="lg">
            <Link href="/catalog">Explore the catalog <ArrowRight aria-hidden="true" data-icon="inline-end" /></Link>
          </Button>
        </div>
        <Image
          src="/studies/studio-table.webp"
          width={1080}
          height={720}
          alt="Round coffee table with a clear glass top, a walnut ring and three wooden legs"
          sizes="(min-width: 1024px) 55vw, 100vw"
          loading="eager"
          className="h-full w-full object-cover"
        />
      </section>
      <section aria-labelledby="review-title" className="mt-8 grid gap-5 border-t pt-5 sm:mt-10 sm:grid-cols-[1fr_2fr]">
        <h2 id="review-title" className="text-2xl font-medium tracking-tight">Reviewing a design</h2>
        <div className="grid gap-5 md:grid-cols-2 md:gap-8">
          <div>
            <h3 className="font-semibold">Find a catalog entry</h3>
            <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-muted-foreground">
              Search by name or narrow the gallery by project and status. Open an entry to see its catalog artwork and asset ID.
            </p>
          </div>
          <div>
            <h3 className="font-semibold">Inspect the form</h3>
            <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-muted-foreground">
              Drag the turntable for a full rotation, then zoom in on the edge or base. The material guide shows which details to look for.
            </p>
            <Link href="/materials" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline">
              Read the materials guide <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
