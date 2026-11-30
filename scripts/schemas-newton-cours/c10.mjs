import { svg, math, label, arrow, line, dot } from '../schemas-cinematique/lib.mjs'
import { C, seq } from '../schemas-newton/outils.mjs'

// Solide de 4 kg glissant sans frottement sur un plan incliné de 30°. g = 9,81 m/s².
// Échelles : forces 3,4 px par N (commune à P, R et aux composantes) ; accélération 14 px par m/s² (distincte).
export const M = 4, ALPHA = 30, GR = 9.81, KF = 3.4, KA = 14
const al = (ALPHA * Math.PI) / 180
export const P = M * GR, PX = P * Math.sin(al), PY = -P * Math.cos(al), R = P * Math.cos(al), AX = GR * Math.sin(al)
export const U = [Math.cos(al), Math.sin(al)] // axe Ox : le long du plan, vers le bas (écran)
export const NN = [Math.sin(al), -Math.cos(al)] // axe Oy : perpendiculaire au plan, vers l'extérieur
const body = []
const sub = (x, y, expr, o = {}) => seq(x, y, [expr], { size: 32, ...o }).svg
const add = (p, v, k) => [p[0] + k * v[0], p[1] + k * v[1]]
const num = (x, d = 2) => x.toFixed(d).replace('.', ',').replace('-', '−')

function plan(ox, titre) {
  const P0 = [ox + 40, 170], L = 380
  const P1 = add(P0, U, L), Q = [P0[0], P1[1]]
  body.push(label(ox + 250, 34, titre, { size: 24, weight: 700, anchor: 'middle' }))
  body.push(`<path d="M${P0[0]} ${P0[1]}L${P1[0].toFixed(1)} ${P1[1].toFixed(1)}L${Q[0]} ${Q[1].toFixed(1)}Z" fill="#E2E8F0" stroke="${C.ink}" stroke-width="3"/>`)
  // arc de l'angle alpha en P1 (entre l'horizontale vers la gauche et le plan remontant)
  const r = 64, a0 = [P1[0] - r, P1[1]], a1 = [P1[0] - r * U[0], P1[1] - r * U[1]]
  body.push(`<path d="M${a0[0].toFixed(1)} ${a0[1].toFixed(1)}A${r} ${r} 0 0 1 ${a1[0].toFixed(1)} ${a1[1].toFixed(1)}" fill="none" stroke="${C.ang}" stroke-width="3.5"/>`)
  body.push(math(P1[0] - r - 26, P1[1] - 12, 'α', { size: 30, fill: C.ang, anchor: 'middle' }))
  const s = 120, h = 26
  const G = add(add(P0, U, s), NN, h)
  // bloc de 80 x 52 px tourné de 30°
  const w = 80, hh = 52
  const c = [add(add(G, U, -w / 2), NN, -hh / 2), add(add(G, U, w / 2), NN, -hh / 2), add(add(G, U, w / 2), NN, hh / 2), add(add(G, U, -w / 2), NN, hh / 2)]
  body.push(`<path d="M${c.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}Z" fill="#F1F5F9" stroke="${C.ink}" stroke-width="3"/>`)
  return { P0, P1, G }
}

