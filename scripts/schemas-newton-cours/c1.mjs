import { svg, math, label, line, dot } from '../schemas-cinematique/lib.mjs'
import { C } from '../schemas-newton/outils.mjs'

// Sept solides homogènes : le centre d'inertie G est construit à partir des symétries (milieu, diagonales, médianes, centre).
// Chaque solide est un groupe <g id="solide-n"> contenant sa forme et son point G (cercle r = 7, bleu).
const W = 250, H = 300
const cellule = (i) => [(i % 4) * W + 12, Math.floor(i / 4) * H + 12]
const body = []
const solide = (n, titre, lignes, dessin) => {
  const [x0, y0] = cellule(n - 1)
  const cx = x0 + W / 2, cy = y0 + 120
  body.push(`<g id="solide-${n}">`)
  body.push(label(cx, y0 + 28, `${n}. ${titre}`, { size: 24, weight: 700, anchor: 'middle' }))
  dessin(cx, cy)
  lignes.forEach((t, k) => body.push(label(cx, y0 + 228 + k * 28, t, { size: 22, fill: C.gray, anchor: 'middle' })))
  body.push('</g>')
}
const G = (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="${C.pos}"/>` + math(x + 12, y - 10, 'G', { size: 28, fill: C.pos })
const FOND = '#F1F5F9'
const contour = (extra = '') => `fill="${FOND}" stroke="${C.ink}" stroke-width="3"${extra}`

// 1. tige
solide(1, 'Tige', ['milieu de la tige'], (cx, cy) => {
  body.push(`<rect x="${cx - 95}" y="${cy - 8}" width="190" height="16" rx="8" ${contour()}/>`)
  body.push(line(cx, cy - 34, cx, cy + 34, C.gray, { w: 2, dash: '5 4' }), G(cx, cy))
})
// 2. plaque rectangulaire
solide(2, 'Plaque rectangulaire', ['intersection', 'des diagonales'], (cx, cy) => {
  const w = 170, h = 110
  body.push(`<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" ${contour()}/>`)
  body.push(line(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, C.gray, { w: 2, dash: '5 4' }), line(cx - w / 2, cy + h / 2, cx + w / 2, cy - h / 2, C.gray, { w: 2, dash: '5 4' }), G(cx, cy))
})
// 3. disque
solide(3, 'Disque', ['centre du disque'], (cx, cy) => {
  body.push(`<circle cx="${cx}" cy="${cy}" r="62" ${contour()}/>`)
  body.push(line(cx - 62, cy, cx + 62, cy, C.gray, { w: 2, dash: '5 4' }), line(cx, cy - 62, cx, cy + 62, C.gray, { w: 2, dash: '5 4' }), G(cx, cy))
})
// 4. sphère pleine
solide(4, 'Sphère pleine', ['centre de la sphère'], (cx, cy) => {
  body.push(`<circle cx="${cx}" cy="${cy}" r="62" ${contour()}/>`)
  body.push(`<path d="M${cx - 62} ${cy}A62 18 0 0 0 ${cx + 62} ${cy}" fill="none" stroke="${C.gray}" stroke-width="2"/>`, `<path d="M${cx - 62} ${cy}A62 18 0 0 1 ${cx + 62} ${cy}" fill="none" stroke="${C.gray}" stroke-width="2" stroke-dasharray="5 4"/>`, G(cx, cy))
})
// 5. anneau (G dans le vide)
solide(5, 'Anneau', ['centre de l’anneau,', 'sans matière en G'], (cx, cy) => {
  body.push(`<path d="M${cx - 62} ${cy}A62 62 0 1 0 ${cx + 62} ${cy}A62 62 0 1 0 ${cx - 62} ${cy}ZM${cx - 38} ${cy}A38 38 0 1 1 ${cx + 38} ${cy}A38 38 0 1 1 ${cx - 38} ${cy}Z" fill-rule="evenodd" ${contour()}/>`)
  body.push(G(cx, cy))
})
// 6. cylindre circulaire droit
solide(6, 'Cylindre droit', ['milieu de l’axe'], (cx, cy) => {
  const rx = 52, ry = 15, h = 110, top = cy - h / 2, bot = cy + h / 2
  body.push(`<path d="M${cx - rx} ${top}V${bot}A${rx} ${ry} 0 0 0 ${cx + rx} ${bot}V${top}" ${contour()}/>`, `<ellipse cx="${cx}" cy="${top}" rx="${rx}" ry="${ry}" ${contour()}/>`)
  body.push(line(cx, top, cx, bot + 10, C.gray, { w: 2, dash: '5 4' }), G(cx, cy))
})
// 7. plaque triangulaire : G = intersection des médianes = (A + B + C) / 3
solide(7, 'Plaque triangulaire', ['intersection', 'des médianes'], (cx, cy) => {
  const A = [cx - 85, cy + 55], B = [cx + 85, cy + 55], Cc = [cx - 20, cy - 62]
  body.push(`<path d="M${A[0]} ${A[1]}L${B[0]} ${B[1]}L${Cc[0]} ${Cc[1]}Z" ${contour()}/>`)
  const mid = (P, Q) => [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2]
  for (const [S, T, U] of [[A, B, Cc], [B, Cc, A], [Cc, A, B]]) { const m = mid(T, U); body.push(line(S[0], S[1], m[0], m[1], C.gray, { w: 2, dash: '5 4' }), dot(m[0], m[1], 3.5, C.gray)) }
  const g = [(A[0] + B[0] + Cc[0]) / 3, (A[1] + B[1] + Cc[1]) / 3]
  body.push(G(g[0], g[1]))
})
// légende (8e cellule)
{
  const [x0r, y0] = cellule(7)
  const x0 = x0r - 14
  body.push(`<circle cx="${x0 + 30}" cy="${y0 + 70}" r="7" fill="${C.pos}"/>`, label(x0 + 48, y0 + 78, 'G : centre d’inertie', { size: 22 }))
  body.push(line(x0 + 12, y0 + 120, x0 + 46, y0 + 120, C.gray, { w: 2, dash: '5 4' }), label(x0 + 56, y0 + 128, 'construction :', { size: 22 }), label(x0 + 56, y0 + 156, 'axes, médianes,', { size: 22 }), label(x0 + 56, y0 + 184, 'diagonales', { size: 22 }))
}

export default svg({
  h: 2 * H + 24,
  title: 'Position du centre d’inertie de quelques solides homogènes',
  desc: "Sept solides homogènes avec leur centre d'inertie G en bleu : le milieu d'une tige, l'intersection des diagonales d'une plaque rectangulaire, le centre d'un disque, le centre d'une sphère pleine, le centre d'un anneau circulaire où il n'y a pas de matière, le milieu de l'axe d'un cylindre circulaire droit et l'intersection des médianes d'une plaque triangulaire, point situé au tiers de chaque médiane à partir du côté. Les constructions utiles sont en pointillés gris.",
  colors: [C.gray, C.pos, C.ink],
  body: body.join(''),
})
