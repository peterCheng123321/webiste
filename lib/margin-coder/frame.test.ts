import { describe, expect, it } from "vitest"
import {
  ACT_LABELS,
  DOCKED_POSES,
  FORE_ARM_LEN,
  MODE_ACT_LABELS,
  SOLE_Y,
  UPPER_ARM_LEN,
  computeCoderFrame,
  dampDockedPose,
  resolveArticleAct,
  resolveNotesIndexAct,
  scrollToProgress,
  type CoderState,
} from "./frame"

function parseQuadraticArm(path: string): {
  upperLen: number
  foreLen: number
} {
  const match = path.match(
    /^M(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?) Q(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)$/
  )
  if (!match) {
    throw new Error(`Unexpected arm SVG path: ${path}`)
  }
  const [, sx, sy, ex, ey, wx, wy] = match.map(Number)
  return {
    upperLen: Math.hypot(ex - sx, ey - sy),
    foreLen: Math.hypot(wx - ex, wy - ey),
  }
}

describe("scrollToProgress", () => {
  it("keeps turn, stand, and walk at 0 at top of page", () => {
    expect(scrollToProgress(0, true)).toEqual({ turn: 0, stand: 0, walk: 0 })
    expect(scrollToProgress(10, true)).toEqual({ turn: 0, stand: 0, walk: 0 })
  })

  it("begins turning before standing and completes turn by scrollY=95", () => {
    const turning = scrollToProgress(42, true)
    expect(turning.turn).toBeGreaterThan(0.25)
    expect(turning.turn).toBeLessThan(0.45)
    expect(turning.stand).toBe(0)
    expect(turning.walk).toBe(0)

    const fullyTurned = scrollToProgress(95, true)
    expect(fullyTurned.turn).toBe(1)
    expect(fullyTurned.stand).toBeGreaterThan(0.45)
    expect(fullyTurned.stand).toBeLessThan(0.6)
    expect(fullyTurned.walk).toBe(0)
  })

  it("completes standing by scrollY=145 and transitions walk 0->1 over 95..310 on desktop", () => {
    const standingDone = scrollToProgress(145, true)
    expect(standingDone.turn).toBe(1)
    expect(standingDone.stand).toBe(1)
    expect(standingDone.walk).toBeGreaterThan(0.05)
    expect(standingDone.walk).toBeLessThan(0.25)

    const midWalk = scrollToProgress(202.5, true)
    expect(midWalk.turn).toBe(1)
    expect(midWalk.stand).toBe(1)
    expect(midWalk.walk).toBeCloseTo(0.5, 4)

    expect(scrollToProgress(310, true)).toEqual({ turn: 1, stand: 1, walk: 1 })
    expect(scrollToProgress(600, true)).toEqual({ turn: 1, stand: 1, walk: 1 })
  })

  it("keeps walk at 0 on narrow viewports regardless of scrollY", () => {
    expect(scrollToProgress(145, false)).toEqual({ turn: 1, stand: 1, walk: 0 })
    expect(scrollToProgress(202.5, false)).toEqual({
      turn: 1,
      stand: 1,
      walk: 0,
    })
    expect(scrollToProgress(310, false)).toEqual({ turn: 1, stand: 1, walk: 0 })
    expect(scrollToProgress(900, false)).toEqual({ turn: 1, stand: 1, walk: 0 })
  })
})

