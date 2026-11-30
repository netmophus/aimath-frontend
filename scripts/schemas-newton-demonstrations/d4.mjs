import { svg, math, label, arrow, line, dot, poly } from '../schemas-cinematique/lib.mjs'
import { C, seq } from '../schemas-newton/outils.mjs'
import { seqv } from './outils.mjs'

// Deux chariots qui se repoussent : mA = 2 kg, mB = 4 kg, vitesses initiales nulles ; après : vA,x = 3 m/s, vB,x = −1,5 m/s.
// Échelles : vitesses 36 px par m/s ; quantités de mouvement 9 px par kg·m/s (deux échelles distinctes).
export const MA = 2, MB = 4, VA = 3, VB = -1.5, KV = 36, KP = 9
export const COL_P = '#0E7490'
export const PB = 250 // décalage vertical du panneau B
// positions (x, largeur) : B à gauche, A à droite ; les déplacements sont inversement proportionnels aux masses (G fixe)
export const AVANT = { B: [320, 150], A: [530, 120] }
export const APRES = { B: [240, 150], A: [690, 120] }
const body = []
const sub = (x, y, expr, o = {}) => seq(x, y, [expr], { size: 28, ...o }).svg

function ressort(x0, x1, y, n = 7, a = 11) {
  const pts = [[x0, y]]
  for (let i = 0; i < n; i++) pts.push([x0 + ((i + 0.5) / n) * (x1 - x0), y + (i % 2 ? a : -a)])
  pts.push([x1, y])
  return poly(pts, C.ink, { w: 3 })
}
function chariot(id, x, w, y, nom, m) {
  return `<rect id="${id}" x="${x}" y="${y}" width="${w}" height="50" rx="8" fill="#F1F5F9" stroke="${C.ink}" stroke-width="3"/>` +
    `<circle cx="${x + 24}" cy="${y + 60}" r="10" fill="${C.ink}"/><circle cx="${x + w - 24}" cy="${y + 60}" r="10" fill="${C.ink}"/>` +
    label(x + w / 2, y + 33, `${nom} · ${m} kg`, { size: 24, anchor: 'middle', weight: 700 })
}
const sol = (y, x0 = 150, x1 = 880) => line(x0, y, x1, y, C.gray, { w: 3 })
const frontiere = (x0, x1, y0, y1) => `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="16" fill="none" stroke="${C.gray}" stroke-width="3" stroke-dasharray="10 7"/>`

// ---- panneau A : avant ----
body.push(`<g id="avant">`, label(20, 36, 'A. Avant l’interaction', { size: 26, weight: 700 }))
body.push(frontiere(300, 670, 96, 206), label(306, 124, 'système', { size: 22, fill: C.gray }))
body.push(chariot('chariot-B-avant', AVANT.B[0], AVANT.B[1], 130, 'B', MB), chariot('chariot-A-avant', AVANT.A[0], AVANT.A[1], 130, 'A', MA))
body.push(ressort(AVANT.B[0] + AVANT.B[1], AVANT.A[0], 155, 8, 11))
body.push(sol(200))
body.push(label(20, 100, 'Vitesses initiales nulles', { size: 24 }))
body.push(seqv(20, 160, [{ vec: 'p', sub: 'i' }, ' = ', { vec: '0' }], { size: 36 }).svg)
body.push('</g>')
// axe et échelles
body.push(arrow(720, 60, 800, 60, C.gray, { w: 3 }), math(818, 68, 'x', { size: 28, fill: C.gray }), label(850, 68, 'vers la droite', { size: 22, fill: C.gray }))
body.push(line(720, 106, 760, 106, C.vit, { w: 5 }), label(772, 114, 'v : 36 px par m/s', { size: 22 }))
body.push(line(720, 142, 760, 142, COL_P, { w: 5 }), label(772, 150, 'p : 9 px par kg·m/s', { size: 22 }))
body.push(line(0, PB - 10, 1000, PB - 10, '#CBD5E1', { w: 2 }))

