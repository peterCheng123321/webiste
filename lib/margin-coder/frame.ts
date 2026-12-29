export interface Point {
  x: number
  y: number
}

export type CompanionAct =
  | "desk"
  | "walk"
  | "guide"
  | "think"
  | "read"
  | "relax"
  | "farewell"

export type DockedAct = Exclude<CompanionAct, "desk" | "walk">

export type MarginCoderMode = "home" | "notes-index" | "article"

export const ACT_LABELS: Record<DockedAct, string> = {
  guide: "work & research.",
  think: "things i built.",
  read: "field notes.",
  relax: "always learning.",
  farewell: "say hi.",
}

export const MODE_ACT_LABELS: Record<
  MarginCoderMode,
  Record<DockedAct, string>
> = {
  home: ACT_LABELS,
  "notes-index": {
    guide: "field notes.",
    think: "filtering…",
    read: "field notes.",
    relax: "notes archive.",
    farewell: "say hi.",
  },
  article: {
    guide: "let's read.",
    think: "checking code.",
    read: "reading…",
    relax: "worth noting.",
    farewell: "thanks for reading.",
  },
}

export interface ArticleActInput {
  scrollY: number
  maxScroll: number
  footerVisible: boolean
  hasCodeInView: boolean
  hasQuoteInView: boolean
}

export function resolveArticleAct(input: ArticleActInput): DockedAct {
  if (
    input.footerVisible ||
    (input.maxScroll > 80 && input.scrollY >= input.maxScroll - 80)
  ) {
    return "farewell"
  }
  if (input.scrollY < 100) {
    return "guide"
  }
  if (input.hasCodeInView) {
    return "think"
  }
  if (input.hasQuoteInView) {
    return "relax"
  }
  return "read"
}

export interface NotesIndexActInput {
  scrollY: number
  maxScroll: number
  footerNearBottom: boolean
}

export function resolveNotesIndexAct(input: NotesIndexActInput): DockedAct {
  if (
    input.maxScroll > 60 &&
    (input.footerNearBottom || input.scrollY >= input.maxScroll - 48)
  ) {
    return "farewell"
  }
  return "read"
}

export interface ArmAngles {
  upper: number
  bend: number
}

export const UPPER_ARM_LEN = 6.1
export const FORE_ARM_LEN = 6.2

export interface DockedPose {
  theta: number
  gazeY: number
  headTiltY: number
  browLift: number
  smile: number
  nearArm: ArmAngles
  farArm: ArmAngles
  waveWeight: number
  notebookOpacity: number
  swayAmp: number
}

export const DOCKED_POSES: Record<DockedAct, DockedPose> = {
  guide: {
    theta: 0.58,
    gazeY: 0,
    headTiltY: 0,
    browLift: -0.18,
    smile: 0.72,
    nearArm: { upper: 1.68, bend: -0.12 },
    farArm: { upper: 1.1, bend: -0.85 },
    waveWeight: 0,
    notebookOpacity: 0,
    swayAmp: 0.14,
  },
  think: {
    theta: 0.45,
    gazeY: -0.04,
    headTiltY: 0.1,
    browLift: -0.06,
    smile: 0.42,
    nearArm: { upper: 1.48, bend: -1.12 },
    farArm: { upper: 1.62, bend: -3.52 },
    waveWeight: 0,
    notebookOpacity: 0,
    swayAmp: 0.1,
  },
  read: {
    theta: 0.18,
    gazeY: 0.35,
    headTiltY: 0.28,
    browLift: 0.04,
    smile: 0.48,
    nearArm: { upper: 2.32, bend: -1.62 },
    farArm: { upper: 0.82, bend: 1.62 },
    waveWeight: 0,
    notebookOpacity: 1,
    swayAmp: 0.08,
  },
  relax: {
    theta: 0.32,
    gazeY: 0,
    headTiltY: 0,
    browLift: -0.1,
    smile: 0.65,
    nearArm: { upper: 2.04, bend: -1.38 },
    farArm: { upper: 1.48, bend: 0.12 },
    waveWeight: 0,
    notebookOpacity: 0,
    swayAmp: 0.32,
  },
  farewell: {
    theta: 0,
    gazeY: 0,
    headTiltY: -0.05,
    browLift: -0.34,
    smile: 1,
    nearArm: { upper: 2.38, bend: 1.62 },
    farArm: { upper: 1.48, bend: 0.12 },
    waveWeight: 1,
    notebookOpacity: 0,
    swayAmp: 0.14,
  },
}

const DESK_TYPING_NEAR: ArmAngles = { upper: 0.84, bend: -0.5 }
const DESK_TYPING_FAR: ArmAngles = { upper: 0.76, bend: -0.34 }
const DESK_STAND_NEAR: ArmAngles = { upper: 1.68, bend: -0.14 }
const DESK_STAND_FAR: ArmAngles = { upper: 1.38, bend: -0.22 }
const WAVE_NEAR: ArmAngles = { upper: 2.38, bend: 1.62 }

export interface CoderState {
  turn: number
  stand: number
  walk: number
  isDesktop?: boolean
  act?: DockedAct
  dockedPose?: DockedPose
}

export interface LensFrame {
  cx: number
  cy: number
  rx: number
  ry: number
  opacity: number
}

export interface EyeFrame {
  cx: number
  cy: number
  rx: number
  ry: number
  opacity: number
}

export interface StrokeLayer {
  d: string
  opacity: number
}

export interface NotebookFrame {
  pagesPath: string
  spinePath: string
  linesPath: string
  opacity: number
}

