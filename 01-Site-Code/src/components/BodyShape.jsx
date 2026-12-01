import { useId } from 'react'

// Front-view body silhouettes for the Style Edit's body type step.
// Each figure is drawn from a few real proportions instead of hand-placed lines: overall height (figures share
// one floor, so Petite, Short, Tall and Big & Tall really are shorter or taller), and half-widths at the neck,
// shoulders, bust or chest, waist, hips, thighs, knees, calves and ankles. A head is about 1/7.5 of height,
// as in a fashion croquis. They are starting points, not measurements of anyone.

const FLOOR = 196
const CX = 60

// Where each landmark sits, as a share of height from the top of the head.
const LEVELS = {
  Women: { chin: 0.125, neck: 0.155, trap: 0.172, shoulder: 0.19, underarm: 0.245, bust: 0.285, waist: 0.385, highHip: 0.45, hip: 0.51, crotch: 0.525, thigh: 0.6, knee: 0.73, calf: 0.81, ankle: 0.955 },
  Men: { chin: 0.125, neck: 0.158, trap: 0.172, shoulder: 0.19, underarm: 0.245, bust: 0.275, waist: 0.4, highHip: 0.46, hip: 0.505, crotch: 0.52, thigh: 0.6, knee: 0.73, calf: 0.81, ankle: 0.955 },
}

// h: height; neck, shoulder, bust, waist, hip, thigh, knee, calf, ankle: half-widths; arm: upper-arm half-width.
const women = {
  Straight: { h: 176, neck: 4.2, shoulder: 16, bust: 14.2, waist: 12.8, hip: 14.8, thigh: 13.2, knee: 9.6, calf: 9.4, ankle: 6.4, arm: 3.4 },
  Curvy: { h: 176, neck: 4.2, shoulder: 16.2, bust: 16.4, waist: 10.4, hip: 17.6, thigh: 15.4, knee: 10.2, calf: 9.8, ankle: 6.4, arm: 3.6 },
  Athletic: { h: 178, neck: 4.6, shoulder: 18.4, bust: 15.2, waist: 12.2, hip: 14.4, thigh: 13.6, knee: 9.8, calf: 10.2, ankle: 6.6, arm: 3.9 },
  Petite: { h: 150, neck: 3.8, shoulder: 14.2, bust: 13, waist: 10, hip: 14, thigh: 12.4, knee: 8.8, calf: 8.6, ankle: 5.8, arm: 3.1 },
  Tall: { h: 192, neck: 4.3, shoulder: 16.4, bust: 14.6, waist: 11.2, hip: 15.6, thigh: 13.8, knee: 9.8, calf: 9.6, ankle: 6.4, arm: 3.5 },
  Plus: { h: 174, neck: 5.4, shoulder: 19, bust: 20.4, waist: 18, hip: 22, thigh: 20.8, knee: 13.8, calf: 12.6, ankle: 7.6, arm: 5.2 },
}

const men = {
  Slim: { h: 182, neck: 4.6, shoulder: 17.4, bust: 14.4, waist: 12, hip: 13.6, thigh: 12.6, knee: 9.4, calf: 9.2, ankle: 6.4, arm: 3.5 },
  Balanced: { h: 182, neck: 5, shoulder: 19.4, bust: 16.6, waist: 14, hip: 15, thigh: 14, knee: 10.2, calf: 10, ankle: 6.8, arm: 4.1 },
  Athletic: { h: 184, neck: 5.6, shoulder: 22.4, bust: 19, waist: 13.6, hip: 14.6, thigh: 14.6, knee: 10.4, calf: 10.8, ankle: 7, arm: 5 },
  Broad: { h: 182, neck: 6, shoulder: 23, bust: 21, waist: 17.6, hip: 17, thigh: 16, knee: 11.2, calf: 11, ankle: 7.4, arm: 5.4 },
  'Big & Tall': { h: 194, neck: 6.2, shoulder: 22.6, bust: 22.4, waist: 21.6, hip: 21, thigh: 19.2, knee: 13.2, calf: 12.4, ankle: 7.8, arm: 5.8 },
  Short: { h: 158, neck: 4.8, shoulder: 17.8, bust: 15.6, waist: 13.4, hip: 14.4, thigh: 13.4, knee: 9.8, calf: 9.6, ankle: 6.4, arm: 3.9 },
}
// The shop's men's list says "Regular" in one place; it is the same proportion as Balanced.
men.Regular = men.Balanced

const fmt = (n) => Math.round(n * 10) / 10

