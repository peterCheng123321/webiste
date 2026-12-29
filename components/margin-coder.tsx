"use client"

import { useState, type CSSProperties } from "react"
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react"

const CHAIR_PATHS = [
  { d: "M5.2 13.8 V25.1", delay: 0 },
  { d: "M5.2 25.1 H16.4", delay: 0.04 },
  { d: "M6.9 25.1 V34", delay: 0.08 },
  { d: "M14.6 25.1 V34", delay: 0.11 },
] as const

const DESK_PATHS = [
  { d: "M25.4 21.9 H47.4", delay: 0.14 },
  { d: "M27.6 21.9 V34", delay: 0.18 },
  { d: "M45.4 21.9 V34", delay: 0.21 },
] as const

const LAPTOP_PATHS = [
  { d: "M30.2 21.15 H39.6", delay: 0.37 },
  { d: "M38.9 21.05 L41.8 12.6", delay: 0.43 },
] as const

const DRAW_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]
const TYPING_CYCLE = 2.8

const FAR_UPPER_ARM_KEYFRAMES = [0, -0.2, 0.32, -0.25, 0.3, 0, 0.24, 0]
const FAR_UPPER_ARM_TIMES = [0, 0.08, 0.22, 0.36, 0.5, 0.64, 0.81, 1]

const FAR_FOREARM_KEYFRAMES = [
  0, -0.5, 2.2, -0.8, 2.0, -0.7, 2.3, -0.8, 1.9, -0.4, 0, 0, 2.0, -0.5, 0, 0,
]
const FAR_FOREARM_TIMES = [
  0, 0.08, 0.14, 0.2, 0.26, 0.32, 0.38, 0.44, 0.5, 0.56, 0.62, 0.74, 0.81,
  0.87, 0.93, 1,
]

const NEAR_UPPER_ARM_KEYFRAMES = [0, 0.32, -0.22, 0.35, -0.18, 0, 0.25, 0]
const NEAR_UPPER_ARM_TIMES = [0, 0.12, 0.28, 0.56, 0.66, 0.72, 0.82, 1]

const NEAR_FOREARM_KEYFRAMES = [
  0, -0.5, 2.1, -0.8, 1.9, -0.9, 2.2, -0.7, 2.0, -0.6, 2.5, -0.3, 0, 1.8,
  -0.5, 1.7, 0, 0,
]
const NEAR_FOREARM_TIMES = [
  0, 0.04, 0.08, 0.14, 0.2, 0.26, 0.32, 0.38, 0.44, 0.5, 0.56, 0.62, 0.71,
  0.75, 0.81, 0.86, 0.92, 1,
]

const HEAD_NOD_KEYFRAMES = [0, 0.5, 0, 0.8, -0.4, 0, 0]
const HEAD_NOD_TIMES = [0, 0.24, 0.48, 0.57, 0.69, 0.88, 1]

const FOOT_KEYFRAMES = [0, -5, 0, 0]
const FOOT_TIMES = [0, 0.22, 0.44, 1]

function buildKeyTapTrack(beats: readonly number[], peakOpacity: number) {
  const times: number[] = [0]
  const opacity: number[] = [0]
  const y: number[] = [0]

  for (const beat of beats) {
    times.push(beat - 0.02, beat, beat + 0.03)
    opacity.push(0, peakOpacity, 0)
    y.push(0, 0.22, 0)
  }

  times.push(1)
  opacity.push(0)
  y.push(0)

  return { times, opacity, y }
}

const KEY_MICRO_TAPS = [
  {
    id: "near-key",
    d: "M30.8 20.85 H31.8",
    origin: "31.3px 20.85px",
    track: buildKeyTapTrack([0.08, 0.2, 0.32, 0.44, 0.56, 0.75, 0.86], 0.48),
  },
  {
    id: "far-key",
    d: "M33.0 20.85 H34.1",
    origin: "33.55px 20.85px",
    track: buildKeyTapTrack([0.14, 0.26, 0.38, 0.5, 0.81], 0.38),
  },
] as const

interface ScreenCodeLine {
  id: string
  d: string
  origin: string
  times: number[]
  pathLength: number[]
  opacity: number[]
}

