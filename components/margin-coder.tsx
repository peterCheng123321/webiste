"use client"

import { useEffect, useRef, useState, type MutableRefObject } from "react"
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react"
import {
  ACT_LABELS,
  DOCKED_POSES,
  MODE_ACT_LABELS,
  cloneDockedPose,
  computeCoderFrame,
  dampDockedPose,
  resolveArticleAct,
  resolveNotesIndexAct,
  scrollToProgress,
  type CoderFrame,
  type DockedAct,
  type DockedPose,
  type MarginCoderMode,
} from "@/lib/margin-coder/frame"

type RailMode = Exclude<MarginCoderMode, "home">

const INITIAL_FRAME = computeCoderFrame({ turn: 0, stand: 0, walk: 0 }, 0, true)
const RAIL_INITIAL_ACT: Record<RailMode, DockedAct> = {
  "notes-index": "read",
  article: "guide",
}
const RAIL_INITIAL_FRAMES: Record<RailMode, CoderFrame> = {
  "notes-index": computeCoderFrame(
    { turn: 1, stand: 1, walk: 1, isDesktop: true, act: "read" },
    0,
    true
  ),
  article: computeCoderFrame(
    { turn: 1, stand: 1, walk: 1, isDesktop: true, act: "guide" },
    0,
    true
  ),
}
const RAIL_TOP_Y = 146
const TEXT_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]
const DESKTOP_MEDIA_QUERY = "(min-width: 1021px)"

interface SvgRefs {
  chairGroup: SVGGElement | null
  groundShadow: SVGPathElement | null
  farTrouser: SVGPathElement | null
  nearTrouser: SVGPathElement | null
  farShoe: SVGPathElement | null
  nearShoe: SVGPathElement | null
  farSole: SVGPathElement | null
  nearSole: SVGPathElement | null
  farArmOuter: SVGPathElement | null
  farArmInner: SVGPathElement | null
  farCuff: SVGPathElement | null
  farHand: SVGPathElement | null
  neck: SVGPathElement | null
  sweaterBody: SVGPathElement | null
  sweaterCollar: SVGPathElement | null
  sweaterHem: SVGPathElement | null
  notebookGroup: SVGGElement | null
  notebookPages: SVGPathElement | null
  notebookSpine: SVGPathElement | null
  notebookLines: SVGPathElement | null
  nearArmOuter: SVGPathElement | null
  nearArmInner: SVGPathElement | null
  nearCuff: SVGPathElement | null
  typingHand: SVGPathElement | null
  waveHand: SVGPathElement | null
  earRight: SVGPathElement | null
  head: SVGEllipseElement | null
  earLeft: SVGPathElement | null
  hairFill: SVGPathElement | null
  hairFringe: SVGPathElement | null
  templeArm: SVGPathElement | null
  lensL: SVGEllipseElement | null
  lensR: SVGEllipseElement | null
  bridge: SVGPathElement | null
  eyeL: SVGEllipseElement | null
  eyeR: SVGEllipseElement | null
  browL: SVGPathElement | null
  browR: SVGPathElement | null
  smile: SVGPathElement | null
  keyTapNear: SVGPathElement | null
  keyTapFar: SVGPathElement | null
  cursorGroup: SVGGElement | null
  cursorRect: SVGRectElement | null
  steam0: SVGPathElement | null
  steam1: SVGPathElement | null
}

interface SectionElements {
  proj: Element | null
  notes: Element | null
  edu: Element | null
  awards: Element | null
  stack: Element | null
  elsewhere: Element | null
  footer: Element | null
}

interface RailElements {
  pres: Element[]
  quotes: Element[]
  footer: Element | null
}

function createEmptySvgRefs(): SvgRefs {
  return {
    chairGroup: null,
    groundShadow: null,
    farTrouser: null,
    nearTrouser: null,
    farShoe: null,
    nearShoe: null,
    farSole: null,
    nearSole: null,
    farArmOuter: null,
    farArmInner: null,
    farCuff: null,
    farHand: null,
    neck: null,
    sweaterBody: null,
    sweaterCollar: null,
    sweaterHem: null,
    notebookGroup: null,
    notebookPages: null,
    notebookSpine: null,
    notebookLines: null,
    nearArmOuter: null,
    nearArmInner: null,
    nearCuff: null,
    typingHand: null,
    waveHand: null,
    earRight: null,
    head: null,
    earLeft: null,
    hairFill: null,
    hairFringe: null,
    templeArm: null,
    lensL: null,
    lensR: null,
    bridge: null,
    eyeL: null,
    eyeR: null,
    browL: null,
    browR: null,
    smile: null,
    keyTapNear: null,
    keyTapFar: null,
    cursorGroup: null,
    cursorRect: null,
    steam0: null,
    steam1: null,
  }
}