// ---- panneau B : après ----
const cb = APRES.B[0] + APRES.B[1] / 2, ca = APRES.A[0] + APRES.A[1] / 2
const yv = PB + 120, yc = PB + 170, yp = PB + 290
body.push(`<g id="apres">`, label(20, PB + 36, 'B. Après la séparation', { size: 26, weight: 700 }))
body.push(frontiere(220, 850, yc - 30, yc + 86), label(226, yc - 4, 'système', { size: 22, fill: C.gray }))
body.push(chariot('chariot-B-apres', APRES.B[0], APRES.B[1], yc, 'B', MB), chariot('chariot-A-apres', APRES.A[0], APRES.A[1], yc, 'A', MA))
body.push(ressort(APRES.A[0] - 90, APRES.A[0], yc + 25, 8, 11))
body.push(sol(yc + 70))
// vitesses (vert), au-dessus des chariots
body.push(`<g id="vitesses">`, arrow(cb, yv, cb + KV * VB, yv, C.vit, { w: 5 }), arrow(ca, yv, ca + KV * VA, yv, C.vit, { w: 5 }), dot(cb, yv, 5, C.pos), dot(ca, yv, 5, C.pos), '</g>')
body.push(seqv(cb + KV * VB - 66, yv + 10, [{ vec: 'v', sub: 'B' }], { size: 30, fill: C.vit }).svg, seqv(ca + KV * VA + 12, yv + 10, [{ vec: 'v', sub: 'A' }], { size: 30, fill: C.vit }).svg)
body.push(sub(cb - 118, PB + 70, 'v_{B,x}\\,=\\,−1{,}5\\,\\u{m/s}'.replace('{,}', ','), { fill: C.vit, size: 26 }), sub(ca - 80, PB + 70, 'v_{A,x}\\,=\\,3\\,\\u{m/s}', { fill: C.vit, size: 26 }))
// quantités de mouvement (cyan), sous les chariots : mêmes normes, sens opposés
body.push(`<g id="quantites">`, line(cb, yc + 82, cb, yp - 8, C.gray, { w: 2, dash: '5 5' }), line(ca, yc + 82, ca, yp - 8, C.gray, { w: 2, dash: '5 5' }))
body.push(arrow(cb, yp, cb + KP * MB * VB, yp, COL_P, { w: 5 }), arrow(ca, yp, ca + KP * MA * VA, yp, COL_P, { w: 5 }), dot(cb, yp, 5, C.pos), dot(ca, yp, 5, C.pos), '</g>')
body.push(seqv(cb + KP * MB * VB - 66, yp + 10, [{ vec: 'p', sub: 'B' }], { size: 30, fill: COL_P }).svg, seqv(ca + KP * MA * VA + 12, yp + 10, [{ vec: 'p', sub: 'A' }], { size: 30, fill: COL_P }).svg)
body.push(sub(cb - 170, yp + 44, 'p_{B,x}\\,=\\,4\\,×\\,(−1,5)\\,=\\,−6\\,\\u{kg·m/s}', { fill: COL_P, size: 26 }), sub(ca - 100, yp + 44, 'p_{A,x}\\,=\\,2\\,×\\,3\\,=\\,6\\,\\u{kg·m/s}', { fill: COL_P, size: 26 }))
body.push('</g>')
// conclusion
const yz = yp + 110
body.push(line(0, yz - 40, 1000, yz - 40, '#CBD5E1', { w: 2 }))
body.push(seq(20, yz + 8, ['p_{f,x}\\,=\\,6\\,−\\,6\\,=\\,0\\,\\u{kg·m/s}'], { size: 32 }).svg)
body.push(`<rect x="540" y="${yz - 34}" width="440" height="64" rx="10" fill="none" stroke="${C.ink}" stroke-width="3"/>`)
body.push(seqv(760, yz + 10, [{ vec: 'p', sub: 'i' }, ' = ', { vec: 'p', sub: 'f' }], { size: 36, anchor: 'middle' }).svg)

export default svg({
  h: yz + 50,
  title: 'Conservation de la quantité de mouvement de deux chariots qui se repoussent',
  desc: "Deux panneaux. A : avant l'interaction, le chariot B de 4 kg à gauche et le chariot A de 2 kg à droite sont immobiles de part et d'autre d'un ressort comprimé, à l'intérieur d'un système délimité qui contient les deux chariots et le ressort ; la quantité de mouvement initiale est nulle. B : après la séparation, B se déplace vers la gauche à 1,5 m/s et A vers la droite à 3 m/s ; la vitesse de A est double de celle de B. Leurs quantités de mouvement valent moins 6 et plus 6 kg·m/s : même norme, sens opposés, somme nulle. La quantité de mouvement finale est égale à la quantité de mouvement initiale.",
  colors: [C.vit, COL_P, C.gray],
  body: body.join(''),
})
