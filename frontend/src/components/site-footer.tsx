import Image from "next/image";
import Link from "next/link";
import { siteLinks } from "@/lib/navigation";
import { FooterNewsletter } from "./footer-newsletter";
import { SiteWordmark } from "./site-wordmark";

const groups = [
  { title: "Discover", links: siteLinks.filter(({ href }) => href === "/" || href === "/materials" || href === "/studio") },
  { title: "Workspace", links: siteLinks.filter(({ href }) => href === "/catalog" || href === "/jobs") },
];

export function SiteFooter() {
  return (
    <footer className="border-t bg-card pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-7 lg:px-12">
        <div className="relative flex min-h-40 items-center justify-between gap-6 border-b py-6 sm:py-8">
          <FooterNewsletter />
          <Image
            src="/studies/footer-table.webp"
            width={540}
            height={360}
            alt=""
            loading="lazy"
            sizes="(min-width: 1024px) 240px, (min-width: 640px) 170px, 96px"
            className="pointer-events-none absolute top-4 right-0 w-24 object-contain sm:static sm:w-[clamp(8rem,19vw,15rem)] lg:mr-[6%]"
          />
        </div>
        <div className="grid gap-5 py-6 sm:grid-cols-[1fr_1fr] sm:gap-12 sm:py-8">
          <div>
            <SiteWordmark />
            <p className="mt-1.5 max-w-[38ch] text-sm leading-relaxed text-muted-foreground">
              A library of furniture studies, catalog artwork and close-up material details.
            </p>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-6">
            {groups.map(({ title, links }) => (
              <div key={title}>
                <h2 className="text-sm font-semibold">{title}</h2>
                <ul className="mt-1 text-sm text-muted-foreground">
                  {links.map(({ href, label }) => (
                    <li key={href}>
                      <Link href={href} className="inline-flex min-h-9 items-center rounded-sm underline-offset-4 hover:text-foreground hover:underline">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
