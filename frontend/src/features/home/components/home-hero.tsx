import Image from "next/image";
import { ArrowDown } from "lucide-react";

export function HomeHero() {
  return (
    <section aria-labelledby="home-title" className="relative isolate flex min-h-[min(43rem,88svh)] items-end overflow-hidden bg-[#514538] text-white sm:min-h-[clamp(35rem,76svh,48rem)]">
      <Image
        src="/interiors/home-hero.webp"
        alt=""
        fill
        preload
        sizes="100vw"
        className="object-cover object-[60%_center] md:object-center"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-black/80 via-black/30 to-black/5 sm:from-black/75 sm:via-black/15 sm:to-transparent" />
      <div className="relative mx-auto w-full max-w-[1600px] px-5 pt-32 pb-9 sm:px-9 sm:pb-12 lg:px-14 lg:pb-14">
        <h1 id="home-title" className="max-w-[12ch] text-[clamp(3.15rem,5.15vw,5.15rem)] leading-none font-medium tracking-[-0.045em] text-balance sm:max-w-[27ch]">
          Objects for <em className="font-normal">considered</em> spaces.
        </h1>
        <p className="mt-3 max-w-[42ch] text-base leading-relaxed text-white/95 sm:text-lg">
          Explore the studio’s artwork and 360° furniture studies.
        </p>
        <a href="#selection" className="mt-5 inline-flex min-h-11 items-center gap-4 rounded-full border border-white/45 bg-black/25 px-5 py-2 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-black/40 focus-visible:outline-white">
          Explore the selection <ArrowDown aria-hidden="true" className="size-4" />
        </a>
      </div>
    </section>
  );
}
