import { COL, svg, math, label, arrow, line, dot, poly } from './lib.mjs'

const body = []
const W = 1000, H = 664
// Mouvement enregistré : P(k) = V0·k + ½·A·k² (k = 0…4, intervalle τ), unités « px par τ »
const V0 = [56, -80], A = [-10, 44]
const Pw = (k) => [V0[0] * k + 0.5 * A[0] * k * k, V0[1] * k + 0.5 * A[1] * k * k]
const pts = [0, 1, 2, 3, 4].map(Pw)
const vm = [(pts[2][0] - pts[0][0]) / 2, (pts[2][1] - pts[0][1]) / 2]   // v_{i-1} = M_{i-2}M_i / 2τ
const vp = [(pts[4][0] - pts[2][0]) / 2, (pts[4][1] - pts[2][1]) / 2]   // v_{i+1} = M_i M_{i+2} / 2τ
const dv = [vp[0] - vm[0], vp[1] - vm[1]]                                // Δv = v_{i+1} − v_{i-1}
const KV = 1.9      // échelle commune aux vitesses et à leur différence
const KA = 2.2      // échelle propre à l'accélération a_i = Δv / 2τ
const X1 = 12, X2 = 470, X3 = 726

const header = (x, n, title, sub) => {
  body.push(`<circle cx="${x + 20}" cy="40" r="16" fill="#1E293B"/><text x="${x + 20}" y="47" font-size="20" font-family="Arial,Helvetica,sans-serif" font-weight="700" text-anchor="middle" fill="#fff">${n}</text>`)
  body.push(label(x + 46, 48, title, { size: 22, weight: 700 }), label(x + 4, 82, sub, { size: 19, fill: COL.gray }))
}

// ===== Étape 1 : enregistrement =====
header(X1, 1, 'Enregistrement du mouvement', 'Cinq positions à intervalles égaux τ')
{
  const S = 2.55, ox = X1 + 30, oy = 350
  const P = (k) => [ox + S * pts[k][0], oy + S * pts[k][1]]
  body.push(poly(Array.from({ length: 41 }, (_, i) => { const w = Pw((4 * i) / 40); return [ox + S * w[0], oy + S * w[1]] }), COL.gray, { w: 2.5 }))
  // cordes M_{i-2}M_i et M_iM_{i+2}
  body.push(poly([P(0), P(2)], COL.gray, { w: 1.8, dash: '6 5' }), poly([P(2), P(4)], COL.gray, { w: 1.8, dash: '6 5' }))
  // vitesses en M_{i-1} et M_{i+1}, parallèles aux cordes
  const e1 = [P(1)[0] + KV * vm[0], P(1)[1] + KV * vm[1]], e3 = [P(3)[0] + KV * vp[0], P(3)[1] + KV * vp[1]]
  body.push(arrow(...P(1), ...e1, COL.vit, { w: 3.5 }), arrow(...P(3), ...e3, COL.vit, { w: 3.5 }))
  body.push(math(e1[0] - 128, e1[1] + 40, '\\vec{v}_{i−1}', { size: 24, fill: COL.vit }), math(e3[0] + 8, e3[1] + 10, '\\vec{v}_{i+1}', { size: 24, fill: COL.vit }))
  const names = ['M_{i−2}', 'M_{i−1}', 'M_i', 'M_{i+1}', 'M_{i+2}']
  const offs = [[-16, 40], [-92, 26], [12, -22], [16, 4], [-70, 40]]
  pts.forEach((_, k) => {
    const p = P(k)
    body.push(dot(p[0], p[1], k === 2 ? 8 : 6.5, k === 2 ? COL.ink : COL.pos))
    body.push(math(p[0] + offs[k][0], p[1] + offs[k][1], names[k], { size: 24, fill: k === 2 ? COL.ink : COL.pos }))
  })
  body.push(label(X1 + 4, 560, 'Point étudié :', { size: 20 }), math(X1 + 128, 561, 'M_i', { size: 26 }))
  body.push(label(X1 + 4, 590, 'Les vitesses sont parallèles aux cordes pointillées.', { size: 19, fill: COL.gray }))
}
body.push(line(X2 - 14, 30, X2 - 14, 640, COL.grid, { w: 2 }))

