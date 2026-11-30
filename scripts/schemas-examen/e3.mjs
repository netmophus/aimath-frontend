import { COL, svg, math, label, arrow, line, dot } from '../schemas-cinematique/lib.mjs'

// Exercice 2, question 5 : positions 0, 1, 4, 9, 16 m (τ = 1 s) ; v1 = 2 i, v3 = 6 i, Δv = 4 i, a2 = 2 i.
const X = [0, 1, 4, 9, 16]
const v1 = (X[2] - X[0]) / 2, v3 = (X[4] - X[2]) / 2     // 2 et 6 m/s (différences centrées, τ = 1 s)
const dv = v3 - v1, a2 = dv / 2                           // 4 m/s et 2 m/s²
const KV = 40                                             // échelle commune v1, v3, Δv : 40 px par m/s
const KA = 40                                             // échelle propre à a2 : 40 px par m/s²
const body = []
const head = (x, y, n, title, sub) => {
  body.push(`<circle cx="${x + 18}" cy="${y}" r="16" fill="#1E293B"/><text x="${x + 18}" y="${y + 7}" font-size="20" font-family="Arial,Helvetica,sans-serif" font-weight="700" text-anchor="middle" fill="#fff">${n}</text>`)
  body.push(label(x + 44, y + 8, title, { size: 23, weight: 700 }), label(x + 44, y + 36, sub, { size: 22, fill: COL.gray }))
}

// ===== Étape 1 : positions et vecteurs vitesse (pleine largeur, échelle 44 px par mètre) =====
head(12, 40, 1, 'Positions et vecteurs vitesse', 'Cinq positions à intervalles de temps égaux τ = 1 s')
{
  const K = 44, ox = 96, ay = 182
  const P = (m) => ox + K * m
  body.push(arrow(ox - 30, ay, P(16) + 60, ay, COL.gray, { w: 2.5 }))
  body.push(math(P(16) + 70, ay + 28, 'x', { size: 26, fill: COL.gray }), label(P(16) + 88, ay + 28, '(m)', { size: 22, fill: COL.gray }))
  body.push(arrow(P(X[1]), ay, P(X[1]) + KV * v1, ay, COL.vit, { w: 5 }), arrow(P(X[3]), ay, P(X[3]) + KV * v3, ay, COL.vit, { w: 5 }))
  body.push(math(P(X[1]) + (KV * v1) / 2, ay - 44, '\\vec{v}_1', { size: 26, fill: COL.vit, anchor: 'middle' }), math(P(X[3]) + (KV * v3) / 2, ay - 44, '\\vec{v}_3', { size: 26, fill: COL.vit, anchor: 'middle' }))
  body.push(label(P(X[1]) + (KV * v1) / 2, ay - 14, '2 m/s', { size: 22, fill: COL.vit, anchor: 'middle', weight: 700 }), label(P(X[3]) + (KV * v3) / 2, ay - 14, '6 m/s', { size: 22, fill: COL.vit, anchor: 'middle', weight: 700 }))
  X.forEach((m, k) => {
    body.push(dot(P(m), ay, 7, COL.pos))
    body.push(math(P(m), ay + 38, `M_${k}`, { size: 24, anchor: 'middle', fill: COL.pos }))
    body.push(label(P(m), ay + 66, String(m), { size: 21, anchor: 'middle', fill: COL.pos, weight: 700 }))
  })
  body.push(math(96, 284, 'v_1 = (x_2 − x_0) / (2τ) = (4 − 0) / 2 = 2\\,\\u{m/s}', { size: 22, fill: COL.vit }))
  body.push(math(540, 284, 'v_3 = (x_4 − x_2) / (2τ) = (16 − 4) / 2 = 6\\,\\u{m/s}', { size: 22, fill: COL.vit }))
}
body.push(line(12, 312, 988, 312, COL.grid, { w: 2 }))