export interface CoderFrame {
  turn: number
  stand: number
  walk: number
  theta: number
  walkStride: number
  walkBounce: number
  chairShift: number
  groundShadow: StrokeLayer
  head: {
    cx: number
    cy: number
    rx: number
    ry: number
  }
  hair: {
    fillPath: string
    fringePath: string
  }
  earLeft: StrokeLayer
  earRight: StrokeLayer
  lensL: LensFrame
  lensR: LensFrame
  bridge: StrokeLayer
  templeArm: StrokeLayer
  eyeL: EyeFrame
  eyeR: EyeFrame
  browL: StrokeLayer
  browR: StrokeLayer
  smile: StrokeLayer
  neckPath: string
  sweater: {
    bodyPath: string
    collarPath: string
    collarOpacity: number
    hemPath: string
  }
  legs: {
    farTrouserPath: string
    nearTrouserPath: string
    farShoePath: string
    nearShoePath: string
    farSolePath: string
    nearSolePath: string
    farFootY: number
    nearFootY: number
    farAnkle: Point
    nearAnkle: Point
  }
  arms: {
    farArmPath: string
    farCuffPath: string
    farHandPath: string
    nearArmPath: string
    nearCuffPath: string
    typingHandPath: string
    typingHandOpacity: number
    waveHandPath: string
    waveHandOpacity: number
    nearHand: Point
    farHand: Point
  }
  notebook: NotebookFrame
  cursor: {
    x: number
    y: number
    opacity: number
  }
  keyTaps: {
    nearOpacity: number
    farOpacity: number
  }
  steam: [StrokeLayer, StrokeLayer]
}

export const FLOOR_Y = 45.0
export const SOLE_Y = 44.6

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function lerpPoint(a: Point, b: Point, t: number): Point {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
  }
}

function smoothstep(t: number): number {
  const c = clamp(t, 0, 1)
  return c * c * (3 - 2 * c)
}

function n(value: number): string {
  return value.toFixed(2)
}

function unitVec(from: Point, to: Point): Point {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const len = Math.hypot(dx, dy) || 1
  return { x: dx / len, y: dy / len }
}

function rightNormal(v: Point): Point {
  return { x: v.y, y: -v.x }
}

function lerpArmAngles(a: ArmAngles, b: ArmAngles, t: number): ArmAngles {
  return {
    upper: lerp(a.upper, b.upper, t),
    bend: lerp(a.bend, b.bend, t),
  }
}

export function solveArmFK(
  shoulder: Point,
  angles: ArmAngles
): { elbow: Point; wrist: Point } {
  const elbow: Point = {
    x: shoulder.x + Math.cos(angles.upper) * UPPER_ARM_LEN,
    y: shoulder.y + Math.sin(angles.upper) * UPPER_ARM_LEN,
  }
  const foreAngle = angles.upper + angles.bend
  const wrist: Point = {
    x: elbow.x + Math.cos(foreAngle) * FORE_ARM_LEN,
    y: elbow.y + Math.sin(foreAngle) * FORE_ARM_LEN,
  }
  return { elbow, wrist }
}

export function cloneDockedPose(pose: DockedPose): DockedPose {
  return {
    ...pose,
    nearArm: { ...pose.nearArm },
    farArm: { ...pose.farArm },
  }
}

export function dampDockedPose(
  current: DockedPose,
  target: DockedPose,
  factor: number
): DockedPose {
  const f = clamp(factor, 0, 1)
  return {
    theta: lerp(current.theta, target.theta, f),
    gazeY: lerp(current.gazeY, target.gazeY, f),
    headTiltY: lerp(current.headTiltY, target.headTiltY, f),
    browLift: lerp(current.browLift, target.browLift, f),
    smile: lerp(current.smile, target.smile, f),
    nearArm: lerpArmAngles(current.nearArm, target.nearArm, f),
    farArm: lerpArmAngles(current.farArm, target.farArm, f),
    waveWeight: lerp(current.waveWeight, target.waveWeight, f),
    notebookOpacity: lerp(current.notebookOpacity, target.notebookOpacity, f),
    swayAmp: lerp(current.swayAmp, target.swayAmp, f),
  }
}

function buildTrouserPath(hip: Point, knee: Point, ankle: Point): string {
  const v1 = unitVec(hip, knee)
  const v2 = unitVec(knee, ankle)
  const n1 = rightNormal(v1)
  const n2 = rightNormal(v2)
  const nkRaw = { x: n1.x + n2.x, y: n1.y + n2.y }
  const nkLen = Math.hypot(nkRaw.x, nkRaw.y) || 1
  const nk = { x: nkRaw.x / nkLen, y: nkRaw.y / nkLen }

  const wHip = 1.42
  const wKnee = 1.18
  const wAnkle = 0.82

  const hA = { x: hip.x + n1.x * wHip, y: hip.y + n1.y * wHip }
  const hB = { x: hip.x - n1.x * wHip, y: hip.y - n1.y * wHip }
  const kA = { x: knee.x + nk.x * wKnee, y: knee.y + nk.y * wKnee }
  const kB = { x: knee.x - nk.x * wKnee, y: knee.y - nk.y * wKnee }
  const aA = { x: ankle.x + n2.x * wAnkle, y: ankle.y + n2.y * wAnkle }
  const aB = { x: ankle.x - n2.x * wAnkle, y: ankle.y - n2.y * wAnkle }

  const c1A = { x: (hA.x + kA.x) * 0.5, y: (hA.y + kA.y) * 0.5 }
  const c2A = { x: (kA.x + aA.x) * 0.5, y: (kA.y + aA.y) * 0.5 }
  const c2B = { x: (aB.x + kB.x) * 0.5, y: (aB.y + kB.y) * 0.5 }
  const c1B = { x: (kB.x + hB.x) * 0.5, y: (kB.y + hB.y) * 0.5 }

  return [
    `M${n(hA.x)} ${n(hA.y)}`,
    `L${n(c1A.x)} ${n(c1A.y)}`,
    `Q${n(kA.x)} ${n(kA.y)} ${n(c2A.x)} ${n(c2A.y)}`,
    `L${n(aA.x)} ${n(aA.y)}`,
    `L${n(aB.x)} ${n(aB.y)}`,
    `L${n(c2B.x)} ${n(c2B.y)}`,
    `Q${n(kB.x)} ${n(kB.y)} ${n(c1B.x)} ${n(c1B.y)}`,
    `L${n(hB.x)} ${n(hB.y)} Z`,
  ].join(" ")
}

