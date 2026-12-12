"use client";

import { useReducedMotion, useSpring } from "@react-spring/web";
import { useGesture } from "@use-gesture/react";
import { useRef, useState, type KeyboardEvent, type MouseEvent } from "react";

const minimumZoom = 1;
const maximumZoom = 3;
const initialView = { scale: minimumZoom, x: 0, y: 0 };

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export function useViewerGestures(frameCount: number, imageRatio: number) {
  const stage = useRef<HTMLDivElement>(null);
  const view = useRef(initialView);
  const [zoom, setZoom] = useState(minimumZoom);
  const [index, setIndex] = useState(0);
  const reducedMotion = useReducedMotion();
  const [style, spring] = useSpring(() => ({
    ...initialView,
    config: { tension: 320, friction: 35, clamp: true },
  }));

  function rotate(next: number) {
    setIndex(((next % frameCount) + frameCount) % frameCount);
  }

  function moveView(scale: number, x: number, y: number, direct = false) {
    if (!stage.current) return;
    const { clientWidth: width, clientHeight: height } = stage.current;
    const fittedWidth = Math.min(width, height * imageRatio);
    const fittedHeight = fittedWidth / imageRatio;
    const boundX = Math.max(0, (fittedWidth * scale - width) / 2);
    const boundY = Math.max(0, (fittedHeight * scale - height) / 2);
    const next = { scale, x: clamp(x, -boundX, boundX), y: clamp(y, -boundY, boundY) };
    if (scale !== view.current.scale) setZoom(scale);
    view.current = next;
    spring.start({ ...next, immediate: direct || !!reducedMotion });
  }

  function changeZoom(value: number, clientX?: number, clientY?: number) {
    if (!stage.current) return;
    const rect = stage.current.getBoundingClientRect();
    const anchorX = clientX === undefined ? 0 : clientX - rect.left - rect.width / 2;
    const anchorY = clientY === undefined ? 0 : clientY - rect.top - rect.height / 2;
    const previous = view.current;
    const scale = clamp(value, minimumZoom, maximumZoom);
    const ratio = scale / previous.scale;
    moveView(scale, anchorX + (previous.x - anchorX) * ratio, anchorY + (previous.y - anchorY) * ratio);
  }

  function reset() {
    rotate(0);
    moveView(1, 0, 0);
  }

  useGesture({
    onDrag: ({ movement: [dx, dy], axis, first, memo, pinching, touches, cancel, canceled }) => {
      if (canceled || !stage.current) return;
      if (pinching || touches > 1) { cancel(); return; }
      const start = first ? { ...view.current, index } : memo;
      if (!start) return;
      if (start.scale > 1) {
        moveView(start.scale, start.x + dx, start.y + dy, true);
      } else {
        const turns = axis === "y" ? dy / stage.current.clientHeight : dx / stage.current.clientWidth;
        rotate(start.index + Math.round(turns * frameCount));
      }
      return start;
    },
    onPinch: ({ origin: [clientX, clientY], offset: [scale], first, memo }) => {
      if (!stage.current) return;
      const rect = stage.current.getBoundingClientRect();
      const x = clientX - rect.left - rect.width / 2;
      const y = clientY - rect.top - rect.height / 2;
      // Keep the point under the fingers anchored as their distance and midpoint change.
      const anchor = first ? {
        x: (x - view.current.x) / view.current.scale,
        y: (y - view.current.y) / view.current.scale,
      } : memo;
      if (anchor) moveView(scale, x - anchor.x * scale, y - anchor.y * scale, true);
      return anchor;
    },
  }, {
    target: stage,
    drag: { pointer: { keys: false } },
    pinch: {
      from: () => [view.current.scale, 0],
      scaleBounds: { min: minimumZoom, max: maximumZoom },
      eventOptions: { passive: false },
      preventDefault: true,
    },
  });

  function onDoubleClick(event: MouseEvent<HTMLDivElement>) {
    changeZoom(zoom > 1 ? 1 : 2, event.clientX, event.clientY);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget || event.ctrlKey || event.metaKey || event.altKey) return;
    const { scale, x, y } = view.current;
    switch (event.key) {
      case "Home": reset(); break;
      case "+": case "=": changeZoom(scale + 0.5); break;
      case "-": changeZoom(scale - 0.5); break;
      case "ArrowLeft":
      case "ArrowRight": {
        const direction = event.key === "ArrowLeft" ? -1 : 1;
        if (scale > 1) moveView(scale, x + direction * 40, y);
        else rotate(index + direction);
        break;
      }
      case "ArrowUp": if (scale === 1) return; moveView(scale, x, y - 40); break;
      case "ArrowDown": if (scale === 1) return; moveView(scale, x, y + 40); break;
      default: return;
    }
    event.preventDefault();
  }

  return { stage, style, index, zoom, minimumZoom, maximumZoom, changeZoom, reset, onDoubleClick, onKeyDown };
}
