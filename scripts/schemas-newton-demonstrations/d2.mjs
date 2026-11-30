import { svg, math, label, arrow, line, dot } from '../schemas-cinematique/lib.mjs'
import { C, seq } from '../schemas-newton/outils.mjs'
import { seqv } from './outils.mjs'

// Solide formé de trois masses de 1 kg (repère centré sur G, coordonnées en m) animé de vG = 3 i (m/s) et de ω = 2 rad/s.
// Échelles : positions 130 px/m ; vitesses 34 px par m/s ; quantité de mouvement 12 px par kg·m/s.
export const S = 130, KV = 34, KP = 12, OMEGA = 2, VG = [3, 0], MASSE = 1
export const COL_P = '#0E7490'
export const PTS = [[-1, -1 / 3], [1, -1 / 3], [0, 2 / 3]]
// vi = vG + ω ∧ GAi : vx = vGx − ω y ; vy = vGy + ω x
export const vitesses = PTS.map(([x, y]) => [VG[0] - OMEGA * y, VG[1] + OMEGA * x])
export const GA = [230, 310] // position de G (panneau A)
export const GB = [680, 270] // position du point matériel équivalent (panneau B)
const body = []
const sub = (x, y, expr, o = {}) => seq(x, y, [expr], { size: 30, ...o }).svg
const pa = ([x, y]) => [GA[0] + S * x, GA[1] - S * y]

// ---- panneau A ----
body.push(`<g id="panneau-A">`, label(20, 40, 'A. Solide en translation et rotation', { size: 26, weight: 700 }))
const P = PTS.map(pa)
body.push(`<path d="M${P[0][0]} ${P[0][1]}L${P[1][0]} ${P[1][1]}L${P[2][0]} ${P[2][1]}Z" fill="#F1F5F9" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>`)
// rotation : arc orange centré sur G, sens direct (ω > 0)
const R = 150, a0 = (60 * Math.PI) / 180, a1 = (120 * Math.PI) / 180
const ar = (a) => [GA[0] + R * Math.cos(a), GA[1] - R * Math.sin(a)]
const s0 = ar(a0), s1 = ar(a1)
body.push(`<path id="rotation" d="M${s0[0].toFixed(1)} ${s0[1].toFixed(1)}A${R} ${R} 0 0 0 ${s1[0].toFixed(1)} ${s1[1].toFixed(1)}" fill="none" stroke="${C.ang}" stroke-width="4.5" marker-end="url(#a${C.ang.slice(1)})"/>`)
body.push(label(30, 140, 'ω = 2 rad/s', { size: 26, fill: C.ang, weight: 700 }))
// vitesses individuelles (vert, fin) et vitesse de G (vert, épais)
const fl = (p, v, w) => arrow(p[0], p[1], p[0] + KV * v[0], p[1] - KV * v[1], C.vit, { w })
body.push(`<g id="vitesses">`, fl(P[0], vitesses[0], 4), fl(P[1], vitesses[1], 4), fl(P[2], vitesses[2], 4), fl(GA, VG, 6.5), '</g>')
body.push(dot(P[0][0], P[0][1], 8, C.ink), dot(P[1][0], P[1][1], 8, C.ink), dot(P[2][0], P[2][1], 8, C.ink), dot(GA[0], GA[1], 9, C.pos))
// étiquettes
body.push(sub(P[0][0] - 52, P[0][1] + 40, 'A_{1}'), sub(P[1][0] + 14, P[1][1] + 40, 'A_{2}'), sub(P[2][0] - 44, P[2][1] - 14, 'A_{3}'))
body.push(math(GA[0] - 28, GA[1] + 4, 'G', { size: 32, fill: C.pos, anchor: 'middle' }))
const fin = (p, v) => [p[0] + KV * v[0], p[1] - KV * v[1]]
const e1 = fin(P[0], vitesses[0]), e2 = fin(P[1], vitesses[1]), e3 = fin(P[2], vitesses[2]), eg = fin(GA, VG)
body.push(sub(e1[0] + 8, e1[1] + 22, '\\vec{v}_{1}', { fill: C.vit }), sub(e2[0] + 10, e2[1] + 8, '\\vec{v}_{2}', { fill: C.vit }), sub(e3[0] + 12, e3[1] - 6, '\\vec{v}_{3}', { fill: C.vit }), sub(eg[0] - 80, eg[1] + 46, '\\vec{v}_{G}', { fill: C.vit, size: 32 }))
body.push(label(20, 470, 'Trois masses de 1 kg reliées par des tiges rigides.', { size: 24, fill: C.gray }))
body.push(seqv(20, 524, [{ vec: 'v', sub: 'i' }, ' = ', { vec: 'v', sub: 'G' }, ' + ω ∧ ', { vec: 'GA', sub: 'i' }], { size: 32 }).svg)
body.push('</g>')

