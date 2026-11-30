import { math, mathWidth, esc, f } from '../schemas-cinematique/lib.mjs'
import { C } from '../schemas-newton/outils.mjs'

const SERIF = "'Cambria Math','Times New Roman',Times,serif"

/**
 * Séquence mathématique avec vecteurs à plusieurs lettres (\overrightarrow{OA}) : la flèche surmonte toute la
 * largeur du nom, imposée par textLength pour rester exacte quelle que soit la police de secours.
 * Éléments : chaîne (mini-syntaxe de lib.mjs), { sub } (indice droit), { vec: 'OA', sub?: '2' } (vecteur, indice facultatif).
 */
export function seqv(x, y, items, { size = 30, anchor = 'start', fill = C.ink } = {}) {
  const wsub = (s) => s.length * size * 0.38 + 3
  const gl = (ch) => size * ('ilj'.includes(ch) ? 0.3 : ch === 'm' ? 0.8 : 0.58)
  const wvec = (v) => (v.length === 1 ? gl(v) + 8 : [...v].reduce((a, ch) => a + size * ('ilj'.includes(ch) ? 0.36 : ch === 'm' ? 0.9 : 0.68), 0))
  const largeur = (it) => (typeof it === 'string' ? mathWidth(it, size) + (/[A-Za-z]$/.test(it) ? 4 : 1) : it.vec ? wvec(it.vec) + (it.sub ? wsub(it.sub) : 0) : wsub(it.sub))
  const w = items.reduce((a, it) => a + largeur(it), 0)
  let cx = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x
  let out = ''
  const indice = (s, px, it0 = true) => `<text x="${f(px)}" y="${f(y + size * 0.22)}" font-size="${f(size * 0.7)}"${it0 ? ' font-style="italic"' : ''} font-family="${SERIF}" fill="${fill}">${esc(s)}</text>`
  for (const it of items) {
    if (typeof it === 'string') {
      out += math(cx, y, it, { size, fill })
    } else if (it.vec) {
      const wv = wvec(it.vec)
      const un = it.vec.length === 1
      out += `<text x="${f(un ? cx + 4 : cx)}" y="${f(y)}" font-size="${size}" font-style="italic" font-family="${SERIF}" fill="${fill}" textLength="${f(un ? wv - 8 : wv)}" lengthAdjust="spacing">${esc(it.vec)}</text>`
      const ay = y - size * 0.98, bx = cx + wv - 1
      out += `<path d="M${f(cx + 1)} ${f(ay)}H${f(bx)}M${f(bx - 4)} ${f(ay - 3.2)}L${f(bx + 0.5)} ${f(ay)}L${f(bx - 4)} ${f(ay + 3.2)}" fill="none" stroke="${fill}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`
      if (it.sub) out += indice(it.sub, cx + wv + 1)
    } else {
      out += indice(it.sub, cx + 1, false)
    }
    cx += largeur(it)
  }
  return { svg: out, w }
}