const SCREEN_CODE_LINES: ScreenCodeLine[] = [
  {
    id: "line-1",
    d: "M38.5 14.5 H39.7",
    origin: "38.5px 14.5px",
    times: [0, 0.07, 0.09, 0.27, 0.9, 0.95, 1],
    pathLength: [0, 0, 0.15, 1, 1, 0, 0],
    opacity: [0, 0, 1, 1, 1, 0, 0],
  },
  {
    id: "line-2",
    d: "M37.9 16.3 H39.5",
    origin: "37.9px 16.3px",
    times: [0, 0.31, 0.33, 0.53, 0.9, 0.95, 1],
    pathLength: [0, 0, 0.12, 1, 1, 0, 0],
    opacity: [0, 0, 1, 1, 1, 0, 0],
  },
  {
    id: "line-3",
    d: "M37.4 18.1 H38.6",
    origin: "37.4px 18.1px",
    times: [0, 0.73, 0.75, 0.87, 0.91, 0.96, 1],
    pathLength: [0, 0, 0.15, 1, 1, 0, 0],
    opacity: [0, 0, 1, 1, 1, 0, 0],
  },
]

function svgPivot(origin: string): CSSProperties {
  return { transformBox: "view-box", transformOrigin: origin }
}

function drawTransition(delay: number, reduceMotion: boolean) {
  if (reduceMotion) {
    return { duration: 0 }
  }
  return {
    pathLength: { duration: 0.34, delay, ease: DRAW_EASE },
    opacity: { duration: 0.24, delay, ease: DRAW_EASE },
  }
}

function typingLoopTransition(times: readonly number[], reduceMotion: boolean) {
  if (reduceMotion) {
    return { duration: 0 }
  }
  return {
    duration: TYPING_CYCLE,
    times: [...times],
    repeat: Infinity,
    ease: "easeInOut" as const,
  }
}

