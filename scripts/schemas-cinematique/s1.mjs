import { COL, svg, math, label, arrow, line, dot, poly, unit } from './lib.mjs'

// Trajectoire : arc d'ellipse parcouru dans le sens horaire (φ décroît), repère écran (y vers le bas).
const CX = 305, CY = 500, RX = 280, RY = 300
const rad = (d) => (d * Math.PI) / 180
const P = (d) => [CX + RX * Math.cos(rad(d)), CY - RY * Math.sin(rad(d))]
const D = (d) => unit(RX * Math.sin(rad(d)), RY * Math.cos(rad(d))) // sens du parcours
const N = (d) => unit(Math.cos(rad(d)) / RX, -Math.sin(rad(d)) / RY) // normale extérieure
const arc = (a, b, off = 0, n = 48) => Array.from({ length: n + 1 }, (_, i) => {
  const d = a + ((b - a) * i) / n, p = P(d), o = N(d)
  return [p[0] + o[0] * off, p[1] + o[1] * off]
})

const dA = 150, dM = 104, dM2 = 56, dEnd = 24
const A = P(dA), M = P(dM), M2 = P(dM2)
const OFF = 66
const body = []

// Trajectoire, sens positif
body.push(poly(arc(dA + 6, dEnd, 0, 90), COL.gray, { w: 3 }))
{
  const d = 36, p = P(d), o = N(d), tg = D(d)
  const px = p[0] - o[0] * 40, py = p[1] - o[1] * 40
  body.push(arrow(px - tg[0] * 30, py - tg[1] * 30, px + tg[0] * 30, py + tg[1] * 30, COL.gray, { w: 2.5 }))
  body.push(label(px - 70, py + 44, 'sens positif', { size: 22, fill: COL.gray }))
}

// Cotes : s (arc AM) et Δs (arc MM′), côté extérieur
body.push(poly(arc(dA, dM, OFF), COL.pos, { w: 2.5 }), poly(arc(dM, dM2, OFF), COL.pos, { w: 2.5 }))
for (const d of [dA, dM, dM2]) {
  const p = P(d), o = N(d)
  body.push(line(p[0], p[1], p[0] + o[0] * (OFF + 10), p[1] + o[1] * (OFF + 10), COL.pos, { w: 2 }))
}
{
  const a = arc(dA, dM, OFF)[24], o = N((dA + dM) / 2)
  body.push(math(a[0] + o[0] * 20 - 6, a[1] + o[1] * 20 + 6, 's', { size: 34, fill: COL.pos }))
  const b = arc(dM, dM2, OFF)[24], o2 = N((dM + dM2) / 2)
  body.push(math(b[0] + o2[0] * 22 - 14, b[1] + o2[1] * 22 + 2, 'Δs', { size: 34, fill: COL.pos }))
}
// Arc MM′ épais : longueur Δs mesurée le long de la trajectoire
body.push(poly(arc(dM, dM2, 0, 36), COL.pos, { w: 7 }))

// Tangente en M et vecteur unitaire
{
  const tg = D(dM), n = N(dM)
  body.push(line(M[0] - tg[0] * 170, M[1] - tg[1] * 170, M[0] + tg[0] * 300, M[1] + tg[1] * 300, COL.gray, { w: 2, dash: '10 7' }))
  body.push(arrow(M[0], M[1], M[0] + tg[0] * 100, M[1] + tg[1] * 100, COL.vit, { w: 4 }))
  body.push(math(M[0] + tg[0] * 100 - 6, M[1] + tg[1] * 100 - 20,'\\vec{u}', { size: 34, fill: COL.vit }))
  body.push(label(M[0] - tg[0] * 170 + 4, M[1] - tg[1] * 170 + 32, 'tangente en M', { size: 22, fill: COL.gray, italic: true }))
}
// Vecteur déplacement MM′ (segment, plus court que l'arc)
body.push(arrow(M[0], M[1], M2[0], M2[1], COL.vari, { w: 3.5 }))
body.push(math((M[0] + M2[0]) / 2 - 26, (M[1] + M2[1]) / 2 + 60, '\\vec{MM′}', { size: 32, fill: COL.vari }))
// Points
body.push(dot(A[0], A[1], 7), dot(M[0], M[1], 7), dot(M2[0], M2[1], 7))
body.push(math(A[0] - 38, A[1] + 38, 'A', { size: 34 }), label(A[0] - 52, A[1] + 68, '(origine)', { size: 20, fill: COL.gray }))
body.push(math(M[0] - 40, M[1] + 40, 'M', { size: 34 }), math(M2[0] + 16, M2[1] + 46, 'M′', { size: 34 }))

