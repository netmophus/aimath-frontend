import { svg, math, label, line, poly } from '../schemas-cinematique/lib.mjs'
import { C, puce } from './outils.mjs'

// Règle homogène lancée obliquement (pesanteur uniforme, résistance de l'air négligée).
//   x_G(t) = x0 + v0x·t ;  y_G(t) = y0 + v0y·t − ½·g·t² ;  θ(t) = θ0 + ω·t ;  A, B = G ± (L/2)(cos θ, sin θ)
export const MODELE = { x0: 0, y0: 0, v0x: 7, v0y: 5, g: 10, theta0: 0.35, omega: 2 * Math.PI, L: 0.7, dt: 0.125, n: 9, S: 116, X: 100 }
const M = MODELE
export const G = (t) => [M.x0 + M.v0x * t, M.y0 + M.v0y * t - 0.5 * M.g * t * t]
export const theta = (t) => M.theta0 + M.omega * t
export const A = (t) => { const [x, y] = G(t), a = theta(t); return [x + (M.L / 2) * Math.cos(a), y + (M.L / 2) * Math.sin(a)] }
export const B = (t) => { const [x, y] = G(t), a = theta(t); return [x - (M.L / 2) * Math.cos(a), y - (M.L / 2) * Math.sin(a)] }
export const instants = Array.from({ length: M.n }, (_, k) => k * M.dt)
const TMAX = (M.n - 1) * M.dt
const px = (gy) => ([x, y]) => [M.X + M.S * x, gy - M.S * y] // repère écran : origine (X, gy), y vers le haut
const XEND = M.X + M.S * M.v0x * TMAX // abscisse écran de la fin du vol
const body = []
const REGLE = '#94A3B8'
const pt = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`

function entete(gy, titre, n, ytitre) {
  body.push(puce(30, ytitre, n), label(58, ytitre + 9, titre, { size: 27, weight: 700 }))
  body.push(line(M.X - 50, gy, XEND + 30, gy, C.gray, { w: 2.2 }), label(XEND + 38, gy + 8, 'sol', { size: 22, fill: C.gray }))
}

// ===== Panneau 1 : vue globale, règle dessinée aux instants égaux =====
const GY1 = 285
{
  const gy = GY1, P = px(gy)
  entete(gy, 'Vue globale : la règle se translate et tourne', 1, 36)
  body.push(poly(Array.from({ length: 121 }, (_, i) => P(G((i / 120) * TMAX))), C.pos, { w: 3, dash: '8 6' }))
  for (const t of instants) body.push(`<path d="M${pt(P(A(t)))}L${pt(P(B(t)))}" fill="none" stroke="${REGLE}" stroke-width="9" stroke-linecap="round"/>`)
  for (const t of instants) {
    const a = P(A(t)), b = P(B(t)), g = P(G(t))
    body.push(`<circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="7" fill="${C.ang}"/>`, `<circle cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" r="7" fill="${C.B}"/>`, `<circle cx="${g[0].toFixed(1)}" cy="${g[1].toFixed(1)}" r="7" fill="${C.pos}"/>`)
  }
  const a0 = P(A(0)), b0 = P(B(0)), g0 = P(G(0))
  body.push(math(a0[0] + 14, a0[1] + 36, 'A', { size: 32, fill: C.ang }), math(b0[0] - 14, b0[1] + 36, 'B', { size: 32, fill: C.B }), math(g0[0] - 8, g0[1] + 40, 'G', { size: 32, fill: C.pos }))
  body.push(label(500, gy + 74, 'pointillés bleus : trajectoire de G (parabole) ; positions toutes les 0,125 s', { size: 22, fill: C.gray, anchor: 'middle' }))
}
body.push(line(12, 372, 988, 372, C.grid, { w: 2 }))

// ===== Panneau 2 : trajectoires comparées des points A, B et G =====
const GY2 = 640
{
  const gy = GY2, P = px(gy)
  entete(gy, 'Trajectoires comparées des points A, B et G', 2, 408)
  const dense = (f) => Array.from({ length: 161 }, (_, i) => P(f((i / 160) * TMAX)))
  body.push(poly(dense(A), C.ang, { w: 3.5 }), poly(dense(B), C.B, { w: 3.5 }), poly(dense(G), C.pos, { w: 5 }))
  for (const k of [1, 3, 5, 7]) {
    const t = instants[k], a = P(A(t)), b = P(B(t))
    body.push(line(a[0], a[1], b[0], b[1], C.gray, { w: 1.8, dash: '5 4' }))
  }
  for (const t of instants) {
    const a = P(A(t)), b = P(B(t)), g = P(G(t))
    body.push(`<circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="5" fill="${C.ang}"/>`, `<circle cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" r="5" fill="${C.B}"/>`, `<circle cx="${g[0].toFixed(1)}" cy="${g[1].toFixed(1)}" r="5" fill="${C.pos}"/>`)
  }
  body.push(label(500, gy + 84, 'pointillés gris : A, G et B alignés ; GA = GB = L/2, constante', { size: 22, fill: C.gray, anchor: 'middle' }))
}

// ===== Hypothèses et légende =====
body.push(line(12, 742, 988, 742, C.grid, { w: 2 }))
body.push(label(24, 778, 'Hypothèses : pesanteur uniforme et résistance de l’air négligée.', { size: 24, weight: 700 }))
body.push(math(24, 814, 'θ(t) = θ_0 + ω\\,t', { size: 28, fill: C.ang }), label(262, 814, 'rotation uniforme ; G : centre d’inertie, milieu de la règle', { size: 22, fill: C.gray }))
let lx = 24
for (const [c, w, txt] of [[C.pos, 5, 'G : parabole'], [C.ang, 5, 'A : trajectoire complexe'], [C.B, 5, 'B : trajectoire complexe']]) {
  body.push(line(lx, 852, lx + 38, 852, c, { w }), label(lx + 48, 859, txt, { size: 24 }))
  lx += 48 + txt.length * 11.6 + 36
}

export default svg({
  h: 884,
  title: 'Trajectoires des différents points d’un solide en translation et en rotation',
  desc: "Une règle homogène est lancée obliquement dans les airs et tourne sur elle-même à vitesse angulaire constante. Neuf positions de la règle sont représentées à intervalles de temps égaux de 0,125 s, avec l'extrémité A en orange, l'extrémité B en rose et le centre d'inertie G, milieu de la règle, en bleu. Le centre d'inertie G décrit une trajectoire parabolique, tandis que les trajectoires des extrémités A et B sont plus complexes, car elles combinent le mouvement de G et la rotation de la règle. Les extrémités restent à distance constante de G. Hypothèses : pesanteur uniforme et résistance de l'air négligée.",
  colors: [C.gray, C.pos, C.ang, C.B],
  body: body.join(''),
})
