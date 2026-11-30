import { svg, math, label, arrow, line, dot } from '../schemas-cinematique/lib.mjs'
import { C, seq } from '../schemas-newton/outils.mjs'

// Choix du système : forces intérieures ou extérieures. A en x = xa, B en x = xb, attraction mutuelle, même norme L.
export const L = 100
const body = []
const sub = (x, y, expr, o = {}) => seq(x, y, [expr], { size: 28, ...o }).svg
const corps = (x, y, r, nom) => body.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="#F1F5F9" stroke="${C.ink}" stroke-width="3"/>`, math(x, y + 9, nom, { size: 28, anchor: 'middle' }))
const y = 190
body.push(label(250, 32, 'Système = A', { size: 24, weight: 700, anchor: 'middle' }), label(750, 32, 'Système = {A + B}', { size: 24, weight: 700, anchor: 'middle' }))
body.push(line(500, 10, 500, 440, '#CBD5E1', { w: 2 }))

// situation 1
{
  const xa = 110, xb = 390, ra = 34, rb = 34
  corps(xa, y, ra, 'A'); corps(xb, y, rb, 'B')
  body.push(`<circle cx="${xa}" cy="${y}" r="${ra + 22}" fill="none" stroke="${C.pos}" stroke-width="3.5" stroke-dasharray="10 7"/>`)
  body.push(arrow(xa + ra, y, xa + ra + L, y, C.force, { w: 6 }), dot(xa + ra, y, 6, C.force))
  body.push(sub(xa + ra + 12, y - 40, '\\vec{F}_{B/A}', { fill: C.force }))
  body.push(arrow(xb - rb, y, xb - rb - L, y, '#CBD5E1', { w: 4 }))
  body.push(sub(xb - rb - L + 6, y - 40, '\\vec{F}_{A/B}', { fill: C.gray }))
  body.push(label(xa, y + 100, 'frontière du système', { size: 22, fill: C.pos, anchor: 'middle' }))
  body.push(label(250, 330, 'force extérieure sur A', { size: 22, fill: C.force, anchor: 'middle', weight: 700 }))
  body.push(label(250, 362, 'la force de A sur B', { size: 22, fill: C.gray, anchor: 'middle' }))
  body.push(label(250, 390, 'n’est pas dans le bilan de A.', { size: 22, fill: C.gray, anchor: 'middle' }))
}
// situation 2
{
  const xa = 610, xb = 890, ra = 34, rb = 34
  body.push(`<rect x="${xa - ra - 20}" y="${y - 74}" width="${xb - xa + 2 * ra + 40}" height="148" rx="30" fill="none" stroke="${C.pos}" stroke-width="3.5" stroke-dasharray="10 7"/>`)
  corps(xa, y, ra, 'A'); corps(xb, y, rb, 'B')
  body.push(arrow(xa + ra, y, xa + ra + L, y, C.force, { w: 6 }), arrow(xb - rb, y, xb - rb - L, y, C.force, { w: 6 }), dot(xa + ra, y, 6, C.force), dot(xb - rb, y, 6, C.force))
  body.push(sub(xa + ra + 8, y - 40, '\\vec{F}_{B/A}', { fill: C.force }), sub(xb - rb - L + 4, y - 40, '\\vec{F}_{A/B}', { fill: C.force }))
  body.push(label(750, y + 100, 'frontière du système', { size: 22, fill: C.pos, anchor: 'middle' }))
  body.push(label(750, 330, 'deux forces intérieures', { size: 22, fill: C.force, anchor: 'middle', weight: 700 }))
  body.push(sub(750, 380, '\\vec{F}_{A/B} + \\vec{F}_{B/A} = \\vec{0}', { size: 30, anchor: 'middle' }))
  body.push(label(750, 414, 'elles se compensent dans la somme', { size: 22, fill: C.gray, anchor: 'middle' }))
}

export default svg({
  h: 450,
  title: 'Influence du choix du système sur la classification des forces',
  desc: "Deux corps A et B en interaction attractive. Situation 1 : le système est constitué de A seul, la frontière en pointillés entoure A ; la force exercée par B sur A est une force extérieure et la force exercée par A sur B n'entre pas dans le bilan de A. Situation 2 : le système est constitué de A et B, la frontière entoure les deux corps ; les deux forces d'interaction sont intérieures et leur somme vectorielle F A/B + F B/A est nulle.",
  colors: [C.force, C.pos, C.gray, C.ink, '#CBD5E1'],
  body: body.join(''),
})