// ------- Panneau droit : M′ se rapproche de M -------
const PX = 685, PY = 280, K = 0.95
body.push(line(645, 40, 645, 500, COL.grid, { w: 2 }))
body.push(label(815, 66, 'Quand M′ se rapproche de M', { size: 24, anchor: 'middle', weight: 700 }))
const T = (d) => { const p = P(d); return [PX + (p[0] - M[0]) * K, PY + (p[1] - M[1]) * K] }
const tg = D(dM)
body.push(poly(Array.from({ length: 49 }, (_, i) => T(dM + 6 - ((dM - 26 + 6) * i) / 48)), COL.gray, { w: 3 }))
body.push(line(PX - tg[0] * 30, PY - tg[1] * 30, PX + tg[0] * 290, PY + tg[1] * 290, COL.gray, { w: 2, dash: '10 7' }))
for (const [c, d, nm, off] of [['#C4B5FD', dM - 56, 'M′₁', [-8, -22]], ['#A78BFA', dM - 34, 'M′₂', [-6, 42]], [COL.vari, dM - 14, 'M′₃', [-6, 42]]]) {
  const q = T(d)
  body.push(line(PX, PY, q[0], q[1], c, { w: 3 }), dot(q[0], q[1], 5.5, c))
  body.push(label(q[0] + off[0], q[1] + off[1], nm, { size: 24 }))
}
body.push(dot(PX, PY, 7), math(PX - 38, PY + 36, 'M', { size: 32 }))
body.push(label(815, 470, 'Les sécantes (MM′₁), (MM′₂), (MM′₃)', { size: 20, anchor: 'middle', fill: COL.gray }))
body.push(label(815, 496, 'tendent vers la tangente en M.', { size: 20, anchor: 'middle', fill: COL.gray }))
body.push(label(815, 530, 'Δs ≈ MM′ lorsque M′ est proche de M', { size: 20, anchor: 'middle', fill: COL.pos }))

// ------- Légende -------
const LG = 560
let lx = 30
for (const [c, w, txt, kind] of [[COL.pos, 7, 'arc Δs (le long de la courbe)', 'r'], [COL.vari, 3.5, 'déplacement MM′', 'a'], [COL.vit, 4, 'vecteur unitaire u', 'a'], [COL.gray, 2, 'tangente', 'd']]) {
  body.push(kind === 'd' ? line(lx, LG, lx + 36, LG, c, { w, dash: '8 5' }) : kind === 'a' ? arrow(lx, LG, lx + 38, LG, c, { w }) : line(lx, LG, lx + 38, LG, c, { w }))
  body.push(label(lx + 48, LG + 7, txt, { size: 20 }))
  lx += 48 + txt.length * 9.4 + 28
}

export default svg({
  title: 'Abscisse curviligne et vecteur tangent',
  desc: "Trajectoire curviligne d'origine A, avec le sens positif de parcours. Les points M et M′ voisins délimitent l'arc Δs, distinct du segment MM′ (vecteur déplacement). La tangente en M porte le vecteur unitaire tangent. Un second panneau montre les sécantes (MM′) qui tendent vers la tangente lorsque M′ se rapproche de M.",
  colors: [COL.pos, COL.vari, COL.vit, COL.gray, '#C4B5FD', '#A78BFA'],
  body: body.join(''),
})
