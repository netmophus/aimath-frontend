import { svg, math, label, arrow, line, dot } from '../schemas-cinematique/lib.mjs'
import { C, seq, SFEXT, puce } from './outils.mjs'

// Deux chariots, même résultante horizontale de 8 N : a = F / m.
export const CHARIOTS = [
  { id: 1, m: 2, F: 8, a: 4 },
  { id: 2, m: 4, F: 8, a: 2 },
]
export const KF = 18 // échelle des forces : 18 px par newton
export const KA = 25 // échelle des accélérations : 25 px par m/s²
const CX = 330 // abscisse de G (identique pour les deux chariots)
const body = []
body.push(label(500, 38, 'Même force résultante, deux masses différentes', { size: 26, weight: 700, anchor: 'middle' }))

CHARIOTS.forEach((c, i) => {
  const gy = 250 + i * 300, gyc = gy - 47 // sol, ordonnée de G
  const w = i === 0 ? 150 : 210
  body.push(puce(30, gy - 150, c.id), label(58, gy - 142, `Chariot ${c.id}`, { size: 26, weight: 700 }))
  body.push(math(180, gy - 142, `m_${c.id} = ${c.m}\\,\\u{kg}`, { size: 28, fill: C.ink }))
  // sol, chariot, roues
  body.push(line(110, gy, 940, gy, C.gray, { w: 4 }))
  body.push(`<rect x="${CX - w / 2}" y="${gy - 80}" width="${w}" height="56" rx="8" fill="#F1F5F9" stroke="${C.ink}" stroke-width="2.5"/>`)
  for (const dx of [-w / 2 + 28, w / 2 - 28]) body.push(`<circle cx="${CX + dx}" cy="${gy - 12}" r="12" fill="#fff" stroke="${C.ink}" stroke-width="2.5"/>`)
  // résultante des forces (rouge), à partir de G
  body.push(arrow(CX, gyc, CX + c.F * KF, gyc, C.force, { w: 6 }), dot(CX, gyc, 7, C.pos))
  body.push(math(CX - 18, gyc - 40, 'G', { size: 26, fill: C.pos, anchor: 'end' }))
  body.push(seq(CX + c.F * KF + 16, gyc + 8, [...SFEXT, ` = ${c.F}\\,\\u{N}`], { size: 28, fill: C.force }).svg)
  // accélération (violet), échelle propre : tracée sous le sol, rattachée à G par un pointillé
  const ay = gy + 62
  body.push(line(CX, gyc + 8, CX, ay - 6, C.gray, { w: 2, dash: '5 5' }), dot(CX, ay, 7, C.pos))
  body.push(arrow(CX, ay, CX + c.a * KA, ay, C.accel, { w: 6 }))
  body.push(seq(CX + c.a * KA + 16, ay + 8, [`\\vec{a}_${c.id} = ${c.a}\\,\\u{m/s²}`], { size: 28, fill: C.accel }).svg)
  body.push(label(CX - 36, ay + 8, 'accélération', { size: 20, fill: C.gray, anchor: 'end' }))
  // calcul
  body.push(math(640, gy - 142, `a_${c.id} = F / m_${c.id} = ${c.F} / ${c.m} = ${c.a}\\,\\u{m/s²}`, { size: 26, fill: C.ink }))
  if (i === 0) body.push(line(12, gy + 118, 988, gy + 118, C.grid, { w: 2 }))
})
// conclusion
{
  const y = 760
  const rel = seq(500, y + 8, ['\\vec{a}', { sub: 'G' }, ' = ', '(', ...SFEXT, ') / m'], { size: 34, anchor: 'middle' })
  body.push(`<rect x="${500 - rel.w / 2 - 24}" y="${y - 40}" width="${rel.w + 48}" height="76" rx="10" fill="#fff" stroke="${C.ink}" stroke-width="2.5"/>`, rel.svg)
  body.push(label(500, y + 78, 'À force résultante constante, lorsque la masse double,', { size: 24, weight: 700, anchor: 'middle', fill: C.accel }))
  body.push(label(500, y + 110, 'l’accélération est divisée par deux.', { size: 24, weight: 700, anchor: 'middle', fill: C.accel }))
  body.push(label(500, y + 150, 'Échelles distinctes : forces (18 px par newton) et accélérations (25 px par m/s²).', { size: 20, fill: C.gray, anchor: 'middle' }))
}
let lx = 120
for (const [c, w, txt] of [[C.force, 6, 'force résultante'], [C.accel, 6, 'accélération'], [C.pos, 6, 'centre d’inertie G']]) {
  body.push(line(lx, 940, lx + 38, 940, c, { w }), label(lx + 48, 947, txt, { size: 22 }))
  lx += 48 + txt.length * 10.4 + 50
}

export default svg({
  h: 972,
  title: 'Influence de la masse sur l’accélération pour une même force résultante',
  desc: "Deux chariots sur une surface horizontale soumis à la même force résultante horizontale de 8 N, représentée par des vecteurs de même longueur. Le premier chariot a une masse de 2 kg et une accélération de 4 m/s² ; le second a une masse de 4 kg et une accélération de 2 m/s². Le vecteur accélération du premier chariot est exactement deux fois plus long que celui du second, avec une échelle distincte de celle des forces. Relation : a G égale la somme des forces extérieures divisée par m. À force résultante constante, lorsque la masse double, l'accélération est divisée par deux.",
  colors: [C.gray, C.pos, C.force, C.accel],
  body: body.join(''),
})
