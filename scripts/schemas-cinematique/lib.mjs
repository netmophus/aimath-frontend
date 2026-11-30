// Bibliothèque de dessin SVG scientifique (FAHIMTA, cinématique Tle D).
export const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
export const COL = {
  pos: '#2563EB', vit: '#16A34A', acc: '#DC2626', ang: '#D97706', vari: '#7C3AED', gray: '#64748B',
  ink: '#1E293B', grid: '#CBD5E1', soft: '#F1F5F9',
}
export const f = (n) => String(Math.round(n * 10) / 10)
const SERIF = "'Cambria Math','Times New Roman',Times,serif"
const SANS = "Arial,Helvetica,sans-serif"

// ---------- texte ----------
const narrow = "ijltI.,;:'′!|()[]"
const wide = 'mwMW'
function cw(ch, size) {
  if (ch === ' ') return size * 0.28
  if (narrow.includes(ch)) return size * 0.3
  if (wide.includes(ch)) return size * 0.8
  if (/[0-9]/.test(ch)) return size * 0.5
  if (/[Δθωτ]/.test(ch)) return size * 0.62
  if (/[=<>+−×≈→]/.test(ch)) return size * 0.62
  return size * 0.5
}
const ITALIC = /[A-Za-zθωτα]/

/** Analyse la mini-syntaxe mathématique : \vec{x}, _{..}, ^{..}. */
function parseMath(s) {
  const runs = []
  const push = (t, o = {}) => t && runs.push({ t, scale: 1, dy: 0, vec: false, ...o })
  const group = (i) => {
    if (s[i] === '{') { const j = s.indexOf('}', i); return [s.slice(i + 1, j), j + 1] }
    return [s[i], i + 1]
  }
  let i = 0
  while (i < s.length) {
    if (s.startsWith('\\,', i)) { push(' ', { scale: 0.8 }); i += 2; continue }
    if (s.startsWith('\\u{', i)) { const j = s.indexOf('}', i); push(s.slice(i + 3, j), { upright: true }); i = j + 1; continue }
    if (s.startsWith('\\vec{', i)) { const j = s.indexOf('}', i); push(s.slice(i + 5, j), { vec: true }); i = j + 1; continue }
    if (s[i] === '_' || s[i] === '^') {
      const [g, ni] = group(i + 1)
      for (const ch of g) push(ch, { scale: 0.7, dy: s[i] === '_' ? 0.22 : -0.38 })
      i = ni; continue
    }
    push(s[i]); i++
  }
  return runs
}

/** Texte mathématique (variables en italique, vecteurs surmontés d'une flèche). Renvoie le SVG et la largeur. */
export function math(x, y, s, { size = 28, anchor = 'start', fill = COL.ink, weight = 400 } = {}) {
  const runs = parseMath(s)
  const widths = runs.map((r) => [...r.t].reduce((a, ch) => a + cw(ch, size * r.scale), 0) + (r.t.length ? 0.8 : 0))
  const total = widths.reduce((a, b) => a + b, 0)
  let cx = anchor === 'middle' ? x - total / 2 : anchor === 'end' ? x - total : x
  let out = ''
  runs.forEach((r, k) => {
    const sz = size * r.scale
    const it = !r.upright && [...r.t].every((ch) => ITALIC.test(ch)) ? ' font-style="italic"' : ''
    out += `<text x="${f(cx)}" y="${f(y + r.dy * size)}" font-size="${f(sz)}"${it} fill="${fill}"${weight !== 400 ? ` font-weight="${weight}"` : ''}>${esc(r.t)}</text>`
    if (r.vec) {
      const ax = cx + 1, bx = cx + widths[k] - 2, ay = y - size * 0.98
      out += `<path d="M${f(ax)} ${f(ay)}H${f(bx)}M${f(bx - 4)} ${f(ay - 3.2)}L${f(bx + 0.5)} ${f(ay)}L${f(bx - 4)} ${f(ay + 3.2)}" fill="none" stroke="${fill}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`
    }
    cx += widths[k]
  })
  return out
}
export const mathWidth = (s, size = 28) => parseMath(s).reduce((a, r) => a + [...r.t].reduce((b, ch) => b + cw(ch, size * r.scale), 0), 0)

/** Texte courant (sans empattement). */
export function label(x, y, s, { size = 24, anchor = 'start', fill = COL.ink, weight = 400, italic = false } = {}) {
  return `<text x="${f(x)}" y="${f(y)}" font-family="${SANS}" font-size="${size}"${anchor !== 'start' ? ` text-anchor="${anchor}"` : ''}${weight !== 400 ? ` font-weight="${weight}"` : ''}${italic ? ' font-style="italic"' : ''} fill="${fill}">${esc(s)}</text>`
}

// ---------- éléments graphiques ----------
export const markerId = (c) => 'a' + c.slice(1)
export function defs(colors) {
  return `<defs>${[...new Set(colors)].map((c) => `<marker id="${markerId(c)}" viewBox="0 0 14 14" refX="1" refY="7" markerWidth="14" markerHeight="14" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 1L14 7L0 13L3.5 7z" fill="${c}"/></marker>`).join('')}</defs>`
}
const HEAD = 12
/** Flèche de (x1,y1) vers (x2,y2) : la pointe se termine exactement en (x2,y2). */
export function arrow(x1, y1, x2, y2, color, { w = 3, dash = '' } = {}) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy)
  const ex = x2 - (dx / L) * HEAD, ey = y2 - (dy / L) * HEAD
  return `<path d="M${f(x1)} ${f(y1)}L${f(ex)} ${f(ey)}" fill="none" stroke="${color}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''} marker-end="url(#${markerId(color)})"/>`
}
export function line(x1, y1, x2, y2, color = COL.gray, { w = 2, dash = '', cap = 'butt' } = {}) {
  return `<path d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}" fill="none" stroke="${color}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''} stroke-linecap="${cap}"/>`
}
export const dot = (x, y, r = 6, fill = COL.ink) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${fill}"/>`
export function poly(points, color, { w = 3, dash = '', close = false } = {}) {
  return `<path d="M${points.map((p) => `${f(p[0])} ${f(p[1])}`).join('L')}${close ? 'Z' : ''}" fill="none" stroke="${color}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''} stroke-linejoin="round" stroke-linecap="round"/>`
}
/** Marque d'angle droit au sommet (x,y) entre les directions unitaires u et v. */
export function rightAngle(x, y, u, v, s = 14, color = COL.ink) {
  const p1 = [x + u[0] * s, y + u[1] * s], p2 = [x + (u[0] + v[0]) * s, y + (u[1] + v[1]) * s], p3 = [x + v[0] * s, y + v[1] * s]
  return poly([p1, p2, p3], color, { w: 1.8 })
}
export const unit = (dx, dy) => { const L = Math.hypot(dx, dy); return [dx / L, dy / L] }

export function svg({ w = 1000, h = 600, title, desc, colors, body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="t d"><title id="t">${title}</title><desc id="d">${desc}</desc>${defs(colors)}<rect width="${w}" height="${h}" rx="12" fill="#fff"/><g font-family="${SERIF}">${body}</g></svg>\n`
}
