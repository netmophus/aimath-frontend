import { svg, math, label, arrow, line, dot } from '../schemas-cinematique/lib.mjs'
import { C, seq } from '../schemas-newton/outils.mjs'

// Actions réciproques : F_{A/B} = -F_{B/A}. Même norme (L px), même droite d'action, sens opposés, deux corps différents.
export const L = 120
const body = []
const sub = (x, y, expr, o = {}) => seq(x, y, [expr], { size: 28, ...o }).svg

body.push(label(250, 32, 'Un homme pousse un mur', { size: 24, weight: 700, anchor: 'middle' }))
body.push(label(750, 32, 'Interaction gravitationnelle', { size: 24, weight: 700, anchor: 'middle' }))
body.push(line(500, 10, 500, 340, '#CBD5E1', { w: 2 }))

// situation 1 : A = homme (à gauche), B = mur (à droite) ; les deux forces sont sur la même droite y = 200
{
  const y = 250, xA = 232, xB = 268
  body.push(`<rect x="40" y="${y - 70}" width="${xA - 40}" height="140" rx="14" fill="#F1F5F9" stroke="${C.ink}" stroke-width="3"/>`)
  body.push(`<rect x="${xB}" y="${y - 120}" width="100" height="240" fill="#E2E8F0" stroke="${C.ink}" stroke-width="3"/>`)
  body.push(label(136, y - 86, 'A : homme', { size: 22, anchor: 'middle' }), label(xB + 50, y - 134, 'B : mur', { size: 22, anchor: 'middle' }))
  body.push(arrow(xA, y, xA - L, y, C.force, { w: 6 }), arrow(xB, y, xB + L, y, C.force, { w: 6 }))
  body.push(dot(xA, y, 6, C.force), dot(xB, y, 6, C.force))
  body.push(sub(xA - L + 12, y - 40, '\\vec{F}_{B/A}', { fill: C.force }), sub(xB + 10, y - 40, '\\vec{F}_{A/B}', { fill: C.force }))
  body.push(label(xA - 66, y + 40, 'sur A', { size: 22, fill: C.gray, anchor: 'middle' }), label(xB + 70, y + 40, 'sur B', { size: 22, fill: C.gray, anchor: 'middle' }))
}
// situation 2 : A et B s'attirent ; forces sur la droite y = 200
{
  const y = 250, xa = 580, xb = 920, ra = 34, rb = 22
  body.push(`<circle cx="${xa}" cy="${y}" r="${ra}" fill="#F1F5F9" stroke="${C.ink}" stroke-width="3"/>`, `<circle cx="${xb}" cy="${y}" r="${rb}" fill="#F1F5F9" stroke="${C.ink}" stroke-width="3"/>`)
  body.push(math(xa, y + 9, 'A', { size: 28, anchor: 'middle' }), math(xb, y + 9, 'B', { size: 28, anchor: 'middle' }))
  body.push(line(xa + ra, y, xb - rb, y, C.gray, { w: 2, dash: '6 6' }))
  body.push(arrow(xa + ra, y, xa + ra + L, y, C.force, { w: 6 }), arrow(xb - rb, y, xb - rb - L, y, C.force, { w: 6 }))
  body.push(dot(xa + ra, y, 6, C.force), dot(xb - rb, y, 6, C.force))
  body.push(sub(xa + ra + 14, y - 40, '\\vec{F}_{B/A}', { fill: C.force }), sub(xb - rb - L + 6, y - 40, '\\vec{F}_{A/B}', { fill: C.force }))
  body.push(label(xa + ra + 60, y + 44, 'sur A', { size: 22, fill: C.gray, anchor: 'middle' }), label(xb - rb - 60, y + 44, 'sur B', { size: 22, fill: C.gray, anchor: 'middle' }))
}
body.push(sub(500, 400, '\\vec{F}_{A/B} = -\\vec{F}_{B/A}', { size: 34, anchor: 'middle' }))
body.push(label(500, 444, 'même norme, même direction, sens opposés', { size: 22, anchor: 'middle' }))
body.push(label(500, 476, 'appliquées à deux corps différents :', { size: 22, anchor: 'middle' }))
body.push(label(500, 508, 'elles ne figurent pas dans le bilan d’un même corps.', { size: 22, anchor: 'middle', weight: 700 }))

export default svg({
  h: 534,
  title: 'Illustration du principe des actions réciproques',
  desc: "Deux situations. Un homme A pousse un mur B : la force exercée par A sur B et la force exercée par B sur A ont la même norme, la même droite d'action et des sens opposés, chacune étant appliquée à un corps différent. Deux corps A et B en interaction gravitationnelle s'attirent avec deux forces de même norme et de sens opposés. Dans les deux cas, F A/B = - F B/A, et ces forces ne figurent pas dans le bilan d'un seul corps.",
  colors: [C.force, C.gray, C.ink],
  body: body.join(''),
})