function buildShoePaths(
  ankle: Point,
  leftSpan: number,
  rightSpan: number,
  toeBias: number,
  soleY: number,
  toeLift: number
): { shoePath: string; solePath: string } {
  const leftX = ankle.x - leftSpan
  const rightX = ankle.x + rightSpan
  const topY = ankle.y - 0.15
  const rightY = soleY - toeLift
  const vampX = ankle.x + toeBias
  const vampY = lerp(topY, rightY, 0.35)

  const shoePath = [
    `M${n(leftX + 0.25)} ${n(soleY)}`,
    `C${n(leftX - 0.1)} ${n(soleY - 0.6)} ${n(leftX + 0.1)} ${n(topY + 0.2)} ${n(ankle.x - 0.62)} ${n(topY)}`,
    `H${n(ankle.x + 0.62)}`,
    `C${n(vampX)} ${n(vampY)} ${n(rightX + 0.15)} ${n(rightY - 0.85)} ${n(rightX)} ${n(rightY)}`,
    `Z`,
  ].join(" ")

  const solePath = `M${n(leftX + 0.25)} ${n(soleY - 0.22)} L${n(rightX - 0.1)} ${n(rightY - 0.22)}`

  return { shoePath, solePath }
}

function buildCuffPath(
  elbow: Point,
  wrist: Point,
  inset = 1.15,
  halfW = 0.85
): string {
  const v = unitVec(elbow, wrist)
  const perp = rightNormal(v)
  const cx = wrist.x - v.x * inset
  const cy = wrist.y - v.y * inset
  return `M${n(cx - perp.x * halfW)} ${n(cy - perp.y * halfW)} L${n(cx + perp.x * halfW)} ${n(cy + perp.y * halfW)}`
}

function buildClosedHandPath(wrist: Point, elbow: Point): string {
  const dir = unitVec(elbow, wrist)
  const perp = rightNormal(dir)
  const a = { x: wrist.x - perp.x * 0.34, y: wrist.y - perp.y * 0.34 }
  const b = { x: wrist.x + perp.x * 0.34, y: wrist.y + perp.y * 0.34 }
  const c1 = {
    x: wrist.x + dir.x * 0.95 - perp.x * 0.48,
    y: wrist.y + dir.y * 0.95 - perp.y * 0.48,
  }
  const c2 = {
    x: wrist.x + dir.x * 0.95 + perp.x * 0.48,
    y: wrist.y + dir.y * 0.95 + perp.y * 0.48,
  }
  return `M${n(a.x)} ${n(a.y)} C${n(c1.x)} ${n(c1.y)} ${n(c2.x)} ${n(c2.y)} ${n(b.x)} ${n(b.y)}`
}

function buildWaveHandPath(
  wrist: Point,
  elbow: Point,
  tiltRad: number
): string {
  const baseDir = unitVec(elbow, wrist)
  const baseAngle = Math.atan2(baseDir.y, baseDir.x) + tiltRad
  const cos = Math.cos(baseAngle)
  const sin = Math.sin(baseAngle)

  const pt = (lx: number, ly: number): Point => ({
    x: wrist.x + lx * cos - ly * sin,
    y: wrist.y + lx * sin + ly * cos,
  })

  const pWristOuter = pt(0.0, -0.52)
  const pPalmOuter = pt(1.05, -0.88)
  const pFingersOuter = pt(2.25, -0.35)
  const pFingersInner = pt(2.38, 0.42)
  const pThumbCrotch = pt(1.22, 0.65)
  const pThumbTip = pt(1.48, 1.42)
  const pThumbBase = pt(0.52, 0.92)
  const pWristInner = pt(0.0, 0.52)

  return [
    `M${n(pWristOuter.x)} ${n(pWristOuter.y)}`,
    `C${n(pPalmOuter.x)} ${n(pPalmOuter.y)} ${n(pFingersOuter.x)} ${n(pFingersOuter.y)} ${n(pFingersInner.x)} ${n(pFingersInner.y)}`,
    `C${n(pFingersInner.x - 0.15 * cos)} ${n(pFingersInner.y - 0.15 * sin)} ${n(pThumbCrotch.x + 0.35 * cos)} ${n(pThumbCrotch.y)} ${n(pThumbCrotch.x)} ${n(pThumbCrotch.y)}`,
    `Q${n(pThumbTip.x)} ${n(pThumbTip.y)} ${n(pThumbBase.x)} ${n(pThumbBase.y)}`,
    `L${n(pWristInner.x)} ${n(pWristInner.y)} Z`,
  ].join(" ")
}

