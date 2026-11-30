import fs from 'node:fs'
const OUT = new URL('../../public/images/physique/terminale-d/mouvement-centre-inertie/pourquoi/', import.meta.url)
fs.mkdirSync(OUT, { recursive: true })
const only = process.argv.slice(2)
const files = { n1: 'cinematique-dynamique.svg', n2: 'principe-inertie.svg', n3: 'trajectoire-centre-inertie.svg', n4: 'masse-force-acceleration.svg' }
for (const [mod, name] of Object.entries(files)) {
  if (only.length && !only.includes(mod)) continue
  if (!fs.existsSync(new URL(`./${mod}.mjs`, import.meta.url))) continue
  const { default: s } = await import(`./${mod}.mjs`)
  fs.writeFileSync(new URL(name, OUT), s)
  console.log(name, s.length, 'octets')
}
