import { COL, svg, math, label, arrow, line, dot } from '../schemas-cinematique/lib.mjs'

// Exercice 2 : x(t) = t² (SI), a = 2 m/s², τ = 1 s. Positions 0, 1, 4, 9 m ; distances 1, 3, 5 m.
const X = [0, 1, 4, 9]
const K = 64, X0 = 90                     // 64 px par mètre : proportions réelles 0 : 1 : 4 : 9
const px = (m) => X0 + K * m
const tx = (t) => X0 + 180 * t            // dates : intervalles égaux
const body = []
const TY = 150, AY = 300, DY = 400

// dates
body.push(label(24, TY - 56, 'Dates', { size: 22, weight: 700 }), arrow(X0 - 30, TY, tx(3) + 60, TY, COL.gray, { w: 2.5 }))
body.push(math(tx(3) + 66, TY + 28, 't', { size: 26, fill: COL.gray }), label(tx(3) + 84, TY + 28, '(s)', { size: 22, fill: COL.gray }))
for (let t = 0; t <= 3; t++) {
  body.push(line(tx(t), TY - 7, tx(t), TY + 7, COL.gray, { w: 2 }), math(tx(t), TY - 16, String(t), { size: 26, anchor: 'middle' }))
  body.push(line(tx(t), TY + 8, px(X[t]), AY - 12, '#CBD5E1', { w: 1.6, dash: '5 5' }))
}
for (let t = 0; t < 3; t++) body.push(math((tx(t) + tx(t + 1)) / 2, TY + 36, 'τ', { size: 26, anchor: 'middle', fill: COL.gray }))
body.push(label(tx(1.5), TY - 86, 'Intervalles de temps égaux : τ = 1 s', { size: 24, anchor: 'middle', weight: 700 }))

// positions (échelle réelle)
body.push(label(24, AY - 74, 'Positions', { size: 22, weight: 700 }), arrow(X0 - 30, AY, px(9) + 60, AY, COL.gray, { w: 2.5 }))
body.push(math(px(9) + 66, AY + 28, 'x', { size: 26, fill: COL.gray }), label(px(9) + 82, AY + 28, '(m)', { size: 22, fill: COL.gray }))
for (let t = 0; t <= 3; t++) {
  body.push(dot(px(X[t]), AY, 8, COL.pos))
  body.push(math(px(X[t]) + (t === 0 ? -6 : 0), AY - 22, `M_${t}`, { size: 26, anchor: 'middle', fill: COL.pos }))
  body.push(label(px(X[t]), AY + 38, String(X[t]), { size: 24, anchor: 'middle', fill: COL.pos, weight: 700 }))
}

// distances successives e1, e2, e3 (barres à l'échelle) puis écarts constants
body.push(label(24, DY - 40, 'Distances successives', { size: 22, weight: 700 }))
const E = [1, 3, 5]
E.forEach((e, n) => {
  const x1 = px(X[n]), x2 = px(X[n + 1])
  body.push(line(x1, DY - 9, x1, DY + 9, COL.pos, { w: 2 }), line(x2, DY - 9, x2, DY + 9, COL.pos, { w: 2 }))
  body.push(line(x1 + 1, DY, x2 - 1, DY, COL.pos, { w: 3 + n * 1.5 }))
  body.push(math((x1 + x2) / 2, DY + 38, `e_${n + 1}`, { size: 26, anchor: 'middle', fill: COL.pos }))
  body.push(label((x1 + x2) / 2, DY + 68, `${e} m`, { size: 22, anchor: 'middle', fill: COL.pos, weight: 700 }))
})
// écarts constants
const mid = (n) => (px(X[n]) + px(X[n + 1])) / 2
for (let n = 0; n < 2; n++) {
  const c1 = mid(n), c2 = mid(n + 1), yy = DY + 112
  body.push(arrow(c1 + 6, yy, c2 - 6, yy, COL.vari, { w: 2.4 }))
  body.push(label((c1 + c2) / 2, yy + 28, '+ 2 m', { size: 22, anchor: 'middle', fill: COL.vari, weight: 700 }))
}

// progression et raison (panneau de droite)
body.push(line(700, 340, 700, 570, COL.grid, { w: 2 }))
body.push(label(722, 380, 'Progression arithmétique', { size: 21, weight: 700 }))
body.push(math(722, 428, 'e_1 ; e_2 ; e_3', { size: 28 }), math(722, 466, '= 1 ; 3 ; 5', { size: 28 }))
body.push(math(722, 520, 'r = a_x\\,τ² = 2\\,\\u{m}', { size: 30, fill: COL.vari }))
body.push(label(722, 556, 'a = 2 m/s², τ = 1 s', { size: 22, fill: COL.gray }))

// relation
body.push(math(500, 580, 'e_{n+1} − e_n = a_x\\,τ² = 2\\,\\u{m}', { size: 30, anchor: 'middle' }))

// légende
let lx = 24
for (const [c, w, txt] of [[COL.pos, 4, 'positions et distances'], [COL.vari, 4, 'écart constant'], [COL.gray, 4, 'axes']]) {
  body.push(line(lx, 618, lx + 38, 618, c, { w }), label(lx + 48, 625, txt, { size: 22 }))
  lx += 48 + txt.length * 9.6 + 30
}

export default svg({
  h: 650,
  title: 'Progression arithmétique des distances parcourues',
  desc: "Mobile partant du repos avec une accélération de 2 m/s², observé à intervalles de temps égaux de 1 s. Positions M0, M1, M2 et M3 aux abscisses 0, 1, 4 et 9 m, représentées à l'échelle. Distances successives e1 = 1 m, e2 = 3 m et e3 = 5 m : elles augmentent de 2 m à chaque intervalle, soit une progression arithmétique de raison r = a τ² = 2 m.",
  colors: [COL.gray],
  body: body.join(''),
})
