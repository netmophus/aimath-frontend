import fs from 'node:fs'
const OUT = new URL('../../public/images/physique/terminale-d/cinematique/sujet-examen/', import.meta.url)
fs.mkdirSync(OUT, { recursive: true })
const only = process.argv.slice(2)
const files = { e1: 'trajectoire-mru.svg', e2: 'progression-distances-mruv.svg', e3: 'determination-acceleration.svg', e4: 'vecteurs-mcu.svg' }
for (const [mod, name] of Object.entries(files)) {
  if (only.length && !only.includes(mod)) continue
  if (!fs.existsSync(new URL(`./${mod}.mjs`, import.meta.url))) continue
  const { default: s } = await import(`./${mod}.mjs`)
  fs.writeFileSync(new URL(name, OUT), s)
  console.log(name, s.length, 'octets')
}
