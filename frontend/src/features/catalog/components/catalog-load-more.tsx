import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";

interface CatalogLoadMoreProps {
  busy: boolean;
  failed: boolean;
  load: (options: { cancelRefetch: false }) => void;
}

export function CatalogLoadMore({ busy, failed, load }: CatalogLoadMoreProps) {
  const sentinel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (busy || failed || !sentinel.current || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) load({ cancelRefetch: false });
    }, { rootMargin: "0px 0px 240px" });
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [busy, failed, load]);

  return (
    <div ref={sentinel} className="mt-8 grid justify-items-center gap-3">
      {failed && <p role="alert">More products could not be loaded.</p>}
      <Button variant="outline" disabled={busy} onClick={() => load({ cancelRefetch: false })}>
        {failed ? "Try again" : busy ? "Loading products…" : "Load more products"}
      </Button>
    </div>
  );
}
