"use client";

import Image from "next/image";
import { animated } from "@react-spring/web";
import { Hand, Move, Orbit } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { assetUrl } from "@/lib/api";
import type { ProductFrame } from "@/types/product";
import { useViewerGestures } from "../use-viewer-gestures";
import { ViewerZoomControls } from "./viewer-zoom-controls";

type ProductViewerProps = { frames: ProductFrame[]; name: string };

export function ProductViewer360({ frames, name }: ProductViewerProps) {
  const { stage, style, index, zoom, minimumZoom, maximumZoom, changeZoom, reset, onDoubleClick, onKeyDown } =
    useViewerGestures(frames.length, frames[0].width / frames[0].height);
  const [firstImageReady, setFirstImageReady] = useState(false);
  const [failedFrame, setFailedFrame] = useState<number | null>(null);
  const [attempt, setAttempt] = useState(0);
  const frame = frames[index];

  useEffect(() => {
    if (!firstImageReady) return;
    let active = true;
    let left = 1;
    let right = frames.length - 1;
    // Warm both directions after the first paint, with at most two image requests in flight.
    function loadNext(reverse: boolean) {
      if (!active || left > right) return;
      const next = frames[reverse ? right-- : left++];
      const image = new window.Image();
      image.onload = image.onerror = () => loadNext(reverse);
      image.src = assetUrl(next.url);
    }
    loadNext(false);
    loadNext(true);
    return () => { active = false; };
  }, [firstImageReady, frames]);

  return (
    <figure className="viewer-surface relative isolate flex min-w-0 flex-col justify-center overflow-hidden">
      <figcaption className="pointer-events-none absolute inset-x-3 top-3 z-10 flex items-center justify-between gap-1 sm:inset-x-5 sm:top-5">
        <span className="flex items-center gap-2 rounded-full bg-card/90 px-3 py-2 text-xs font-semibold">
          <Orbit className="size-4 text-ring" aria-hidden="true" /> 360° view
        </span>
        <ViewerZoomControls
          zoom={zoom}
          minimum={minimumZoom}
          maximum={maximumZoom}
          canReset={index !== 0 || zoom !== 1}
          onZoom={changeZoom}
          onReset={reset}
        />
      </figcaption>
      <div
        ref={stage}
        role="group"
        aria-label="Interactive product view"
        aria-describedby="viewer-instructions"
        tabIndex={0}
        className="relative isolate flex aspect-square w-full sm:aspect-[4/3] cursor-grab touch-none select-none items-center justify-center overflow-hidden outline-offset-[-3px] active:cursor-grabbing"
        onDoubleClick={onDoubleClick}
        onKeyDown={onKeyDown}
      >
        <animated.div className="absolute inset-0" style={style}>
          <Image
            key={attempt}
            src={assetUrl(frame.url)}
            alt={`${name}, ${frame.angle} degree view`}
            width={frame.width}
            height={frame.height}
            loading="eager"
            unoptimized
            draggable={false}
            onLoad={() => { setFirstImageReady(true); setFailedFrame(null); }}
            onError={() => setFailedFrame(index)}
            className="absolute inset-0 size-full object-contain"
          />
        </animated.div>
        <span id="viewer-instructions" className="sr-only">
          Drag horizontally or vertically, or use the left and right arrow keys to turn the product. Use plus and minus to zoom, arrow keys to pan when zoomed, and Home to reset.
        </span>
        <span className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full border border-border bg-background/95 px-3 py-1.5 text-xs font-medium text-muted-foreground sm:bottom-4 sm:left-4">
          {zoom > 1 ? <Hand className="size-3.5" aria-hidden="true" /> : <Move className="size-3.5" aria-hidden="true" />}
          {zoom > 1 ? "Drag to pan" : "Drag to rotate"}
        </span>
        <span aria-hidden="true" className="pointer-events-none absolute right-4 bottom-4 rounded-full bg-card/90 px-3 py-1 font-mono text-xs tabular-nums text-primary">{frame.angle}°</span>
        {!firstImageReady && failedFrame !== index && (
          <Skeleton className="pointer-events-none absolute inset-0 rounded-none" aria-label="Loading product image" />
        )}
        {failedFrame === index && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-muted" onPointerDown={(event) => event.stopPropagation()}>
            <p role="alert" className="text-sm">This angle could not be loaded.</p>
            <Button type="button" variant="outline" onClick={() => { setFailedFrame(null); setAttempt(attempt + 1); }}>
              Retry image
            </Button>
          </div>
        )}
      </div>
    </figure>
  );
}
