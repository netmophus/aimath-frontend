import { svg, math, label, arrow, line, dot } from '../schemas-cinematique/lib.mjs'
import { C, seq } from '../schemas-newton/outils.mjs'
import { seqv } from './outils.mjs'

// Relation barycentrique : trois masses égales A1(2 ; 6), A2(8 ; 4), A3(5 ; 1), origine O. Échelle commune K px par unité.
export const K = 44, OX = 70, OY = 400
export const A = { A1: [2, 6], A2: [8, 4], A3: [5, 1] }
export const G = [(2 + 8 + 5) / 3, (6 + 4 + 1) / 3] // (5 ; 11/3)
export const px = ([x, y]) => [OX + K * x, OY - K * y]
const body = []
const O = px([0, 0]), P1 = px(A.A1), P2 = px(A.A2), P3 = px(A.A3), PG = px(G)
const OA2 = [{ vec: 'OA', sub: '2' }], OG = [{ vec: 'OG' }], GA2 = [{ vec: 'GA', sub: '2' }]

// axes
body.push(arrow(OX, OY, OX + K * 9.4, OY, C.gray, { w: 2.5 }), arrow(OX, OY, OX, OY - K * 7.2, C.gray, { w: 2.5 }))
body.push(math(OX + K * 9.4 - 4, OY + 34, 'x', { size: 28, fill: C.gray, anchor: 'middle' }), math(OX - 30, OY - K * 7.2 + 10, 'y', { size: 28, fill: C.gray, anchor: 'middle' }))
body.push(math(OX - 26, OY + 30, 'O', { size: 30, fill: C.ink, anchor: 'middle' }))
// le solide : triangle des trois points matériels (aplat clair, contour discret)
body.push(`<path d="M${P1[0]} ${P1[1]}L${P2[0]} ${P2[1]}L${P3[0]} ${P3[1]}Z" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="2" stroke-linejoin="round"/>`)
// points matériels (noir) et centre d'inertie (bleu)
body.push(`<g id="points">`, dot(P1[0], P1[1], 8, C.ink), dot(P2[0], P2[1], 8, C.ink), dot(P3[0], P3[1], 8, C.ink), dot(PG[0], PG[1], 9, C.pos), dot(O[0], O[1], 6, C.ink), '</g>')
// vecteurs : OA2 (noir), OG (bleu), GA2 (rose), à la même échelle
body.push(`<g id="vecteurs">`)
body.push(arrow(O[0], O[1], P2[0], P2[1], C.ink, { w: 5 }), arrow(O[0], O[1], PG[0], PG[1], C.pos, { w: 5 }), arrow(PG[0], PG[1], P2[0], P2[1], C.B, { w: 5 }))
body.push('</g>')
// étiquettes des points
const pt = (x, y, n, coord) => seq(x, y, [`A_{${n}}`], { size: 30 }).svg + label(x + 38, y, coord, { size: 24 })
body.push(pt(P1[0] - 70, P1[1] - 16, 1, '(2 ; 6)'), pt(P2[0] + 18, P2[1] - 12, 2, '(8 ; 4)'), pt(P3[0] + 18, P3[1] + 28, 3, '(5 ; 1)'))
body.push(math(PG[0] - 24, PG[1] - 14, 'G', { size: 32, fill: C.pos, anchor: 'middle' }))
// étiquettes des vecteurs
body.push(seqv(86, 316, OG, { size: 30, fill: C.pos }).svg)
body.push(seqv(190, 384, OA2, { size: 30, fill: C.ink }).svg)
body.push(seqv(PG[0] + 34, PG[1] - 18, GA2, { size: 30, fill: C.B }).svg)

// colonne de droite : relations
const X0 = 610
body.push(label(X0, 50, 'Relation de Chasles', { size: 26, weight: 700 }))
body.push(seqv(X0, 106, [...OA2, ' = ', ...OG, ' + ', ...GA2], { size: 32 }).svg)
body.push(label(X0, 154, 'donc', { size: 24, fill: C.gray }))
body.push(seqv(X0, 206, [...GA2, ' = ', ...OA2, ' − ', ...OG], { size: 32 }).svg)
body.push(line(X0, 246, 980, 246, '#CBD5E1', { w: 2 }))
body.push(label(X0, 286, 'Pour chaque point', { size: 26, weight: 700 }), seq(X0 + 232, 286, ['A_{i}', '\\,:'], { size: 32 }).svg)
body.push(seqv(X0, 338, [{ vec: 'GA', sub: 'i' }, ' = ', { vec: 'OA', sub: 'i' }, ' − ', ...OG], { size: 32 }).svg)
body.push(label(X0, 390, 'Relation barycentrique :', { size: 24, fill: C.gray }))
body.push(`<rect x="${X0 - 10}" y="406" width="372" height="64" rx="10" fill="none" stroke="${C.ink}" stroke-width="3"/>`)
body.push(seqv(X0 + 6, 450, ['m ', ...OG, ' = Σ m_{i} ', { vec: 'OA', sub: 'i' }], { size: 32 }).svg)
// légende (en bas à gauche)
const XL = 90
const leg = (y, couleur, items, txt, n, dx) => {
  body.push(line(XL, y, XL + 44, y, couleur, { w: 6 }), seqv(XL + 58, y + 10, items, { size: 30, fill: couleur }).svg, label(XL + 150, y + 8, txt, { size: 22, fill: C.gray }))
  if (n) body.push(seq(XL + 150 + dx, y + 10, [`A_{${n}}`], { size: 26, fill: C.gray }).svg)
}
leg(500, C.ink, OA2, 'position de', 2, 118)
leg(548, C.pos, OG, 'position de G')
leg(596, C.B, GA2, 'de G vers', 2, 108)
body.push(label(X0, 520, 'masses égales', { size: 22, fill: C.gray }), label(X0, 550, 'échelle commune : 44 px par unité', { size: 22, fill: C.gray }))

export default svg({
  h: 640,
  title: 'Construction vectorielle de la relation barycentrique',
  desc: "Dans un repère d'origine O, trois points matériels de masses égales A1(2 ; 6), A2(8 ; 4) et A3(5 ; 1) forment un triangle. Leur centre d'inertie G a pour coordonnées (5 ; 11/3). Les vecteurs OG, GA2 et OA2, tracés à la même échelle, forment un triangle fermé : OA2 est égal à OG plus GA2, donc GA2 est égal à OA2 moins OG. Cette construction s'applique à chaque point Ai et conduit à la relation barycentrique : m OG est égal à la somme des m i OAi.",
  colors: [C.gray, C.ink, C.pos, C.B],
  body: body.join(''),
})
