import { COL, svg, math, label, arrow, line, dot } from './lib.mjs'

// Données : x(t) = ½·a·t² avec a = 2 m/s², τ = 1 s  →  x = t² (m)
const a = 2, tau = 1
const X = Array.from({ length: 6 }, (_, t) => 0.5 * a * (t * tau) ** 2) // 0, 1, 4, 9, 16, 25
const K = 32, X0 = 90                       // 32 px par mètre : proportions réelles
const px = (m) => X0 + K * m
const tx = (t) => X0 + 160 * t               // intervalles de temps égaux
const body = []
const TY = 150, AY = 335
const BLUE = COL.pos

// Bande des temps (régulière) et axe des positions (échelle réelle)
body.push(label(24, TY - 52, 'Temps', { size: 22, weight: 700 }), label(24, AY - 36, 'Position', { size: 22, weight: 700 }))
body.push(arrow(X0 - 30, TY, tx(5) + 50, TY, COL.gray, { w: 2.5 }), math(tx(5) + 56, TY + 28, 't', { size: 26, fill: COL.gray }), label(tx(5) + 76, TY + 28, '(s)', { size: 20, fill: COL.gray }))
body.push(arrow(X0 - 30, AY, px(25) + 50, AY, COL.gray, { w: 2.5 }), math(px(25) + 56, AY + 28, 'x', { size: 26, fill: COL.gray }), label(px(25) + 72, AY + 28, '(m)', { size: 20, fill: COL.gray }))
// connexions temps → position
for (let t = 0; t <= 5; t++) body.push(line(tx(t), TY + 8, px(X[t]), AY - 10, '#CBD5E1', { w: 1.6, dash: '5 5' }))
for (let t = 0; t <= 5; t++) {
  body.push(line(tx(t), TY - 7, tx(t), TY + 7, COL.gray, { w: 2 }), math(tx(t), TY - 14, String(t), { size: 26, anchor: 'middle' }))
  body.push(dot(px(X[t]), AY, 8, BLUE), line(px(X[t]), AY - 9, px(X[t]), AY - 9, BLUE))
  body.push(math(px(X[t]), AY + 38, String(X[t]), { size: 26, anchor: 'middle', fill: BLUE }))
}
// durées égales τ
for (let t = 0; t < 5; t++) body.push(math((tx(t) + tx(t + 1)) / 2, TY + 34, 'τ', { size: 26, anchor: 'middle', fill: COL.gray }))
body.push(label(500, TY - 82, 'Intervalles de temps égaux : τ = 1 s', { size: 24, anchor: 'middle', weight: 700 }))

// Distances successives D_n (barres à l'échelle) sous l'axe
const DY = 442
for (let n = 0; n < 5; n++) {
  const x1 = px(X[n]), x2 = px(X[n + 1]), d = X[n + 1] - X[n]
  body.push(line(x1, DY - 8, x1, DY + 8, BLUE, { w: 2 }), line(x2, DY - 8, x2, DY + 8, BLUE, { w: 2 }))
  body.push(`<path d="M${x1 + 1} ${DY}H${x2 - 1}" stroke="${BLUE}" stroke-width="${n % 2 ? 5 : 3}" opacity="${0.55 + n * 0.1}" fill="none"/>`)
  body.push(label((x1 + x2) / 2, DY + 34, `${d} m`, { size: 22, anchor: 'middle', fill: BLUE, weight: 700 }))
}
body.push(label(24, DY - 24, 'Distances parcourues pendant chaque τ', { size: 22, weight: 700 }))
// écarts constants +2 m
for (let n = 0; n < 4; n++) {
  const c1 = (px(X[n]) + px(X[n + 1])) / 2, c2 = (px(X[n + 1]) + px(X[n + 2])) / 2
  body.push(label((c1 + c2) / 2, DY + 74, '+2 m', { size: 20, anchor: 'middle', fill: COL.vari, weight: 700 }))
  body.push(line(c1 + 12, DY + 52, c2 - 12, DY + 52, COL.vari, { w: 2 }))
}
// Relation
body.push(math(500, 572, 'D_{n+1} − D_n = a_x τ² = 2\\,\\u{m}', { size: 34, anchor: 'middle' }))
body.push(label(500, 606, 'Exemple : accélération 2 m/s², τ = 1 s. Les distances augmentent régulièrement : 1, 3, 5, 7, 9 m.', { size: 20, anchor: 'middle', fill: COL.gray }))

export default svg({
  h: 620,
  title: 'Loi des nombres impairs de Galilée',
  desc: "Mobile partant du repos avec une accélération constante de 2 m/s², observé à intervalles de temps égaux de 1 s. Positions successives 0, 1, 4, 9, 16 et 25 m représentées à l'échelle. Les distances parcourues pendant chaque intervalle valent 1, 3, 5, 7 et 9 m : elles augmentent de 2 m à chaque intervalle, soit D(n+1) − D(n) = a τ².",
  colors: [COL.gray],
  body: body.join(''),
})