describe("computeCoderFrame", () => {
  it("renders seated profile pose at scrollY=0 with notebook and ground shadow hidden", () => {
    const progress = scrollToProgress(0, true)
    const frame = computeCoderFrame(progress, 0, true)

    expect(frame.turn).toBe(0)
    expect(frame.stand).toBe(0)
    expect(frame.walk).toBe(0)
    expect(frame.chairShift).toBe(0)
    expect(frame.eyeR.opacity).toBe(0)
    expect(frame.eyeL.opacity).toBeGreaterThan(0.5)
    expect(frame.lensR.opacity).toBe(0)
    expect(frame.lensL.opacity).toBeGreaterThan(0.5)
    expect(frame.smile.opacity).toBe(0)
    expect(frame.head.cy).toBeGreaterThan(14)
    expect(frame.arms.waveHandOpacity).toBe(0)
    expect(frame.notebook.opacity).toBe(0)
    expect(frame.groundShadow.opacity).toBe(0)
    expect(frame.legs.farFootY).toBeCloseTo(SOLE_Y, 4)
    expect(frame.legs.nearFootY).toBeCloseTo(SOLE_Y, 4)
  })

  it("keeps arms calm when standing on desktop before walking and waves on mobile", () => {
    const desktopStanding = computeCoderFrame(
      { turn: 1, stand: 1, walk: 0, isDesktop: true },
      0.5,
      false
    )

    expect(desktopStanding.turn).toBe(1)
    expect(desktopStanding.stand).toBe(1)
    expect(desktopStanding.walk).toBe(0)
    expect(desktopStanding.head.cy).toBeLessThan(10.5)
    expect(desktopStanding.head.cy).toBeGreaterThan(7.5)
    expect(desktopStanding.eyeL.opacity).toBeGreaterThan(0.9)
    expect(desktopStanding.eyeR.opacity).toBeGreaterThan(0.9)
    expect(desktopStanding.lensL.opacity).toBeGreaterThan(0.9)
    expect(desktopStanding.lensR.opacity).toBeGreaterThan(0.9)
    expect(desktopStanding.bridge.opacity).toBeGreaterThan(0.9)
    expect(desktopStanding.smile.opacity).toBeGreaterThan(0.5)
    expect(desktopStanding.chairShift).toBeLessThanOrEqual(-2.5)
    expect(desktopStanding.legs.farFootY).toBeCloseTo(SOLE_Y, 2)
    expect(desktopStanding.legs.nearFootY).toBeCloseTo(SOLE_Y, 2)
    expect(desktopStanding.arms.waveHandOpacity).toBe(0)
    expect(desktopStanding.arms.nearHand.y).toBeGreaterThan(24)
    expect(desktopStanding.groundShadow.opacity).toBe(0)

    const mobileStanding = computeCoderFrame(
      { turn: 1, stand: 1, walk: 0, isDesktop: false },
      0.5,
      false
    )
    expect(mobileStanding.arms.waveHandOpacity).toBeGreaterThan(0.8)
    expect(mobileStanding.arms.nearHand.y).toBeLessThan(17)
  })

  it("produces stride, vertical bounce, and left-facing head mid-walk (walk=0.5)", () => {
    const frame = computeCoderFrame(
      { turn: 1, stand: 1, walk: 0.5, act: "guide" },
      1.0,
      false
    )

    expect(Math.abs(frame.walkStride)).toBeGreaterThan(0.5)
    expect(Math.abs(frame.walkBounce)).toBeGreaterThan(0.45)
    expect(frame.theta).toBeLessThan(0)
    expect(frame.notebook.opacity).toBe(0)
    expect(frame.legs.nearFootY).toBeLessThan(SOLE_Y - 0.5)
  })

  it("keeps arm bone lengths strictly constant across every pose and transition", () => {
    const cases: Array<{ label: string; state: CoderState; time: number }> = [
      { label: "desk", state: { turn: 0, stand: 0, walk: 0 }, time: 0.35 },
      {
        label: "desk-to-stand",
        state: { turn: 0.7, stand: 0.5, walk: 0, isDesktop: true },
        time: 0.5,
      },
      {
        label: "stand-desktop",
        state: { turn: 1, stand: 1, walk: 0, isDesktop: true },
        time: 0.5,
      },
      {
        label: "stand-mobile",
        state: { turn: 1, stand: 1, walk: 0, isDesktop: false },
        time: 0.4,
      },
      {
        label: "walk",
        state: { turn: 1, stand: 1, walk: 0.5, act: "guide" },
        time: 1.0,
      },
      {
        label: "guide",
        state: { turn: 1, stand: 1, walk: 1, act: "guide" },
        time: 0.5,
      },
      {
        label: "think",
        state: { turn: 1, stand: 1, walk: 1, act: "think" },
        time: 0.5,
      },
      {
        label: "read",
        state: { turn: 1, stand: 1, walk: 1, act: "read" },
        time: 0.5,
      },
      {
        label: "relax",
        state: { turn: 1, stand: 1, walk: 1, act: "relax" },
        time: 0.5,
      },
      {
        label: "farewell",
        state: { turn: 1, stand: 1, walk: 1, act: "farewell" },
        time: 0.4,
      },
      {
        label: "think-to-read",
        state: {
          turn: 1,
          stand: 1,
          walk: 1,
          dockedPose: dampDockedPose(DOCKED_POSES.think, DOCKED_POSES.read, 0.5),
        },
        time: 0.5,
      },
    ]

    for (const { label, state, time } of cases) {
      const frame = computeCoderFrame(state, time, false)
      const near = parseQuadraticArm(frame.arms.nearArmPath)
      const far = parseQuadraticArm(frame.arms.farArmPath)

      expect(Math.abs(near.upperLen - UPPER_ARM_LEN), `${label} near upper`).toBeLessThanOrEqual(0.25)
      expect(Math.abs(near.foreLen - FORE_ARM_LEN), `${label} near fore`).toBeLessThanOrEqual(0.25)
      expect(Math.abs(far.upperLen - UPPER_ARM_LEN), `${label} far upper`).toBeLessThanOrEqual(0.25)
      expect(Math.abs(far.foreLen - FORE_ARM_LEN), `${label} far fore`).toBeLessThanOrEqual(0.25)
    }
  })

  it("keeps near leg to the left of far leg without crossing throughout stand 0 -> 0.5 -> 1", () => {
    for (const stand of [0, 0.25, 0.5, 0.75, 1]) {
      const frame = computeCoderFrame(
        { turn: stand, stand, walk: 0, isDesktop: true },
        0,
        true
      )
      expect(frame.legs.nearAnkle.x).toBeLessThan(frame.legs.farAnkle.x)
    }
  })

  it("renders distinct docked acts with grounded shadow and act-specific props/poses", () => {
    const guide = computeCoderFrame(
      { turn: 1, stand: 1, walk: 1, act: "guide" },
      0.5,
      true
    )
    expect(guide.theta).toBeGreaterThan(0.4)
    expect(guide.arms.farHand.x).toBeGreaterThan(28)
    expect(guide.notebook.opacity).toBe(0)
    expect(guide.groundShadow.opacity).toBeGreaterThan(0.15)

    const think = computeCoderFrame(
      { turn: 1, stand: 1, walk: 1, act: "think" },
      0.5,
      true
    )
    expect(think.theta).toBeGreaterThan(0.3)
    expect(think.arms.farHand.y).toBeLessThan(15.5)
    expect(think.arms.farHand.x).toBeLessThan(23.5)
    expect(think.arms.nearHand.x).toBeGreaterThan(19)
    expect(think.groundShadow.opacity).toBeGreaterThan(0.15)

    const read = computeCoderFrame(
      { turn: 1, stand: 1, walk: 1, act: "read" },
      0.5,
      true
    )
    expect(read.notebook.opacity).toBeGreaterThan(0.9)
    expect(read.eyeL.cy).toBeGreaterThan(read.lensL.cy + 0.25)
    expect(read.arms.nearHand.x).toBeLessThan(17.5)
    expect(read.arms.farHand.x).toBeGreaterThan(22.5)
    expect(read.groundShadow.opacity).toBeGreaterThan(0.15)

    const relax = computeCoderFrame(
      { turn: 1, stand: 1, walk: 1, act: "relax" },
      0.5,
      true
    )
    expect(relax.notebook.opacity).toBe(0)
    expect(relax.arms.nearHand.x).toBeGreaterThan(16)
    expect(relax.arms.nearHand.x).toBeLessThan(20)
    expect(relax.arms.nearHand.y).toBeGreaterThan(22.5)
    expect(relax.arms.nearHand.y).toBeLessThan(26)
    expect(relax.groundShadow.opacity).toBeGreaterThan(0.15)

    const farewell = computeCoderFrame(
      { turn: 1, stand: 1, walk: 1, act: "farewell" },
      0.5,
      false
    )
    expect(farewell.theta).toBeCloseTo(0, 4)
    expect(farewell.eyeL.opacity).toBeGreaterThan(0.9)
    expect(farewell.eyeR.opacity).toBeGreaterThan(0.9)
    expect(farewell.smile.opacity).toBeGreaterThan(0.5)
    expect(farewell.arms.waveHandOpacity).toBeGreaterThan(0.8)
    expect(farewell.notebook.opacity).toBe(0)
    expect(farewell.groundShadow.opacity).toBeGreaterThan(0.15)
  })

  it("exports expected docked whisper labels and damps smoothly between acts", () => {
    expect(ACT_LABELS).toEqual({
      guide: "work & research.",
      think: "things i built.",
      read: "field notes.",
      relax: "always learning.",
      farewell: "say hi.",
    })

    const blended = dampDockedPose(DOCKED_POSES.guide, DOCKED_POSES.read, 0.5)
    expect(blended.notebookOpacity).toBeCloseTo(0.5, 4)
    expect(blended.theta).toBeCloseTo(
      (DOCKED_POSES.guide.theta + DOCKED_POSES.read.theta) * 0.5,
      4
    )
    expect(blended.nearArm.upper).toBeCloseTo(
      (DOCKED_POSES.guide.nearArm.upper + DOCKED_POSES.read.nearArm.upper) * 0.5,
      4
    )
    expect(blended.farArm.bend).toBeCloseTo(
      (DOCKED_POSES.guide.farArm.bend + DOCKED_POSES.read.farArm.bend) * 0.5,
      4
    )
  })

  it("is strictly time-invariant when reduceMotion is true", () => {
    const a = computeCoderFrame({ turn: 0, stand: 0, walk: 0 }, 0, true)
    const b = computeCoderFrame({ turn: 0, stand: 0, walk: 0 }, 5.2, true)
    expect(a).toEqual(b)

    const c = computeCoderFrame(
      { turn: 1, stand: 1, walk: 1, act: "farewell" },
      0,
      true
    )
    const d = computeCoderFrame(
      { turn: 1, stand: 1, walk: 1, act: "farewell" },
      3.24,
      true
    )
    expect(c).toEqual(d)
  })

  it("animates wave oscillation and periodic eye blink when motion is enabled", () => {
    const waveA = computeCoderFrame(
      { turn: 1, stand: 1, walk: 1, act: "farewell" },
      0.2,
      false
    )
    const waveB = computeCoderFrame(
      { turn: 1, stand: 1, walk: 1, act: "farewell" },
      0.65,
      false
    )
    expect(waveA.arms.nearArmPath).not.toBe(waveB.arms.nearArmPath)

    const openEye = computeCoderFrame(
      { turn: 1, stand: 1, walk: 0 },
      1.0,
      false
    )
    const blinkingEye = computeCoderFrame(
      { turn: 1, stand: 1, walk: 0 },
      3.235,
      false
    )
    expect(blinkingEye.eyeL.ry).toBeLessThan(openEye.eyeL.ry * 0.4)
  })
})

