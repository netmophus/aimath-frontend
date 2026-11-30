import { svg, math, label, arrow, line, dot, rightAngle } from '../schemas-cinematique/lib.mjs'
import { C, seq } from '../schemas-newton/outils.mjs'
import { seqv } from './outils.mjs'

// Travail de la résultante des forces extérieures et variation d'énergie cinétique d'un solide en translation.
// Échelles : force 1 px = 1 ; vitesse : 1 px = 1 (longueurs de tracé). Trois situations : θ = 0°, 180°, 90°.
export const YA = 44, YB = 224, YC = 404, HR = 180
export const CX0 = 165, CX1 = 445 // centres du solide au début et à la fin (A et B)
export const LF = 100 // longueur de la résultante F (A et B)
export const LV = { petit: 38, grand: 80 } // vitesses initiale/finale (A, B)
export const ARC = { cx: 290, R: 110, phis: [120, 60], LV: 70, LF: 46 }
const body = []
const eq = (x, y, expr, o = {}) => seq(x, y, [expr], { size: 30, ...o }).svg

body.push(label(20, 26, 'Solide en translation ; le vecteur rouge est la résultante des forces extérieures.', { size: 22, fill: C.gray }))

const solide = (x, y, ghost = false) => `<rect x="${x - 35}" y="${y - 44}" width="70" height="44" rx="6" fill="${ghost ? 'none' : '#F1F5F9'}" stroke="${ghost ? C.gray : C.ink}" stroke-width="3"${ghost ? ' stroke-dasharray="8 6"' : ''}/>`

function ligneRect(id, y0, titre, sens, vi, vf, textes) {
  const g = y0 + 130, cy = g - 22, yv = g - 66, yd = g + 28
  body.push(`<g id="${id}">`, label(20, y0 + 26, titre, { size: 26, weight: 700 }))
  body.push(line(30, g, 580, g, C.gray, { w: 3 }))
  body.push(solide(CX0, g), solide(CX1, g, true))
  // vitesses (vert) au-dessus du solide, au début et à la fin
  body.push(arrow(CX0, yv, CX0 + vi, yv, C.vit, { w: 5 }), arrow(CX1, yv, CX1 + vf, yv, C.vit, { w: 5 }), dot(CX0, yv, 5, C.pos), dot(CX1, yv, 5, C.pos))
  body.push(seqv(CX0 + vi + 8, yv + 8, [{ vec: 'v', sub: 'i' }], { size: 28, fill: C.vit }).svg, seqv(CX1 + vf + 8, yv + 8, [{ vec: 'v', sub: 'f' }], { size: 28, fill: C.vit }).svg)
  // résultante des forces (rouge) appliquée au centre du solide
  body.push(arrow(CX0, cy, CX0 + sens * LF, cy, C.force, { w: 6 }), dot(CX0, cy, 6, C.pos))
  body.push(seqv(CX0 + sens * LF + (sens > 0 ? 10 : -36), cy - 14, [{ vec: 'F' }], { size: 30, fill: C.force }).svg)
  // déplacement (bleu), du centre initial au centre final
  body.push(line(CX0, g + 6, CX0, yd - 6, C.gray, { w: 2, dash: '5 5' }), line(CX1, g + 6, CX1, yd - 6, C.gray, { w: 2, dash: '5 5' }))
  body.push(arrow(CX0, yd, CX1, yd, C.pos, { w: 5 }), seqv(CX1 + 18, yd + 8, [{ vec: 'd' }], { size: 30, fill: C.pos }).svg)
  textes.forEach(([expr, couleur, dx, ligne], i) => body.push(eq(620 + (dx || 0), y0 + 44 + (ligne ?? i) * 46, expr, { fill: couleur || C.ink })))
  body.push('</g>')
}
ligneRect('panneau-A', YA, 'A. Travail moteur', 1, LV.petit, LV.grand, [
  ['θ\\,=\\,0°', C.ang, 0, 0], ['W\\,=\\,Fd\\,>\\,0', null, 130, 0], ['ΔE_{c}\\,>\\,0', null, 0, 1], ['v_{f}\\,>\\,v_{i}', null, 0, 2],
])
body.push(line(0, YB - 8, 1000, YB - 8, '#CBD5E1', { w: 2 }))
ligneRect('panneau-B', YB, 'B. Travail résistant', -1, LV.grand, LV.petit, [
  ['θ\\,=\\,180°', C.ang, 0, 0], ['W\\,=\\,−Fd\\,<\\,0', null, 150, 0], ['ΔE_{c}\\,<\\,0', null, 0, 1], ['v_{f}\\,<\\,v_{i}', null, 0, 2],
])
body.push(line(0, YC - 8, 1000, YC - 8, '#CBD5E1', { w: 2 }))

