import Image from "next/image";
export function CatalogHeader() {
  return (
    <header className="mb-4">
      <div className="catalog-hero relative isolate flex min-h-40 items-end overflow-hidden rounded-2xl bg-[#31372e] text-white sm:min-h-44">
        <Image
          src="/interiors/studio-interior.webp"
          alt=""
          fill
          preload
          sizes="(min-width: 1600px) 1504px, 100vw"
          className="-z-20 object-cover object-[50%_66%]"
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-r from-[#20271f]/95 via-[#20271f]/65 to-black/5 sm:via-[#20271f]/40" />
        <div className="catalog-hero-caption max-w-lg px-5 py-6 sm:px-9 sm:py-7">
          <h1 id="catalog-title" className="text-4xl leading-none font-medium tracking-tight sm:text-5xl">
            The design collection
          </h1>
          <p className="mt-2 max-w-80 text-sm leading-relaxed text-white/95">Artwork and furniture studies from the Phiro studio.</p>
        </div>
      </div>
    </header>
  );
}
