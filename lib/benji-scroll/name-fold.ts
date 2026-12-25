/** Scroll-driven name → back-arrow fold (comparison stills for 1-228). */

export const FOLD_MID_SCROLL = 30
export const FOLD_DONE_SCROLL = 40
export const FOLD_MID_PROGRESS = 0.1
export const ARROW_SCALE = 1.4
export const ARROW_ANGLE_DEG = 46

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

/** Keyframes: 0→0, ~30→0.1 (slight bend), ≥40→1 (chevron). */
export function foldProgress(scrollY: number): number {
  if (scrollY <= 0) return 0
  if (scrollY >= FOLD_DONE_SCROLL) return 1
  if (scrollY <= FOLD_MID_SCROLL) {
    return (scrollY / FOLD_MID_SCROLL) * FOLD_MID_PROGRESS
  }
  const t = (scrollY - FOLD_MID_SCROLL) / (FOLD_DONE_SCROLL - FOLD_MID_SCROLL)
  return FOLD_MID_PROGRESS + t * (1 - FOLD_MID_PROGRESS)
}

export function restOpacity(scrollY: number, hovered: boolean): number {
  if (hovered && scrollY > 0) return 1
  if (scrollY <= 0) return 1
  if (scrollY >= FOLD_DONE_SCROLL) return 0
  if (scrollY <= FOLD_MID_SCROLL) return 1 - (scrollY / FOLD_MID_SCROLL) * 0.85
  const t = (scrollY - FOLD_MID_SCROLL) / (FOLD_DONE_SCROLL - FOLD_MID_SCROLL)
  return 0.15 * (1 - t)
}

export function arrowTransform(progress: number, go: number) {
  return {
    translateX: go * progress,
    scale: 1 + (ARROW_SCALE - 1) * progress,
  }
}

/** Stem → left chevron (Benji non-glass fold). */
export function stemPath(progress: number, metrics: StemMetrics) {
  const halfStem = metrics.h / 2 - metrics.w / 2
  const angle = (ARROW_ANGLE_DEG * progress * Math.PI) / 180
  const halfSpread = halfStem * Math.sin(angle)
  const y = halfStem * Math.cos(angle)
  const cx = metrics.w / 2
  const cy = metrics.h / 2
  return {
    d: `M${cx} ${cy}m${halfSpread} ${-y}L${cx} ${cy}l${halfSpread} ${y}`,
    halfSpread,
    halfStem,
  }
}

export function nameFoldAt(scrollY: number, hovered: boolean): NameFoldState {
  const expanding = hovered && scrollY > 0
  const progress = expanding ? 0 : foldProgress(scrollY)
  const { scale, translateX } = arrowTransform(progress, 0)
  return {
    progress,
    restOpacity: restOpacity(scrollY, hovered),
    folded: !expanding && progress >= 1,
    dim: expanding || foldProgress(scrollY) > 0,
    scale,
    translateX,
    angleDeg: ARROW_ANGLE_DEG * progress,
  }
}
