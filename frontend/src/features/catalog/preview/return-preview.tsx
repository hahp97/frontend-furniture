"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useSelectedLayoutSegment } from "next/navigation";
import { CatalogPage } from "../catalog-page";

export const returnPath = "/catalog-preview/resume";

export function ReturnPreview({ children }: { children: ReactNode }) {
  const detail = useSelectedLayoutSegment() !== null;
  const scroll = useRef(0);
  useLayoutEffect(() => {
    window.scrollTo(0, detail ? 0 : scroll.current);
  }, [detail]);

  return (
    <>
      <div hidden={detail} onClickCapture={() => { scroll.current = window.scrollY; }}>
        <CatalogPage productPath={returnPath} />
      </div>
      {children}
    </>
  );
}
