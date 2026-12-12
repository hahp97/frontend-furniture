"use client";

import { cn } from "cn";
import { ArrowUpRight, ListChecks, Menu } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { siteLinks } from "@/lib/navigation";
import { SiteWordmark } from "./site-wordmark";
import { Button } from "./ui/button";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "./ui/sheet";

function currentLink(href: string, pathname: string) {
  if (href === pathname) return "page";
  if (href === "/catalog" && (pathname.startsWith("/products/") || pathname.startsWith("/catalog-preview/"))) {
    return "location";
  }
}

export function SiteHeader() {
  const pathname = usePathname();
  const home = pathname === "/";
  const activeIndex = siteLinks.findIndex(({ href }) => currentLink(href, pathname));

  const [preview, setPreview] = useState<{ index: number; pathname: string } | null>(null);
  const pillIndex = preview?.pathname === pathname ? preview.index : activeIndex;

  return (
    <header className={cn("relative z-30 px-4 motion-safe:transition-[padding-top] motion-safe:duration-300 sm:px-7 lg:px-12", home ? "absolute inset-x-0 top-0 pt-4 sm:pt-6" : "pt-3")}>
      <div className="glass-bar mx-auto flex h-[3.25rem] max-w-[1504px] items-center justify-between gap-4 rounded-full pr-2 pl-4 sm:h-14 sm:pr-3 sm:pl-6">
        <SiteWordmark />
        <nav
          aria-label="Main navigation"
          onPointerLeave={() => setPreview(null)}
          className="relative isolate hidden auto-cols-fr grid-flow-col items-center sm:grid"
        >
          {pillIndex >= 0 && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 -z-10 px-0.5 motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1.12,0.32,1)]"
              style={{ width: `${100 / siteLinks.length}%`, transform: `translateX(${pillIndex * 100}%)` }}
            >
              <span className="block h-full rounded-full border border-white/85 bg-white/90 shadow-[0_2px_7px_rgb(45_50_40/0.18)]" />
            </span>
          )}
          {siteLinks.map(({ href, label }, index) => {
            const current = currentLink(href, pathname);
            return (
              <Link
                key={href}
                href={href}
                aria-current={current}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setPreview({ index, pathname });
                }}
                onFocus={(event) => {
                  if (event.currentTarget.matches(":focus-visible")) setPreview({ index, pathname });
                }}
                onBlur={() => setPreview(null)}
                className={cn(
                  "mx-0.5 inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-medium transition-colors lg:px-4",
                  current && "font-semibold",
                  href === "/jobs" && "border border-foreground/20",
                )}
              >
                {href === "/jobs" && <ListChecks aria-hidden="true" className="size-4" />}
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="sm:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Open navigation" className="size-11 rounded-full">
                <Menu aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent aria-describedby={undefined} className="w-[min(21rem,calc(100%-1.5rem))] bg-card p-5">
              <SheetHeader className="p-0"><SheetTitle>Navigation</SheetTitle></SheetHeader>
              <nav aria-label="Main navigation" className="flex flex-col">
                {siteLinks.map(({ href, label }) => {
                  const current = currentLink(href, pathname);
                  return (
                    <SheetClose key={href} asChild>
                      <Link
                        href={href}
                        aria-current={current}
                        className={cn(
                          "flex min-h-12 items-center justify-between border-b px-2 py-3 text-base hover:bg-muted",
                          current && "font-semibold",
                        )}
                      >
                        {label} <ArrowUpRight aria-hidden="true" className="size-4 text-muted-foreground" />
                      </Link>
                    </SheetClose>
                  );
                })}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
