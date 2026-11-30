import { svg, label, arrow } from '../schemas-cinematique/lib.mjs'
import { C, seq } from '../schemas-newton/outils.mjs'

// Organigramme en serpentin : étapes 1 à 4 de gauche à droite, 5 à 8 de droite à gauche (5 sous 4, 8 sous 1).
export const ETAPES = [
  { n: 1, t: ['Définir', 'le système'], s: 'solide, masse, G' },
  { n: 2, t: ['Choisir le', 'référentiel'], s: 'galiléen ?' },
  { n: 3, t: ['Orienter', 'les axes'], s: 'repère adapté' },
  { n: 4, t: ['Faire le bilan', 'des forces'], s: 'forces extérieures' },
  { n: 5, t: ['Appliquer le', 'théorème'], s: 'Σ\\vec{F}_{ext} = m\\vec{a}_{G}' },
  { n: 6, t: ['Projeter', 'sur les axes'], s: 'équations scalaires' },
  { n: 7, t: ['Résoudre', 'les équations'], s: 'a, v, x, R…' },
  { n: 8, t: ['Vérifier et', 'interpréter'], s: 'unités, signes, sens' },
]
export const BW = 205, BH = 170, GAP = 44, X0 = 24, Y0 = 20, RG = 56
export const pos = (n) => {
  const row = n <= 4 ? 0 : 1
  const col = row === 0 ? n - 1 : 8 - n
  return { x: X0 + col * (BW + GAP), y: Y0 + row * (BH + RG), row, col }
}
const body = []
for (const e of ETAPES) {
  const { x, y } = pos(e.n)
  const cle = e.n === 5
  body.push(`<g id="etape-${e.n}">`, `<rect x="${x}" y="${y}" width="${BW}" height="${BH}" rx="16" fill="${cle ? '#F5F3FF' : '#F1F5F9'}" stroke="${cle ? C.accel : C.pos}" stroke-width="3"/>`)
  body.push(`<circle cx="${x + 34}" cy="${y + 34}" r="22" fill="${C.pos}"/>`, label(x + 34, y + 43, String(e.n), { size: 24, weight: 700, anchor: 'middle', fill: '#FFFFFF' }))
  e.t.forEach((l, k) => body.push(label(x + BW / 2, y + 90 + k * 28, l, { size: 24, weight: 700, anchor: 'middle' })))
  body.push(e.s.includes('\\') ? seq(x + BW / 2, y + 152, [e.s], { size: 24, anchor: 'middle', fill: C.accel }).svg : label(x + BW / 2, y + 152, e.s, { size: 22, fill: C.gray, anchor: 'middle' }))
  body.push('</g>')
}
// flèches : 1→2→3→4 (droite), 4→5 (bas), 5→6→7→8 (gauche)
for (let n = 1; n <= 7; n++) {
  const a = pos(n), b = pos(n + 1)
  if (a.row === b.row) {
    const dir = b.col > a.col ? 1 : -1
    const xa = dir > 0 ? a.x + BW : a.x, xb = dir > 0 ? b.x : b.x + BW
    body.push(arrow(xa + 4 * dir, a.y + BH / 2, xb - 4 * dir, a.y + BH / 2, C.gray, { w: 5 }))
  } else {
    body.push(arrow(a.x + BW / 2, a.y + BH + 2, b.x + BW / 2, b.y - 2, C.gray, { w: 5 }))
  }
}
export default svg({
  h: 2 * BH + RG + 2 * Y0,
  title: 'Les huit étapes de résolution d’un problème de dynamique',
  desc: "Organigramme en deux lignes de quatre étapes numérotées. Étapes 1 à 4 de gauche à droite : définir le système, choisir le référentiel, orienter les axes du repère, faire le bilan des forces extérieures. Puis étapes 5 à 8 de droite à gauche : appliquer le théorème du centre d'inertie, projeter sur les axes, résoudre les équations, vérifier et interpréter les résultats.",
  colors: [C.gray, C.accel, C.pos, C.ink],
  body: body.join(''),
})