function queryRailElements(mode: RailMode): RailElements {
  return {
    pres:
      mode === "article"
        ? Array.from(document.querySelectorAll(".blog-prose pre"))
        : [],
    quotes:
      mode === "article"
        ? Array.from(document.querySelectorAll(".blog-prose blockquote"))
        : [],
    footer: document.querySelector("footer.index-foot"),
  }
}

function hasAnyInBand(
  elements: Element[],
  bandTop: number,
  bandBottom: number
): boolean {
  for (const el of elements) {
    const rect = el.getBoundingClientRect()
    if (rect.bottom >= bandTop && rect.top <= bandBottom) {
      return true
    }
  }
  return false
}

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function smoothstep(t: number): number {
  const c = clamp(t, 0, 1)
  return c * c * (3 - 2 * c)
}

function querySections(): SectionElements {
  return {
    proj: document.getElementById("index-proj-heading"),
    notes: document.getElementById("index-notes-heading"),
    edu: document.getElementById("index-edu-heading"),
    awards: document.getElementById("index-awards-heading"),
    stack: document.getElementById("index-stack-heading"),
    elsewhere: document.getElementById("index-elsewhere-heading"),
    footer: document.querySelector("footer.index-foot"),
  }
}

function hasPassed(el: Element | null, threshold: number): boolean {
  return el !== null && el.getBoundingClientRect().top <= threshold
}

function detectDockedAct(
  sections: SectionElements,
  scrollY: number,
  maxScroll: number,
  viewportHeight: number
): DockedAct {
  if (maxScroll > 48 && scrollY >= maxScroll - 48) {
    return "farewell"
  }
  const threshold = viewportHeight * 0.42
  if (hasPassed(sections.footer, threshold) || hasPassed(sections.elsewhere, threshold)) {
    return "farewell"
  }
  if (
    hasPassed(sections.stack, threshold) ||
    hasPassed(sections.awards, threshold) ||
    hasPassed(sections.edu, threshold)
  ) {
    return "relax"
  }
  if (hasPassed(sections.notes, threshold)) {
    return "read"
  }
  if (hasPassed(sections.proj, threshold)) {
    return "think"
  }
  return "guide"
}

function setAttr(el: Element | null, name: string, value: string | number) {
  if (el) {
    el.setAttribute(name, typeof value === "number" ? value.toFixed(2) : value)
  }
}

function setEllipse(
  el: SVGEllipseElement | null,
  shape: { cx: number; cy: number; rx: number; ry: number; opacity?: number }
) {
  if (!el) return
  el.setAttribute("cx", shape.cx.toFixed(2))
  el.setAttribute("cy", shape.cy.toFixed(2))
  el.setAttribute("rx", shape.rx.toFixed(2))
  el.setAttribute("ry", shape.ry.toFixed(2))
  if (shape.opacity !== undefined) {
    el.setAttribute("opacity", shape.opacity.toFixed(3))
  }
}

