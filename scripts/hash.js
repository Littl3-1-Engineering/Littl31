// Content-hashes the built JS/CSS and points the HTML at the hashed names.
const { createHash } = require('crypto')
const fs = require('fs')
const path = require('path')

const dist = path.join(__dirname, '..', 'dist')

const renames = ['js/main.js', 'css/style.css'].map((file) => {
  const source = path.join(dist, file)
  const digest = createHash('md5').update(fs.readFileSync(source)).digest('hex').slice(0, 8)
  const { dir, name, ext } = path.posix.parse(file)
  const hashed = `${dir}/${name}.${digest}${ext}`
  fs.renameSync(source, path.join(dist, hashed))
  return [file, hashed]
})

for (const page of fs.readdirSync(dist).filter((f) => f.endsWith('.html'))) {
  const target = path.join(dist, page)
  let html = fs.readFileSync(target, 'utf8')
  for (const [from, to] of renames) html = html.split(from).join(to)
  fs.writeFileSync(target, html)
}
