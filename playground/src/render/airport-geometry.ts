/**
 * Shared geometry primitives for the airport scene. Lives in its own
 * module so both `draw-airport.ts` (track + stations + trains) and
 * `draw-airport-hud.ts` (per-train chips) can use them without code
 * duplication or a circular import.
 */

export interface RectGeometry {
  cx: number;
  cy: number;
  w: number;
  h: number;
  r: number;
}

export interface PerimeterPoint {
  x: number;
  y: number;
  /** Tangent direction in radians; 0 = +x (rightward), π/2 = +y. */
  tangent: number;
}

export interface AABB {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Outward unit normal at a perimeter point (perpendicular to tangent,
 * pointing away from the rect center). The rect's perimeter is walked
 * clockwise, so the outward normal is the tangent rotated 90° CW.
 */
export function outwardNormal(p: PerimeterPoint): { nx: number; ny: number } {
  return { nx: Math.sin(p.tangent), ny: -Math.cos(p.tangent) };
}

/**
 * Project a perimeter point inward by `gap`. Used to render inner-loop
 * stations and trains at canvas positions geometrically aligned with
 * the corresponding outer-loop point, instead of via independent
 * perimeter-fraction lookup (which misaligns at corners because the
 * loops have different perimeters).
 */
export function projectInward(p: PerimeterPoint, gap: number): PerimeterPoint {
  const { nx, ny } = outwardNormal(p);
  return { x: p.x - nx * gap, y: p.y - ny * gap, tangent: p.tangent };
}

export function tracedRoundedRect(ctx: CanvasRenderingContext2D, rect: RectGeometry): void {
  const { cx, cy, w, h, r } = rect;
  const left = cx - w / 2;
  const top = cy - h / 2;
  const right = cx + w / 2;
  const bottom = cy + h / 2;
  ctx.beginPath();
  ctx.moveTo(left + r, top);
  ctx.lineTo(right - r, top);
  ctx.arcTo(right, top, right, top + r, r);
  ctx.lineTo(right, bottom - r);
  ctx.arcTo(right, bottom, right - r, bottom, r);
  ctx.lineTo(left + r, bottom);
  ctx.arcTo(left, bottom, left, bottom - r, r);
  ctx.lineTo(left, top + r);
  ctx.arcTo(left, top, left + r, top, r);
  ctx.closePath();
}

export function rectIntersects(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number,
): boolean {
  return !(ax + aw <= bx || bx + bw <= ax || ay + ah <= by || by + bh <= ay);
}

const SLIDE_ATTEMPTS = 12;

/**
 * Slide `start` along `tangent` until `isBlocked` accepts the position:
 * one step forward, one step back, two steps forward, and so on. Each
 * position stays 4 px inside the canvas. Returns the start position when
 * no attempt is free.
 */
export function slideAlongTangent(
  start: AABB,
  tangent: number,
  step: number,
  canvas: { readonly w: number; readonly h: number },
  isBlocked: (box: AABB) => boolean,
): { x: number; y: number } {
  if (!isBlocked(start)) return { x: start.x, y: start.y };
  for (let attempt = 0; attempt < SLIDE_ATTEMPTS; attempt++) {
    const sign = attempt % 2 === 0 ? 1 : -1;
    const distance = sign * step * (Math.floor(attempt / 2) + 1);
    const x = start.x + Math.cos(tangent) * distance;
    const y = start.y + Math.sin(tangent) * distance;
    const box = {
      ...start,
      x: Math.max(4, Math.min(canvas.w - start.w - 4, x)),
      y: Math.max(4, Math.min(canvas.h - start.h - 4, y)),
    };
    if (!isBlocked(box)) return { x: box.x, y: box.y };
  }
  return { x: start.x, y: start.y };
}
