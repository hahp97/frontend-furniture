import Image from "next/image";

interface MaterialStudyProps {
  name: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
  alt: string;
  description: string;
}

export function MaterialStudy({ name, image, imageWidth, imageHeight, alt, description }: MaterialStudyProps) {
  return (
    <section className="overflow-hidden rounded-xl border bg-card">
      <Image
        src={image}
        width={imageWidth}
        height={imageHeight}
        alt={alt}
        sizes="(min-width: 640px) 46vw, 100vw"
        loading="lazy"
        className="aspect-[2/1] w-full object-cover"
      />
      <div className="p-5 sm:p-6">
        <h2 className="text-xl font-semibold tracking-tight">{name}</h2>
        <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-muted-foreground">{description}</p>
      </div>
    </section>
  );
}