// ===== Étape 2 : vecteurs vitesse, origine commune =====
header(X2, 2, 'Vecteurs vitesse', 'Origine commune O′')
{
  const Q = [X2 + 60, 320]
  const t1 = [Q[0] + KV * vm[0], Q[1] + KV * vm[1]], t2 = [Q[0] + KV * vp[0], Q[1] + KV * vp[1]]
  body.push(arrow(...Q, ...t1, COL.vit, { w: 4 }), arrow(...Q, ...t2, COL.vit, { w: 4 }))
  body.push(math(t1[0] + 8, t1[1] + 4, '\\vec{v}_{i−1}', { size: 26, fill: COL.vit }), math(t2[0] + 10, t2[1] + 10, '\\vec{v}_{i+1}', { size: 26, fill: COL.vit }))
  body.push(dot(Q[0], Q[1], 6, COL.ink), math(Q[0] - 46, Q[1] - 8, 'O^{′}', { size: 26 }))
  body.push(label(X2 + 4, 560, 'Même échelle.', { size: 19, fill: COL.gray }))
}
body.push(line(X3 - 14, 30, X3 - 14, 640, COL.grid, { w: 2 }))

// ===== Étape 3 : variation de vitesse, puis report de a_i =====
header(X3, 3, 'Variation de vitesse', 'Extrémité à extrémité')
{
  const Q3 = [X3 + 60, 215]
  const t1 = [Q3[0] + KV * vm[0], Q3[1] + KV * vm[1]], t2 = [Q3[0] + KV * vp[0], Q3[1] + KV * vp[1]]
  body.push(arrow(...Q3, ...t1, COL.vit, { w: 3.5 }), arrow(...Q3, ...t2, COL.vit, { w: 3.5 }), arrow(...t1, ...t2, COL.vari, { w: 4.5 }))
  body.push(dot(Q3[0], Q3[1], 5, COL.ink))
  body.push(math(t1[0] - 70, t1[1] - 14, '\\vec{v}_{i−1}', { size: 22, fill: COL.vit }), math(t2[0] - 86, t2[1] + 12, '\\vec{v}_{i+1}', { size: 22, fill: COL.vit }))
  body.push(math((t1[0] + t2[0]) / 2 + 16, (t1[1] + t2[1]) / 2 + 8, 'Δ\\vec{v}', { size: 28, fill: COL.vari }))
  // report de a_i au point M_i
  const Mi = [X3 + 120, 430]
  body.push(poly(Array.from({ length: 21 }, (_, i) => { const k = 0.9 + (2.2 * i) / 20, w = Pw(k), c = Pw(2); return [Mi[0] + 1.1 * (w[0] - c[0]), Mi[1] + 1.1 * (w[1] - c[1])] }), COL.gray, { w: 2.5 }))
  const ae = [Mi[0] + (KA * dv[0]) / 2, Mi[1] + (KA * dv[1]) / 2]
  body.push(arrow(...Mi, ...ae, COL.acc, { w: 4.5 }), dot(Mi[0], Mi[1], 7, COL.ink))
  body.push(math(Mi[0] + 14, Mi[1] - 14, 'M_i', { size: 24 }), math(ae[0] + 12, ae[1] - 6, '\\vec{a}_i', { size: 26, fill: COL.acc }))
  body.push(label(X3 + 4, 372, 'Report au point étudié', { size: 19, fill: COL.gray }))
}

// Relations
body.push(math(X3 + 4, 574, 'Δ\\vec{v} = \\vec{v}_{i+1} − \\vec{v}_{i−1}', { size: 24, fill: COL.vari }))
body.push(math(X3 + 4, 618, '\\vec{a}_i ≈ Δ\\vec{v} / (2τ)', { size: 26, fill: COL.acc }))

// Légende
const LG = 646
let lx = 24
for (const [c, w, txt] of [[COL.vit, 4, 'vitesse'], [COL.vari, 4.5, 'variation de vitesse'], [COL.acc, 4.5, 'accélération (échelle propre)']]) {
  body.push(arrow(lx, LG, lx + 38, LG, c, { w }), label(lx + 48, LG + 7, txt, { size: 20 }))
  lx += 48 + txt.length * 9.6 + 30
}

export default svg({
  w: W, h: H,
  title: 'Construction du vecteur variation de vitesse',
  desc: "Construction en trois étapes. 1 : cinq positions successives d'un mobile sur une trajectoire courbe, enregistrées à intervalles de temps égaux τ. 2 : les vecteurs vitesse v(i−1) et v(i+1), parallèles aux cordes, reportés à partir d'une origine commune. 3 : le vecteur variation de vitesse, de l'extrémité de v(i−1) à celle de v(i+1), puis le vecteur accélération au point M(i), de même direction et de même sens. Relations : Δv = v(i+1) − v(i−1) et a(i) ≈ Δv / 2τ.",
  colors: [COL.vit, COL.vari, COL.acc],
  body: body.join(''),
})
