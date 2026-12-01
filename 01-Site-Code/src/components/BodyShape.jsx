import { useId } from 'react'

// Front-view body silhouettes for the Style Edit's body type step.
// Drawn from average adult body breadths (roughly 1 unit = 1 cm), not hand-placed lines:
// - height: all figures stand on one floor, so Petite, Short, Tall and Big & Tall really differ in height;
// - half-widths across the neck, shoulders (at the deltoids), bust or chest, waist and hips;
// - each leg's full width at mid-thigh, knee, calf and ankle (legs are drawn as two limbs that meet at the thigh);
// - upper-arm half-width. A head is about 1/7.5 of height.
// What changes between types is the relationship that defines them: straight (shoulders, waist and hips close),
// curvy (much narrower waist than bust and hips), athletic (broad shoulders, slim hips), and so on.
// They are starting points, not measurements of anyone.

const FLOOR = 197
const CX = 60

// Where each landmark sits, as a share of height from the top of the head.
const LEVELS = {
  Women: { shoulder: 0.183, armpit: 0.235, bust: 0.275, underbust: 0.31, waist: 0.38, highHip: 0.44, hip: 0.5, crotch: 0.51, thigh: 0.6, knee: 0.715, calf: 0.8, ankle: 0.95 },
  Men: { shoulder: 0.183, armpit: 0.235, bust: 0.27, underbust: 0.31, waist: 0.395, highHip: 0.45, hip: 0.49, crotch: 0.505, thigh: 0.6, knee: 0.715, calf: 0.8, ankle: 0.95 },
}

const women = {
  Straight: { h: 168, neck: 5.2, shoulder: 19, bust: 15, waist: 14.4, hip: 16.4, thigh: 15, knee: 10, calf: 10.6, ankle: 6.2, arm: 4.3 },
  Curvy: { h: 168, neck: 5.2, shoulder: 19.4, bust: 17.2, waist: 11.6, hip: 19.2, thigh: 17, knee: 10.6, calf: 11, ankle: 6.2, arm: 4.5 },
  Athletic: { h: 170, neck: 5.6, shoulder: 21.2, bust: 15.6, waist: 13.2, hip: 15.8, thigh: 15.4, knee: 10.6, calf: 12, ankle: 6.6, arm: 5 },
  Petite: { h: 152, neck: 4.8, shoulder: 17.4, bust: 14, waist: 11.6, hip: 15.6, thigh: 13.8, knee: 9.2, calf: 9.8, ankle: 5.8, arm: 4 },
  Tall: { h: 184, neck: 5.4, shoulder: 20, bust: 15.6, waist: 12.8, hip: 17.4, thigh: 15.6, knee: 10.4, calf: 11, ankle: 6.4, arm: 4.5 },
  Plus: { h: 166, neck: 6.6, shoulder: 23.4, bust: 22.4, waist: 20.6, hip: 25.4, thigh: 21.6, knee: 14, calf: 14.4, ankle: 7.8, arm: 6.8 },
}

const men = {
  Slim: { h: 178, neck: 5.8, shoulder: 20.6, bust: 15.6, waist: 13.4, hip: 14.8, thigh: 13, knee: 10, calf: 10.6, ankle: 6.6, arm: 4.4 },
  Balanced: { h: 178, neck: 6.4, shoulder: 23, bust: 17.6, waist: 15.4, hip: 16.2, thigh: 14.4, knee: 10.8, calf: 11.4, ankle: 7, arm: 5.2 },
  Athletic: { h: 180, neck: 7.2, shoulder: 26, bust: 21, waist: 14.4, hip: 15.6, thigh: 15.6, knee: 11.2, calf: 12.6, ankle: 7.2, arm: 6.2 },
  Broad: { h: 178, neck: 7.6, shoulder: 26.4, bust: 22.4, waist: 19.4, hip: 18, thigh: 16, knee: 12.2, calf: 13, ankle: 7.6, arm: 6.6 },
  'Big & Tall': { h: 192, neck: 7.8, shoulder: 27.2, bust: 25, waist: 25.4, hip: 21.6, thigh: 17.6, knee: 13.8, calf: 14, ankle: 8, arm: 7.2 },
  Short: { h: 158, neck: 6, shoulder: 21, bust: 16.6, waist: 14.4, hip: 15.4, thigh: 13.6, knee: 10.2, calf: 10.8, ankle: 6.6, arm: 4.8 },
}
// The shop's men's list says "Regular" in one place; it is the same proportion as Balanced.
men.Regular = men.Balanced

const fmt = (n) => Math.round(n * 10) / 10
const pt = ([x, y]) => `${fmt(x)} ${fmt(y)}`

