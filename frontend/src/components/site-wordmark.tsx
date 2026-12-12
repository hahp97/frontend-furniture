import Link from "next/link";
import { Box } from "lucide-react";

export function SiteWordmark() {
  return (
    <Link href="/" aria-label="Phiro home" className="inline-flex min-h-11 w-fit shrink-0 items-center gap-2 rounded-md">
      <Box aria-hidden="true" className="size-6" strokeWidth={1.45} />
      <span className="text-[26px] leading-none font-semibold tracking-[-0.055em]">Phiro</span>
    </Link>
  );
}