// panneau C : arc de cercle, résultante normale (centripète), vitesse tangente
{
  const y0 = YC, cy = y0 + 160, { cx, R } = ARC
  const pos = (phi) => { const a = (phi * Math.PI) / 180; return [cx + R * Math.cos(a), cy - R * Math.sin(a)] }
  const tan = (phi) => { const a = (phi * Math.PI) / 180; return [Math.sin(a), Math.cos(a)] } // sens horaire (écran)
  const nor = (phi) => { const a = (phi * Math.PI) / 180; return [-Math.cos(a), Math.sin(a)] } // vers le centre
  body.push(`<g id="panneau-C">`, label(20, y0 + 26, 'C. Travail nul', { size: 26, weight: 700 }))
  const a0 = pos(150), a1 = pos(30)
  body.push(`<path id="trajectoire" d="M${a0[0].toFixed(1)} ${a0[1].toFixed(1)}A${R} ${R} 0 0 1 ${a1[0].toFixed(1)} ${a1[1].toFixed(1)}" fill="none" stroke="${C.pos}" stroke-width="4"/>`)
  body.push(dot(cx, cy, 6, C.gray), math(cx + 16, cy - 4, 'C', { size: 28, fill: C.gray }))
  for (const phi of ARC.phis) {
    const [x, y] = pos(phi), t = tan(phi), n = nor(phi)
    body.push(line(x, y, cx, cy, C.gray, { w: 2, dash: '6 6' }))
    body.push(arrow(x, y, x + ARC.LV * t[0], y + ARC.LV * t[1], C.vit, { w: 5 }), arrow(x, y, x + ARC.LF * n[0], y + ARC.LF * n[1], C.force, { w: 6 }))
    body.push(rightAngle(x, y, t, n, 16, C.ink), dot(x, y, 7, C.pos))
    body.push(seqv(x + ARC.LV * t[0] + 8, y + ARC.LV * t[1] + (t[1] > 0 ? 28 : -4), [{ vec: 'v' }], { size: 28, fill: C.vit }).svg)
    body.push(seqv(x + ARC.LF * n[0] + (n[0] > 0 ? -34 : 10), y + ARC.LF * n[1] + 22, [{ vec: 'F' }], { size: 28, fill: C.force }).svg)
  }
  ;[['θ\\,=\\,90°', C.ang, 0, 0], ['W\\,=\\,0', null, 130, 0], ['ΔE_{c}\\,=\\,0', null, 0, 1], ['v_{f}\\,=\\,v_{i}', null, 0, 2]].forEach(([expr, couleur, dx, ligne]) => body.push(eq(620 + dx, y0 + 44 + ligne * 46, expr, { fill: couleur || C.ink })))
  body.push('</g>')
}

// synthèse
const YS = YC + HR + 14
body.push(line(0, YS - 14, 1000, YS - 14, '#CBD5E1', { w: 2 }))
body.push(`<rect x="20" y="${YS + 6}" width="470" height="62" rx="10" fill="none" stroke="${C.ink}" stroke-width="3"/>`)
body.push(seqv(38, YS + 49, ['ΔE_{c}', ' = Σ W ( ', { vec: 'F' }, { sub: 'ext' }, ')'], { size: 34 }).svg)
body.push(eq(540, YS + 36, 'W\\,=\\,Fd\\,\\u{cos}\\,θ'), label(540, YS + 64, 'force constante, déplacement rectiligne', { size: 22, fill: C.gray }))
body.push(label(20, YS + 102, 'Ec finale = Ec initiale n’implique pas une vitesse constante pendant tout le déplacement.', { size: 22, fill: C.gray }))

export default svg({
  h: YS + 120,
  title: "Travail des forces extérieures et variation d'énergie cinétique",
  desc: "Trois situations d'un solide en translation. A, travail moteur : la résultante des forces est de même sens que le déplacement, l'angle est de 0 degré, le travail W égal à F d est positif, l'énergie cinétique augmente et la vitesse finale est supérieure à la vitesse initiale. B, travail résistant : la résultante est de sens opposé au déplacement, l'angle est de 180 degrés, le travail est négatif, l'énergie cinétique diminue et la vitesse finale est inférieure à la vitesse initiale. C, travail nul : un point matériel décrit un arc de cercle, la résultante est normale à la trajectoire donc perpendiculaire à la vitesse, l'angle est de 90 degrés, le travail est nul et la valeur de la vitesse reste constante. Relation générale : la variation d'énergie cinétique est égale à la somme des travaux des forces extérieures.",
  colors: [C.vit, C.force, C.pos, C.gray, C.ink],
  body: body.join(''),
})