function applyFrame(refs: SvgRefs, frame: CoderFrame) {
  setAttr(refs.chairGroup, "transform", `translate(${frame.chairShift.toFixed(2)}, 0)`)

  setAttr(refs.groundShadow, "d", frame.groundShadow.d)
  setAttr(refs.groundShadow, "opacity", frame.groundShadow.opacity.toFixed(3))

  setAttr(refs.farTrouser, "d", frame.legs.farTrouserPath)
  setAttr(refs.nearTrouser, "d", frame.legs.nearTrouserPath)
  setAttr(refs.farShoe, "d", frame.legs.farShoePath)
  setAttr(refs.nearShoe, "d", frame.legs.nearShoePath)
  setAttr(refs.farSole, "d", frame.legs.farSolePath)
  setAttr(refs.nearSole, "d", frame.legs.nearSolePath)

  setAttr(refs.neck, "d", frame.neckPath)
  setAttr(refs.sweaterBody, "d", frame.sweater.bodyPath)
  setAttr(refs.sweaterCollar, "d", frame.sweater.collarPath)
  setAttr(refs.sweaterCollar, "opacity", frame.sweater.collarOpacity.toFixed(3))
  setAttr(refs.sweaterHem, "d", frame.sweater.hemPath)

  setAttr(refs.notebookGroup, "opacity", frame.notebook.opacity.toFixed(3))
  setAttr(refs.notebookPages, "d", frame.notebook.pagesPath)
  setAttr(refs.notebookSpine, "d", frame.notebook.spinePath)
  setAttr(refs.notebookLines, "d", frame.notebook.linesPath)

  setAttr(refs.farArmOuter, "d", frame.arms.farArmPath)
  setAttr(refs.farArmInner, "d", frame.arms.farArmPath)
  setAttr(refs.farCuff, "d", frame.arms.farCuffPath)
  setAttr(refs.farHand, "d", frame.arms.farHandPath)

  setAttr(refs.nearArmOuter, "d", frame.arms.nearArmPath)
  setAttr(refs.nearArmInner, "d", frame.arms.nearArmPath)
  setAttr(refs.nearCuff, "d", frame.arms.nearCuffPath)
  setAttr(refs.typingHand, "d", frame.arms.typingHandPath)
  setAttr(refs.typingHand, "opacity", frame.arms.typingHandOpacity.toFixed(3))
  setAttr(refs.waveHand, "d", frame.arms.waveHandPath)
  setAttr(refs.waveHand, "opacity", frame.arms.waveHandOpacity.toFixed(3))

  setAttr(refs.earRight, "d", frame.earRight.d)
  setAttr(refs.earRight, "opacity", frame.earRight.opacity.toFixed(3))
  setEllipse(refs.head, frame.head)
  setAttr(refs.earLeft, "d", frame.earLeft.d)
  setAttr(refs.earLeft, "opacity", frame.earLeft.opacity.toFixed(3))
  setAttr(refs.hairFill, "d", frame.hair.fillPath)
  setAttr(refs.hairFringe, "d", frame.hair.fringePath)

  setAttr(refs.templeArm, "d", frame.templeArm.d)
  setAttr(refs.templeArm, "opacity", frame.templeArm.opacity.toFixed(3))
  setEllipse(refs.lensL, frame.lensL)
  setEllipse(refs.lensR, frame.lensR)
  setAttr(refs.bridge, "d", frame.bridge.d)
  setAttr(refs.bridge, "opacity", frame.bridge.opacity.toFixed(3))

  setEllipse(refs.eyeL, frame.eyeL)
  setEllipse(refs.eyeR, frame.eyeR)
  setAttr(refs.browL, "d", frame.browL.d)
  setAttr(refs.browL, "opacity", frame.browL.opacity.toFixed(3))
  setAttr(refs.browR, "d", frame.browR.d)
  setAttr(refs.browR, "opacity", frame.browR.opacity.toFixed(3))
  setAttr(refs.smile, "d", frame.smile.d)
  setAttr(refs.smile, "opacity", frame.smile.opacity.toFixed(3))

  setAttr(refs.keyTapNear, "opacity", frame.keyTaps.nearOpacity.toFixed(3))
  setAttr(refs.keyTapFar, "opacity", frame.keyTaps.farOpacity.toFixed(3))
  setAttr(
    refs.cursorGroup,
    "transform",
    `translate(${frame.cursor.x.toFixed(2)}, ${frame.cursor.y.toFixed(2)}) rotate(20.5)`
  )
  setAttr(refs.cursorRect, "opacity", frame.cursor.opacity.toFixed(3))

  setAttr(refs.steam0, "d", frame.steam[0].d)
  setAttr(refs.steam0, "opacity", frame.steam[0].opacity.toFixed(3))
  setAttr(refs.steam1, "d", frame.steam[1].d)
  setAttr(refs.steam1, "opacity", frame.steam[1].opacity.toFixed(3))
}

function WhisperText({
  text,
  reduceMotion,
}: {
  text: string
  reduceMotion: boolean
}) {
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={text}
        className="md-bubble-text"
        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
        transition={
          reduceMotion
            ? { duration: 0.01 }
            : { duration: 0.22, ease: TEXT_EASE }
        }
      >
        {text}
      </motion.span>
    </AnimatePresence>
  )
}

