import { describe, expect, it } from "vitest";
import { rectIntersects, slideAlongTangent, type AABB } from "../render/airport-geometry";

const CANVAS = { w: 800, h: 600 };
const START: AABB = { x: 300, y: 200, w: 100, h: 20 };
const STEP = 20;

function blockedBy(...obstacles: AABB[]): (box: AABB) => boolean {
  return (box) =>
    obstacles.some((o) => rectIntersects(box.x, box.y, box.w, box.h, o.x, o.y, o.w, o.h));
}

describe("airport pill placement", () => {
  it("stays at a free start position", () => {
    expect(slideAlongTangent(START, 0, STEP, CANVAS, blockedBy())).toEqual({ x: 300, y: 200 });
  });

  it("slides forward to the nearest free position", () => {
    const behind = { x: 0, y: 200, w: 330, h: 20 };
    const free = slideAlongTangent(START, 0, STEP, CANVAS, blockedBy(behind));
    expect(free).toEqual({ x: 340, y: 200 });
  });

  it("slides backward when only that side is free", () => {
    const ahead = { x: 370, y: 200, w: 400, h: 20 };
    const free = slideAlongTangent(START, 0, STEP, CANVAS, blockedBy(ahead));
    expect(free).toEqual({ x: 260, y: 200 });
  });

  it("slides along a vertical side of the loop", () => {
    const below = { x: 300, y: 210, w: 100, h: 300 };
    const free = slideAlongTangent(START, Math.PI / 2, STEP, CANVAS, blockedBy(below));
    expect(free.x).toBeCloseTo(300);
    expect(free.y).toBeCloseTo(180);
  });

  it("returns to the start position when nothing is free", () => {
    const free = slideAlongTangent(START, 0, STEP, CANVAS, () => true);
    expect(free).toEqual({ x: 300, y: 200 });
  });
});
