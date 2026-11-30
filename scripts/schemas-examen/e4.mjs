import { COL, svg, math, label, arrow, line, dot, poly, rightAngle } from '../schemas-cinematique/lib.mjs'

// Exercice 3 : MCU, R = 0,5 m, ω = 4 rad/s. À t = 0 : M(0,5 ; 0), OM = 0,5 i, v = 2 j, a = −8 i.
const R = 0.5, W = 4
const v = R * W, a = R * W * W                 // 2 m/s et 8 m/s²
const KP = 340                                  // position : 340 px par mètre (rayon du cercle = 170 px)
const KVv = 70                                  // vitesse : 70 px par m/s  → 140 px
const KAa = 15                                  // accélération : 15 px par m/s² → 120 px
const O = [300, 340]
const M = [O[0] + KP * R, O[1]]
const body = []

// cercle et axes
body.push(`<circle cx="${O[0]}" cy="${O[1]}" r="${KP * R}" fill="none" stroke="${COL.gray}" stroke-width="3" stroke-dasharray="9 6"/>`)
body.push(arrow(O[0] - KP * R - 40, O[1], O[0] + KP * R + 90, O[1], COL.gray, { w: 2.2 }), arrow(O[0], O[1] + KP * R + 40, O[0], O[1] - KP * R - 70, COL.gray, { w: 2.2 }))
body.push(math(O[0] + KP * R + 90, O[1] + 34, 'x', { size: 28, fill: COL.gray, anchor: 'end' }), math(O[0] + 16, O[1] - KP * R - 56, 'y', { size: 28, fill: COL.gray }))

// vecteur position OM (échelle des positions, exact)
body.push(arrow(O[0], O[1], M[0], M[1], COL.pos, { w: 5 }))
body.push(math(O[0] + (KP * R) / 2, O[1] - 20, '\\vec{OM}', { size: 28, fill: COL.pos, anchor: 'middle' }))

// vitesse en M : tangente, vers le haut
body.push(arrow(M[0], M[1], M[0], M[1] - KVv * v, COL.vit, { w: 5 }))
body.push(math(M[0] + 18, M[1] - KVv * v / 2, '\\vec{v}', { size: 30, fill: COL.vit }))

// accélération en M : vers le centre O. Elle est colinéaire à OM : on la trace légèrement en dessous de l'axe, rattachée à M.
const AY = M[1] + 34
body.push(line(M[0], M[1], M[0], AY, COL.acc, { w: 2.6, dash: '5 4' }), dot(M[0], AY, 5, COL.acc))
body.push(arrow(M[0], AY, M[0] - KAa * a, AY, COL.acc, { w: 5 }))
body.push(math(M[0] - KAa * a / 2, AY + 40, '\\vec{a}', { size: 30, fill: COL.acc, anchor: 'middle' }))

// angle droit entre v et a (v vers le haut, a vers la gauche), repères i et j, points O et M
body.push(rightAngle(M[0], M[1], [0, -1], [-1, 0], 18, COL.ink))
body.push(arrow(O[0], O[1], O[0] + 56, O[1], COL.ink, { w: 3 }), arrow(O[0], O[1], O[0], O[1] - 56, COL.ink, { w: 3 }))
body.push(math(O[0] + 34, O[1] + 40, '\\vec{i}', { size: 26 }), math(O[0] - 34, O[1] - 44, '\\vec{j}', { size: 26 }))
body.push(dot(O[0], O[1], 6), dot(M[0], M[1], 8, COL.pos))
body.push(math(O[0] - 30, O[1] + 34, 'O', { size: 28 }), math(M[0] + 16, M[1] + 40, 'M', { size: 30, fill: COL.pos }))

