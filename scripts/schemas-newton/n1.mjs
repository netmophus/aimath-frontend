import { svg, math, label, arrow, line, dot, poly } from '../schemas-cinematique/lib.mjs'
import { C, seq, SFEXT, AG, puce } from './outils.mjs'

const body = []
// ===== Panneau 1 : cinématique (positions à instants égaux, vitesse et accélération au point M2) =====
body.push(puce(30, 40, 1), label(58, 48, 'Cinématique', { size: 28, weight: 700 }), label(240, 48, 'Comment le mobile se déplace-t-il ?', { size: 24, fill: C.gray, italic: true }))
const P = (t) => [100 + 190 * t, 250 - 90 * t + 22 * t * t] // positions (px) à t = 0 … 4
const V = (t) => [190, -90 + 44 * t] // dérivée de P : vecteur vitesse
const A = [0, 44] // dérivée de V : accélération
const pts = Array.from({ length: 81 }, (_, i) => P(i / 20))
body.push(poly(pts, C.gray, { w: 3, dash: '9 7' }), label(P(0)[0] - 10, P(0)[1] + 74, 'trajectoire', { size: 22, fill: C.gray }))
for (let k = 0; k <= 4; k++) {
  const [x, y] = P(k)
  body.push(dot(x, y, 9, C.pos))
  if (k !== 2) body.push(math(x, y + 38, `M_${k}`, { size: 26, fill: C.pos, anchor: 'middle' }))
}
{
  const [x, y] = P(2), v = V(2), kv = 0.55, ka = 1.5
  body.push(arrow(x, y, x + kv * v[0], y + kv * v[1], C.vit, { w: 5 }), math(x + (kv * v[0]) / 2, y - 30, '\\vec{v}', { size: 28, fill: C.vit, anchor: 'middle' }))
  body.push(arrow(x, y, x + ka * A[0], y + ka * A[1], C.accel, { w: 5 }), math(x + 22, y + (ka * A[1]) / 2 + 10, '\\vec{a}', { size: 28, fill: C.accel }))
  body.push(dot(x, y, 9, C.pos))
}
body.push(math(P(2)[0] - 16, P(2)[1] + 34, 'M_2', { size: 26, fill: C.pos, anchor: 'end' }))
body.push(label(900, 130, 'positions à intervalles', { size: 20, fill: C.gray, anchor: 'end' }), label(900, 154, 'de temps égaux', { size: 20, fill: C.gray, anchor: 'end' }))
// chaîne position → vitesse → accélération
const chips = [
  ['Position', '\\vec{OM}', C.pos],
  ['Vitesse', '\\vec{v} = d\\vec{OM} / dt', C.vit],
  ['Accélération', '\\vec{a} = d\\vec{v} / dt', C.accel],
]
chips.forEach(([nom, f, c], i) => {
  const x = 40 + i * 330, y = 345
  body.push(`<rect x="${x}" y="${y}" width="270" height="86" rx="12" fill="#fff" stroke="${c}" stroke-width="3"/>`, label(x + 135, y + 32, nom, { size: 24, weight: 700, anchor: 'middle', fill: c }), math(x + 135, y + 70, f, { size: 26, anchor: 'middle', fill: c }))
  if (i < 2) body.push(arrow(x + 276, y + 43, x + 324, y + 43, C.gray, { w: 3 }))
})
body.push(line(12, 462, 988, 462, C.grid, { w: 2 }))