body.push(line(600, 20, 600, 560, '#CBD5E1', { w: 2 }))

// ---- panneau B ----
body.push(`<g id="panneau-B">`, label(620, 40, 'B. Point matériel équivalent', { size: 26, weight: 700 }))
body.push(seq(620, 120, ['m\\,=\\,3\\,\\u{kg}'], { size: 30 }).svg)
const pb = [GB[0], GB[1] + 70]
body.push(arrow(GB[0], GB[1], GB[0] + KV * VG[0], GB[1], C.vit, { w: 6.5 }))
body.push(line(GB[0], GB[1] + 10, GB[0], pb[1] - 8, C.gray, { w: 2, dash: '5 5' }))
body.push(arrow(pb[0], pb[1], pb[0] + KP * 9, pb[1], COL_P, { w: 6.5 }))
body.push(dot(GB[0], GB[1], 14, C.pos), dot(pb[0], pb[1], 5, C.pos))
body.push(sub(GB[0] + KV * VG[0] + 12, GB[1] - 12, '\\vec{v}_{G}', { fill: C.vit, size: 32 }), sub(pb[0] + KP * 9 + 12, pb[1] + 4, '\\vec{p}', { fill: COL_P, size: 32 }))
body.push(seqv(620, 200, [{ vec: 'v', sub: 'G' }, ' = 3 ', { vec: 'i' }, ' m/s'], { size: 30, fill: C.vit }).svg)
body.push(seqv(620, 400, [{ vec: 'p' }, ' = Σ m_{i} ', { vec: 'v', sub: 'i' }, ' = 9 ', { vec: 'i' }], { size: 32, fill: COL_P }).svg)
body.push(label(620, 440, 'en kg·m/s', { size: 22, fill: C.gray }))
body.push(`<rect x="610" y="462" width="226" height="62" rx="10" fill="none" stroke="${C.ink}" stroke-width="3"/>`)
body.push(seqv(626, 504, [{ vec: 'p' }, ' = m ', { vec: 'v', sub: 'G' }], { size: 34 }).svg)
body.push('</g>')

// échelles
body.push(`<line x1="40" y1="590" x2="84" y2="590" stroke="${C.vit}" stroke-width="5"/>`, label(94, 598, 'vitesse : 34 px par m/s', { size: 22 }))
body.push(`<line x1="400" y1="590" x2="444" y2="590" stroke="${COL_P}" stroke-width="5"/>`, label(454, 598, 'quantité de mouvement : 12 px par kg·m/s', { size: 22 }))

export default svg({
  h: 630,
  title: "Quantité de mouvement totale d'un solide en translation et rotation",
  desc: "Panneau A : un solide triangulaire formé de trois masses de 1 kg, de centre d'inertie G, se translate avec la vitesse vG de 3 m/s et tourne à 2 rad/s. Les trois points ont des vitesses différentes, somme de la vitesse de G et de la vitesse due à la rotation. Panneau B : le point matériel équivalent de masse 3 kg et de vitesse vG a la même quantité de mouvement p = m vG = 9 i en kg·m/s, car les contributions de la rotation se compensent dans la somme.",
  colors: [C.vit, COL_P, C.gray, C.ang],
  body: body.join(''),
})