function CharacterSvg({
  frame: f,
  refs,
}: {
  frame: CoderFrame
  refs: MutableRefObject<SvgRefs>
}) {
  return (
    <svg width="84" height="57.6" viewBox="0 0 70 48" aria-hidden="true">
      <g
        fill="none"
        stroke="#161513"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          ref={(el) => {
            refs.current.groundShadow = el
          }}
          d={f.groundShadow.d}
          strokeWidth="0.65"
          opacity={f.groundShadow.opacity.toFixed(3)}
        />

        <g strokeWidth="0.74" strokeOpacity="0.76">
          <path
            ref={(el) => {
              refs.current.farTrouser = el
            }}
            d={f.legs.farTrouserPath}
            fill="#faf9f5"
          />
          <path
            ref={(el) => {
              refs.current.farShoe = el
            }}
            d={f.legs.farShoePath}
            fill="#faf9f5"
            strokeWidth="0.72"
          />
          <path
            ref={(el) => {
              refs.current.farSole = el
            }}
            d={f.legs.farSolePath}
            strokeWidth="0.46"
            strokeOpacity="0.38"
          />
        </g>

        <g strokeWidth="0.76" strokeOpacity="0.82">
          <path
            ref={(el) => {
              refs.current.nearTrouser = el
            }}
            d={f.legs.nearTrouserPath}
            fill="#faf9f5"
          />
          <path
            ref={(el) => {
              refs.current.nearShoe = el
            }}
            d={f.legs.nearShoePath}
            fill="#faf9f5"
            strokeWidth="0.74"
          />
          <path
            ref={(el) => {
              refs.current.nearSole = el
            }}
            d={f.legs.nearSolePath}
            strokeWidth="0.46"
            strokeOpacity="0.42"
          />
        </g>

        <g strokeOpacity="0.84">
          <path
            ref={(el) => {
              refs.current.neck = el
            }}
            d={f.neckPath}
            strokeWidth="1.25"
            strokeOpacity="0.78"
          />
          <path
            ref={(el) => {
              refs.current.sweaterBody = el
            }}
            d={f.sweater.bodyPath}
            fill="#faf9f5"
            strokeWidth="0.78"
          />
          <path
            ref={(el) => {
              refs.current.sweaterCollar = el
            }}
            d={f.sweater.collarPath}
            strokeWidth="0.62"
            opacity={f.sweater.collarOpacity.toFixed(3)}
          />
          <path
            ref={(el) => {
              refs.current.sweaterHem = el
            }}
            d={f.sweater.hemPath}
            strokeWidth="0.5"
            strokeOpacity="0.38"
          />
        </g>

        <g
          ref={(el) => {
            refs.current.notebookGroup = el
          }}
          opacity={f.notebook.opacity.toFixed(3)}
        >
          <path
            ref={(el) => {
              refs.current.notebookPages = el
            }}
            d={f.notebook.pagesPath}
            fill="#faf9f5"
            strokeWidth="0.68"
            strokeOpacity="0.82"
          />
          <path
            ref={(el) => {
              refs.current.notebookSpine = el
            }}
            d={f.notebook.spinePath}
            strokeWidth="0.52"
            strokeOpacity="0.56"
          />
          <path
            ref={(el) => {
              refs.current.notebookLines = el
            }}
            d={f.notebook.linesPath}
            strokeWidth="0.42"
            strokeOpacity="0.36"
          />
        </g>

        <g>
          <path
            ref={(el) => {
              refs.current.farArmOuter = el
            }}
            d={f.arms.farArmPath}
            strokeWidth="2.18"
            strokeOpacity="0.76"
          />
          <path
            ref={(el) => {
              refs.current.farArmInner = el
            }}
            d={f.arms.farArmPath}
            stroke="#faf9f5"
            strokeWidth="0.92"
            strokeOpacity="1"
          />
          <path
            ref={(el) => {
              refs.current.farCuff = el
            }}
            d={f.arms.farCuffPath}
            strokeWidth="0.56"
            strokeOpacity="0.65"
          />
          <path
            ref={(el) => {
              refs.current.farHand = el
            }}
            d={f.arms.farHandPath}
            fill="#faf9f5"
            strokeWidth="0.68"
            strokeOpacity="0.76"
          />
        </g>

        <g>
          <path
            ref={(el) => {
              refs.current.nearArmOuter = el
            }}
            d={f.arms.nearArmPath}
            strokeWidth="2.24"
            strokeOpacity="0.84"
          />
          <path
            ref={(el) => {
              refs.current.nearArmInner = el
            }}
            d={f.arms.nearArmPath}
            stroke="#faf9f5"
            strokeWidth="0.96"
            strokeOpacity="1"
          />
          <path
            ref={(el) => {
              refs.current.nearCuff = el
            }}
            d={f.arms.nearCuffPath}
            strokeWidth="0.58"
            strokeOpacity="0.7"
          />
          <path
            ref={(el) => {
              refs.current.typingHand = el
            }}
            d={f.arms.typingHandPath}
            fill="#faf9f5"
            strokeWidth="0.7"
            strokeOpacity="0.8"
            opacity={f.arms.typingHandOpacity.toFixed(3)}
          />
          <path
            ref={(el) => {
              refs.current.waveHand = el
            }}
            d={f.arms.waveHandPath}
            fill="#faf9f5"
            strokeWidth="0.7"
            strokeOpacity="0.84"
            opacity={f.arms.waveHandOpacity.toFixed(3)}
          />
        </g>

        <g strokeOpacity="0.84">
          <path
            ref={(el) => {
              refs.current.earRight = el
            }}
            d={f.earRight.d}
            fill="#faf9f5"
            strokeWidth="0.64"
            opacity={f.earRight.opacity.toFixed(3)}
          />
          <ellipse
            ref={(el) => {
              refs.current.head = el
            }}
            cx={f.head.cx.toFixed(2)}
            cy={f.head.cy.toFixed(2)}
            rx={f.head.rx.toFixed(2)}
            ry={f.head.ry.toFixed(2)}
            fill="#faf9f5"
            strokeWidth="0.78"
          />
          <path
            ref={(el) => {
              refs.current.earLeft = el
            }}
            d={f.earLeft.d}
            fill="#faf9f5"
            strokeWidth="0.64"
            opacity={f.earLeft.opacity.toFixed(3)}
          />
          <path
            ref={(el) => {
              refs.current.hairFill = el
            }}
            d={f.hair.fillPath}
            fill="#161513"
            fillOpacity="0.86"
            strokeWidth="0.45"
            strokeOpacity="0.86"
          />
          <path
            ref={(el) => {
              refs.current.hairFringe = el
            }}
            d={f.hair.fringePath}
            stroke="#faf9f5"
            strokeWidth="0.44"
            strokeOpacity="0.42"
          />
          <path
            ref={(el) => {
              refs.current.templeArm = el
            }}
            d={f.templeArm.d}
            strokeWidth="0.52"
            opacity={f.templeArm.opacity.toFixed(3)}
          />
          <ellipse
            ref={(el) => {
              refs.current.lensL = el
            }}
            cx={f.lensL.cx.toFixed(2)}
            cy={f.lensL.cy.toFixed(2)}
            rx={f.lensL.rx.toFixed(2)}
            ry={f.lensL.ry.toFixed(2)}
            strokeWidth="0.56"
            opacity={f.lensL.opacity.toFixed(3)}
          />
          <ellipse
            ref={(el) => {
              refs.current.lensR = el
            }}
            cx={f.lensR.cx.toFixed(2)}
            cy={f.lensR.cy.toFixed(2)}
            rx={f.lensR.rx.toFixed(2)}
            ry={f.lensR.ry.toFixed(2)}
            strokeWidth="0.56"
            opacity={f.lensR.opacity.toFixed(3)}
          />
          <path
            ref={(el) => {
              refs.current.bridge = el
            }}
            d={f.bridge.d}
            strokeWidth="0.52"
            opacity={f.bridge.opacity.toFixed(3)}
          />
          <ellipse
            ref={(el) => {
              refs.current.eyeL = el
            }}
            cx={f.eyeL.cx.toFixed(2)}
            cy={f.eyeL.cy.toFixed(2)}
            rx={f.eyeL.rx.toFixed(2)}
            ry={f.eyeL.ry.toFixed(2)}
            stroke="none"
            fill="#161513"
            opacity={f.eyeL.opacity.toFixed(3)}
          />
          <ellipse
            ref={(el) => {
              refs.current.eyeR = el
            }}
            cx={f.eyeR.cx.toFixed(2)}
            cy={f.eyeR.cy.toFixed(2)}
            rx={f.eyeR.rx.toFixed(2)}
            ry={f.eyeR.ry.toFixed(2)}
            stroke="none"
            fill="#161513"
            opacity={f.eyeR.opacity.toFixed(3)}
          />
          <path
            ref={(el) => {
              refs.current.browL = el
            }}
            d={f.browL.d}
            strokeWidth="0.48"
            strokeOpacity="0.72"
            opacity={f.browL.opacity.toFixed(3)}
          />
          <path
            ref={(el) => {
              refs.current.browR = el
            }}
            d={f.browR.d}
            strokeWidth="0.48"
            strokeOpacity="0.72"
            opacity={f.browR.opacity.toFixed(3)}
          />
          <path
            ref={(el) => {
              refs.current.smile = el
            }}
            d={f.smile.d}
            strokeWidth="0.56"
            strokeOpacity="0.8"
            opacity={f.smile.opacity.toFixed(3)}
          />
        </g>
      </g>
    </svg>
  )
}