// ===== Panneau 2 : dynamique =====
body.push(puce(30, 508, 2), label(58, 516, 'Dynamique', { size: 28, weight: 700 }), label(214, 516, 'Pourquoi le mouvement du mobile change-t-il ?', { size: 24, fill: C.gray, italic: true }))
{
  const G = [290, 690]
  const Fp = 190, Ff = 70, Pp = 80, Rr = 80 // traction, frottement, poids, réaction (px, même échelle de forces)
  body.push(`<rect x="${G[0] - 70}" y="${G[1] - 35}" width="140" height="70" rx="8" fill="#F1F5F9" stroke="${C.ink}" stroke-width="2.5"/>`)
  body.push(line(130, G[1] + 35, 540, G[1] + 35, C.gray, { w: 4 }))
  body.push(arrow(G[0], G[1], G[0] + Fp, G[1], C.force, { w: 5 }), math(G[0] + Fp + 14, G[1] + 8, '\\vec{F}', { size: 28, fill: C.force }))
  body.push(arrow(G[0], G[1], G[0] - Ff, G[1], C.force, { w: 5 }), math(G[0] - Ff - 40, G[1] + 8, '\\vec{f}', { size: 28, fill: C.force }))
  body.push(arrow(G[0], G[1], G[0], G[1] - Rr, C.force, { w: 5 }), math(G[0] + 16, G[1] - Rr - 6, '\\vec{R}', { size: 28, fill: C.force }))
  body.push(arrow(G[0], G[1], G[0], G[1] + Pp, C.force, { w: 5 }), math(G[0] + 16, G[1] + Pp + 8, '\\vec{P}', { size: 28, fill: C.force }))
  body.push(dot(G[0], G[1], 8, C.pos), math(G[0] - 22, G[1] - 14, 'G', { size: 26, fill: C.pos, anchor: 'end' }))
  body.push(label(G[0] - 160, G[1] - Rr - 44, 'Forces extérieures', { size: 22, weight: 700 }))
  // bilan : résultante (F + f, avec P + R = 0) et accélération (échelle propre)
  const bx = 640, y1 = 620, y2 = 704, res = Fp - Ff
  body.push(label(bx - 20, 566, 'Bilan', { size: 24, weight: 700 }))
  body.push(dot(bx, y1, 7, C.pos), arrow(bx, y1, bx + res, y1, C.force, { w: 8 }))
  body.push(seq(bx + res + 16, y1 + 8, [...SFEXT], { size: 28, fill: C.force }).svg)
  body.push(label(bx, y1 + 38, 'somme vectorielle des forces', { size: 20, fill: C.gray }))
  body.push(dot(bx, y2, 7, C.pos), arrow(bx, y2, bx + 56, y2, C.accel, { w: 8 }))
  body.push(seq(bx + 72, y2 + 8, AG, { size: 28, fill: C.accel }).svg)
  body.push(label(bx, y2 + 38, 'même direction et même sens', { size: 20, fill: C.gray }))
}
// relation
{
  const rel = seq(500, 812, [...SFEXT, ' = m\\,', ...AG], { size: 34, anchor: 'middle' })
  body.push(`<rect x="${500 - rel.w / 2 - 22}" y="758" width="${rel.w + 44}" height="78" rx="10" fill="#fff" stroke="${C.ink}" stroke-width="2.5"/>`, rel.svg)
}
body.push(label(500, 862, 'Forces (rouge) et accélération (violet) : grandeurs différentes, échelles distinctes.', { size: 20, fill: C.gray, anchor: 'middle' }))
let lx = 60
for (const [c, w, txt] of [[C.pos, 5, 'position'], [C.vit, 5, 'vitesse'], [C.force, 5, 'force'], [C.accel, 5, 'accélération'], [C.gray, 4, 'trajectoire']]) {
  body.push(line(lx, 898, lx + 38, 898, c, { w }), label(lx + 48, 905, txt, { size: 22 }))
  lx += 48 + txt.length * 9.6 + 40
}

export default svg({
  h: 930,
  title: 'De la cinématique à la dynamique',
  desc: "Deux panneaux. Cinématique : un mobile décrit une trajectoire courbe, ses positions M0 à M4 sont relevées à intervalles de temps égaux ; au point M2 le vecteur vitesse est tangent à la trajectoire et le vecteur accélération est orienté vers le bas ; la chaîne position, vitesse, accélération est indiquée. Dynamique : un mobile posé sur le sol subit son poids et la réaction du support, qui se compensent, une force de traction vers la droite et un frottement vers la gauche ; leur somme vectorielle, la résultante, est orientée vers la droite, comme le vecteur accélération du centre d'inertie. La relation somme des forces extérieures égale m fois a G est encadrée.",
  colors: [C.gray, C.pos, C.vit, C.force, C.accel],
  body: body.join(''),
})
