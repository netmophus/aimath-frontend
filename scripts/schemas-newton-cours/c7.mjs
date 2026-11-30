import { svg, label, arrow, line, dot } from '../schemas-cinematique/lib.mjs'
import { C, seq } from '../schemas-newton/outils.mjs'

// Force, vitesse, accélération. m = 2 kg ; échelles distinctes : vitesse 20 px/(m/s) -> v = 5 m/s = 100 px ; force 30 px/N ; accélération 40 px/(m/s²).
export const M = 2, KF = 30, KA = 40, KV = 20, VN = 5
export const CAS = [
  { F: 0, ang: 0 },
  { F: 3, ang: 0 },
  { F: 3, ang: 180 },
  { F: 3, ang: 90 },
  { F: 3, ang: 55 },
]
const W = 333, H = 340
const body = []
const sub = (x, y, expr, o = {}) => seq(x, y, [expr], { size: 26, ...o }).svg
const u = (deg) => [Math.cos((deg * Math.PI) / 180), -Math.sin((deg * Math.PI) / 180)]
const titres = [
  ['1. Résultante nulle', 'v constante'],
  ['2. Même sens que v', 'mouvement accéléré'],
  ['3. Sens opposé à v', 'mouvement retardé'],
  ['4. Perpendiculaire à v', 'v change de direction'],
  ['5. Oblique par rapport à v', 'valeur et direction de v varient'],
]
CAS.forEach(({ F, ang }, i) => {
  const ox = (i % 3) * W, oy = Math.floor(i / 3) * H
  const gx = ox + (ang === 180 ? 190 : 110), gy = oy + 232
  body.push(`<g id="cas-${i + 1}">`)
  body.push(label(ox + W / 2, oy + 34, titres[i][0], { size: 22, weight: 700, anchor: 'middle' }))
  body.push(label(ox + W / 2, oy + H - 28, titres[i][1], { size: 22, fill: C.gray, anchor: 'middle' }))
  // vitesse (vert), depuis G
  body.push(arrow(gx, gy, gx + KV * VN, gy, C.vit, { w: 5 }), sub(gx + KV * VN - 4, gy + 38, '\\vec{v}_{G}', { fill: C.vit }))
  if (F === 0) {
    body.push(sub(gx + 6, gy - 44, '\\vec{F}_{rés} = \\vec{0}', { fill: C.force }), sub(gx + 6, gy - 84, '\\vec{a}_{G} = \\vec{0}', { fill: C.accel }))
  } else {
    const [ux, uy] = u(ang)
    const a = F / M
    if (ang === 0 || ang === 180) {
      // colinéaires à la vitesse : F et a décalés vers le haut, origine commune G rappelée en pointillés
      const dy = [30, 60]
      body.push(line(gx, gy - 8, gx, gy - dy[1], C.gray, { w: 2, dash: '4 4' }))
      body.push(arrow(gx, gy - dy[0], gx + ux * KF * F, gy - dy[0], C.force, { w: 5 }), arrow(gx, gy - dy[1], gx + ux * KA * a, gy - dy[1], C.accel, { w: 5 }))
      const tx = ux > 0 ? gx + ux * KF * F + 8 : gx + ux * KF * F - 6
      body.push(sub(tx, gy - dy[0] - 12, '\\vec{F}_{rés}', { fill: C.force, anchor: ux > 0 ? 'start' : 'end' }), sub(ux > 0 ? gx + ux * KA * a + 8 : gx + ux * KA * a - 6, gy - dy[1] - 12, '\\vec{a}_{G}', { fill: C.accel, anchor: ux > 0 ? 'start' : 'end' }))
    } else if (ang === 90) {
      // perpendiculaire : F depuis G, a parallèle décalée vers la gauche
      body.push(line(gx, gy, gx - 34, gy, C.gray, { w: 2, dash: '4 4' }))
      body.push(arrow(gx, gy, gx, gy - KF * F, C.force, { w: 5 }), arrow(gx - 34, gy, gx - 34, gy - KA * a, C.accel, { w: 5 }))
      body.push(sub(gx + 8, gy - KF * F + 6, '\\vec{F}_{rés}', { fill: C.force }), sub(gx - 44, gy - KA * a + 4, '\\vec{a}_{G}', { fill: C.accel, anchor: 'end' }))
    } else {
      // oblique : F depuis G avec composantes tangentielle et normale non nulles (pointillés), a parallèle décalée
      const fx = ux * KF * F, fy = uy * KF * F
      const nx = uy, ny = -ux // perpendiculaire à F (vers le haut-gauche)
      const off = 30
      body.push(line(gx, gy, gx + nx * off, gy + ny * off, C.gray, { w: 2, dash: '4 4' }))
      body.push(arrow(gx, gy, gx + fx, gy + fy, C.force, { w: 5 }), arrow(gx + nx * off, gy + ny * off, gx + nx * off + ux * KA * a, gy + ny * off + uy * KA * a, C.accel, { w: 5 }))
      body.push(line(gx + fx, gy + fy, gx + fx, gy, C.force, { w: 2, dash: '5 5' }), line(gx + fx, gy + fy, gx, gy + fy, C.force, { w: 2, dash: '5 5' }))
      body.push(sub(gx + fx + 8, gy + fy + 4, '\\vec{F}_{rés}', { fill: C.force }), sub(gx + nx * off + ux * KA * a - 18, gy + ny * off + uy * KA * a - 10, '\\vec{a}_{G}', { fill: C.accel, anchor: 'end' }))
    }
  }
  body.push(dot(gx, gy, 8, C.pos), sub(gx - 12, gy + 36, 'G', { fill: C.pos, anchor: 'end' }))
  body.push('</g>')
})
// cellule 6 : légende
{
  const ox = 2 * W, oy = H
  body.push(label(ox + 20, oy + 40, 'Légende', { size: 22, weight: 700 }))
  const lg = (y, col, expr, txt) => body.push(line(ox + 20, y, ox + 70, y, col, { w: 5 }), sub(ox + 82, y + 9, expr, { fill: col }), label(ox + 140, y + 8, txt, { size: 22 }))
  lg(oy + 84, C.vit, '\\vec{v}_{G}', 'vitesse')
  lg(oy + 126, C.force, '\\vec{F}_{rés}', 'résultante')
  lg(oy + 168, C.accel, '\\vec{a}_{G}', 'accélération')
  body.push(sub(ox + 20, oy + 226, '\\vec{a}_{G} = \\vec{F}_{rés} / m', { size: 28 }))
  body.push(label(ox + 20, oy + 266, 'm = 2 kg ; échelles distinctes', { size: 22, fill: C.gray }), label(ox + 20, oy + 294, 'origine G : pointillés', { size: 22, fill: C.gray }))
}
body.push(line(0, H, 1000, H, '#CBD5E1', { w: 2 }))

export default svg({
  h: 2 * H,
  title: 'Influence de la résultante des forces sur le vecteur vitesse',
  desc: "Cinq situations d'un solide de masse 2 kg, avec son centre d'inertie G, le vecteur vitesse en vert, la résultante des forces extérieures en rouge et le vecteur accélération en violet, de même direction et de même sens que la résultante. 1 : résultante nulle, vitesse constante. 2 : résultante de même sens que la vitesse, mouvement accéléré. 3 : résultante de sens opposé, mouvement retardé. 4 : résultante perpendiculaire à la vitesse, la direction de la vitesse change. 5 : résultante oblique, la valeur et la direction de la vitesse varient. La vitesse n'a pas nécessairement la direction de la résultante.",
  colors: [C.vit, C.force, C.accel, C.gray, C.pos],
  body: body.join(''),
})