function buildNotebook(cx: number, cy: number, opacity: number): NotebookFrame {
  const lTop = cy - 2.4
  const cTop = cy - 1.95
  const lBot = cy + 2.15
  const cBot = cy + 2.55

  const pagesPath = [
    `M${n(cx - 4.2)} ${n(lTop)}`,
    `Q${n(cx - 2.1)} ${n(lTop - 0.55)} ${n(cx)} ${n(cTop)}`,
    `Q${n(cx + 2.1)} ${n(lTop - 0.55)} ${n(cx + 4.2)} ${n(lTop)}`,
    `L${n(cx + 4.45)} ${n(lBot)}`,
    `Q${n(cx + 2.2)} ${n(lBot - 0.55)} ${n(cx)} ${n(cBot)}`,
    `Q${n(cx - 2.2)} ${n(lBot - 0.55)} ${n(cx - 4.45)} ${n(lBot)} Z`,
  ].join(" ")

  const spinePath = `M${n(cx)} ${n(cTop)} V${n(cBot)}`

  const linesPath = [
    `M${n(cx - 3.3)} ${n(cy - 1.15)} Q${n(cx - 2.0)} ${n(cy - 1.4)} ${n(cx - 0.9)} ${n(cy - 1.05)}`,
    `M${n(cx - 3.35)} ${n(cy - 0.05)} Q${n(cx - 2.0)} ${n(cy - 0.3)} ${n(cx - 0.9)} ${n(cy + 0.05)}`,
    `M${n(cx - 3.45)} ${n(cy + 1.05)} Q${n(cx - 2.15)} ${n(cy + 0.8)} ${n(cx - 1.05)} ${n(cy + 1.1)}`,
    `M${n(cx + 0.9)} ${n(cy - 1.05)} Q${n(cx + 2.0)} ${n(cy - 1.4)} ${n(cx + 3.3)} ${n(cy - 1.15)}`,
    `M${n(cx + 0.9)} ${n(cy + 0.05)} Q${n(cx + 2.0)} ${n(cy - 0.3)} ${n(cx + 3.35)} ${n(cy - 0.05)}`,
    `M${n(cx + 1.05)} ${n(cy + 1.1)} Q${n(cx + 2.15)} ${n(cy + 0.8)} ${n(cx + 3.45)} ${n(cy + 1.05)}`,
  ].join(" ")

  return { pagesPath, spinePath, linesPath, opacity }
}

function buildLens(
  headCx: number,
  eyeY: number,
  phi: number,
  radius: number
): LensFrame {
  const cosPhi = Math.cos(phi)
  const sinPhi = Math.sin(phi)
  const opacity = clamp((cosPhi - 0.08) / 0.24, 0, 1)
  return {
    cx: headCx + radius * sinPhi,
    cy: eyeY,
    rx: Math.max(0.24, 0.96 * cosPhi),
    ry: 1.0,
    opacity,
  }
}

export function scrollToProgress(
  scrollY: number,
  isDesktop = true
): { turn: number; stand: number; walk: number } {
  const turn = smoothstep(clamp((scrollY - 10) / 85, 0, 1))
  const stand = smoothstep(clamp((scrollY - 42) / 103, 0, 1))
  const walk = isDesktop ? smoothstep(clamp((scrollY - 95) / 215, 0, 1)) : 0
  return { turn, stand, walk }
}

