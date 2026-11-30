import { svg, math, label, arrow, line, dot } from '../schemas-cinematique/lib.mjs'
import { C, seq } from '../schemas-newton/outils.mjs'

// Quantité de mouvement p = m v. Échelles : vitesse 20 px par m/s ; quantité de mouvement 8 px par kg·m/s.
export const KV = 20, KP = 8
export const COL_P = '#0E7490'
export const CAS = {
  A: [{ m: 2, v: 6 }, { m: 4, v: 6 }],
  B: [{ m: 2, v: 3 }, { m: 2, v: 6 }],
}
const body = []
const PH = 270
const bloc = (ox, oy, i, { m, v }) => {
  const n = i <= 2 ? i : i - 2
  const p = m * v
  const gx = ox + 70, gy = oy + 112
  const w = 62 * Math.sqrt(m / 2), h = 42 * Math.sqrt(m / 2)
  body.push(`<g id="cas-${i}">`)
  body.push(seq(ox, oy + 22, [`m_${n}\\,=\\,${m}\\,\\u{kg}`], { size: 24 }).svg)
  body.push(line(ox, gy + h / 2 + 3, ox + 330, gy + h / 2 + 3, C.gray, { w: 2 }))
  body.push(`<rect x="${gx - w / 2}" y="${gy - h / 2}" width="${w}" height="${h}" rx="6" fill="#F1F5F9" stroke="${C.ink}" stroke-width="3"/>`)
  body.push(arrow(gx, gy, gx + KV * v, gy, C.vit, { w: 5 }), dot(gx, gy, 6, C.pos))
  body.push(seq(gx + KV * v + 10, gy - 16, [`\\vec{v}_${n}`], { size: 26 }).svg)
  body.push(seq(ox + 150, oy + 22, [`v_${n}\\,=\\,${v}\\,\\u{m/s}`], { size: 24, fill: C.vit }).svg)
  const py = gy + h / 2 + 46
  body.push(line(gx, gy + 8, gx, py - 6, C.gray, { w: 2, dash: '5 5' }))
  body.push(arrow(gx, py, gx + KP * p, py, COL_P, { w: 5 }), dot(gx, py, 5, C.pos))
  body.push(seq(gx + KP * p + 10, py + 8, [`\\vec{p}_${n}`], { size: 26, fill: COL_P }).svg)
  body.push(seq(ox, py + 52, [`p_${n}\\,=\\,m_${n}v_${n}\\,=\\,${p}\\,\\u{kg·m/s}`], { size: 24, fill: COL_P }).svg)
  body.push('</g>')
}
const panneau = (k, y0, titre, cas) => {
  body.push(`<g id="panneau-${k}">`, label(20, y0 + 30, titre, { size: 26, weight: 700 }))
  bloc(30, y0 + 50, k === 'A' ? 1 : 3, cas[0])
  bloc(530, y0 + 50, k === 'A' ? 2 : 4, cas[1])
  body.push('</g>')
}
panneau('A', 0, 'A. Même vitesse, masses différentes', CAS.A)
body.push(line(0, PH + 28, 1000, PH + 28, '#CBD5E1', { w: 2 }))
panneau('B', PH + 40, 'B. Même masse, vitesses différentes', CAS.B)
const yb = 2 * PH + 96
body.push(math(500, yb, '\\vec{p} = m\\vec{v}', { size: 32, anchor: 'middle' }))
body.push(`<line x1="150" y1="${yb + 32}" x2="190" y2="${yb + 32}" stroke="${C.vit}" stroke-width="5"/>`, label(198, yb + 40, 'vitesse : 20 px par m/s', { size: 22 }))
body.push(`<line x1="520" y1="${yb + 32}" x2="560" y2="${yb + 32}" stroke="${COL_P}" stroke-width="5"/>`, label(568, yb + 40, 'p : 8 px par kg·m/s', { size: 22 }))

export default svg({
  h: yb + 64,
  title: 'Influence de la masse et de la vitesse sur la quantité de mouvement',
  desc: "Deux panneaux. A : deux solides de même vitesse 6 m/s et de masses 2 kg et 4 kg ont des quantités de mouvement de 12 et 24 kg·m/s, la seconde étant double de la première. B : deux solides de même masse 2 kg et de vitesses 3 m/s et 6 m/s ont des quantités de mouvement de 6 et 12 kg·m/s. Les vecteurs vitesse sont en vert, les vecteurs quantité de mouvement en bleu-vert, avec deux échelles distinctes, et p = m v.",
  colors: [C.vit, COL_P, C.gray, C.ink, C.pos],
  body: body.join(''),
})
