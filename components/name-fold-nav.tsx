"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
} from "react"
import { arrowTransform, stemPath } from "@/lib/benji-scroll/name-fold"

/** Full-fold translateX ≈ 8.74px; stem dimensions match Google Sans h. */
const GO = 8.74
const STEM = { x: 0.875, y: 3.5, w: 1.8125, h: 10 }
const FOLD_START_Y = 6
const FOLD_END_Y = 64
const HOVER_DURATION_MS = 180

type Props = {
  href: string
  scrollToTopOnSameRoute?: boolean
  ariaLabel?: string
  mobileBackHint?: string
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function scrollToProgress(y: number) {
  const t = clamp((y - FOLD_START_Y) / (FOLD_END_Y - FOLD_START_Y), 0, 1)
  return t * t * (3 - 2 * t)
}

export function NameFoldNav({
  href,
  scrollToTopOnSameRoute = false,
  ariaLabel = "Zhongquan Cheng",
  mobileBackHint,
}: Props) {
  const pathname = usePathname()
  const rootRef = useRef<HTMLElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)

  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)

  const scrollYRef = useRef(0)
  const displayProgressRef = useRef(0)
  const rafRef = useRef<number | null>(null)
  const expandedRef = useRef(false)

  const applyFrame = useCallback((progress: number, isScrolled: boolean, isExpanded: boolean) => {
    const root = rootRef.current
    const path = pathRef.current
    const svg = svgRef.current
    if (!root) return

    const clamped = clamp(progress, 0, 1)
    const { translateX, scale } = arrowTransform(clamped, GO)

    // Smooth cross-fade between the real 'h' glyph and its SVG vertical stem.
    const restOpacity = clamp(1 - clamped / 0.65, 0, 1)
    const glyphOpacity = clamp(1 - clamped / 0.25, 0, 1)
    const svgOpacity = clamp(clamped / 0.18, 0, 1)

    const isFolded = !isExpanded && clamped >= 0.85
    const isDrawn = clamped > 0.005

    root.style.setProperty("--benji-rest", restOpacity.toFixed(3))
    root.style.setProperty("--benji-glyph", glyphOpacity.toFixed(3))
    root.style.setProperty("--benji-svg", svgOpacity.toFixed(3))

    root.dataset.drawn = isDrawn ? "true" : "false"
    root.dataset.folded = isFolded ? "true" : "false"
    root.dataset.dim = isScrolled ? "true" : "false"
    root.dataset.expanded = isExpanded && isScrolled ? "true" : "false"

    if (!path || !svg) return
    path.setAttribute("d", stemPath(clamped, STEM).d)
    path.setAttribute("stroke-width", String(STEM.w))
    svg.style.transform = `translateX(${translateX.toFixed(3)}px) scale(${scale.toFixed(4)})`
  }, [])

  const animateTo = useCallback(
    (targetProgress: number, isScrolled: boolean, isExpanded: boolean, immediate = false) => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }

      const reduce =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches

      if (immediate || reduce || Math.abs(displayProgressRef.current - targetProgress) < 0.002) {
        displayProgressRef.current = targetProgress
        applyFrame(targetProgress, isScrolled, isExpanded)
        return
      }

      const startProgress = displayProgressRef.current
      const startTime = performance.now()

      const tick = (now: number) => {
        const raw = clamp((now - startTime) / HOVER_DURATION_MS, 0, 1)
        const eased = 1 - Math.pow(1 - raw, 3)
        const next = startProgress + (targetProgress - startProgress) * eased
        displayProgressRef.current = next
        applyFrame(next, isScrolled, isExpanded)

        if (raw < 1) {
          rafRef.current = requestAnimationFrame(tick)
        } else {
          rafRef.current = null
        }
      }

      rafRef.current = requestAnimationFrame(tick)
    },
    [applyFrame],
  )

  // Track route changes and reset hover/focus cleanly.
  useEffect(() => {
    setHovered(false)
    setFocused(false)
    expandedRef.current = false
    const y = typeof window !== "undefined" ? window.scrollY : 0
    scrollYRef.current = y
    animateTo(scrollToProgress(y), y > FOLD_START_Y, false, true)
  }, [pathname, animateTo])

  // Sync scroll listener cleanly.
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      scrollYRef.current = y
      const isScrolled = y > FOLD_START_Y
      const isExpanded = expandedRef.current && isScrolled

      if (!isScrolled && expandedRef.current) {
        setHovered(false)
      }

      const target = isExpanded ? 0 : scrollToProgress(y)
      if (isExpanded) {
        animateTo(0, true, true)
      } else {
        animateTo(target, isScrolled, false, true)
      }
    }

    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", onScroll)
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
    }
  }, [animateTo])

  // Animate hover/focus expand and collapse smoothly.
  useEffect(() => {
    const y = scrollYRef.current
    const isScrolled = y > FOLD_START_Y
    const isExpanded = (hovered || focused) && isScrolled
    expandedRef.current = isExpanded
    const target = isExpanded ? 0 : scrollToProgress(y)
    animateTo(target, isScrolled, isExpanded)
  }, [hovered, focused, animateTo])

  const handleEnter = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return
    setHovered(true)
  }

  const handleLeave = () => {
    setHovered(false)
  }

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    setHovered(false)
    setFocused(false)
    expandedRef.current = false

    if (!scrollToTopOnSameRoute) return
    if (window.location.pathname !== href) return
    event.preventDefault()
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" })
  }

  return (
    <nav
      ref={rootRef}
      className="name-fold-rail"
      aria-label={ariaLabel}
      data-drawn="false"
      data-dim="false"
      data-folded="false"
      data-expanded="false"
      onPointerLeave={handleLeave}
    >
      <Link
        href={href}
        className="name-fold-link"
        onClick={handleClick}
        onPointerEnter={handleEnter}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      >
        <p className="name-fold-name">
          {mobileBackHint ? (
            <span className="name-fold-mobile-arrow" aria-hidden="true">
              ←{" "}
            </span>
          ) : null}
          <span className="name-fold-rest">Zhongquan C</span>
          <span className="name-fold-keep">
            <span className="name-fold-glyph">h</span>
            <svg
              ref={svgRef}
              aria-hidden="true"
              width={STEM.w}
              height={STEM.h}
              viewBox={`0 0 ${STEM.w} ${STEM.h}`}
              style={{ left: STEM.x, top: STEM.y }}
            >
              <rect
                className="name-fold-hit"
                x={-12}
                y={-10}
                width={STEM.w + 24}
                height={STEM.h + 20}
                onPointerEnter={handleEnter}
              />
              <path ref={pathRef} strokeWidth={STEM.w} />
            </svg>
          </span>
          <span className="name-fold-rest">eng</span>
        </p>
        <p className="name-fold-alt name-fold-rest">
          {mobileBackHint ? (
            <>
              <span className="name-fold-desktop-only">Peter Cheng</span>
              <span className="name-fold-mobile-only">{mobileBackHint}</span>
            </>
          ) : (
            "Peter Cheng"
          )}
        </p>
      </Link>
    </nav>
  )
}
