"use client"

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { arrowTransform, nameFoldAt, stemPath } from "@/lib/benji-scroll/name-fold"

/** Comparison notes: full-fold translateX ≈ 8.74px; stem size from Google Sans h. */
const GO = 8.74
const STEM = { x: 0.875, y: 3.5, w: 1.8125, h: 10 }

export function NameFoldNav() {
  const rootRef = useRef<HTMLElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const [scrollY, setScrollY] = useState(0)
  const [hovered, setHovered] = useState(false)

  const paint = useCallback((y: number, over: boolean) => {
    const root = rootRef.current
    const path = pathRef.current
    const svg = svgRef.current
    if (!root) return
    const state = nameFoldAt(y, over)
    const { translateX, scale } = arrowTransform(state.progress, GO)
    root.style.setProperty("--benji-rest", state.restOpacity.toFixed(3))
    const drawn = state.progress > 0.001 || state.restOpacity < 0.999
    root.dataset.drawn = drawn ? "true" : "false"
    root.dataset.dim = state.dim ? "true" : "false"
    root.dataset.folded = state.folded ? "true" : "false"
    root.style.setProperty("--benji-glyph", drawn ? "0" : "1")
    if (!path || !svg) return
    path.setAttribute("d", stemPath(state.progress, STEM).d)
    path.setAttribute("stroke-width", String(STEM.w))
    svg.style.transform = `translateX(${translateX.toFixed(3)}px) scale(${scale.toFixed(4)})`
  }, [])

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useLayoutEffect(() => {
    paint(scrollY, hovered)
  }, [scrollY, hovered, paint])

  return (
    <nav
      ref={rootRef}
      className="benji-who"
      aria-label="Zhongquan Cheng"
      data-drawn="false"
      data-dim="false"
      data-folded="false"
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setHovered(true)
      }}
      onPointerLeave={() => setHovered(false)}
    >
      <p className="benji-who-name">
        <span className="benji-rest">Zhongquan C</span>
        <span className="benji-keep">
          <span className="benji-glyph">h</span>
          <svg
            ref={svgRef}
            aria-hidden="true"
            width={STEM.w}
            height={STEM.h}
            viewBox={`0 0 ${STEM.w} ${STEM.h}`}
            style={{ left: STEM.x, top: STEM.y }}
          >
            <rect x={-8} y={-5} width={STEM.w + 19} height={STEM.h + 10} />
            <path ref={pathRef} strokeWidth={STEM.w} />
          </svg>
        </span>
        <span className="benji-rest benji-tail">eng</span>
      </p>
      <p className="benji-who-alt benji-rest">Peter Cheng</p>
    </nav>
  )
}
