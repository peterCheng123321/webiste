/** Scroll-driven name → back-arrow fold (comparison stills for 1-228). */

export const FOLD_MID_SCROLL = 30
export const FOLD_DONE_SCROLL = 40

export type StemMetrics = { w: number; h: number }

export type NameFoldState = {
  progress: number
  restOpacity: number
  folded: boolean
  dim: boolean
  scale: number
  translateX: number
  angleDeg: number
}

/** Stub — intentionally wrong until the green commit. */
export function foldProgress(_scrollY: number): number {
  return 0
}

export function restOpacity(_scrollY: number, _hovered: boolean): number {
  return 1
}

export function arrowTransform(
  progress: number,
  go: number,
): { translateX: number; scale: number } {
  return { translateX: go * progress, scale: 1 }
}

export function stemPath(
  progress: number,
  metrics: StemMetrics,
): { d: string; halfSpread: number; halfStem: number } {
  const halfStem = metrics.h / 2 - metrics.w / 2
  return {
    d: "",
    halfSpread: 0,
    halfStem,
  }
}

export function nameFoldAt(scrollY: number, hovered: boolean): NameFoldState {
  const progress = foldProgress(scrollY)
  return {
    progress,
    restOpacity: restOpacity(scrollY, hovered),
    folded: false,
    dim: false,
    scale: 1,
    translateX: 0,
    angleDeg: 0,
  }
}
