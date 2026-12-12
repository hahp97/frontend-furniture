import { Minus, Plus, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

type ZoomControlsProps = {
  zoom: number;
  minimum: number;
  maximum: number;
  canReset: boolean;
  onZoom: (value: number) => void;
  onReset: () => void;
};

export function ViewerZoomControls({ zoom, minimum, maximum, canReset, onZoom, onReset }: ZoomControlsProps) {
  return (
    <div role="group" aria-label="Zoom controls" className="glass-bar pointer-events-auto flex items-center gap-0.5 rounded-full px-1">
      <Button variant="ghost" size="icon" type="button" aria-label="Zoom out" title="Zoom out" disabled={zoom <= minimum} onClick={() => onZoom(zoom - 0.5)}>
        <Minus aria-hidden="true" />
      </Button>
      <output aria-label="Zoom level" aria-live="off" className="w-8 text-center text-xs font-semibold tabular-nums">
        {Number(zoom.toFixed(1))}×
      </output>
      <Button variant="ghost" size="icon" type="button" aria-label="Zoom in" title="Zoom in" disabled={zoom >= maximum} onClick={() => onZoom(zoom + 0.5)}>
        <Plus aria-hidden="true" />
      </Button>
      <span aria-hidden="true" className="mx-1 h-4 w-px bg-border" />
      <Button variant="ghost" size="icon" type="button" aria-label="Reset view" title="Reset view" disabled={!canReset} onClick={onReset}>
        <RotateCcw aria-hidden="true" />
      </Button>
    </div>
  );
}