// A smooth curve through points (Catmull-Rom turned into cubic Béziers), starting from the first point.
function through(points) {
  let d = ''
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] || points[i]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[i + 2] || p2
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${fmt(c1[0])} ${fmt(c1[1])} ${fmt(c2[0])} ${fmt(c2[1])} ${fmt(p2[0])} ${fmt(p2[1])}`
  }
  return d
}

function figurePaths(f, levels) {
  const top = FLOOR - f.h
  const y = (share) => top + share * f.h
  const L = levels
  const headH = f.h / 7.5

  // One side of the body, from the neck down the outside to the foot, then up the inside of the leg.
  const outer = (side) => [
    [CX + side * f.neck, y(L.chin + 0.01)],
    [CX + side * f.neck, y(L.neck)],
    [CX + side * (f.neck + (f.shoulder - f.neck) * 0.55), y(L.trap)],
    [CX + side * f.shoulder, y(L.shoulder + 0.012)],
    [CX + side * (f.shoulder - f.arm * 0.9), y(L.underarm)],
    [CX + side * f.bust, y(L.bust)],
    [CX + side * f.waist, y(L.waist)],
    [CX + side * (f.waist + (f.hip - f.waist) * 0.7), y(L.highHip)],
    [CX + side * f.hip, y(L.hip)],
    [CX + side * f.thigh, y(L.thigh)],
    [CX + side * f.knee, y(L.knee)],
    [CX + side * f.calf, y(L.calf)],
    [CX + side * f.ankle, y(L.ankle)],
    [CX + side * (f.ankle + 1.2), y(0.995)],
  ]
  const legGap = Math.max(1, (f.hip - f.thigh) * 0.6 + 0.8)
  const inner = (side) => [
    [CX + side * 2.2, y(0.995)],
    [CX + side * 2.4, y(L.ankle)],
    [CX + side * (legGap + 1.2), y(L.calf)],
    [CX + side * legGap, y(L.knee)],
    [CX + side * Math.max(0.6, legGap - 1), y(L.thigh)],
    [CX, y(L.crotch)],
  ]

  const left = outer(-1)
  const right = outer(1).reverse()
  const leftInner = inner(-1)
  const rightInner = inner(1).reverse()
  const body = `M${fmt(left[0][0])} ${fmt(left[0][1])}${through(left)} L${fmt(leftInner[0][0])} ${fmt(leftInner[0][1])}${through(leftInner)}${through(rightInner)} L${fmt(right[0][0])} ${fmt(right[0][1])}${through(right)} Z`

  // Arms hang just clear of the widest point of the torso and hips, tapering to the wrist, with a simple hand.
  const arm = (side) => {
    const widest = Math.max(f.hip, f.waist + 1, f.bust - 1)
    const wristX = Math.max(widest + f.arm * 0.7 + 1.4, f.shoulder + 0.5)
    const elbowX = (f.shoulder + wristX) / 2 + 1
    const yTop = y(L.shoulder + 0.008)
    const yElbow = y(0.375)
    const yWrist = y(0.5)
    const yHand = y(0.575)
    const wrist = Math.max(1.8, f.arm * 0.5)
    const pts = [
      [CX + side * (f.shoulder - f.arm * 0.4), yTop - 0.8],
      [CX + side * (f.shoulder + f.arm * 0.55), yTop + 4],
      [CX + side * (elbowX + f.arm * 0.85), yElbow],
      [CX + side * (wristX + wrist), yWrist],
      [CX + side * (wristX + wrist * 0.8), yHand - 2],
      [CX + side * (wristX - 0.2), yHand],
      [CX + side * (wristX - wrist * 1.1), yHand - 2.5],
      [CX + side * (wristX - wrist), yWrist],
      [CX + side * (elbowX - f.arm * 0.85), yElbow],
      [CX + side * (f.shoulder - f.arm * 1.6), y(L.underarm + 0.01)],
    ]
    return `M${fmt(pts[0][0])} ${fmt(pts[0][1])}${through([...pts, pts[0]])} Z`
  }

  const head = { cx: CX, cy: top + headH / 2, rx: headH * 0.36, ry: headH / 2 }
  return { body, arms: [arm(-1), arm(1)], head }
}

export default function BodyShape({ type, gender }) {
  const isWomen = gender === 'Women'
  const set = isWomen ? women : men
  const figure = set[type] ?? (isWomen ? women.Straight : men.Balanced)
  const { body, arms, head } = figurePaths(figure, LEVELS[isWomen ? 'Women' : 'Men'])
  // The arms hang in front of the body: the mask hides the body's outline wherever an arm covers it.
  const maskId = `arms-${useId().replace(/:/g, '')}`

  return (
    <svg viewBox="0 0 120 200" className="h-44 w-[6.6rem]" role="img" aria-label={`${type} body proportion illustration${isWomen ? '' : ' (men)'}`}>
      <line x1="14" x2="106" y1={FLOOR + 0.5} y2={FLOOR + 0.5} stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="200">
          <rect width="120" height="200" fill="white" />
          {arms.map((d) => <path key={d} d={d} fill="black" stroke="black" strokeWidth="0.6" />)}
        </mask>
      </defs>
      <g fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
        <path d={body} mask={`url(#${maskId})`} />
        {arms.map((d) => <path key={d} d={d} />)}
        <ellipse cx={head.cx} cy={head.cy} rx={head.rx} ry={head.ry} />
      </g>
    </svg>
  )
}
