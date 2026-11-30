import fs from 'node:fs'
const OUT = new URL('../../public/images/physique/terminale-d/mouvement-centre-inertie/cours/', import.meta.url)
fs.mkdirSync(OUT, { recursive: true })
const only = process.argv.slice(2)
const files = {
  c1: 'centre-inertie-solides.svg',
  c2: 'centre-inertie-deux-masses.svg',
  c3: 'quantite-mouvement.svg',
  c4: 'referentiels-galileens.svg',
  c5: 'actions-reciproques.svg',
  c6: 'forces-interieures-exterieures.svg',
  c7: 'force-vitesse-acceleration.svg',
  c8: 'dynamique-frenet.svg',
  c9: 'methode-dynamique.svg',
  c10: 'bilan-forces-plan-incline.svg',
}
for (const [mod, name] of Object.entries(files)) {
  if (only.length && !only.includes(mod)) continue
  if (!fs.existsSync(new URL(`./${mod}.mjs`, import.meta.url))) continue
  const { default: s } = await import(`./${mod}.mjs`)
  fs.writeFileSync(new URL(name, OUT), s)
  console.log(name, s.length, 'octets')
}
