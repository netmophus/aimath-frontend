import { COL, math, mathWidth } from '../schemas-cinematique/lib.mjs'

// Charte de la dynamique (Tle D) : position = bleu, vitesse = vert, force = rouge, accélération = violet, rotation = orange.
export const C = { ...COL, force: COL.acc, accel: COL.vari, B: '#BE185D' }
const SERIF = "'Cambria Math','Times New Roman',Times,serif"

/** Séquence mathématique : chaînes en mini-syntaxe, ou { sub: 'ext' } (indice droit). Renvoie { svg, w }. */
export function seq(x, y, items, { size = 28, anchor = 'start', fill = C.ink } = {}) {
  const wsub = (s) => s.length * size * 0.36 + 2
  const w = items.reduce((a, it) => a + (typeof it === 'string' ? mathWidth(it, size) + 1 : wsub(it.sub)), 0)
  let cx = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x
  let out = ''
  for (const it of items) {
    if (typeof it === 'string') {
      out += math(cx, y, it, { size, fill })
      cx += mathWidth(it, size) + 1
    } else {
      out += `<text x="${cx.toFixed(1)}" y="${(y + size * 0.22).toFixed(1)}" font-size="${(size * 0.7).toFixed(1)}" font-family="${SERIF}" fill="${fill}">${it.sub}</text>`
      cx += wsub(it.sub)
    }
  }
  return { svg: out, w }
}
export const SFEXT = ['Σ\\vec{F}', { sub: 'ext' }] // Σ F⃗ext
export const AG = ['\\vec{a}', { sub: 'G' }] // a⃗G

/** Pastille numérotée de titre. */
export const puce = (x, y, n) =>
  `<circle cx="${x}" cy="${y}" r="16" fill="${C.ink}"/><text x="${x}" y="${y + 7}" font-size="20" font-family="Arial,Helvetica,sans-serif" font-weight="700" text-anchor="middle" fill="#fff">${n}</text>`
