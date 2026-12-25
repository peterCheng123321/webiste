import { describe, expect, it } from "vitest"
import {
  FOLD_DONE_SCROLL,
  FOLD_MID_SCROLL,
  arrowTransform,
  foldProgress,
  nameFoldAt,
  restOpacity,
  stemPath,
} from "./name-fold"

describe("nameFoldAt", () => {
  it("at scroll 0 keeps full name: progress 0, rest opaque, no dim color", () => {
    const s = nameFoldAt(0, false)
    expect(s.progress).toBe(0)
    expect(s.restOpacity).toBe(1)
    expect(s.folded).toBe(false)
    expect(s.dim).toBe(false)
    expect(s.scale).toBe(1)
    expect(s.translateX).toBe(0)
  })

  it("at about 30px scroll is mid-collapse: faint rest, small bend, not a parenthesis", () => {
    const s = nameFoldAt(FOLD_MID_SCROLL, false)
    expect(s.progress).toBeGreaterThan(0)
    expect(s.progress).toBeLessThanOrEqual(0.12)
    expect(s.restOpacity).toBeGreaterThan(0)
    expect(s.restOpacity).toBeLessThanOrEqual(0.2)
    expect(s.folded).toBe(false)
    expect(s.scale).toBeGreaterThan(1)
    expect(s.scale).toBeLessThanOrEqual(1.05)
    expect(s.angleDeg).toBeGreaterThan(0)
    expect(s.angleDeg).toBeLessThan(8)
    const path = stemPath(s.progress, { w: 1, h: 10 })
    // Nearly vertical: horizontal offset of tips stays small vs stem length
    expect(path.halfSpread).toBeLessThan(path.halfStem * 0.2)
  })

  it("at about 40px scroll is a gray left-pointing back arrow", () => {
    const s = nameFoldAt(FOLD_DONE_SCROLL, false)
    expect(s.progress).toBe(1)
    expect(s.restOpacity).toBe(0)
    expect(s.folded).toBe(true)
    expect(s.dim).toBe(true)
    expect(s.scale).toBeCloseTo(1.4, 5)
    expect(s.angleDeg).toBeCloseTo(46, 5)
    const path = stemPath(1, { w: 1, h: 10 })
    expect(path.halfSpread).toBeGreaterThan(path.halfStem * 0.5)
  })

  it("hover after fold expands gray name and alias again", () => {
    const s = nameFoldAt(280, true)
    expect(s.progress).toBe(0)
    expect(s.restOpacity).toBe(1)
    expect(s.folded).toBe(false)
    expect(s.dim).toBe(true)
    expect(s.scale).toBe(1)
  })
})

describe("foldProgress / restOpacity / arrowTransform", () => {
  it("foldProgress hits mid and done keyframes", () => {
    expect(foldProgress(0)).toBe(0)
    expect(foldProgress(FOLD_MID_SCROLL)).toBeCloseTo(0.1, 5)
    expect(foldProgress(FOLD_DONE_SCROLL)).toBe(1)
    expect(foldProgress(110)).toBe(1)
  })

  it("restOpacity fades with the other letters by mid scroll", () => {
    expect(restOpacity(0, false)).toBe(1)
    expect(restOpacity(FOLD_MID_SCROLL, false)).toBeCloseTo(0.15, 5)
    expect(restOpacity(FOLD_DONE_SCROLL, false)).toBe(0)
    expect(restOpacity(280, true)).toBe(1)
  })

  it("arrowTransform uses go at full fold", () => {
    expect(arrowTransform(0, 8.74)).toEqual({ translateX: 0, scale: 1 })
    expect(arrowTransform(1, 8.74).scale).toBeCloseTo(1.4, 5)
    expect(arrowTransform(1, 8.74).translateX).toBeCloseTo(8.74, 5)
  })
})