function RailMarginCoder({ mode }: { mode: RailMode }) {
  const reduceMotion = useReducedMotion() ?? false
  const initialAct = RAIL_INITIAL_ACT[mode]
  const initialFrame = RAIL_INITIAL_FRAMES[mode]
  const initialLabel = MODE_ACT_LABELS[mode][initialAct]

  const [bubbleLabel, setBubbleLabel] = useState(initialLabel)

  const railHostRef = useRef<HTMLDivElement>(null)
  const isDesktopRef = useRef(false)
  const railElsRef = useRef<RailElements | null>(null)
  const dockedPoseRef = useRef<DockedPose>(
    cloneDockedPose(DOCKED_POSES[initialAct])
  )
  const bubbleLabelRef = useRef(initialLabel)
  const refs = useRef<SvgRefs>(createEmptySvgRefs())

  const { scrollY } = useScroll()
  const smoothY = useSpring(scrollY, { stiffness: 82, damping: 21, mass: 0.95 })

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_MEDIA_QUERY)
    const updateDesktop = () => {
      isDesktopRef.current = mq.matches
    }
    updateDesktop()
    railElsRef.current = queryRailElements(mode)
    mq.addEventListener("change", updateDesktop)
    return () => {
      mq.removeEventListener("change", updateDesktop)
    }
  }, [mode])

  useEffect(() => {
    if (!reduceMotion) return
    applyFrame(refs.current, initialFrame)
    dockedPoseRef.current = cloneDockedPose(DOCKED_POSES[initialAct])
    if (railHostRef.current) {
      railHostRef.current.style.transform = `translate3d(0, ${RAIL_TOP_Y}px, 0)`
    }
    if (bubbleLabelRef.current !== initialLabel) {
      bubbleLabelRef.current = initialLabel
      setBubbleLabel(initialLabel)
    }
  }, [reduceMotion, initialAct, initialFrame, initialLabel])

  useAnimationFrame((timeMs, deltaMs) => {
    if (reduceMotion || !isDesktopRef.current) return

    const smoothScroll = smoothY.get()
    const rawScroll = scrollY.get()
    const viewportH = window.innerHeight
    const maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - viewportH
    )
    const pageProgress =
      maxScroll > 0 ? clamp(smoothScroll / maxScroll, 0, 1) : 0

    if (
      !railElsRef.current ||
      railElsRef.current.footer?.isConnected === false ||
      railElsRef.current.pres[0]?.isConnected === false
    ) {
      railElsRef.current = queryRailElements(mode)
    }
    const els = railElsRef.current

    const targetAct =
      mode === "article"
        ? resolveArticleAct({
            scrollY: rawScroll,
            maxScroll,
            footerVisible:
              els.footer !== null &&
              els.footer.getBoundingClientRect().top <= viewportH * 0.85,
            hasCodeInView: hasAnyInBand(
              els.pres,
              viewportH * 0.18,
              viewportH * 0.58
            ),
            hasQuoteInView: hasAnyInBand(
              els.quotes,
              viewportH * 0.18,
              viewportH * 0.55
            ),
          })
        : resolveNotesIndexAct({
            scrollY: rawScroll,
            maxScroll,
            footerNearBottom:
              els.footer !== null &&
              els.footer.getBoundingClientRect().top <= viewportH * 0.72,
          })

    const dt = clamp(deltaMs / 1000, 0, 0.05)
    const factor = 1 - Math.exp(-4.0 * dt)
    dockedPoseRef.current = dampDockedPose(
      dockedPoseRef.current,
      DOCKED_POSES[targetAct],
      factor
    )

    const frame = computeCoderFrame(
      {
        turn: 1,
        stand: 1,
        walk: 1,
        isDesktop: true,
        act: targetAct,
        dockedPose: dockedPoseRef.current,
      },
      timeMs / 1000,
      false
    )
    applyFrame(refs.current, frame)

    if (railHostRef.current) {
      const targetMaxY = Math.max(
        RAIL_TOP_Y,
        Math.min(viewportH - 140, mode === "article" ? 320 : 280)
      )
      const y = lerp(RAIL_TOP_Y, targetMaxY, pageProgress)
      railHostRef.current.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`
    }

    const nextLabel = MODE_ACT_LABELS[mode][targetAct]
    if (nextLabel !== bubbleLabelRef.current) {
      bubbleLabelRef.current = nextLabel
      setBubbleLabel(nextLabel)
    }
  })

  return (
    <div
      ref={railHostRef}
      className="md-coder-rail-host"
      style={{ transform: `translate3d(0, ${RAIL_TOP_Y}px, 0)` }}
    >
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: TEXT_EASE }}
      >
        <CharacterSvg frame={initialFrame} refs={refs} />
        <span className="md-actor-bubble">
          <WhisperText text={bubbleLabel} reduceMotion={reduceMotion} />
        </span>
      </motion.div>
    </div>
  )
}

function HomeMarginCoder() {
  const reduceMotion = useReducedMotion() ?? false
  const [bubbleLabel, setBubbleLabel] = useState("compiling…")
  const [isDockedBubbleVisible, setIsDockedBubbleVisible] = useState(false)

  const slotRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const deskSvgRef = useRef<SVGSVGElement>(null)
  const actorRef = useRef<HTMLDivElement>(null)
  const inlineBubbleRef = useRef<HTMLSpanElement>(null)
  const actorBubbleRef = useRef<HTMLSpanElement>(null)

  const isDesktopRef = useRef(false)
  const sectionsRef = useRef<SectionElements | null>(null)
  const dockedPoseRef = useRef<DockedPose>(cloneDockedPose(DOCKED_POSES.guide))
  const bubbleLabelRef = useRef("compiling…")
  const dockedVisibleRef = useRef(false)

  const refs = useRef<SvgRefs>(createEmptySvgRefs())

  const { scrollY } = useScroll()
  const smoothY = useSpring(scrollY, { stiffness: 82, damping: 21, mass: 0.95 })

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_MEDIA_QUERY)
    const updateDesktop = () => {
      isDesktopRef.current = mq.matches
    }
    updateDesktop()
    sectionsRef.current = querySections()
    mq.addEventListener("change", updateDesktop)
    return () => {
      mq.removeEventListener("change", updateDesktop)
    }
  }, [])

  useEffect(() => {
    if (!reduceMotion) return
    applyFrame(refs.current, INITIAL_FRAME)
    if (actorRef.current) {
      actorRef.current.dataset.fixed = "false"
      actorRef.current.style.transform = ""
    }
    if (deskSvgRef.current) {
      deskSvgRef.current.style.opacity = "1"
    }
    if (inlineBubbleRef.current) {
      inlineBubbleRef.current.style.opacity = "1"
      inlineBubbleRef.current.style.transform = ""
    }
    if (actorBubbleRef.current) {
      actorBubbleRef.current.style.opacity = "0"
    }
    if (dockedVisibleRef.current) {
      dockedVisibleRef.current = false
      setIsDockedBubbleVisible(false)
    }
    if (bubbleLabelRef.current !== "compiling…") {
      bubbleLabelRef.current = "compiling…"
      setBubbleLabel("compiling…")
    }
  }, [reduceMotion])

  useAnimationFrame((timeMs, deltaMs) => {
    if (reduceMotion) return

    const isDesktop = isDesktopRef.current
    const smoothScroll = smoothY.get()
    const rawScroll = scrollY.get()
    const { turn, stand, walk } = scrollToProgress(smoothScroll, isDesktop)

    const viewportH = window.innerHeight
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - viewportH
    )

    if (!sectionsRef.current || !sectionsRef.current.proj?.isConnected) {
      sectionsRef.current = querySections()
    }
    const targetAct = detectDockedAct(
      sectionsRef.current,
      rawScroll,
      maxScroll,
      viewportH
    )

    if (walk <= 0.02) {
      dockedPoseRef.current = cloneDockedPose(DOCKED_POSES[targetAct])
    } else {
      const dt = clamp(deltaMs / 1000, 0, 0.05)
      const factor = 1 - Math.exp(-4.0 * dt)
      dockedPoseRef.current = dampDockedPose(
        dockedPoseRef.current,
        DOCKED_POSES[targetAct],
        factor
      )
    }

    const frame = computeCoderFrame(
      {
        turn,
        stand,
        walk,
        isDesktop,
        act: targetAct,
        dockedPose: dockedPoseRef.current,
      },
      timeMs / 1000,
      false
    )
    applyFrame(refs.current, frame)

    if (deskSvgRef.current) {
      const deskOpacity = isDesktop
        ? clamp(1 - (walk - 0.12) / 0.65, 0, 1)
        : 1
      deskSvgRef.current.style.opacity = deskOpacity.toFixed(3)
    }

    const actorEl = actorRef.current
    const stageEl = stageRef.current
    if (actorEl && stageEl) {
      if (isDesktop && walk > 0.001) {
        const rect = stageEl.getBoundingClientRect()
        const departY = rect.top + rawScroll - 95
        const startY = Math.max(rect.top, departY)
        const dockedX = window.innerWidth / 2 - 472 - 12
        const pageProgress = clamp(smoothScroll / maxScroll, 0, 1)
        const dockedY = lerp(
          116,
          Math.min(viewportH - 140, 320),
          pageProgress
        )
        const x = lerp(rect.left, dockedX, smoothstep(walk))
        const y = lerp(
          startY,
          dockedY,
          smoothstep(clamp((walk - 0.06) / 0.94, 0, 1))
        )
        actorEl.dataset.fixed = "true"
        actorEl.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`
      } else {
        if (actorEl.dataset.fixed !== "false") {
          actorEl.dataset.fixed = "false"
        }
        if (actorEl.style.transform !== "") {
          actorEl.style.transform = ""
        }
      }
    }

    if (inlineBubbleRef.current) {
      const inlineOpacity = clamp(1 - walk / 0.25, 0, 1)
      inlineBubbleRef.current.style.opacity = inlineOpacity.toFixed(3)
      inlineBubbleRef.current.style.transform =
        walk > 0.001 ? `translate3d(${(walk * 28).toFixed(2)}px, 0, 0)` : ""
    }

    if (actorBubbleRef.current) {
      const actorOpacity = clamp((walk - 0.65) / 0.25, 0, 1)
      actorBubbleRef.current.style.opacity = actorOpacity.toFixed(3)
    }

    const dockedBubbleVisible = isDesktop && walk >= 0.65
    if (dockedBubbleVisible !== dockedVisibleRef.current) {
      dockedVisibleRef.current = dockedBubbleVisible
      setIsDockedBubbleVisible(dockedBubbleVisible)
    }

    const nextLabel = dockedBubbleVisible
      ? ACT_LABELS[targetAct]
      : rawScroll >= 36
        ? "oh, hi."
        : "compiling…"
    if (nextLabel !== bubbleLabelRef.current) {
      bubbleLabelRef.current = nextLabel
      setBubbleLabel(nextLabel)
    }
  })

  const f = INITIAL_FRAME
  const inlineText =
    reduceMotion || isDockedBubbleVisible ? "compiling…" : bubbleLabel

  return (
    <div ref={slotRef} className="md-coder">
      <div ref={stageRef} className="md-coder-stage">
        <svg
          ref={deskSvgRef}
          width="84"
          height="57.6"
          viewBox="0 0 70 48"
          aria-hidden="true"
        >
          <g
            fill="none"
            stroke="#161513"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <g
              ref={(el) => {
                refs.current.chairGroup = el
              }}
              transform={`translate(${f.chairShift.toFixed(2)}, 0)`}
              strokeWidth="0.7"
              strokeOpacity="0.46"
            >
              <path d="M9.2 20.6 C8.4 26.4 8.6 32.0 10.4 33.0 H22.2" />
              <path
                d="M10.8 32.1 H21.8"
                strokeWidth="0.5"
                strokeOpacity="0.34"
              />
              <path d="M11.6 33.0 L10.6 45.0" />
              <path d="M20.6 33.0 L21.6 45.0" />
              <path
                d="M11.2 40.4 H21.0"
                strokeWidth="0.5"
                strokeOpacity="0.34"
              />
            </g>

            <g strokeWidth="0.7" strokeOpacity="0.46">
              <path d="M26.0 29.8 H60.0" />
              <path
                d="M26.4 30.9 H59.6"
                strokeWidth="0.48"
                strokeOpacity="0.32"
              />
              <path d="M28.4 30.9 V45.0" />
              <path d="M57.6 30.9 V45.0" />
            </g>

            <g strokeWidth="0.74" strokeOpacity="0.68">
              <path d="M30.8 29.1 H41.8" />
              <path d="M41.2 29.0 L44.8 19.4" />
              <path
                d="M40.8 26.6 L43.4 19.8"
                strokeWidth="0.46"
                strokeOpacity="0.28"
              />
            </g>

            <g strokeWidth="0.55" strokeOpacity="0.65">
              <path
                ref={(el) => {
                  refs.current.keyTapNear = el
                }}
                d="M31.6 28.65 H32.8"
                opacity={f.keyTaps.nearOpacity.toFixed(3)}
              />
              <path
                ref={(el) => {
                  refs.current.keyTapFar = el
                }}
                d="M33.8 28.65 H35.0"
                opacity={f.keyTaps.farOpacity.toFixed(3)}
              />
            </g>

            <g
              ref={(el) => {
                refs.current.cursorGroup = el
              }}
              transform={`translate(${f.cursor.x.toFixed(2)}, ${f.cursor.y.toFixed(2)}) rotate(20.5)`}
            >
              <rect
                ref={(el) => {
                  refs.current.cursorRect = el
                }}
                x="-0.29"
                y="-1.0"
                width="0.58"
                height="2.0"
                rx="0.16"
                stroke="none"
                fill="#161513"
                opacity={f.cursor.opacity.toFixed(3)}
              />
            </g>

            <g strokeWidth="0.68" strokeOpacity="0.62">
              <path
                d="M50.8 26.2 H54.1 V29.1 C54.1 29.4 53.85 29.5 53.55 29.5 H51.35 C51.05 29.5 50.8 29.4 50.8 29.1 Z"
                fill="#faf9f5"
              />
              <path d="M54.1 26.85 C55.35 26.85 55.35 28.75 54.1 28.75" />
              <path
                ref={(el) => {
                  refs.current.steam0 = el
                }}
                d={f.steam[0].d}
                strokeWidth="0.5"
                opacity={f.steam[0].opacity.toFixed(3)}
              />
              <path
                ref={(el) => {
                  refs.current.steam1 = el
                }}
                d={f.steam[1].d}
                strokeWidth="0.5"
                opacity={f.steam[1].opacity.toFixed(3)}
              />
            </g>
          </g>
        </svg>

        <div ref={actorRef} className="md-coder-actor" data-fixed="false">
          <CharacterSvg frame={f} refs={refs} />

          <span
            ref={actorBubbleRef}
            className="md-actor-bubble"
            style={{ opacity: 0 }}
          >
            {isDockedBubbleVisible ? (
              <WhisperText text={bubbleLabel} reduceMotion={reduceMotion} />
            ) : null}
          </span>
        </div>
      </div>

      <span ref={inlineBubbleRef} className="md-bubble">
        <WhisperText text={inlineText} reduceMotion={reduceMotion} />
      </span>
    </div>
  )
}

export function MarginCoder({ mode = "home" }: { mode?: MarginCoderMode }) {
  if (mode === "home") {
    return <HomeMarginCoder />
  }
  return <RailMarginCoder key={mode} mode={mode} />
}
