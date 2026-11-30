import fs from 'node:fs'
const OUT = new URL('../../public/images/physique/terminale-d/mouvement-centre-inertie/demonstrations/', import.meta.url)
fs.mkdirSync(OUT, { recursive: true })
const only = process.argv.slice(2)
const files = {
  d1: 'relation-barycentrique.svg',
  d2: 'quantite-mouvement-totale.svg',
  d3: 'demonstration-theoreme-centre-inertie.svg',
  d4: 'conservation-quantite-mouvement.svg',
  d5: 'travail-energie-cinetique.svg',
}
for (const [mod, name] of Object.entries(files)) {
  if (only.length && !only.includes(mod)) continue
  if (!fs.existsSync(new URL(`./${mod}.mjs`, import.meta.url))) continue
  const { default: s } = await import(`./${mod}.mjs`)
  fs.writeFileSync(new URL(name, OUT), s)
  console.log(name, s.length, 'octets')
}
