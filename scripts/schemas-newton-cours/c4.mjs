import { svg, math, label, arrow, line } from '../schemas-cinematique/lib.mjs'
import { C } from '../schemas-newton/outils.mjs'

// Trois référentiels usuels, non à l'échelle. Panneaux de 333 px de large.
const body = []
const PW = 333
const axes = (x, y, L, a = 0) => {
  const ex = [Math.cos(a), -Math.sin(a)], ey = [-Math.sin(a), -Math.cos(a)]
  body.push(arrow(x, y, x + L * ex[0], y + L * ex[1], C.gray, { w: 3 }), arrow(x, y, x + L * ey[0], y + L * ey[1], C.gray, { w: 3 }))
  body.push(math(x + (L + 16) * ex[0], y + (L + 16) * ex[1] + 8, 'x', { size: 26, fill: C.gray, anchor: 'middle' }), math(x + (L + 16) * ey[0], y + (L + 16) * ey[1] + 8, 'y', { size: 26, fill: C.gray, anchor: 'middle' }))
}
const titre = (k, t1, t2) => {
  body.push(label(k * PW + PW / 2, 34, t1, { size: 24, weight: 700, anchor: 'middle' }), label(k * PW + PW / 2, 62, t2, { size: 22, fill: C.gray, anchor: 'middle' }))
}
const ligneUsage = (k, t1, t2) => body.push(label(k * PW + PW / 2, 452, t1, { size: 22, anchor: 'middle' }), label(k * PW + PW / 2, 480, t2, { size: 22, anchor: 'middle' }))
// étoiles lointaines
const etoile = (x, y) => body.push(`<path d="M${x} ${y - 7}L${x + 2} ${y - 2}L${x + 7} ${y}L${x + 2} ${y + 2}L${x} ${y + 7}L${x - 2} ${y + 2}L${x - 7} ${y}L${x - 2} ${y - 2}Z" fill="${C.gray}"/>`)

// 1. Copernic : origine au centre du Soleil, axes dirigés vers des étoiles lointaines
{
  const k = 0, cx = 166, cy = 250
  titre(k, 'Référentiel de Copernic', 'système solaire')
  body.push(`<ellipse cx="${cx}" cy="${cy}" rx="120" ry="78" fill="none" stroke="${C.gray}" stroke-width="2" stroke-dasharray="6 5"/>`, `<ellipse cx="${cx}" cy="${cy}" rx="66" ry="42" fill="none" stroke="${C.gray}" stroke-width="2" stroke-dasharray="6 5"/>`)
  body.push(`<circle cx="${cx}" cy="${cy}" r="17" fill="${C.ang}"/>`, `<circle cx="${cx + 101}" cy="${cy - 42}" r="8" fill="${C.pos}"/>`, `<circle cx="${cx - 54}" cy="${cy + 24}" r="6" fill="${C.pos}"/>`)
  axes(cx, cy, 120)
  etoile(cx + 150, cy - 132); etoile(cx - 140, cy - 142); etoile(cx + 6, cy - 168)
  body.push(label(cx + 24, cy + 40, 'O', { size: 24 }), label(cx, 372, 'axes fixes par rapport', { size: 22, fill: C.gray, anchor: 'middle' }), label(cx, 400, 'aux étoiles lointaines', { size: 22, fill: C.gray, anchor: 'middle' }))
  ligneUsage(k, 'Mouvement', 'des planètes')
}
// 2. géocentrique : Terre, Lune, satellite, axes de directions fixes
{
  const k = 1, cx = k * PW + 166, cy = 250
  titre(k, 'Référentiel géocentrique', 'Terre, Lune, satellite')
  body.push(`<circle cx="${cx}" cy="${cy}" r="86" fill="none" stroke="${C.gray}" stroke-width="2" stroke-dasharray="6 5"/>`, `<circle cx="${cx}" cy="${cy}" r="46" fill="none" stroke="${C.gray}" stroke-width="2" stroke-dasharray="6 5"/>`)
  body.push(`<circle cx="${cx}" cy="${cy}" r="24" fill="#BFDBFE" stroke="${C.pos}" stroke-width="3"/>`, `<circle cx="${cx + 61}" cy="${cy - 61}" r="11" fill="#E2E8F0" stroke="${C.ink}" stroke-width="2.5"/>`, `<rect x="${cx - 46 - 7}" y="${cy - 7}" width="14" height="14" fill="${C.ink}"/>`)
  axes(cx, cy, 116)
  body.push(label(cx + 74, cy - 78, 'Lune', { size: 22 }), label(cx - 54, cy + 36, 'S', { size: 22 }), label(cx, 372, 'axes ne tournant pas', { size: 22, fill: C.gray, anchor: 'middle' }), label(cx, 400, 'avec la Terre', { size: 22, fill: C.gray, anchor: 'middle' }))
  ligneUsage(k, 'Mouvement de la Lune', 'et des satellites')
}
// 3. terrestre : laboratoire à la surface, axes liés au laboratoire
{
  const k = 2, cx = k * PW + 166, R = 200, ccy = 250 + R - 20
  titre(k, 'Référentiel terrestre', 'laboratoire à la surface')
  body.push(`<path d="M${cx - 150} ${ccy - Math.sqrt(R * R - 150 * 150)}A${R} ${R} 0 0 1 ${cx + 150} ${ccy - Math.sqrt(R * R - 150 * 150)}" fill="none" stroke="${C.pos}" stroke-width="4"/>`)
  const top = ccy - R
  body.push(`<rect x="${cx - 40}" y="${top - 70}" width="80" height="70" fill="#F1F5F9" stroke="${C.ink}" stroke-width="3"/>`, `<path d="M${cx - 48} ${top - 70}L${cx} ${top - 102}L${cx + 48} ${top - 70}Z" fill="#F1F5F9" stroke="${C.ink}" stroke-width="3"/>`)
  axes(cx + 30, top - 12, 80)
  body.push(label(cx - 30, top + 70, 'Terre', { size: 22, fill: C.gray }), label(cx, 372, 'axes liés', { size: 22, fill: C.gray, anchor: 'middle' }), label(cx, 400, 'au laboratoire', { size: 22, fill: C.gray, anchor: 'middle' }))
  ligneUsage(k, 'Mouvements usuels près', 'de la surface terrestre')
}
body.push(line(PW, 20, PW, 496, '#CBD5E1', { w: 2 }), line(2 * PW, 20, 2 * PW, 496, '#CBD5E1', { w: 2 }))
body.push(label(500, 530, 'Représentations non à l’échelle. Galiléens selon la précision et la durée de l’étude.', { size: 22, fill: C.gray, anchor: 'middle' }))

export default svg({
  h: 556,
  title: 'Les référentiels usuels en mécanique',
  desc: "Trois panneaux non à l'échelle. Référentiel de Copernic : origine au centre du Soleil dans le modèle scolaire, axes dirigés vers des étoiles lointaines, utilisé pour le mouvement des planètes. Référentiel géocentrique : origine au centre de la Terre, axes qui ne tournent pas avec la Terre, utilisé pour la Lune et les satellites. Référentiel terrestre : origine liée à un laboratoire à la surface de la Terre, utilisé pour les mouvements usuels. Ils ne sont galiléens que de façon approchée, selon la précision et la durée de l'étude.",
  colors: [C.gray, C.pos, C.ang, C.ink],
  body: body.join(''),
})