// A smooth curve through points (Catmull-Rom as cubic Béziers), continuing from the first point.
function through(points) {
  let d = ''
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] || points[i]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[i + 2] || p2
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${pt(c1)} ${pt(c2)} ${pt(p2)}`
  }
  return d
}

function figurePaths(f, L, isWomen) {
  const top = FLOOR - f.h
  const y = (share) => top + share * f.h
  const headH = f.h / 7.5
  const X = (side, dx) => CX + side * dx

  // Legs: each has a centre line and a width; thighs meet in the middle, knees nearly touch, and the feet sit a
  // little apart, as when standing naturally.
  const kneeC = f.knee / 2 + 1.1
  const calfC = kneeC + 0.5
  const ankleC = kneeC + 0.6
  const footHalf = f.ankle * 0.62

  // The outside of one side, from under the jaw to the outer edge of the foot.
  const outer = (side) => [
    [X(side, f.neck * 0.92), top + headH * 0.86],
    [X(side, f.neck), y(L.shoulder - 0.03)],
    [X(side, f.neck + (f.shoulder - f.neck) * 0.45), y(L.shoulder - 0.012)],
    [X(side, f.shoulder - f.arm * 0.7), y(L.shoulder)],
    [X(side, f.bust + 0.6), y(L.armpit)],
    [X(side, f.bust), y(L.bust)],
    [X(side, f.bust - (f.bust - f.waist) * 0.35), y(L.underbust)],
    [X(side, f.waist), y(L.waist)],
    [X(side, f.waist + (f.hip - f.waist) * 0.72), y(L.highHip)],
    [X(side, f.hip), y(L.hip)],
    [X(side, (f.hip + f.thigh) / 2), y((L.hip + L.thigh) / 2)],
    [X(side, f.thigh), y(L.thigh)],
    [X(side, kneeC + f.knee / 2), y(L.knee)],
    [X(side, calfC + f.calf / 2), y(L.calf)],
    [X(side, ankleC + f.ankle / 2), y(L.ankle)],
    [X(side, ankleC + footHalf), FLOOR - 1.2],
  ]
  // The inside of one leg, from the inner edge of the foot up to the crotch.
  const inner = (side) => [
    [X(side, ankleC - footHalf * 0.8), FLOOR - 1],
    [X(side, ankleC - f.ankle / 2), y(L.ankle)],
    [X(side, Math.max(0.6, calfC - f.calf / 2)), y(L.calf)],
    [X(side, Math.max(0.5, kneeC - f.knee / 2)), y(L.knee)],
    [X(side, 0.9), y(L.thigh)],
    [X(side, 0.35), y(L.crotch + 0.03)],
    [CX, y(L.crotch)],
  ]

  const left = outer(-1)
  const leftInner = inner(-1)
  const rightInner = inner(1).reverse()
  const right = outer(1).reverse()
  const footLeft = ` Q${pt([X(-1, ankleC + footHalf * 1.05), FLOOR + 0.6])} ${pt([X(-1, ankleC), FLOOR + 0.4])} T${pt(leftInner[0])}`
  const footRight = ` Q${pt([X(1, ankleC - footHalf * 1.0), FLOOR + 0.6])} ${pt([X(1, ankleC), FLOOR + 0.4])} T${pt(right[0])}`
  const body = `M${pt(left[0])}${through(left)}${footLeft}${through(leftInner)}${through(rightInner)}${footRight}${through(right)} Z`

  // Arms hang from the shoulder joint, past the waist and hips, to hands at mid-thigh.
  const arm = (side) => {
    const wristHalf = f.arm * 0.56
    const handHalf = f.arm * 0.72
    const sCx = f.shoulder - f.arm
    // Arms rest against the sides: the elbow just clears the waist and the wrist touches the hip (kept visible, since the hip line defines several types).
    // On a fuller middle the arms rest against it rather than being pushed out (capped near the shoulder line).
    // Wider hips lift the elbow outward too, so the forearm doesn't kink out at the wrist.
    const wristBase = f.hip + wristHalf + 0.2
    const eCx = Math.max(sCx + 0.5, Math.min(f.waist + f.arm * 0.85 + 1.2, f.shoulder - f.arm * 0.6 + 2.5), wristBase - f.arm * 0.5)
    const wCx = Math.max(eCx + 0.6, wristBase)
    const yS = y(L.shoulder) + f.arm * 0.2
    const yE = y(0.385)
    const yW = y(0.485)
    const yH = y(0.585)
    const outerEdge = [
      [X(side, f.shoulder - f.arm * 0.7), y(L.shoulder) - 0.6],
      [X(side, f.shoulder), yS + f.arm * 0.45],
      [X(side, sCx + f.arm * 0.92 + (eCx - sCx) * 0.45), y(0.29)],
      [X(side, eCx + f.arm * 0.82), yE],
      [X(side, wCx + wristHalf), yW],
      [X(side, wCx + handHalf), yW + (yH - yW) * 0.45],
      [X(side, wCx + handHalf * 0.4), yH],
    ]
    const innerEdge = [
      [X(side, wCx - handHalf * 0.55), yH - 0.6],
      [X(side, wCx - handHalf * 0.95), yW + (yH - yW) * 0.4],
      [X(side, wCx - wristHalf), yW],
      [X(side, eCx - f.arm * 0.78), yE],
      [X(side, sCx - f.arm * 0.7), y(L.armpit + 0.01)],
      [X(side, sCx - f.arm * 0.6), y(L.armpit - 0.02)],
    ]
    return `M${pt(outerEdge[0])}${through(outerEdge)} Q${pt([X(side, wCx), yH + 1.6])} ${pt(innerEdge[0])}${through(innerEdge)} Z`
  }

  // An egg-shaped head (wider at the cranium, narrower at the jaw).
  const rx = headH * 0.34
  const head = `M${pt([CX, top])} C${pt([CX + rx * 1.32, top])} ${pt([CX + rx * 1.12, top + headH * 0.66])} ${pt([CX + rx * 0.5, top + headH * 0.93])} Q${pt([CX, top + headH * 1.04])} ${pt([CX - rx * 0.5, top + headH * 0.93])} C${pt([CX - rx * 1.12, top + headH * 0.66])} ${pt([CX - rx * 1.32, top])} ${pt([CX, top])} Z`

  // A few light anatomy lines: collarbones, bust or chest, and navel.
  const yC = y(L.shoulder - 0.004)
  const details = [
    `M${pt([CX - f.neck * 0.5, yC])} Q${pt([CX - f.shoulder * 0.42, yC - 1.4])} ${pt([CX - f.shoulder * 0.72, yC - 0.4])}`,
    `M${pt([CX + f.neck * 0.5, yC])} Q${pt([CX + f.shoulder * 0.42, yC - 1.4])} ${pt([CX + f.shoulder * 0.72, yC - 0.4])}`,
    isWomen
      ? `M${pt([CX - f.bust * 0.85, y(L.bust)])} Q${pt([CX - f.bust * 0.45, y(L.underbust + 0.012)])} ${pt([CX - 1.2, y(L.bust + 0.01)])} M${pt([CX + f.bust * 0.85, y(L.bust)])} Q${pt([CX + f.bust * 0.45, y(L.underbust + 0.012)])} ${pt([CX + 1.2, y(L.bust + 0.01)])}`
      : `M${pt([CX - f.bust * 0.72, y(L.bust + 0.018)])} Q${pt([CX - f.bust * 0.42, y(L.bust + 0.042)])} ${pt([CX - 1.4, y(L.bust + 0.03)])} M${pt([CX + f.bust * 0.72, y(L.bust + 0.018)])} Q${pt([CX + f.bust * 0.42, y(L.bust + 0.042)])} ${pt([CX + 1.4, y(L.bust + 0.03)])}`,
    `M${pt([CX, y(L.waist + 0.02) - 0.6])} v1.2`,
  ]

  return { body, arms: [arm(-1), arm(1)], head, details }
}

export default function BodyShape({ type, gender }) {
  // If the collection isn't known (for example after a page reload), go by which list the type belongs to.
  const isWomen = gender === 'Women' || (gender !== 'Men' && Object.hasOwn(women, type) && !Object.hasOwn(men, type))
  const set = isWomen ? women : men
  const figure = set[type] ?? (isWomen ? women.Straight : men.Balanced)
  const { body, arms, head, details } = figurePaths(figure, LEVELS[isWomen ? 'Women' : 'Men'], isWomen)
  // The arms and head sit in front of the body: the mask hides the body's outline wherever they cover it.
  const maskId = `arms-${useId().replace(/:/g, '')}`

  return (
    <svg viewBox="0 0 120 200" className="h-44 w-[6.6rem]" role="img" aria-label={`${type} body proportion illustration${isWomen ? '' : ' (men)'}`}>
      <line x1="16" x2="104" y1={FLOOR + 1} y2={FLOOR + 1} stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="200">
          <rect width="120" height="200" fill="white" />
          {arms.map((d) => <path key={d} d={d} fill="black" stroke="black" strokeWidth="0.8" />)}
          <path d={head} fill="black" stroke="black" strokeWidth="0.8" />
        </mask>
      </defs>
      <g fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round">
        <g mask={`url(#${maskId})`}>
          <path d={body} />
          <path d={details.join(' ')} fill="none" strokeWidth="0.8" strokeOpacity="0.55" />
        </g>
        {arms.map((d) => <path key={d} d={d} />)}
        <path d={head} />
      </g>
    </svg>
  )
}
