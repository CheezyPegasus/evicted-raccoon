export type Viewport = { width: number; height: number };
export const INITIAL_VIEWPORT: Viewport = { width: 1000, height: 600 };

// Measure the fixed parent, never the SVG whose viewBox we are changing.
export function stableViewport(previous: Viewport, width: number, height: number): Viewport {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return previous;
  const next = { width: Math.round(width), height: Math.round(height) };
  if (Math.abs(next.width - previous.width) < 2 && Math.abs(next.height - previous.height) < 2) return previous;
  return next;
}
