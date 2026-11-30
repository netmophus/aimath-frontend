import fs from 'node:fs'
const OUT = new URL('../../public/images/physique/terminale-d/cinematique/demonstrations/', import.meta.url)
fs.mkdirSync(OUT, { recursive: true })
const only = process.argv.slice(2)
const files = { 's1': 'abscisse-curviligne.svg', 's2': 'repere-frenet.svg', 's3': 'acceleration-retardation.svg', 's4': 'loi-galilee.svg', 's5': 'mouvement-circulaire.svg', 's6': 'variation-vitesse.svg' }
for (const [mod, name] of Object.entries(files)) {
  if (only.length && !only.includes(mod)) continue
  if (!fs.existsSync(new URL(`./${mod}.mjs`, import.meta.url))) continue
  const { default: s } = await import(`./${mod}.mjs`)
  fs.writeFileSync(new URL(name, OUT), s)
  console.log(name, s.length, 'octets')
}