export function computeCoderFrame(
  state: CoderState,
  timeSec: number,
  reduceMotion = false
): CoderFrame {
  const turn = clamp(state.turn, 0, 1)
  const stand = clamp(state.stand, 0, 1)
  const walk = clamp(state.walk, 0, 1)
  const isDesktop = state.isDesktop ?? true
  const t = reduceMotion ? 0 : timeSec
  const dockedPose = state.dockedPose ?? DOCKED_POSES[state.act ?? "guide"]

  const dockBlend = smoothstep(walk)
  const walkEnv = Math.sin(walk * Math.PI)
  const walkActive = walk > 0.001 && walk < 0.999 ? Math.pow(walkEnv, 0.65) : 0
  const walkStride = walkActive * Math.sin(walk * Math.PI * 2.5)
  const walkBounce = -Math.abs(walkStride) * 0.72

  const breath = reduceMotion ? 0 : Math.sin(t * 1.85) * 0.22
  const typingWeight = (1 - clamp(turn * 1.45, 0, 1)) * (1 - dockBlend)
  const idleSway = reduceMotion
    ? 0
    : Math.sin(t * 1.35) * dockedPose.swayAmp * dockBlend * (1 - walkActive)

  const burstGate = reduceMotion
    ? 0
    : Math.sin(t * 2.15) > -0.58
      ? 1
      : 0.18
  const tapNear = reduceMotion
    ? 0
    : typingWeight *
      burstGate *
      Math.pow(Math.max(0, Math.sin(t * 11.2)), 4) *
      0.56
  const tapFar = reduceMotion
    ? 0
    : typingWeight *
      burstGate *
      Math.pow(Math.max(0, Math.sin(t * 11.2 + Math.PI * 0.88)), 4) *
      0.52
  const headNod = reduceMotion ? 0 : typingWeight * Math.sin(t * 2.4) * 0.22
  const footTap = reduceMotion
    ? 0
    : typingWeight *
      (1 - stand) *
      Math.pow(Math.max(0, Math.sin(t * 3.0)), 6) *
      0.65

  const chairShift = lerp(0, -3.2, stand)

  const deskTheta = lerp(1.3, 0, turn)
  const theta = lerp(lerp(deskTheta, dockedPose.theta, dockBlend), -0.65, walkActive)
  const frontFactor = clamp(1 - Math.abs(theta) / 1.3, 0, 1)
  const rightTurn = clamp(theta / 1.3, 0, 1)
  const leftTurn = clamp(-theta / 1.3, 0, 1)

  const headTiltY = lerp(0, dockedPose.headTiltY, dockBlend) * (1 - walkActive)
  const headCx = lerp(19.0, 19.8, stand) + idleSway
  const headCy =
    lerp(15.2, 9.0, stand) + breath + headNod + walkBounce + headTiltY
  const headRx = lerp(3.3, 3.6, frontFactor)
  const headRy = 3.75

  const pSin = Math.sin(theta)
  const partX =
    headCx -
    headRx * lerp(0.42, 0.16, rightTurn) +
    headRx * lerp(0, 0.28, leftTurn)
  const leftNapeY = headCy + lerp(-0.05, 1.25, rightTurn)
  const rightNapeY = headCy + lerp(-0.55, 0.85, leftTurn)
  const hairFillPath = [
    `M${n(headCx - headRx * 1.02)} ${n(leftNapeY)}`,
    `C${n(headCx - headRx * 1.15)} ${n(headCy - 1.9)} ${n(headCx - headRx * 0.72)} ${n(headCy - headRy - 0.68)} ${n(headCx - headRx * 0.22 * pSin)} ${n(headCy - headRy - 0.64)}`,
    `C${n(headCx + headRx * 0.68)} ${n(headCy - headRy - 0.56)} ${n(headCx + headRx * (1.02 - 0.06 * Math.max(0, pSin)))} ${n(headCy - 2.35)} ${n(headCx + headRx * (0.98 - 0.08 * Math.max(0, pSin)))} ${n(rightNapeY)}`,
    `Q${n(headCx + headRx * 0.48)} ${n(headCy - 2.15)} ${n(partX)} ${n(headCy - 2.25)}`,
    `Q${n(headCx - headRx * 0.65)} ${n(headCy - 1.85)} ${n(headCx - headRx * 1.02)} ${n(leftNapeY)} Z`,
  ].join(" ")

  const fringePath = `M${n(partX)} ${n(headCy - 2.55)} Q${n(headCx + headRx * 0.34)} ${n(headCy - 2.85)} ${n(headCx + headRx * 0.88)} ${n(headCy - 1.55)}`

  const earLeftX =
    headCx + headRx * Math.sin(clamp(theta - 1.52, -Math.PI / 2, 0))
  const earLeftY = headCy + 0.38
  const earLeftD = `M${n(earLeftX + 0.15)} ${n(earLeftY - 0.68)} C${n(earLeftX - 0.72)} ${n(earLeftY - 0.62)} ${n(earLeftX - 0.72)} ${n(earLeftY + 0.72)} ${n(earLeftX + 0.15)} ${n(earLeftY + 0.68)}`
  const earLeftOpacity = smoothstep(clamp((theta + 1.15) / 0.5, 0, 1))

  const earRightX =
    headCx + headRx * 0.96 * Math.sin(clamp(theta + 1.52, 0, Math.PI / 2))
  const earRightD = `M${n(earRightX - 0.1)} ${n(earLeftY - 0.62)} C${n(earRightX + 0.68)} ${n(earLeftY - 0.56)} ${n(earRightX + 0.68)} ${n(earLeftY + 0.66)} ${n(earRightX - 0.1)} ${n(earLeftY + 0.62)}`
  const earRightOpacity = smoothstep(clamp((0.585 - theta) / 0.52, 0, 1))

  const sphereR = 3.25
  const gazeY = lerp(0, dockedPose.gazeY, dockBlend) * (1 - walkActive)
  const eyeY = headCy + 0.25
  const lensL = buildLens(headCx, eyeY, theta - 0.37, sphereR)
  const lensR = buildLens(headCx, eyeY, theta + 0.37, sphereR)

  const bridgeOpacity = Math.min(lensL.opacity, lensR.opacity)
  const bridgeLeftX = lensL.cx + lensL.rx
  const bridgeRightX = lensR.cx - lensR.rx
  const bridgeD = `M${n(bridgeLeftX)} ${n(eyeY - 0.05)} Q${n((bridgeLeftX + bridgeRightX) * 0.5)} ${n(eyeY - 0.32)} ${n(bridgeRightX)} ${n(eyeY - 0.05)}`

  const templeArmD =
    theta >= 0
      ? `M${n(lensL.cx - lensL.rx)} ${n(eyeY - 0.08)} L${n(earLeftX + 0.12)} ${n(earLeftY - 0.38)}`
      : `M${n(lensR.cx + lensR.rx)} ${n(eyeY - 0.08)} L${n(earRightX - 0.12)} ${n(earLeftY - 0.38)}`
  const templeArmOpacity =
    clamp(0.22 + (1 - frontFactor) * 0.78, 0.22, 1) *
    (theta >= 0 ? lensL.opacity : lensR.opacity)

  const blinkPhase = t % 3.6
  const blinkAmount =
    !reduceMotion && blinkPhase >= 3.15 && blinkPhase <= 3.32
      ? Math.sin(((blinkPhase - 3.15) / 0.17) * Math.PI)
      : 0
  const pupilRx = 0.34
  const pupilRy = Math.max(0.06, 0.34 * (1 - blinkAmount * 0.88))
  const gazeShift = 0.09 * pSin

  const eyeL: EyeFrame = {
    cx: lensL.cx + gazeShift,
    cy: eyeY + 0.02 + gazeY,
    rx: pupilRx,
    ry: pupilRy,
    opacity: lensL.opacity,
  }
  const eyeR: EyeFrame = {
    cx: lensR.cx + gazeShift,
    cy: eyeY + 0.02 + gazeY,
    rx: pupilRx,
    ry: pupilRy,
    opacity: lensR.opacity,
  }

  const browLift =
    lerp(lerp(0, -0.32, turn), dockedPose.browLift, dockBlend) *
    (1 - walkActive * 0.5)
  const browY = eyeY - 1.48 + browLift
  const browLHalf = lensL.rx * 0.78
  const browRHalf = lensR.rx * 0.78
  const browL: StrokeLayer = {
    d: `M${n(lensL.cx - browLHalf)} ${n(browY + 0.14)} Q${n(lensL.cx)} ${n(browY - 0.2)} ${n(lensL.cx + browLHalf)} ${n(browY + 0.08)}`,
    opacity: lensL.opacity,
  }
  const browR: StrokeLayer = {
    d: `M${n(lensR.cx - browRHalf)} ${n(browY + 0.08)} Q${n(lensR.cx)} ${n(browY - 0.2)} ${n(lensR.cx + browRHalf)} ${n(browY + 0.14)}`,
    opacity: lensR.opacity,
  }

  const deskSmileOpacity = smoothstep(clamp((turn - 0.35) / 0.45, 0, 1))
  const smileOpacity = lerp(
    lerp(deskSmileOpacity, dockedPose.smile, dockBlend),
    0.38,
    walkActive
  )
  const smileCx = headCx + sphereR * 0.45 * pSin
  const smileY = headCy + 1.88
  const smileHalf = lerp(0.55, 1.05, frontFactor)
  const smile: StrokeLayer = {
    d: `M${n(smileCx - smileHalf)} ${n(smileY)} Q${n(smileCx)} ${n(smileY + 0.64)} ${n(smileCx + smileHalf)} ${n(smileY)}`,
    opacity: smileOpacity,
  }

  const yTop = lerp(19.2, 13.0, stand) + breath * 0.7 + walkBounce * 0.85
  const yHip = lerp(32.4, 26.2, stand) + breath * 0.2 + walkBounce * 0.7
  const shoulderCx = lerp(18.3, 19.9, stand) + idleSway
  const hipCx = lerp(17.2, 19.9, stand) + idleSway * 0.45
  const shoulderHalfW = lerp(3.2, 5.3, frontFactor)
  const hipHalfW = lerp(3.0, 4.3, frontFactor)

  const neckTopX = lerp(headCx - 0.2 * rightTurn, headCx, frontFactor)
  const neckPath = `M${n(neckTopX)} ${n(headCy + headRy - 0.45)} L${n(lerp(shoulderCx + 0.4 * rightTurn, shoulderCx, frontFactor))} ${n(yTop + 0.65)}`

  const shL = { x: shoulderCx - shoulderHalfW, y: yTop + 1.1 }
  const shR = { x: shoulderCx + shoulderHalfW, y: yTop + 1.1 }
  const waL = { x: hipCx - hipHalfW, y: yHip }
  const waR = { x: hipCx + hipHalfW, y: yHip }
  const neckInset = lerp(1.2, 1.9, frontFactor)

  const sweaterBodyPath = [
    `M${n(shoulderCx - neckInset)} ${n(yTop)}`,
    `C${n(shL.x + 0.5)} ${n(yTop + 0.15)} ${n(shL.x - 0.25)} ${n(shL.y + 0.6)} ${n(shL.x)} ${n(shL.y + 1.5)}`,
    `L${n(waL.x)} ${n(waL.y)}`,
    `Q${n(hipCx)} ${n(yHip + 0.45)} ${n(waR.x)} ${n(waR.y)}`,
    `L${n(shR.x)} ${n(shR.y + 1.5)}`,
    `C${n(shR.x + 0.25)} ${n(shR.y + 0.6)} ${n(shR.x - 0.5)} ${n(yTop + 0.15)} ${n(shoulderCx + neckInset)} ${n(yTop)}`,
    `Z`,
  ].join(" ")

  const collarCx = shoulderCx + 0.55 * pSin
  const collarR = lerp(1.4, 2.25, frontFactor)
  const collarPath = `M${n(collarCx - collarR)} ${n(yTop + 0.15)} Q${n(collarCx)} ${n(yTop + 2.05)} ${n(collarCx + collarR)} ${n(yTop + 0.15)}`
  const collarOpacity = clamp(0.28 + frontFactor * 0.72, 0, 1)
  const hemPath = `M${n(waL.x + 0.35)} ${n(yHip - 1.15)} Q${n(hipCx)} ${n(yHip - 0.75)} ${n(waR.x - 0.35)} ${n(yHip - 1.15)}`

  const baseNearHip: Point = {
    x: lerp(17.2, 17.4, stand) + idleSway * 0.35,
    y: lerp(31.8, 26.2, stand) + walkBounce * 0.7,
  }
  const baseNearKnee: Point = {
    x: lerp(23.8, 17.5, stand) + idleSway * 0.15,
    y: lerp(33.4, 35.0, stand),
  }
  const baseNearAnkle: Point = { x: lerp(20.6, 17.4, stand), y: 43.4 }

  const baseFarHip: Point = {
    x: lerp(18.6, 22.4, stand) + idleSway * 0.35,
    y: lerp(31.8, 26.2, stand) + walkBounce * 0.7,
  }
  const baseFarKnee: Point = {
    x: lerp(25.6, 22.5, stand) + idleSway * 0.15,
    y: lerp(33.2, 35.0, stand),
  }
  const baseFarAnkle: Point = { x: lerp(23.2, 22.6, stand), y: 43.4 }

  const farSwing = walkStride
  const nearSwing = -walkStride

  const farWalkHip: Point = { x: 20.6, y: 26.2 + walkBounce * 0.7 }
  const farWalkKnee: Point = {
    x: farWalkHip.x - farSwing * (farSwing > 0 ? 2.8 : 1.6),
    y:
      34.9 -
      Math.max(0, farSwing) * 1.3 +
      Math.max(0, -farSwing) * 0.35 +
      walkBounce * 0.35,
  }
  const farFootLift =
    farSwing > 0 ? farSwing * 1.4 : -farSwing * 0.35
  const farWalkAnkle: Point = {
    x: farWalkHip.x - farSwing * (farSwing > 0 ? 4.3 : 3.7),
    y: 43.4 - farFootLift,
  }

  const nearWalkHip: Point = { x: 19.2, y: 26.2 + walkBounce * 0.7 }
  const nearWalkKnee: Point = {
    x: nearWalkHip.x - nearSwing * (nearSwing > 0 ? 2.8 : 1.6),
    y:
      34.9 -
      Math.max(0, nearSwing) * 1.3 +
      Math.max(0, -nearSwing) * 0.35 +
      walkBounce * 0.35,
  }
  const nearFootLift =
    nearSwing > 0 ? nearSwing * 1.4 : -nearSwing * 0.35
  const nearWalkAnkle: Point = {
    x: nearWalkHip.x - nearSwing * (nearSwing > 0 ? 4.3 : 3.7),
    y: 43.4 - nearFootLift,
  }

  const farHip = lerpPoint(baseFarHip, farWalkHip, walkActive)
  const farKnee = lerpPoint(baseFarKnee, farWalkKnee, walkActive)
  const farAnkle = lerpPoint(baseFarAnkle, farWalkAnkle, walkActive)

  const nearHip = lerpPoint(baseNearHip, nearWalkHip, walkActive)
  const nearKnee = lerpPoint(baseNearKnee, nearWalkKnee, walkActive)
  const nearAnkle = lerpPoint(baseNearAnkle, nearWalkAnkle, walkActive)

  const farTrouserPath = buildTrouserPath(farHip, farKnee, farAnkle)
  const nearTrouserPath = buildTrouserPath(nearHip, nearKnee, nearAnkle)

  const farFootY = SOLE_Y - farFootLift * walkActive
  const nearFootY = SOLE_Y - nearFootLift * walkActive - footTap

  const farShoe = buildShoePaths(
    farAnkle,
    lerp(lerp(1.0, 1.1, stand), 2.35, walkActive),
    lerp(lerp(2.45, 2.25, stand), 1.0, walkActive),
    lerp(lerp(0.9, 0.55, stand), -0.9, walkActive),
    farFootY,
    0
  )
  const nearShoe = buildShoePaths(
    nearAnkle,
    lerp(lerp(1.0, 2.1, stand), 2.35, walkActive),
    lerp(lerp(2.65, 1.1, stand), 1.0, walkActive),
    lerp(lerp(1.0, -0.5, stand), -0.9, walkActive),
    SOLE_Y - nearFootLift * walkActive,
    footTap
  )

  const groundShadow: StrokeLayer = {
    d: "M13.0 45.2 H26.8",
    opacity: clamp(dockBlend * 0.24, 0, 0.24),
  }

  const armLeaveKeys = smoothstep(clamp(turn * 0.45 + stand * 0.7, 0, 1))
  const mobileWaveLift = isDesktop
    ? 0
    : smoothstep(clamp((stand - 0.55) / 0.45, 0, 1))
  const waveWeight = lerp(
    lerp(mobileWaveLift, dockedPose.waveWeight, dockBlend),
    0,
    walkActive
  )
  const waveAngleOsc = reduceMotion ? 0 : Math.sin(t * 6.4) * 0.2 * waveWeight
  const tapNearRad = tapNear * 0.105
  const tapFarRad = tapFar * 0.105

  const farShoulder: Point = {
    x: shoulderCx + shoulderHalfW * lerp(0.88, 0.92, rightTurn),
    y: yTop + 1.55,
  }
  const nearShoulder: Point = {
    x: shoulderCx - shoulderHalfW * lerp(0.88, -0.35, rightTurn * rightTurn),
    y: yTop + lerp(1.55, 1.85, rightTurn),
  }

  const deskFarAngles = lerpArmAngles(
    { upper: DESK_TYPING_FAR.upper, bend: DESK_TYPING_FAR.bend + tapFarRad },
    DESK_STAND_FAR,
    armLeaveKeys
  )
  const walkFarAngles: ArmAngles = {
    upper: 1.57 - walkStride * 0.38,
    bend: -0.22,
  }
  const farAngles = lerpArmAngles(
    lerpArmAngles(deskFarAngles, dockedPose.farArm, dockBlend),
    walkFarAngles,
    walkActive
  )
  const { elbow: farElbow, wrist: farWrist } = solveArmFK(
    farShoulder,
    farAngles
  )
  const farArmPath = `M${n(farShoulder.x)} ${n(farShoulder.y)} Q${n(farElbow.x)} ${n(farElbow.y)} ${n(farWrist.x)} ${n(farWrist.y)}`
  const farCuffPath = buildCuffPath(farElbow, farWrist)
  const farHandPath = buildClosedHandPath(farWrist, farElbow)

  const deskNearRest = lerpArmAngles(
    {
      upper: DESK_TYPING_NEAR.upper,
      bend: DESK_TYPING_NEAR.bend + tapNearRad,
    },
    DESK_STAND_NEAR,
    armLeaveKeys
  )
  const deskNearAngles = lerpArmAngles(deskNearRest, WAVE_NEAR, mobileWaveLift)
  const walkNearAngles: ArmAngles = {
    upper: 1.57 + walkStride * 0.38,
    bend: -0.22,
  }
  const baseNearAngles = lerpArmAngles(
    lerpArmAngles(deskNearAngles, dockedPose.nearArm, dockBlend),
    walkNearAngles,
    walkActive
  )
  const nearAngles: ArmAngles = {
    upper: baseNearAngles.upper,
    bend: baseNearAngles.bend + waveAngleOsc,
  }
  const { elbow: nearElbow, wrist: nearWrist } = solveArmFK(
    nearShoulder,
    nearAngles
  )
  const nearArmPath = `M${n(nearShoulder.x)} ${n(nearShoulder.y)} Q${n(nearElbow.x)} ${n(nearElbow.y)} ${n(nearWrist.x)} ${n(nearWrist.y)}`
  const nearCuffPath = buildCuffPath(nearElbow, nearWrist)

  const typingHandPath = buildClosedHandPath(nearWrist, nearElbow)
  const waveHandOpacity = smoothstep(clamp((waveWeight - 0.35) / 0.45, 0, 1))
  const typingHandOpacity = 1 - waveHandOpacity
  const waveHandPath = buildWaveHandPath(
    nearWrist,
    nearElbow,
    waveAngleOsc * 0.45
  )

  const notebookOpacity =
    dockedPose.notebookOpacity * dockBlend * (1 - walkActive)
  const notebook = buildNotebook(
    20.0 + idleSway * 0.8,
    22.9 + lerp(2.2, 0, notebookOpacity) + breath * 0.45,
    notebookOpacity
  )

  const cursorSlide = lerp(-0.5, 0.72, turn)
  const cursorY = 23.25 + cursorSlide
  const cursorX = 42.12 - 0.375 * cursorSlide
  const cursorOpacity = reduceMotion
    ? 0.62
    : 0.22 + 0.54 * (0.5 + 0.5 * Math.sin(t * 5.6))

  const steam: [StrokeLayer, StrokeLayer] = [0, 1].map((idx) => {
    const phase = reduceMotion
      ? idx === 0
        ? 0.34
        : 0.68
      : (t * 0.42 + idx * 0.5) % 1
    const opacity = reduceMotion
      ? idx === 0
        ? 0.28
        : 0.2
      : Math.sin(phase * Math.PI) * 0.42
    const xBase = idx === 0 ? 51.85 : 53.05
    const yBase = 25.55 - phase * 3.6
    const sway = Math.sin(phase * Math.PI * 2 + idx * 1.4) * 0.45
    return {
      d: `M${n(xBase)} ${n(yBase)} Q${n(xBase + sway)} ${n(yBase - 1.05)} ${n(xBase - sway * 0.5)} ${n(yBase - 2.15)}`,
      opacity,
    }
  }) as [StrokeLayer, StrokeLayer]

  return {
    turn,
    stand,
    walk,
    theta,
    walkStride,
    walkBounce,
    chairShift,
    groundShadow,
    head: {
      cx: headCx,
      cy: headCy,
      rx: headRx,
      ry: headRy,
    },
    hair: {
      fillPath: hairFillPath,
      fringePath,
    },
    earLeft: {
      d: earLeftD,
      opacity: earLeftOpacity,
    },
    earRight: {
      d: earRightD,
      opacity: earRightOpacity,
    },
    lensL,
    lensR,
    bridge: {
      d: bridgeD,
      opacity: bridgeOpacity,
    },
    templeArm: {
      d: templeArmD,
      opacity: templeArmOpacity,
    },
    eyeL,
    eyeR,
    browL,
    browR,
    smile,
    neckPath,
    sweater: {
      bodyPath: sweaterBodyPath,
      collarPath,
      collarOpacity,
      hemPath,
    },
    legs: {
      farTrouserPath,
      nearTrouserPath,
      farShoePath: farShoe.shoePath,
      nearShoePath: nearShoe.shoePath,
      farSolePath: farShoe.solePath,
      nearSolePath: nearShoe.solePath,
      farFootY,
      nearFootY,
      farAnkle,
      nearAnkle,
    },
    arms: {
      farArmPath,
      farCuffPath,
      farHandPath,
      nearArmPath,
      nearCuffPath,
      typingHandPath,
      typingHandOpacity,
      waveHandPath,
      waveHandOpacity,
      nearHand: nearWrist,
      farHand: farWrist,
    },
    notebook,
    cursor: {
      x: cursorX,
      y: cursorY,
      opacity: cursorOpacity,
    },
    keyTaps: {
      nearOpacity: tapNear * 0.85,
      farOpacity: tapFar * 0.75,
    },
    steam,
  }
}