describe("MODE_ACT_LABELS", () => {
  it("provides mode-specific docked whisper labels while preserving home labels", () => {
    expect(MODE_ACT_LABELS.home).toEqual(ACT_LABELS)
    expect(MODE_ACT_LABELS["notes-index"]).toEqual({
      guide: "field notes.",
      think: "filtering…",
      read: "field notes.",
      relax: "notes archive.",
      farewell: "say hi.",
    })
    expect(MODE_ACT_LABELS.article).toEqual({
      guide: "let's read.",
      think: "checking code.",
      read: "reading…",
      relax: "worth noting.",
      farewell: "thanks for reading.",
    })
  })
})

describe("resolveArticleAct", () => {
  it("returns guide near the top of the article", () => {
    expect(
      resolveArticleAct({
        scrollY: 0,
        maxScroll: 1200,
        footerVisible: false,
        hasCodeInView: false,
        hasQuoteInView: false,
      })
    ).toBe("guide")

    expect(
      resolveArticleAct({
        scrollY: 99,
        maxScroll: 1200,
        footerVisible: false,
        hasCodeInView: true,
        hasQuoteInView: true,
      })
    ).toBe("guide")
  })

  it("returns read for body prose with neither code nor quote in view", () => {
    expect(
      resolveArticleAct({
        scrollY: 320,
        maxScroll: 1200,
        footerVisible: false,
        hasCodeInView: false,
        hasQuoteInView: false,
      })
    ).toBe("read")
  })

  it("returns think when a code block is in view and takes precedence over blockquotes", () => {
    expect(
      resolveArticleAct({
        scrollY: 420,
        maxScroll: 1200,
        footerVisible: false,
        hasCodeInView: true,
        hasQuoteInView: false,
      })
    ).toBe("think")

    expect(
      resolveArticleAct({
        scrollY: 420,
        maxScroll: 1200,
        footerVisible: false,
        hasCodeInView: true,
        hasQuoteInView: true,
      })
    ).toBe("think")
  })

  it("returns relax when a blockquote is in view without code", () => {
    expect(
      resolveArticleAct({
        scrollY: 500,
        maxScroll: 1200,
        footerVisible: false,
        hasCodeInView: false,
        hasQuoteInView: true,
      })
    ).toBe("relax")
  })

  it("returns farewell when footer is visible or scroll is near the bottom", () => {
    expect(
      resolveArticleAct({
        scrollY: 50,
        maxScroll: 1200,
        footerVisible: true,
        hasCodeInView: false,
        hasQuoteInView: false,
      })
    ).toBe("farewell")

    expect(
      resolveArticleAct({
        scrollY: 1120,
        maxScroll: 1200,
        footerVisible: false,
        hasCodeInView: true,
        hasQuoteInView: false,
      })
    ).toBe("farewell")

    expect(
      resolveArticleAct({
        scrollY: 40,
        maxScroll: 60,
        footerVisible: false,
        hasCodeInView: false,
        hasQuoteInView: false,
      })
    ).toBe("guide")
  })
})

describe("resolveNotesIndexAct", () => {
  it("returns read on normal scroll and short pages", () => {
    expect(
      resolveNotesIndexAct({
        scrollY: 0,
        maxScroll: 400,
        footerNearBottom: false,
      })
    ).toBe("read")

    expect(
      resolveNotesIndexAct({
        scrollY: 20,
        maxScroll: 40,
        footerNearBottom: true,
      })
    ).toBe("read")
  })

  it("returns farewell when footer is near bottom or scroll reaches bottom on scrollable pages", () => {
    expect(
      resolveNotesIndexAct({
        scrollY: 180,
        maxScroll: 400,
        footerNearBottom: true,
      })
    ).toBe("farewell")

    expect(
      resolveNotesIndexAct({
        scrollY: 352,
        maxScroll: 400,
        footerNearBottom: false,
      })
    ).toBe("farewell")
  })
})
