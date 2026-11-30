import { COL, svg, math, label, arrow, line, dot, poly, unit, rightAngle } from './lib.mjs'

const rad = (d) => (d * Math.PI) / 180
// Trajectoire : ellipse (repère écran, y vers le bas), mobile en M au paramètre T0, parcours dans le sens de t croissant.
const EX = 235, EY = 284, EA = 235, EB = 150, T0 = 33
const P = (t) => [EX + EA * Math.cos(rad(t)), EY - EB * Math.sin(rad(t))]
const Dir = (t) => unit(-EA * Math.sin(rad(t)), -EB * Math.cos(rad(t)))
const kappa = (t) => (EA * EB) / (EA * EA * Math.sin(rad(t)) ** 2 + EB * EB * Math.cos(rad(t)) ** 2) ** 1.5
const M = P(T0), Tv = Dir(T0)
// Normale unitaire vers l'intérieur (côté du centre de courbure), perpendiculaire exacte à T
let Nv = [-Tv[1], Tv[0]]
if (Nv[0] * (EX - M[0]) + Nv[1] * (EY - M[1]) < 0) Nv = [Tv[1], -Tv[0]]
const R = 1 / kappa(T0)
const C = [M[0] + Nv[0] * R, M[1] + Nv[1] * R]

const ACC = '#DC2626', AT = '#EF4444', AN = '#991B1B', BASE = '#1E293B'
const at = (p, d, l) => [p[0] + d[0] * l, p[1] + d[1] * l]
const body = []

// ===== Panneau A : repère de Frenet et cercle de courbure =====
body.push(label(20, 54, 'Repère de Frenet en M', { size: 24, weight: 700 }))
body.push(poly(Array.from({ length: 91 }, (_, i) => P(-20 + (170 * i) / 90)), COL.gray, { w: 3 }))
body.push(`<circle cx="${C[0].toFixed(1)}" cy="${C[1].toFixed(1)}" r="${R.toFixed(1)}" fill="none" stroke="${COL.gray}" stroke-width="2.2" stroke-dasharray="9 7"/>`)
body.push(label(C[0], C[1] + R + 30, 'cercle de courbure', { size: 21, fill: COL.gray, italic: true, anchor: 'middle' }))
body.push(line(M[0], M[1], C[0], C[1], COL.gray, { w: 2 }))
{
  const mid = at(M, Nv, R * 0.68)
  body.push(math(mid[0] + 14, mid[1] + 6, 'R', { size: 30, fill: COL.gray }))
}
body.push(`<path d="M${(C[0] - 9).toFixed(1)} ${C[1].toFixed(1)}h18M${C[0].toFixed(1)} ${(C[1] - 9).toFixed(1)}v18" stroke="${COL.gray}" stroke-width="2.5" stroke-linecap="round"/>`)
body.push(math(C[0] - 30, C[1] + 34, 'C', { size: 30 }))
body.push(arrow(M[0], M[1], ...at(M, Tv, 150), COL.vit, { w: 4 }))
{
  const q = at(M, Tv, 150)
  body.push(math(q[0] - 40, q[1] - 14, '\\vec{v}', { size: 32, fill: COL.vit }))
}
body.push(arrow(M[0], M[1], ...at(M, Tv, 78), BASE, { w: 3.5 }), arrow(M[0], M[1], ...at(M, Nv, 78), BASE, { w: 3.5 }))
body.push(rightAngle(M[0], M[1], Tv, Nv, 16, BASE))
{
  const t = at(M, Tv, 78), n = at(M, Nv, 78)
  body.push(math(t[0] + 8, t[1] - 22, '\\vec{T}', { size: 32 }))
  body.push(math(n[0] - 40, n[1] + 4, '\\vec{N}', { size: 32 }))
}
body.push(dot(M[0], M[1], 8), math(M[0] + 16, M[1] + 40, 'M', { size: 32 }))
body.push(label(20, 560, 'Exemple : mouvement curviligne accéléré (v augmente).', { size: 21, fill: COL.gray }))

// ===== Séparation =====
body.push(line(572, 40, 572, 520, COL.grid, { w: 2 }))

// ===== Panneau B : composantes de l'accélération =====
const O = [850, 272]
body.push(label(595, 54, 'Décomposition de l′accélération', { size: 24, weight: 700 }))
const aT = at(O, Tv, 105), aN = at(O, Nv, 120)
const aR = [aT[0] + aN[0] - O[0], aT[1] + aN[1] - O[1]]
body.push(line(...at(O, Tv, -40), ...at(O, Tv, 200), COL.grid, { w: 1.8, dash: '6 6' }), line(...at(O, Nv, -40), ...at(O, Nv, 200), COL.grid, { w: 1.8, dash: '6 6' }))
body.push(poly([aT, aR], COL.gray, { w: 2, dash: '7 6' }), poly([aN, aR], COL.gray, { w: 2, dash: '7 6' }))
body.push(arrow(O[0], O[1], aT[0], aT[1], AT, { w: 4 }), arrow(O[0], O[1], aN[0], aN[1], AN, { w: 4 }), arrow(O[0], O[1], aR[0], aR[1], ACC, { w: 5 }))
body.push(rightAngle(O[0], O[1], Tv, Nv, 14, BASE))
body.push(dot(O[0], O[1], 7), math(O[0] + 12, O[1] + 40, 'M', { size: 30 }))
{
  const t = at(O, Tv, 200), n = at(O, Nv, 200)
  body.push(math(t[0] + 8, t[1] + 2, '\\vec{T}', { size: 28, fill: COL.gray }))
  body.push(math(n[0] - 6, n[1] + 34, '\\vec{N}', { size: 28, fill: COL.gray }))
  body.push(math(aT[0] - 62, aT[1] - 10, '\\vec{a}_T', { size: 30, fill: AT }))
  body.push(math(aN[0] + 14, aN[1] + 10, '\\vec{a}_N', { size: 30, fill: AN }))
  body.push(math(aR[0] - 36, aR[1] - 18, '\\vec{a}', { size: 32, fill: ACC }))
}
body.push(math(600, 486, '\\vec{a} = a_T\\,\\vec{T} + a_N\\,\\vec{N}', { size: 28 }))
body.push(math(600, 530, 'a_T = dv/dt', { size: 28, fill: AT }), math(800, 530, 'a_N = v²/R', { size: 28, fill: AN }))

// Légende
const LG = 590
let lx = 24
for (const [c, w, txt] of [[COL.vit, 4, 'vitesse'], [BASE, 3.5, 'vecteurs unitaires'], [AT, 4, 'a tangentielle'], [AN, 4, 'a normale'], [ACC, 5, 'a résultante']]) {
  body.push(arrow(lx, LG, lx + 38, LG, c, { w }), label(lx + 48, LG + 7, txt, { size: 20 }))
  lx += 48 + txt.length * 9.6 + 26
}

export default svg({
  title: "Décomposition de l'accélération dans le repère de Frenet",
  desc: "Mobile M sur une trajectoire curviligne. À gauche : cercle de courbure de centre C et de rayon R, vecteurs unitaires tangent T et normal N perpendiculaires, vecteur vitesse porté par T. À droite : le vecteur accélération est la somme de la composante tangentielle a_T portée par T et de la composante normale a_N portée par N dirigée vers le centre de courbure, construite par un parallélogramme. Relations : a = a_T T + a_N N, a_T = dv/dt, a_N = v²/R.",
  colors: [COL.vit, BASE, AT, AN, ACC],
  body: body.join(''),
})
