import { svg, math, label, arrow, line, dot, poly } from '../schemas-cinematique/lib.mjs'
import { C, seq, SFEXT, puce } from './outils.mjs'

// Même bille, même vitesse initiale, positions relevées à intervalles de temps égaux τ.
// Modèle : résistance constante k (en px/τ²) → x_n = V0·n − ½·k·n²  (k : sable 44, sol rugueux 22, sol lisse 11, idéal 0).
export const V0 = 110
export const SITUATIONS = [
  { id: 'sable', titre: '1. Surface sableuse', note: 'résistance importante', k: 44, N: 2, fk: 66 },
  { id: 'rugueux', titre: '2. Surface rugueuse', note: 'résistance moins importante', k: 22, N: 4, fk: 33 },
  { id: 'lisse', titre: '3. Surface lisse', note: 'résistance faible', k: 11, N: 8, fk: 16 },
  { id: 'ideal', titre: '4. Surface horizontale idéale', note: 'aucune résistance', k: 0, N: 6, fk: 0 },
]
export const X0 = 150
export const xn = (k, n) => V0 * n - 0.5 * k * n * n
const body = []
const ROW = [210, 400, 590, 800] // ordonnée du sol de chaque situation
body.push(label(500, 38, 'Une même bille, la même vitesse initiale', { size: 26, weight: 700, anchor: 'middle' }))
body.push(label(500, 66, 'Positions relevées à intervalles de temps égaux', { size: 22, fill: C.gray, anchor: 'middle' }))

SITUATIONS.forEach((s, i) => {
  const gy = ROW[i], cy = gy - 22
  body.push(puce(30, gy - 100, i + 1), label(58, gy - 92, s.titre.slice(3), { size: 24, weight: 700 }), label(58 + s.titre.length * 11.5, gy - 92, '—  ' + s.note, { size: 22, fill: C.gray }))
  // sol
  if (s.id === 'sable') for (let x = 110; x < 960; x += 9) body.push(dot(x + ((x * 7) % 5), gy + 8 + ((x * 3) % 12), 2.2, '#B45309'))
  if (s.id === 'rugueux') body.push(poly(Array.from({ length: 107 }, (_, j) => [110 + j * 8, gy + (j % 2 ? 6 : -1)]), C.gray, { w: 3 }))
  if (s.id === 'sable') body.push(line(110, gy + 2, 960, gy + 2, '#B45309', { w: 3 }))
  if (s.id === 'lisse' || s.id === 'ideal') body.push(line(110, gy + 2, 960, gy + 2, C.gray, { w: 4 }))
  // positions (cercles) à intervalles de temps égaux ; la distance entre deux positions successives est x_{n+1} − x_n
  for (let n = 0; n <= s.N; n++) body.push(`<circle cx="${(X0 + xn(s.k, n)).toFixed(1)}" cy="${cy}" r="${n === 0 ? 11 : 7}" fill="${C.pos}"/>`)
  // vitesse initiale (même longueur dans les quatre situations)
  body.push(arrow(X0, cy - 26, X0 + 78, cy - 26, C.vit, { w: 5 }), math(X0 + 92, cy - 18, '\\vec{v}_0', { size: 26, fill: C.vit }))
  // frottement (décroissant), poids et réaction
  if (s.fk) body.push(arrow(X0 - 18, cy + 0, X0 - 18 - s.fk, cy, C.force, { w: 5 }), math(X0 - 18 - s.fk - 6, cy - 12, '\\vec{f}', { size: 26, fill: C.force, anchor: 'end' }))
  if (s.id === 'sable') body.push(label(X0 + xn(s.k, 2) + 34, cy + 7, 'arrêt rapide', { size: 22, fill: C.gray }))
  if (s.id === 'rugueux') body.push(label(X0 + xn(s.k, 4) + 34, cy + 7, 'arrêt plus loin', { size: 22, fill: C.gray }))
  if (s.id === 'lisse') body.push(label(X0 + xn(s.k, 8) + 34, cy + 7, 'arrêt encore plus loin', { size: 22, fill: C.gray }))
  if (s.id === 'ideal') {
    body.push(arrow(X0 + xn(0, 6) + 14, cy, X0 + xn(0, 6) + 90, cy, C.pos, { w: 3, dash: '6 5' }))
    const bx = X0 + 330, by = cy
    body.push(arrow(bx, by - 4, bx, by - 54, C.force, { w: 5 }), math(bx + 14, by - 34, '\\vec{R}', { size: 26, fill: C.force }))
    body.push(arrow(bx, by + 2, bx, by + 52, C.force, { w: 5 }), math(bx + 14, by + 52, '\\vec{P}', { size: 26, fill: C.force }))
    body.push(`<circle cx="${bx}" cy="${by}" r="7" fill="${C.pos}"/>`)
    body.push(seq(X0, gy + 96, [...SFEXT, ' = \\vec{0}'], { size: 30, fill: C.force }).svg)
    body.push(seq(X0 + 330, gy + 96, ['\\vec{v}', { sub: 'G' }], { size: 30, fill: C.vit }).svg, label(X0 + 330 + 54, gy + 96, '= constante', { size: 26, fill: C.vit }))
    body.push(label(X0, gy + 138, 'Le poids existe toujours : il est compensé par la réaction du support.', { size: 21, fill: C.gray }))
  }
  if (i < 3) body.push(line(12, gy + 36, 988, gy + 36, C.grid, { w: 1.6 }))
})
body.push(label(24, 982, 'Comparaison qualitative : résistances supposées décroissantes (sable > sol rugueux > sol lisse > aucune).', { size: 20, fill: C.gray }))
let lx = 24
for (const [c, w, txt] of [[C.pos, 5, 'positions de la bille'], [C.vit, 5, 'vitesse initiale'], [C.force, 5, 'forces'], [C.gray, 4, 'surface']]) {
  body.push(line(lx, 1016, lx + 38, 1016, c, { w }), label(lx + 48, 1023, txt, { size: 22 }))
  lx += 48 + txt.length * 9.6 + 40
}

export default svg({
  h: 1050,
  title: 'Influence des résistances au mouvement et principe d’inertie',
  desc: "Quatre situations comparatives avec la même bille lancée à la même vitesse initiale, positions relevées à intervalles de temps égaux. Sur le sable, les positions successives se rapprochent vite et la bille s'arrête rapidement. Sur un sol rugueux, elle parcourt une distance plus grande. Sur un sol lisse, elle va encore plus loin. Sur une surface horizontale idéale sans résistance, le poids et la réaction du support se compensent, la somme des forces extérieures est nulle et les positions restent régulièrement espacées : le mouvement du centre d'inertie est rectiligne uniforme, vecteur vitesse constant. La comparaison est qualitative.",
  colors: [C.gray, C.pos, C.vit, C.force],
  body: body.join(''),
})