export function MarginCoder() {
  const reduceMotion = useReducedMotion() ?? false
  const [isScrolled, setIsScrolled] = useState(false)

  const { scrollY } = useScroll()
  const smoothY = useSpring(scrollY, { stiffness: 180, damping: 28, mass: 0.6 })
  const scrollVelocity = useVelocity(scrollY)
  const velocityKick = useSpring(
    useTransform(scrollVelocity, [-1200, 0, 1200], [-0.9, 0, 1.3]),
    { stiffness: 150, damping: 24 }
  )

  const scrollLean = useTransform(smoothY, [0, 160], [-0.3, 3.3])
  const bodyRotate = useTransform(
    [scrollLean, velocityKick],
    (values: number[]) => (values[0] ?? 0) + (values[1] ?? 0)
  )
  const headRotate = useTransform(smoothY, [0, 160], [-0.6, 2.6])
  const armCompensate = useTransform(smoothY, [0, 160], [0.1, -1.45])

  const cursorY = useTransform(smoothY, [0, 160], [-0.45, 1.45])
  const cursorX = useTransform(smoothY, [0, 160], [0.15, -0.5])

  const coderY = useTransform(smoothY, [0, 180], [0, -8])
  const coderOpacity = useTransform(smoothY, [55, 205], [1, 0.08])
  const coderScale = useTransform(smoothY, [65, 205], [1, 0.96])

  const bubbleX = useTransform(smoothY, [24, 150], [0, 8])
  const bubbleOpacity = useTransform(smoothY, [24, 145], [1, 0])

  useMotionValueEvent(scrollY, "change", (latest) => {
    setIsScrolled(latest >= 18)
  })

  const drawInitial = reduceMotion
    ? false
    : ({ pathLength: 0, opacity: 0.2 } as const)
  const statusText = isScrolled ? "reading…" : "compiling…"

  return (
    <motion.div
      className="md-coder"
      style={
        reduceMotion
          ? undefined
          : { y: coderY, opacity: coderOpacity, scale: coderScale }
      }
    >
      <svg width="62" height="41.4" viewBox="0 0 54 36" aria-hidden="true">
        <g
          fill="none"
          stroke="#161513"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <g strokeWidth="0.66" strokeOpacity="0.46">
            {CHAIR_PATHS.map((stroke) => (
              <motion.path
                key={stroke.d}
                d={stroke.d}
                style={svgPivot("10.8px 23.9px")}
                initial={drawInitial}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={drawTransition(stroke.delay, reduceMotion)}
              />
            ))}
          </g>

          <g strokeWidth="0.78" strokeOpacity="0.68">
            <motion.path
              d="M11.6 24.6 H20.5"
              style={svgPivot("16.05px 24.6px")}
              initial={drawInitial}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={drawTransition(0.22, reduceMotion)}
            />
            <motion.path
              d="M20.5 24.6 V33.0"
              style={svgPivot("20.5px 28.8px")}
              initial={drawInitial}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={drawTransition(0.24, reduceMotion)}
            />
            <motion.path
              d="M20.3 33.4 H23.5"
              style={svgPivot("20.5px 33.4px")}
              initial={drawInitial}
              animate={{
                pathLength: 1,
                opacity: 1,
                rotate: reduceMotion ? 0 : FOOT_KEYFRAMES,
              }}
              transition={{
                ...drawTransition(0.26, reduceMotion),
                rotate: reduceMotion
                  ? { duration: 0 }
                  : {
                      duration: 2.1,
                      times: FOOT_TIMES,
                      repeat: Infinity,
                      ease: "easeInOut",
                    },
              }}
            />

            <motion.g
              style={
                reduceMotion
                  ? svgPivot("11.6px 24.4px")
                  : { ...svgPivot("11.6px 24.4px"), rotate: bodyRotate }
              }
            >
              <motion.g
                style={svgPivot("12.7px 17px")}
                animate={reduceMotion ? { y: 0 } : { y: [0, -0.2, 0] }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { duration: 3.6, repeat: Infinity, ease: "easeInOut" }
                }
              >
                <motion.path
                  d="M12.7 11.1 C12.1 15.2 11.7 19.6 11.6 24.4"
                  style={svgPivot("11.6px 24.4px")}
                  initial={drawInitial}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={drawTransition(0.28, reduceMotion)}
                />
                <motion.g
                  style={
                    reduceMotion
                      ? svgPivot("12.7px 11.1px")
                      : { ...svgPivot("12.7px 11.1px"), rotate: headRotate }
                  }
                >
                  <motion.g
                    style={svgPivot("12.7px 11.1px")}
                    animate={
                      reduceMotion
                        ? { rotate: 0 }
                        : { rotate: HEAD_NOD_KEYFRAMES }
                    }
                    transition={typingLoopTransition(
                      HEAD_NOD_TIMES,
                      reduceMotion
                    )}
                  >
                    <motion.circle
                      cx="12.8"
                      cy="8.4"
                      r="2.7"
                      fill="#faf9f5"
                      strokeWidth="0.76"
                      style={svgPivot("12.8px 8.4px")}
                      initial={drawInitial}
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={drawTransition(0.31, reduceMotion)}
                    />
                  </motion.g>
                </motion.g>

                <motion.g
                  style={
                    reduceMotion
                      ? svgPivot("12.5px 14.7px")
                      : { ...svgPivot("12.5px 14.7px"), rotate: armCompensate }
                  }
                >
                  <motion.g
                    strokeWidth="0.68"
                    strokeOpacity="0.4"
                    style={svgPivot("12.5px 14.5px")}
                    animate={
                      reduceMotion
                        ? { rotate: 0 }
                        : { rotate: FAR_UPPER_ARM_KEYFRAMES }
                    }
                    transition={typingLoopTransition(
                      FAR_UPPER_ARM_TIMES,
                      reduceMotion
                    )}
                  >
                    <motion.path
                      d="M12.5 14.5 Q16.2 16.9 19.8 18.6"
                      style={svgPivot("12.5px 14.5px")}
                      initial={drawInitial}
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={drawTransition(0.32, reduceMotion)}
                    />
                    <motion.path
                      d="M19.8 18.6 Q26.4 19.5 33.4 20.55"
                      style={svgPivot("19.8px 18.6px")}
                      initial={drawInitial}
                      animate={{
                        pathLength: 1,
                        opacity: 1,
                        rotate: reduceMotion ? 0 : FAR_FOREARM_KEYFRAMES,
                      }}
                      transition={{
                        ...drawTransition(0.34, reduceMotion),
                        rotate: typingLoopTransition(
                          FAR_FOREARM_TIMES,
                          reduceMotion
                        ),
                      }}
                    />
                  </motion.g>

                  <motion.g
                    className="md-arm"
                    strokeWidth="0.78"
                    strokeOpacity="0.68"
                    style={svgPivot("12.5px 14.8px")}
                    animate={
                      reduceMotion
                        ? { rotate: 0 }
                        : { rotate: NEAR_UPPER_ARM_KEYFRAMES }
                    }
                    transition={typingLoopTransition(
                      NEAR_UPPER_ARM_TIMES,
                      reduceMotion
                    )}
                  >
                    <motion.path
                      d="M12.5 14.8 Q15.3 17.6 18.6 19.6"
                      style={svgPivot("12.5px 14.8px")}
                      initial={drawInitial}
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={drawTransition(0.33, reduceMotion)}
                    />
                    <motion.path
                      d="M18.6 19.6 Q24.6 20.1 31.2 20.65"
                      style={svgPivot("18.6px 19.6px")}
                      initial={drawInitial}
                      animate={{
                        pathLength: 1,
                        opacity: 1,
                        rotate: reduceMotion ? 0 : NEAR_FOREARM_KEYFRAMES,
                      }}
                      transition={{
                        ...drawTransition(0.35, reduceMotion),
                        rotate: typingLoopTransition(
                          NEAR_FOREARM_TIMES,
                          reduceMotion
                        ),
                      }}
                    />
                  </motion.g>
                </motion.g>
              </motion.g>
            </motion.g>
          </g>

          <g strokeWidth="0.66" strokeOpacity="0.46">
            {DESK_PATHS.map((stroke) => (
              <motion.path
                key={stroke.d}
                d={stroke.d}
                style={svgPivot("36.4px 27.95px")}
                initial={drawInitial}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={drawTransition(stroke.delay, reduceMotion)}
              />
            ))}
          </g>

          <g strokeWidth="0.76" strokeOpacity="0.64">
            {LAPTOP_PATHS.map((stroke) => (
              <motion.path
                key={stroke.d}
                d={stroke.d}
                style={svgPivot("36px 16.85px")}
                initial={drawInitial}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={drawTransition(stroke.delay, reduceMotion)}
              />
            ))}
          </g>

          <g strokeWidth="0.55">
            {KEY_MICRO_TAPS.map((keyTap) => (
              <motion.path
                key={keyTap.id}
                d={keyTap.d}
                style={svgPivot(keyTap.origin)}
                initial={{ opacity: 0, y: 0 }}
                animate={
                  reduceMotion
                    ? { opacity: 0, y: 0 }
                    : { opacity: keyTap.track.opacity, y: keyTap.track.y }
                }
                transition={typingLoopTransition(
                  keyTap.track.times,
                  reduceMotion
                )}
              />
            ))}
          </g>

          <g strokeWidth="0.55" strokeOpacity="0.3">
            {SCREEN_CODE_LINES.map((line) => (
              <motion.path
                key={line.id}
                d={line.d}
                style={svgPivot(line.origin)}
                initial={
                  reduceMotion
                    ? { pathLength: 1, opacity: 0.75 }
                    : { pathLength: 0, opacity: 0 }
                }
                animate={
                  reduceMotion
                    ? { pathLength: 1, opacity: 0.75 }
                    : { pathLength: line.pathLength, opacity: line.opacity }
                }
                transition={typingLoopTransition(line.times, reduceMotion)}
              />
            ))}
          </g>
        </g>

        <motion.g
          style={
            reduceMotion
              ? svgPivot("40.34px 16.175px")
              : {
                  ...svgPivot("40.34px 16.175px"),
                  x: cursorX,
                  y: cursorY,
                }
          }
        >
          <g transform="rotate(19 40.34 16.17)">
            <motion.rect
              className="md-cursor"
              x="40.05"
              y="15.2"
              width="0.58"
              height="1.95"
              rx="0.16"
              fill="#161513"
              fillOpacity="0.62"
              style={svgPivot("40.34px 16.175px")}
              animate={
                reduceMotion ? { opacity: 1 } : { opacity: [0.85, 0.15, 0.85] }
              }
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { duration: 1.05, repeat: Infinity, ease: "easeInOut" }
              }
            />
          </g>
        </motion.g>
      </svg>

      <motion.span
        className="md-bubble"
        style={
          reduceMotion ? undefined : { x: bubbleX, opacity: bubbleOpacity }
        }
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={statusText}
            className="md-bubble-text"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={
              reduceMotion
                ? { duration: 0.01 }
                : { duration: 0.22, ease: DRAW_EASE }
            }
          >
            {statusText}
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </motion.div>
  )
}
