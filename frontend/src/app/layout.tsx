import type { Metadata } from "next";
import type { ReactNode } from "react";
import { siteUrl } from "@/lib/site-url";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Providers } from "./providers";
import "@fontsource-variable/inter-tight";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: "Product library · Phiro", template: "%s · Phiro" },
  description: "Explore the Phiro product catalog, view products in 360° and track processing jobs.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-svh flex-col">
        <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-background focus:p-3">Skip to content</a>
        <Providers>
          <SiteHeader />
          <div id="content" tabIndex={-1} className="flex-1">{children}</div>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
