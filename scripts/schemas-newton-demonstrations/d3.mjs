import { svg, label, arrow, line } from '../schemas-cinematique/lib.mjs'
import { C, puce } from '../schemas-newton/outils.mjs'
import { seqv } from './outils.mjs'

// Organigramme : quatre étapes numérotées (deux lignes de deux blocs, parcours en Z), résultat, conditions de validité.
export const BW = 450, BH = 160, X1 = 20, X2 = 530, Y1 = 20, Y2 = 240
export const BLOCS = { 1: [X1, Y1], 2: [X2, Y1], 3: [X1, Y2], 4: [X2, Y2] }
const body = []
const SF = ['Σ', { vec: 'F' }, { sub: 'ext' }]
const VG = { vec: 'v', sub: 'G' }
const eq = (x, y, items, o = {}) => seqv(x, y, items, { size: 30, ...o }).svg

const contenu = {
  1: { titre: 'Relation fondamentale', eq: [[...SF, ' = d', { vec: 'p' }, '/dt']] },
  2: { titre: 'Quantité de mouvement', eq: [[{ vec: 'p' }, ' = m', VG], [...SF, ' = d(m', VG, ')/dt']] },
  3: { titre: 'Masse constante', eq: [['dm/dt = 0'], [...SF, ' = m d', VG, '/dt']] },
  4: { titre: 'Accélération du centre d’inertie', eq: [[{ vec: 'a', sub: 'G' }, ' = d', VG, '/dt']] },
}
for (const [n, [bx, by]] of Object.entries(BLOCS)) {
  const c = contenu[n]
  body.push(`<g id="bloc-${n}">`, `<rect x="${bx}" y="${by}" width="${BW}" height="${BH}" rx="14" fill="#F1F5F9" stroke="${C.gray}" stroke-width="2.5"/>`)
  body.push(puce(bx + 32, by + 34, n), label(bx + 60, by + 42, c.titre, { size: 24, weight: 700 }))
  c.eq.forEach((items, i) => body.push(eq(bx + 36, by + 102 + i * 44, items, { size: c.eq.length === 1 ? 34 : 30 })))
  body.push('</g>')
}
// parcours fléché : 1 → 2, 2 → 3 (en Z), 3 → 4, 4 → résultat
const ym = Y1 + BH / 2, ym2 = Y2 + BH / 2
body.push(`<g id="parcours">`)
body.push(arrow(X1 + BW + 4, ym, X2 - 4, ym, C.ink, { w: 4 }))
const xs = X2 + BW / 2, xe = X1 + BW / 2, yg = Y1 + BH + 30
body.push(line(xs, Y1 + BH, xs, yg, C.ink, { w: 4 }), line(xs + 2, yg, xe - 2, yg, C.ink, { w: 4 }), arrow(xe, yg, xe, Y2 - 4, C.ink, { w: 4 }))
body.push(arrow(X1 + BW + 4, ym2, X2 - 4, ym2, C.ink, { w: 4 }))
const YR = Y2 + BH + 62
body.push(arrow(xs, Y2 + BH + 2, xs, YR - 4, C.ink, { w: 4 }))
body.push('</g>')
// résultat
body.push(`<g id="resultat">`, label(500, Y2 + BH + 46, 'Résultat : théorème du centre d’inertie', { size: 24, weight: 700, anchor: 'middle' }).replace('<text', '<text id="titre-resultat"'))
body.push(`<rect x="160" y="${YR}" width="680" height="82" rx="14" fill="#fff" stroke="${C.ink}" stroke-width="4"/>`)
body.push(seqv(500, YR + 56, [...SF, ' = m', { vec: 'a', sub: 'G' }], { size: 42, anchor: 'middle' }).svg, '</g>')
// conditions de validité
const YC = YR + 120
body.push(`<g id="conditions">`, label(20, YC, 'Conditions de validité', { size: 24, weight: 700 }))
const pill = (x, txt) => `<rect x="${x}" y="${YC + 18}" width="430" height="50" rx="25" fill="#fff" stroke="${C.ang}" stroke-width="3"/>` + label(x + 215, YC + 52, txt, { size: 24, anchor: 'middle' })
body.push(pill(20, 'Référentiel galiléen'), pill(550, 'Masse constante'), '</g>')

export default svg({
  h: YC + 90,
  title: "Démonstration du théorème du centre d'inertie",
  desc: "Organigramme en quatre étapes numérotées. 1 : relation fondamentale de la dynamique, somme des forces extérieures égale à dp sur dt. 2 : remplacement de la quantité de mouvement p par m vG. 3 : la masse est constante, dm sur dt est nul, donc la somme des forces est égale à m dvG sur dt. 4 : le vecteur accélération aG est la dérivée de vG. Résultat : somme des forces extérieures égale à m aG. Conditions de validité : référentiel galiléen et masse constante.",
  colors: [C.ink],
  body: body.join(''),
})
