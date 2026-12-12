"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";

const options = [
  ["captions", "A · Captions"],
  ["filters", "B · Filters"],
  ["resume", "C · Return"],
];

export function PreviewNav() {
  const path = usePathname();
  return (
    <nav aria-label="Gallery previews" className="mx-auto flex max-w-[1600px] flex-wrap gap-1 px-4 pt-3 sm:px-7 lg:px-12">
      {options.map(([slug, label]) => {
        const href = `/catalog-preview/${slug}`;
        const active = path === href || path.startsWith(href + "/");
        return <Button key={slug} size="sm" asChild variant={active ? "secondary" : "ghost"}>
          <Link href={href} aria-current={active ? "page" : undefined}>{label}</Link>
        </Button>;
      })}
    </nav>
  );
}
