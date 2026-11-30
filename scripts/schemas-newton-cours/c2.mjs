import { svg, math, label, arrow, line, dot } from '../schemas-cinematique/lib.mjs'
import { C, seq } from '../schemas-newton/outils.mjs'

// Données de l'exemple : mA = 2 kg, mB = 4 kg, AB = 6 m, xG = (mA·0 + mB·6)/(mA + mB) = 4 m.
export const D = { mA: 2, mB: 4, AB: 6 }
export const xG = (D.mA * 0 + D.mB * D.AB) / (D.mA + D.mB)
const S = 130, X0 = 100, AY = 200 // échelle : 130 px par mètre
const X = (m) => X0 + S * m
const body = []
// axe gradué de 0 à 6 m
body.push(arrow(X0 - 30, AY, X(6) + 50, AY, C.gray, { w: 2.5 }), math(X(6) + 56, AY + 32, 'x', { size: 28, fill: C.gray }), label(X(6) + 76, AY + 32, '(m)', { size: 22, fill: C.gray }))
for (let m = 0; m <= 6; m++) body.push(line(X(m), AY - 8, X(m), AY + 8, C.gray, { w: 2 }), label(X(m), AY + 48, String(m), { size: 24, anchor: 'middle', fill: C.gray }))
// points matériels (surface proportionnelle à la masse) et centre d'inertie
const rA = 16, rB = rA * Math.sqrt(D.mB / D.mA)
body.push(`<circle id="A" cx="${X(0)}" cy="${AY}" r="${rA.toFixed(1)}" fill="${C.ink}"/>`, `<circle id="B" cx="${X(D.AB)}" cy="${AY}" r="${rB.toFixed(1)}" fill="${C.ink}"/>`, `<circle id="G" cx="${X(xG)}" cy="${AY}" r="9" fill="${C.pos}" stroke="#fff" stroke-width="2.5"/>`)
body.push(math(X(0), AY - 34, 'A', { size: 30, anchor: 'middle' }), math(X(D.AB), AY - 44, 'B', { size: 30, anchor: 'middle' }), math(X(xG), AY - 28, 'G', { size: 30, anchor: 'middle', fill: C.pos }))
body.push(seq(X(0), AY - 76, ['m_A = 2\\,\\u{kg}'], { size: 26, anchor: 'middle' }).svg, seq(X(D.AB), AY - 90, ['m_B = 4\\,\\u{kg}'], { size: 26, anchor: 'middle' }).svg)
// cotes AG et GB
const cote = (a, b, y, txt) => {
  body.push(line(X(a), y - 9, X(a), y + 9, C.ink, { w: 2.4 }), line(X(b), y - 9, X(b), y + 9, C.ink, { w: 2.4 }), arrow((X(a) + X(b)) / 2, y, X(a), y, C.ink, { w: 2.4 }), arrow((X(a) + X(b)) / 2, y, X(b), y, C.ink, { w: 2.4 }))
  body.push(math((X(a) + X(b)) / 2, y - 14, txt, { size: 26, anchor: 'middle' }))
}
cote(0, xG, 62, 'AG = 4\\,\\u{m}')
cote(xG, D.AB, 62, 'GB = 2\\,\\u{m}')
// vecteurs GA et GB (même origine G), échelle : 130 px par mètre
const VY = AY + 100
body.push(line(X(xG), AY + 62, X(xG), VY - 6, C.gray, { w: 2, dash: '5 5' }), dot(X(xG), VY, 7, C.pos))
body.push(arrow(X(xG), VY, X(0), VY, C.ink, { w: 5 }), arrow(X(xG), VY, X(D.AB), VY, C.ink, { w: 5 }))
body.push(math(X(2), VY + 36, '\\vec{GA}', { size: 28, anchor: 'middle' }), math(X(5), VY + 36, '\\vec{GB}', { size: 28, anchor: 'middle' }))
// relations
body.push(seq(500, 396, ['m_A\\,\\vec{GA} + m_B\\,\\vec{GB} = \\vec{0}'], { size: 32, anchor: 'middle' }).svg)
body.push(math(500, 442, '2 × 4 = 4 × 2', { size: 32, anchor: 'middle', fill: C.pos }), label(612, 442, ' (mA·AG = mB·GB)', { size: 22, fill: C.gray }))
body.push(label(500, 494, 'G est plus proche du point matériel de masse la plus importante.', { size: 24, weight: 700, anchor: 'middle' }))

export default svg({
  h: 520,
  title: 'Détermination du centre d’inertie de deux points matériels',
  desc: "Sur un axe gradué de 0 à 6 mètres, le point matériel A de masse 2 kg est à l'abscisse 0 et le point matériel B de masse 4 kg à l'abscisse 6 m. Le centre d'inertie G est à l'abscisse 4 m : la distance AG vaut 4 m et la distance GB vaut 2 m, à l'échelle. Les vecteurs GA et GB, de même origine G, vérifient mA GA + mB GB = 0, soit 2 × 4 = 4 × 2. G est plus proche du point matériel de masse la plus importante.",
  colors: [C.gray, C.ink, C.pos],
  body: body.join(''),
})