// sens positif de rotation (θ croissant, sens trigonométrique)
{
  const r = 262, pts = Array.from({ length: 25 }, (_, i) => { const t = ((14 + (32 * i) / 24) * Math.PI) / 180; return [O[0] + r * Math.cos(t), O[1] - r * Math.sin(t)] })
  body.push(poly(pts.slice(0, -2), COL.ang, { w: 4 }))
  const p = pts[22], q = pts[24]
  body.push(arrow(p[0], p[1], q[0], q[1], COL.ang, { w: 4 }))
  body.push(label(O[0] + 250, O[1] - 240, 'sens positif', { size: 22, fill: COL.ang, weight: 700 }), math(O[0] + 250, O[1] - 212, 'θ = ωt', { size: 22, fill: COL.ang }))
}

// valeurs numériques (panneau de droite)
const PX = 640
body.push(line(PX - 24, 150, PX - 24, 560, COL.grid, { w: 2 }))
body.push(label(PX, 176, 'À l′instant t = 0', { size: 24, weight: 700 }))
body.push(math(PX, 226, 'R = 0,5\\,\\u{m}', { size: 28 }), math(PX + 170, 226, 'ω = 4\\,\\u{rad/s}', { size: 28, fill: COL.ang }))
body.push(math(PX, 282, '\\vec{OM} = 0,5\\,\\vec{i}', { size: 28, fill: COL.pos }), label(PX + 220, 282, '(en m)', { size: 22, fill: COL.gray }))
body.push(math(PX, 338, '\\vec{v} = 2\\,\\vec{j}', { size: 28, fill: COL.vit }), label(PX + 220, 338, '(en m/s)', { size: 22, fill: COL.gray }))
body.push(math(PX, 394, '\\vec{a} = −8\\,\\vec{i}', { size: 28, fill: COL.acc }), label(PX + 220, 394, '(en m/s²)', { size: 22, fill: COL.gray }))
body.push(math(PX, 462, 'v = Rω = 2\\,\\u{m/s}', { size: 26 }), math(PX, 504, 'a = Rω\\,² = 8\\,\\u{m/s²}', { size: 26 }))
body.push(label(PX, 548, 'v et a sont perpendiculaires ;', { size: 21, fill: COL.gray }))
body.push(label(PX, 570, 'a est dirigée vers le centre O.', { size: 21, fill: COL.gray }))

// notes d'échelle et légende
body.push(label(24, 648, 'Trois échelles distinctes pour OM, v et a (unités différentes).', { size: 21, fill: COL.gray }))
body.push(label(24, 676, 'a, colinéaire à OM, est tracé sous l′axe pour ne pas le masquer :', { size: 21, fill: COL.gray }))
body.push(label(24, 704, 'le pointillé le relie à M, son point d′application.', { size: 21, fill: COL.gray }))
let lx = 24
for (const [c, w, txt] of [[COL.pos, 5, 'position OM'], [COL.vit, 5, 'vitesse'], [COL.acc, 5, 'accélération'], [COL.ang, 4, 'sens de rotation']]) {
  body.push(line(lx, 748, lx + 38, 748, c, { w }), label(lx + 48, 755, txt, { size: 22 }))
  lx += 48 + txt.length * 9.6 + 34
}

export default svg({
  h: 784,
  title: 'Vecteurs position, vitesse et accélération du mouvement circulaire uniforme',
  desc: "Cercle de centre O et de rayon R = 0,5 m dans un repère orthonormé. À l'instant initial, le mobile M est sur le demi-axe positif des abscisses en (0,5 ; 0). Le vecteur position OM = 0,5 i est dirigé de O vers M. Le vecteur vitesse, v = 2 j (2 m/s), est tangent au cercle et orienté vers le haut. Le vecteur accélération, a = −8 i (8 m/s²), est dirigé vers le centre O. Les vecteurs vitesse et accélération sont perpendiculaires. Le sens positif de rotation est le sens trigonométrique, avec ω = 4 rad/s. Trois échelles distinctes sont utilisées pour la position, la vitesse et l'accélération.",
  colors: [COL.gray, COL.pos, COL.vit, COL.acc, COL.ang, COL.ink],
  body: body.join(''),
})
