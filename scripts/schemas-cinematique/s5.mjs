import { COL, svg, math, label, arrow, line, dot, poly, rightAngle, unit } from './lib.mjs'

const rad = (d) => (d * Math.PI) / 180
const body = []
const circ = (cx, cy, r, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${COL.gray}" stroke-width="3" ${extra}/>`

// ===== Panneau gauche : un mobile sur le cercle =====
const O = [270, 305], R = 185, TH = 38
const M = [O[0] + R * Math.cos(rad(TH)), O[1] - R * Math.sin(rad(TH))]
const er = [Math.cos(rad(TH)), -Math.sin(rad(TH))]        // rayon unitaire (O → M)
const et = [-Math.sin(rad(TH)), -Math.cos(rad(TH))]       // tangente unitaire, sens des θ croissants
body.push(circ(O[0], O[1], R))
// repère orthonormé (O, i, j)
body.push(arrow(O[0] - R - 30, O[1], O[0] + R + 50, O[1], COL.gray, { w: 2 }), arrow(O[0], O[1] + R + 30, O[0], O[1] - R - 50, COL.gray, { w: 2 }))
body.push(math(O[0] + R + 46, O[1] + 30, 'x', { size: 28, fill: COL.gray }), math(O[0] + 14, O[1] - R - 40, 'y', { size: 28, fill: COL.gray }))
body.push(arrow(O[0], O[1], O[0] + 52, O[1], COL.ink, { w: 3 }), arrow(O[0], O[1], O[0], O[1] - 52, COL.ink, { w: 3 }))
body.push(math(O[0] + 20, O[1] + 36, '\\vec{i}', { size: 26 }), math(O[0] - 34, O[1] - 36, '\\vec{j}', { size: 26 }))
// projections cartésiennes de M
body.push(line(M[0], M[1], M[0], O[1], COL.pos, { w: 2, dash: '7 6' }), line(M[0], M[1], O[0], M[1], COL.pos, { w: 2, dash: '7 6' }))
body.push(dot(M[0], O[1], 5, COL.pos), dot(O[0], M[1], 5, COL.pos))
body.push(math(M[0] + 6, O[1] + 34, 'x_M', { size: 26, fill: COL.pos }), math(O[0] - 46, M[1] + 9, 'y_M', { size: 26, fill: COL.pos }))
body.push(label(M[0] - 20, O[1] + 66, '= R cos θ', { size: 20, fill: COL.pos, italic: true }), label(O[0] - 100, M[1] + 36, '= R sin θ', { size: 20, fill: COL.pos, italic: true }))
// vecteur position
body.push(arrow(O[0], O[1], M[0], M[1], COL.pos, { w: 4 }))
{
  const mid = [O[0] + er[0] * R * 0.5, O[1] + er[1] * R * 0.5]
  body.push(math(mid[0] - 22, mid[1] - 26, '\\vec{OM}', { size: 28, fill: COL.pos }))
  body.push(line(O[0], O[1], O[0] - R, O[1], COL.gray, { w: 2, dash: '8 6' }), math(O[0] - R / 2 - 6, O[1] - 12, 'R', { size: 28, fill: COL.gray }))
}
// angle θ et sens positif
body.push(poly(Array.from({ length: 25 }, (_, i) => [O[0] + 70 * Math.cos(rad((TH * i) / 24)), O[1] - 70 * Math.sin(rad((TH * i) / 24))]), COL.ang, { w: 3.5 }))
body.push(math(O[0] + 96, O[1] - 26, 'θ', { size: 30, fill: COL.ang }))
{
  const a0 = 110, a1 = 150, r = R + 34
  const pts = Array.from({ length: 21 }, (_, i) => [O[0] + r * Math.cos(rad(a0 + ((a1 - a0) * i) / 20)), O[1] - r * Math.sin(rad(a0 + ((a1 - a0) * i) / 20))])
  body.push(poly(pts.slice(0, -2), COL.ang, { w: 3.5 }))
  const p = pts[18], q = pts[20]
  body.push(arrow(p[0], p[1], q[0], q[1], COL.ang, { w: 3.5 }))
  body.push(label(24, 112, 'sens positif', { size: 20, fill: COL.ang, weight: 700 }))
}
// vitesse (tangente) et accélération (centripète)
const Vt = [M[0] + et[0] * 120, M[1] + et[1] * 120]
const At = [M[0] - er[0] * 85, M[1] - er[1] * 85]
body.push(arrow(M[0], M[1], Vt[0], Vt[1], COL.vit, { w: 4.5 }), arrow(M[0], M[1], At[0], At[1], COL.acc, { w: 4.5 }))
body.push(math(Vt[0] + 12, Vt[1] + 6, '\\vec{v}', { size: 30, fill: COL.vit }))
body.push(math(At[0] - 54, At[1] + 30, '\\vec{a}', { size: 30, fill: COL.acc }))
body.push(rightAngle(M[0], M[1], [-er[0], -er[1]], et, 16, COL.ink))
body.push(dot(M[0], M[1], 8), dot(O[0], O[1], 6))
body.push(math(M[0] + 14, M[1] + 36, 'M', { size: 30 }), math(O[0] - 34, O[1] + 34, 'O', { size: 28 }))

// ===== Séparation =====
body.push(line(560, 36, 560, 540, COL.grid, { w: 2 }))

// ===== Panneau droit : quatre positions =====
const C = [775, 190], r = 105
body.push(label(775, 52, 'Quatre positions du mobile', { size: 22, anchor: 'middle', weight: 700 }))
body.push(circ(C[0], C[1], r))
body.push(dot(C[0], C[1], 5), math(C[0] + 10, C[1] + 28, 'O', { size: 24 }))
;[45, 135, 225, 315].forEach((d, k) => {
  const p = [C[0] + r * Math.cos(rad(d)), C[1] - r * Math.sin(rad(d))]
  const e = [Math.cos(rad(d)), -Math.sin(rad(d))], t = [-Math.sin(rad(d)), -Math.cos(rad(d))]
  body.push(arrow(p[0], p[1], p[0] + t[0] * 62, p[1] + t[1] * 62, COL.vit, { w: 3.5 }), arrow(p[0], p[1], p[0] - e[0] * 46, p[1] - e[1] * 46, COL.acc, { w: 3.5 }))
  body.push(dot(p[0], p[1], 6))
  body.push(math(p[0] + e[0] * 20 - 8, p[1] + e[1] * 22 + 8, `M_${k + 1}`, { size: 22 }))
})
body.push(label(775, 328, 'vitesse : norme constante', { size: 20, anchor: 'middle', fill: '#15803D' }))
body.push(label(775, 352, 'accélération : norme constante, vers O', { size: 19, anchor: 'middle', fill: COL.acc }))
// relations
body.push(math(600, 410, 'v = R|ω|', { size: 32 }))
body.push(math(600, 460, 'a = v²/R = Rω²', { size: 32 }))
body.push(math(600, 512, '\\vec{a} = −ω²\\,\\vec{OM}', { size: 32 }))
body.push(label(600, 546, 'Échelles de v et de a distinctes.', { size: 18, fill: COL.gray, italic: true }))

// Légende
const LG = 586
let lx = 24
for (const [c, w, txt] of [[COL.pos, 4, 'position OM'], [COL.vit, 4.5, 'vitesse'], [COL.acc, 4.5, 'accélération'], [COL.ang, 3.5, 'angle θ']]) {
  body.push(arrow(lx, LG, lx + 38, LG, c, { w }), label(lx + 48, LG + 7, txt, { size: 20 }))
  lx += 48 + txt.length * 9.6 + 30
}

export default svg({
  title: 'Mouvement circulaire uniforme',
  desc: "Mobile M sur un cercle de centre O et de rayon R, dans un repère orthonormé. L'abscisse angulaire θ est repérée à partir de l'axe Ox dans le sens positif de rotation. Le vecteur vitesse est tangent au cercle, perpendiculaire au rayon OM ; le vecteur accélération est dirigé vers le centre O. Un second schéma montre vitesse et accélération en quatre positions, de normes constantes. Relations : v = R|ω|, a = v²/R = Rω², a = −ω² OM.",
  colors: [COL.gray, COL.pos, COL.vit, COL.acc, COL.ang, COL.ink],
  body: body.join(''),
})
