import { COL, svg, math, label, arrow, line, dot } from '../schemas-cinematique/lib.mjs'

// Exercice 1 : x(t) = 3t + 2, y(t) = −4 (SI). M0(2 ; −4) à t = 0 ; M3(11 ; −4) à t = 3 s.
const K = 60                       // 60 px par mètre, identique sur les deux axes
const OX = 96, OY = 176            // position de l'origine O
const X = (m) => OX + K * m
const Y = (m) => OY - K * m
const body = []
const XMAX = 13, YMIN = -6, YMAX = 1

// grille légère
for (let i = 1; i <= XMAX; i++) body.push(line(X(i), Y(YMAX), X(i), Y(YMIN), '#E2E8F0', { w: 1.4 }))
for (let j = YMIN; j <= YMAX; j++) if (j !== 0) body.push(line(X(0), Y(j), X(XMAX), Y(j), '#E2E8F0', { w: 1.4 }))
// axes
body.push(arrow(X(0) - 26, Y(0), X(XMAX) + 30, Y(0), COL.gray, { w: 2.6 }), arrow(X(0), Y(YMIN) + 14, X(0), Y(YMAX) - 34, COL.gray, { w: 2.6 }))
body.push(math(X(XMAX) + 34, Y(0) + 8, 'x', { size: 28, fill: COL.gray }), label(X(XMAX) + 58, Y(0) + 8, '(m)', { size: 22, fill: COL.gray }))
body.push(math(X(0) + 14, Y(YMAX) - 30, 'y', { size: 28, fill: COL.gray }), label(X(0) + 36, Y(YMAX) - 30, '(m)', { size: 22, fill: COL.gray }))
// graduations
for (let i = 1; i <= XMAX; i++) {
  if (i === 2 || i === 11) continue
  body.push(line(X(i), Y(0) - 6, X(i), Y(0) + 6, COL.gray, { w: 2 }), label(X(i), Y(0) - 14, String(i), { size: 22, anchor: 'middle', fill: COL.gray }))
}
for (let j = YMIN; j <= YMAX; j++) {
  if (j === 0 || j === -4) continue
  body.push(line(X(0) - 6, Y(j), X(0) + 6, Y(j), COL.gray, { w: 2 }), label(X(0) - 14, Y(j) + 7, j < 0 ? '−' + -j : String(j), { size: 22, anchor: 'end', fill: COL.gray }))
}
body.push(label(X(0) - 12, Y(0) - 12, 'O', { size: 24, anchor: 'end' }))

// trajectoire y = −4, limitée à x ≥ 2
body.push(line(X(2), Y(-4), X(12.8), Y(-4), COL.gray, { w: 4 }))
body.push(label(X(12.5), Y(-4) + 34, 'trajectoire', { size: 22, fill: COL.gray, anchor: 'middle' }), math(X(12.5), Y(-4) + 62, 'y = −4\\,\\u{m}', { size: 22, fill: COL.gray, anchor: 'middle' }))

// projections de M0 et M3 sur les axes
for (const m of [2, 11]) body.push(line(X(m), Y(-4), X(m), Y(0), COL.pos, { w: 2, dash: '7 6' }))
body.push(line(X(0), Y(-4), X(11), Y(-4), COL.pos, { w: 2, dash: '7 6' }))
body.push(dot(X(2), Y(0), 5, COL.pos), dot(X(11), Y(0), 5, COL.pos), dot(X(0), Y(-4), 5, COL.pos))
body.push(label(X(2), Y(0) - 14, '2', { size: 22, anchor: 'middle', fill: COL.pos, weight: 700 }), label(X(11), Y(0) - 14, '11', { size: 22, anchor: 'middle', fill: COL.pos, weight: 700 }))
body.push(label(X(0) - 14, Y(-4) + 7, '−4', { size: 22, anchor: 'end', fill: COL.pos, weight: 700 }))

// vecteurs vitesse (3 m/s ; échelle 30 px par m/s) en M0 et M3, sens positif de x
const KV = 30
body.push(arrow(X(2), Y(-4), X(2) + 3 * KV, Y(-4), COL.vit, { w: 5 }), arrow(X(11), Y(-4), X(11) + 3 * KV, Y(-4), COL.vit, { w: 5 }))
body.push(math(X(2) + 3 * KV / 2, Y(-4) - 20, '\\vec{v}', { size: 28, fill: COL.vit, anchor: 'middle' }), math(X(11) + 3 * KV / 2, Y(-4) - 20, '\\vec{v}', { size: 28, fill: COL.vit, anchor: 'middle' }))
body.push(dot(X(2), Y(-4), 8, COL.pos), dot(X(11), Y(-4), 8, COL.pos))
body.push(math(X(2) - 10, Y(-4) + 40, 'M_0', { size: 28, fill: COL.pos, anchor: 'middle' }), math(X(11) - 10, Y(-4) + 40, 'M_3', { size: 28, fill: COL.pos, anchor: 'middle' }))
body.push(label(X(2) + 12, Y(-4) - 56, 't = 0 s', { size: 22, fill: COL.gray }), label(X(11) + 12, Y(-4) - 56, 't = 3 s', { size: 22, fill: COL.gray }))

// distance parcourue : cote de M0 à M3
const DY = Y(-5.2)
body.push(line(X(2), DY - 10, X(2), DY + 10, COL.ink, { w: 2.4 }), line(X(11), DY - 10, X(11), DY + 10, COL.ink, { w: 2.4 }))
body.push(arrow(X(6.5), DY, X(2), DY, COL.ink, { w: 2.6 }), arrow(X(6.5), DY, X(11), DY, COL.ink, { w: 2.6 }))
body.push(math(X(6.5), DY + 38, 'd = 9\\,\\u{m}', { size: 30, anchor: 'middle' }))

// relations
body.push(math(OX - 36, 598, 'x(t) = 3t + 2', { size: 28 }), math(OX + 224, 598, 'y(t) = −4', { size: 28 }), math(OX + 424, 598, 'v = 3\\,\\u{m/s}', { size: 28, fill: COL.vit }), math(OX + 644, 598, '\\vec{a} = \\vec{0}', { size: 28, fill: COL.acc }))

// légende
let lx = 40
for (const [c, w, txt] of [[COL.pos, 4, 'positions et projections'], [COL.vit, 5, 'vecteur vitesse (échelle propre)'], [COL.gray, 4, 'trajectoire']]) {
  body.push(line(lx, 644, lx + 38, 644, c, { w }), label(lx + 48, 651, txt, { size: 22 }))
  lx += 48 + txt.length * 9.6 + 34
}

export default svg({
  h: 676,
  title: 'Trajectoire rectiligne et distance parcourue',
  desc: "Repère orthonormé gradué en mètres, avec la même échelle sur les deux axes. La trajectoire est la demi-droite horizontale d'équation y = −4 m, pour x supérieur ou égal à 2 m. Le mobile passe par M0(2 ; −4) à t = 0 s et par M3(11 ; −4) à t = 3 s. Les projections de ces points sur les axes sont en pointillés. Le vecteur vitesse, de norme 3 m/s, est orienté dans le sens positif de l'axe des abscisses. La distance parcourue entre M0 et M3 vaut 9 m. L'accélération est nulle.",
  colors: [COL.pos, COL.gray, COL.vit, COL.acc, COL.ink],
  body: body.join(''),
})
