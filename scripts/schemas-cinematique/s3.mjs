import { COL, svg, math, mathWidth, label, arrow, line } from './lib.mjs'

const body = []
const W = 1000, H = 660
// Quatre situations en grille 2 × 2
const cases = [
  { n: 1, sv: +1, sa: +1 },
  { n: 2, sv: -1, sa: -1 },
  { n: 3, sv: +1, sa: -1 },
  { n: 4, sv: -1, sa: +1 },
]
const PW = 470, PH = 250
const sign = (s) => (s > 0 ? '> 0' : '< 0')
const GREEN = '#0F6B3A', BROWN = '#92510A'
cases.forEach((c, k) => {
  const px = 20 + (k % 2) * (PW + 20), py = 14 + Math.floor(k / 2) * (PH + 12)
  const accel = c.sv * c.sa > 0
  const fill = accel ? '#EAF6EE' : '#FDF1E4', edge = accel ? '#86C9A0' : '#E0B27A', ink = accel ? GREEN : BROWN
  body.push(`<rect x="${px}" y="${py}" width="${PW}" height="${PH}" rx="10" fill="${fill}" stroke="${edge}" stroke-width="1.5"/>`)
  body.push(`<circle cx="${px + 26}" cy="${py + 26}" r="15" fill="#1E293B"/>`, `<text x="${px + 26}" y="${py + 33}" font-size="20" font-family="Arial,Helvetica,sans-serif" font-weight="700" text-anchor="middle" fill="#fff">${c.n}</text>`)
  // signes algébriques et produit
  body.push(math(px + 56, py + 36, `v_x ${sign(c.sv)}`, { size: 26, fill: COL.vit }))
  body.push(math(px + 190, py + 36, `a_x ${sign(c.sa)}`, { size: 26, fill: COL.acc }))
  body.push(math(px + PW - 18, py + 36, `a_x v_x ${accel ? '> 0' : '< 0'}`, { size: 26, anchor: 'end', fill: ink }))
  // axe orienté
  const ay = py + 140, ax0 = px + 24, ax1 = px + PW - 30, ox = px + PW / 2
  body.push(arrow(ax0, ay, ax1, ay, COL.gray, { w: 2.5 }), math(ax1 - 4, ay + 32, 'x', { size: 26, fill: COL.gray }))
  body.push(line(ox, ay - 7, ox, ay + 7, COL.gray, { w: 2 }), math(ox - 6, ay + 32, 'O', { size: 24, fill: COL.gray }))
  // mobile
  const mx = ox + (c.sv > 0 ? -50 : 50)
  body.push(`<rect x="${mx - 17}" y="${ay - 28}" width="34" height="24" rx="5" fill="#1E293B"/><circle cx="${mx - 8}" cy="${ay - 3}" r="5" fill="#475569"/><circle cx="${mx + 8}" cy="${ay - 3}" r="5" fill="#475569"/>`)
  const cy = ay - 16
  const vy = cy - 46, ya = cy + 66
  // vitesse au-dessus du mobile, accélération en dessous
  body.push(line(mx, cy - 14, mx, vy, COL.vit, { w: 1.5, dash: '3 4' }), arrow(mx, vy, mx + c.sv * 120, vy, COL.vit, { w: 4.5 }))
  body.push(math(c.sv > 0 ? mx + 134 : mx - 160, vy + 9, '\\vec{v}', { size: 28, fill: COL.vit }))
  body.push(line(mx, cy + 8, mx, ya, COL.acc, { w: 1.5, dash: '3 4' }), arrow(mx, ya, mx + c.sa * 80, ya, COL.acc, { w: 4.5 }))
  body.push(math(c.sa > 0 ? mx + 94 : mx - 118, ya + 9, '\\vec{a}', { size: 28, fill: COL.acc }))
  // nature du mouvement
  body.push(label(px + PW / 2, py + PH - 12, accel ? 'Mouvement accéléré' : 'Mouvement retardé', { size: 24, anchor: 'middle', weight: 700, fill: ink }))
})

// Conditions générales
const by = 2 * PH + 40
const cond = (cx, y, m, txt, color) => {
  const w1 = mathWidth(m, 30), w2 = txt.length * 12.6
  const x0 = cx - (w1 + 16 + w2) / 2
  return math(x0, y, m, { size: 30, fill: color }) + label(x0 + w1 + 16, y, txt, { size: 24, fill: color, weight: 700 })
}
body.push(cond(255, by + 40, 'a_x v_x > 0', '⇒ accéléré', GREEN))
body.push(cond(745, by + 40, 'a_x v_x < 0', '⇒ retardé', BROWN))
body.push(label(500, by + 84, 'Une accélération négative ne signifie pas que le mobile ralentit : voir le cas 2.', { size: 20, anchor: 'middle', fill: COL.gray }))

export default svg({
  w: W, h: H,
  title: 'Mouvement accéléré et mouvement retardé',
  desc: "Quatre situations de mouvement rectiligne sur un axe orienté Ox : (1) vitesse et accélération positives, mouvement accéléré ; (2) vitesse et accélération négatives, mouvement accéléré ; (3) vitesse positive et accélération négative, mouvement retardé ; (4) vitesse négative et accélération positive, mouvement retardé. Le mouvement est accéléré si le produit a_x v_x est positif, retardé s'il est négatif.",
  colors: [COL.gray, COL.vit, COL.acc],
  body: body.join(''),
})
