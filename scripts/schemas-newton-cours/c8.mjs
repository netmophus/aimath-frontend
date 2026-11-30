import { svg, math, label, arrow, line, dot } from '../schemas-cinematique/lib.mjs'
import { C, seq } from '../schemas-newton/outils.mjs'

// Repère de Frenet : G sur un cercle de centre C et de rayon Rc ; T tangent (sens du mouvement), N normal dirigé vers C.
// Résultante F = FT·T + FN·N construite en parallélogramme (côtés parallèles à T et N).
export const RC = 250, CX = 330, CY = 350, PHI = (60 * Math.PI) / 180
export const G = [CX + RC * Math.cos(PHI), CY - RC * Math.sin(PHI)]
export const T = [Math.sin(PHI), Math.cos(PHI)]
export const N = [-Math.cos(PHI), Math.sin(PHI)]
export const FT = 120, FN = 170, VN = 150, UNIT = 80
const add = (p, v, k) => [p[0] + k * v[0], p[1] + k * v[1]]
export const FTT = add(G, T, FT), FNN = add(G, N, FN), FTOT = add(FTT, N, FN)
const body = []
const sub = (x, y, expr, o = {}) => seq(x, y, [expr], { size: 30, ...o }).svg

// trajectoire (arc de cercle parcouru dans le sens horaire) et rayon de courbure
const pt = (deg) => [CX + RC * Math.cos((deg * Math.PI) / 180), CY - RC * Math.sin((deg * Math.PI) / 180)]
const a0 = pt(125), a1 = pt(5)
body.push(`<path id="trajectoire" d="M${a0[0].toFixed(1)} ${a0[1].toFixed(1)}A${RC} ${RC} 0 0 1 ${a1[0].toFixed(1)} ${a1[1].toFixed(1)}" fill="none" stroke="${C.pos}" stroke-width="4"/>`)
body.push(label(a0[0] - 30, a0[1] + 44, 'trajectoire', { size: 22, fill: C.pos }))
body.push(line(G[0], G[1], CX, CY, C.gray, { w: 2.5, dash: '7 6' }), dot(CX, CY, 7, C.gray), math(CX - 24, CY + 10, 'C', { size: 28, fill: C.gray, anchor: 'middle' }))
const mid = add(G, N, 215)
body.push(math(mid[0] + 22, mid[1] + 6, 'R_{c}', { size: 28, fill: C.gray, anchor: 'middle' }))
// parallélogramme de décomposition
body.push(line(FTT[0], FTT[1], FTOT[0], FTOT[1], C.force, { w: 2.5, dash: '6 5' }), line(FNN[0], FNN[1], FTOT[0], FTOT[1], C.force, { w: 2.5, dash: '6 5' }))
// composantes (traits fins) et résultante
body.push(arrow(G[0], G[1], FTT[0], FTT[1], C.force, { w: 4 }), arrow(G[0], G[1], FNN[0], FNN[1], C.force, { w: 4 }), arrow(G[0], G[1], FTOT[0], FTOT[1], C.force, { w: 6.5 }))
// vitesse (vert), décalée côté extérieur ; origine commune G rappelée en pointillés
const vo = add(G, N, -44)
body.push(line(G[0], G[1], vo[0], vo[1], C.gray, { w: 2, dash: '4 4' }), arrow(vo[0], vo[1], vo[0] + VN * T[0], vo[1] + VN * T[1], C.vit, { w: 5 }))
// vecteurs unitaires (gris foncé, sans unité), au-dessus des composantes
body.push(arrow(G[0], G[1], G[0] + UNIT * T[0], G[1] + UNIT * T[1], C.ink, { w: 3 }), arrow(G[0], G[1], G[0] + UNIT * N[0], G[1] + UNIT * N[1], C.ink, { w: 3 }), dot(G[0], G[1], 8, C.pos))
// étiquettes
body.push(math(G[0] - 16, G[1] - 14, 'G', { size: 30, fill: C.pos, anchor: 'middle' }))
body.push(sub(vo[0] + VN * T[0] + 8, vo[1] + VN * T[1] - 2, '\\vec{v}_{G}', { fill: C.vit }))
const tt = add(G, T, UNIT), nn = add(G, N, UNIT)
body.push(sub(tt[0] + 4, tt[1] - 18, '\\vec{T}', { anchor: 'middle' }), sub(nn[0] - 12, nn[1] + 6, '\\vec{N}', { anchor: 'end' }))
body.push(sub(FTT[0] + 14, FTT[1] + 36, '\\vec{F}_{T}', { fill: C.force }), sub(FNN[0] - 12, FNN[1] + 10, '\\vec{F}_{N}', { fill: C.force, anchor: 'end' }), sub(FTOT[0] + 12, FTOT[1] + 22, '\\vec{F}_{rés}', { fill: C.force }))

// équations et légende
body.push(label(700, 40, 'Projection de la relation', { size: 22, fill: C.gray }), label(700, 68, 'fondamentale :', { size: 22, fill: C.gray }))
body.push(sub(700, 125, 'ΣF_{T} = m\\,dv/dt', { size: 36 }), sub(700, 185, 'ΣF_{N} = m\\,v^{2}/R_{c}', { size: 36 }))
body.push(label(700, 255, 'Vecteurs unitaires :', { size: 22, weight: 700 }), line(700, 288, 750, 288, C.ink, { w: 4 }), sub(762, 297, '\\vec{T}, \\vec{N}', { size: 26 }), label(700, 332, 'longueur 1, sans unité', { size: 22, fill: C.gray }))
body.push(label(700, 385, 'Forces (en newtons) :', { size: 22, weight: 700 }), line(700, 418, 750, 418, C.force, { w: 5 }), sub(762, 427, '\\vec{F}_{T}, \\vec{F}_{N}, \\vec{F}_{rés}', { size: 26, fill: C.force }))
body.push(sub(700, 475, '\\vec{F}_{rés} = \\vec{F}_{T} + \\vec{F}_{N}', { size: 28, fill: C.force }))

export default svg({
  h: 500,
  title: 'Décomposition de la résultante des forces dans le repère de Frenet',
  desc: "Une trajectoire courbe de centre de courbure C et de rayon de courbure Rc. Au point G, le vecteur unitaire tangent T est orienté dans le sens du mouvement et le vecteur unitaire normal N vers le centre C ; ils sont orthogonaux. La vitesse, en vert, est tangente. La résultante des forces est la diagonale du parallélogramme construit sur ses composantes tangentielle F T et normale F N. Les relations de projection sont somme des F T = m dv/dt et somme des F N = m v au carré sur Rc.",
  colors: [C.pos, C.gray, C.force, C.vit, C.ink],
  body: body.join(''),
})