// Panneau A : situation et bilan des forces
{
  const { G } = plan(0, 'A. Situation et bilan des forces')
  body.push(`<g id="panneau-A">`)
  const ex = add(G, U, 160), ey = add(G, NN, 150)
  body.push(arrow(G[0], G[1], ex[0], ex[1], C.gray, { w: 2.5 }), arrow(G[0], G[1], ey[0], ey[1], C.gray, { w: 2.5 }))
  body.push(math(ex[0] + 18, ex[1] + 16, 'x', { size: 28, fill: C.gray, anchor: 'middle' }), math(ey[0] - 30, ey[1] - 4, 'y', { size: 28, fill: C.gray, anchor: 'middle' }))
  const Pt = [G[0], G[1] + KF * P], Rt = add(G, NN, KF * R)
  body.push(arrow(G[0], G[1], Pt[0], Pt[1], C.force, { w: 6 }), arrow(G[0], G[1], Rt[0], Rt[1], C.force, { w: 6 }))
  // accélération (violet) : parallèle au plan, décalée côté support pour ne pas masquer l'axe
  const ao = add(G, NN, -34)
  body.push(line(G[0], G[1], ao[0], ao[1], C.gray, { w: 2, dash: '4 4' }), arrow(ao[0], ao[1], ao[0] + KA * AX * U[0], ao[1] + KA * AX * U[1], C.accel, { w: 5 }))
  body.push(dot(G[0], G[1], 8, C.pos), math(G[0] - 50, G[1] - 46, 'G = O', { size: 30, fill: C.pos, anchor: 'middle' }))
  body.push(sub(Pt[0] + 14, Pt[1] + 30, '\\vec{P}', { fill: C.force }), sub(Rt[0] + 14, Rt[1] + 8, '\\vec{R}', { fill: C.force }))
  body.push(sub(ao[0] + KA * AX * U[0] + 12, ao[1] + KA * AX * U[1] + 30, '\\vec{a}_{G}', { fill: C.accel }))
  body.push(label(250, 420, 'm = 4 kg ; α = 30°', { size: 26, fill: C.gray, anchor: 'middle' }), label(250, 454, 'frottements négligés', { size: 26, fill: C.gray, anchor: 'middle' }))
  body.push(label(250, 496, 'deux forces : poids et réaction', { size: 26, anchor: 'middle', weight: 700 }))
  body.push('</g>')
}
// Panneau B : décomposition du poids
{
  const ox = 500
  body.push(line(ox, 10, ox, 520, '#CBD5E1', { w: 2 }))
  const { G } = plan(ox, 'B. Décomposition du poids')
  body.push(`<g id="panneau-B">`)
  const ex = add(G, U, 160), ey = add(G, NN, 150)
  body.push(arrow(G[0], G[1], ex[0], ex[1], C.gray, { w: 2.5 }), arrow(G[0], G[1], ey[0], ey[1], C.gray, { w: 2.5 }))
  body.push(math(ex[0] + 18, ex[1] + 16, 'x', { size: 28, fill: C.gray, anchor: 'middle' }), math(ey[0] - 30, ey[1] - 4, 'y', { size: 28, fill: C.gray, anchor: 'middle' }))
  const Pt = [G[0], G[1] + KF * P], Pxt = add(G, U, KF * PX), Pyt = add(G, NN, KF * PY), Rt = add(G, NN, KF * R)
  // parallélogramme (ici rectangle) : P = Px·i + Py·j
  body.push(line(Pxt[0], Pxt[1], Pt[0], Pt[1], C.force, { w: 2.5, dash: '6 5' }), line(Pyt[0], Pyt[1], Pt[0], Pt[1], C.force, { w: 2.5, dash: '6 5' }))
  body.push(arrow(G[0], G[1], Pxt[0], Pxt[1], '#F08A8A', { w: 4 }), arrow(G[0], G[1], Pyt[0], Pyt[1], '#F08A8A', { w: 4 }))
  body.push(arrow(G[0], G[1], Pt[0], Pt[1], C.force, { w: 6 }), arrow(G[0], G[1], Rt[0], Rt[1], C.force, { w: 6 }))
  body.push(dot(G[0], G[1], 8, C.pos), math(G[0] - 20, G[1] - 12, 'G', { size: 30, fill: C.pos, anchor: 'middle' }))
  body.push(sub(Pt[0] + 14, Pt[1] + 30, '\\vec{P}', { fill: C.force }), sub(Rt[0] + 14, Rt[1] + 8, '\\vec{R}', { fill: C.force }))
  body.push(sub(Pxt[0] + 12, Pxt[1] + 2, '\\vec{P}_{x}', { fill: '#C45B5B' }), sub(Pyt[0] - 12, Pyt[1] + 30, '\\vec{P}_{y}', { fill: '#C45B5B', anchor: 'end' }))
  // angle alpha entre le poids et sa composante normale (-j)
  const rr = 52, d0 = [0, 1], d1 = [-NN[0], -NN[1]]
  const q0 = add(G, d0, rr), q1 = add(G, d1, rr)
  body.push(`<path d="M${q0[0].toFixed(1)} ${q0[1].toFixed(1)}A${rr} ${rr} 0 0 1 ${q1[0].toFixed(1)} ${q1[1].toFixed(1)}" fill="none" stroke="${C.ang}" stroke-width="3.5"/>`)
  body.push(math(G[0] - 34, G[1] + 92, 'α', { size: 28, fill: C.ang, anchor: 'middle' }))
  const y0 = 420
  body.push(sub(ox + 24, y0, `P_{x} = mg\\,sin\\,α = \\u{${num(PX)} N}`, { size: 28 }), sub(ox + 24, y0 + 40, `P_{y} = −mg\\,cos\\,α ≈ \\u{${num(PY)} N}`, { size: 28 }))
  body.push(sub(ox + 24, y0 + 80, `R = mg\\,cos\\,α ≈ \\u{${num(R)} N}`, { size: 28, fill: C.force }), sub(ox + 24, y0 + 120, `a_{x} = g\\,sin\\,α = \\u{${num(AX, 3)} m/s²}`, { size: 28, fill: C.accel }))
  body.push('</g>')
}
body.push(label(500, 612, 'forces : 3,4 px par N ; accélération : 14 px par m/s² (échelles distinctes)', { size: 24, fill: C.gray, anchor: 'middle' }))

export default svg({
  h: 640,
  title: 'Bilan et projection des forces sur un plan incliné sans frottement',
  desc: "Un solide de masse 4 kg glisse sans frottement sur un plan incliné de 30° par rapport à l'horizontale, avec g = 9,81 m/s². Panneau A : origine O confondue avec la position initiale de G, axe Ox parallèle au plan vers le bas, axe Oy perpendiculaire au plan vers l'extérieur, poids vertical vers le bas de 39,24 N, réaction normale de 33,98 N, accélération parallèle au plan vers le bas de 4,905 m/s². Panneau B : le poids se décompose en Px = mg sin alpha = 19,62 N et Py = -mg cos alpha, soit environ -33,98 N, par un parallélogramme ; la réaction R = mg cos alpha compense la composante normale ; a x = g sin alpha.",
  colors: [C.force, '#F08A8A', C.accel, C.gray, C.pos, C.ang, C.ink],
  body: body.join(''),
})