// ===== Étape 2 : variation du vecteur vitesse (gauche) =====
head(12, 352, 2, 'Variation du vecteur vitesse', 'Origine commune O′')
{
  const ox = 70, oy = 470
  body.push(dot(ox, oy, 6, COL.ink), math(ox - 12, oy + 8, 'O^{′}', { size: 24, anchor: 'end' }))
  body.push(arrow(ox, oy, ox + KV * v3, oy, COL.vit, { w: 3 }), arrow(ox, oy, ox + KV * v1, oy, '#15803D', { w: 9 }))
  body.push(math(ox + (KV * v1) / 2, oy - 46, '\\vec{v}_1', { size: 26, fill: COL.vit, anchor: 'middle' }), math(ox + KV * v3 + 14, oy + 8, '\\vec{v}_3', { size: 26, fill: COL.vit }))
  const ey = oy + 70
  body.push(line(ox + KV * v1, oy, ox + KV * v1, ey, '#94A3B8', { w: 1.6, dash: '5 5' }), line(ox + KV * v3, oy, ox + KV * v3, ey, '#94A3B8', { w: 1.6, dash: '5 5' }))
  body.push(arrow(ox + KV * v1, ey, ox + KV * v3, ey, COL.vari, { w: 5 }))
  body.push(math(ox + (KV * (v1 + v3)) / 2, ey + 40, 'Δ\\vec{v}', { size: 28, fill: COL.vari, anchor: 'middle' }))
  body.push(math(24, 584, 'Δ\\vec{v} = \\vec{v}_3 − \\vec{v}_1', { size: 24, fill: COL.vari }))
  body.push(math(24, 620, 'Δv_x = 6 − 2 = 4\\,\\u{m/s}', { size: 24, fill: COL.vari }))
  body.push(label(24, 654, 'v₁ (trait épais) est superposé au début de v₃ :', { size: 20, fill: COL.gray }))
  body.push(label(24, 676, 'même direction, même origine O′, même échelle.', { size: 20, fill: COL.gray }))
}
body.push(line(500, 330, 500, 690, COL.grid, { w: 2 }))

// ===== Étape 3 : vecteur accélération en M2 (droite) =====
head(520, 352, 3, 'Vecteur accélération en M₂', 'Différences centrées')
{
  const ay = 470, mx = 560
  body.push(arrow(mx - 30, ay, 980, ay, COL.gray, { w: 2.5 }))
  body.push(arrow(mx, ay, mx + KA * a2, ay, COL.acc, { w: 5 }), dot(mx, ay, 7, COL.pos))
  body.push(math(mx, ay + 38, 'M_2', { size: 24, anchor: 'middle', fill: COL.pos }))
  body.push(math(mx + (KA * a2) / 2, ay - 22, '\\vec{a}_2', { size: 28, fill: COL.acc, anchor: 'middle' }))
  body.push(label(mx + KA * a2 + 12, ay + 34, '2 m/s²', { size: 20, fill: COL.acc, weight: 700 }))
  body.push(label(660, ay - 24, 'échelle propre à l′accélération', { size: 20, fill: COL.gray }))
  body.push(math(540, 548, '\\vec{a}_2 ≈ Δ\\vec{v} / (2τ) = 4\\,\\vec{i} / (2 × 1)', { size: 26, fill: COL.acc }))
  body.push(math(540, 596, '\\vec{a}_2 = 2\\,\\vec{i}', { size: 30, fill: COL.acc }), math(740, 596, 'a_2 ≈ 2\\,\\u{m/s²}', { size: 28, fill: COL.acc }))
}

// légende
let lx = 24
for (const [c, w, txt] of [[COL.pos, 4, 'positions'], [COL.vit, 5, 'vitesse'], [COL.vari, 5, 'variation de vitesse'], [COL.acc, 5, 'accélération']]) {
  body.push(line(lx, 708, lx + 38, 708, c, { w }), label(lx + 48, 715, txt, { size: 22 }))
  lx += 48 + txt.length * 9.6 + 34
}

export default svg({
  h: 740,
  title: 'Construction du vecteur accélération à partir des positions successives',
  desc: "Construction en trois étapes. 1 : cinq positions M0 à M4 d'abscisses 0, 1, 4, 9 et 16 m, à intervalles de 1 s, et les vecteurs vitesse v1 = 2 m/s en M1 et v3 = 6 m/s en M3, de même sens, v3 étant trois fois plus long que v1. 2 : les deux vecteurs vitesse reportés à partir d'une origine commune, et le vecteur variation de vitesse de l'extrémité de v1 à celle de v3, de valeur 4 m/s. 3 : le vecteur accélération au point M2, orienté vers la droite, a2 = Δv / 2τ = 2 m/s², tracé avec une échelle propre.",
  colors: [COL.gray, COL.vit, '#15803D', COL.vari, COL.acc],
  body: body.join(''),
})
