import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { familiesFor } from '../src/data/calendar.js'
import { gameReducer, lifeKey, loadGame, saveGame } from '../src/game.js'
import { resolveOrigin } from '../src/origins.js'

const outDir = process.argv[2] ?? 'dist'
const dynasty = 'tang'
const seed = 143
const saveNamespace = 'rebirth-tang-samples'
const samples = [
  ['T10', 'rural'], ['T63', 'trade'], ['T23', 'craft'], ['T41', 'learning'],
  ['T52', 'military'], ['T40', 'service'], ['T75', 'any'],
]
const roster = Object.fromEntries(samples.map(([family, category]) => {
  const period = family === 'T52' ? 'kaiyuan' : 'kaiyuan@720'
  const base = familiesFor(dynasty, period, category).find(item => item.id === family)
  const game = gameReducer({ active: null, runs: {} }, { type: 'birth', dynasty, period, category, family, seed })
  const route = lifeKey(game.active)
  game.runs[route].origin = resolveOrigin(base, dynasty, period, seed)
  let saved
  saveGame(game, { setItem: (_key, value) => { saved = JSON.parse(value) } })
  if (loadGame({ getItem: () => JSON.stringify(saved) }).runs[route]?.family !== family) {
    throw new Error(`Cannot open sample ${family}`)
  }
  return [family, { name: base.name, route, ...saved }]
}))

const html = await readFile(join(outDir, 'index.html'), 'utf8')
const preview = html.replace('<div id="root">', `<div id="root" data-save-namespace="${saveNamespace}">`)
if (preview === html) throw new Error('Cannot find game mount point')
const sampleDir = join(outDir, 'samples')
await mkdir(sampleDir, { recursive: true })
await writeFile(join(sampleDir, 'app.html'), preview)
await writeFile(join(sampleDir, 'roster.js'), `export const roster = ${JSON.stringify(roster).replaceAll('<', '\\u003c')}\n`)
await writeFile(join(sampleDir, 'index.html'), `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>唐代七户试玩 · 重生之我在古代当皇帝</title>
  <style>
    body { max-width: 42rem; margin: 3rem auto; padding: 0 1rem; background: #f6eddf; color: #392b20; font: 1rem/1.7 system-ui; }
    h1 { font-family: serif; line-height: 1.3; } a { color: #772c1c; }
    ul { padding: 0; list-style: none; display: grid; gap: .6rem; }
    button { width: 100%; padding: .65rem .85rem; text-align: left; font: inherit; color: inherit; background: #fffaf0; border: 1px solid #997658; border-radius: .3rem; cursor: pointer; }
    button:hover { background: #f0dfc7; }
  </style>
</head>
<body>
  <main>
    <h1>唐代七户试玩</h1>
    <p>选一户从出生开始。已经试玩过的家庭会接着上次的进度。</p>
    <ul id="families">${Object.entries(roster).map(([id, { name }]) =>
      `<li><button type="button" data-family="${id}">${id} · ${name}</button></li>`).join('')}</ul>
    <p id="message" role="status"></p>
    <a href="../">返回正式版</a>
  </main>
  <script type="module">
    import { roster } from './roster.js'
    const key = '${saveNamespace}:a-life-in-history-v2'
    document.getElementById('families').addEventListener('click', event => {
      const sample = roster[event.target.closest('button')?.dataset.family]
      if (!sample) return
      try {
        const saved = JSON.parse(localStorage.getItem(key) ?? 'null')
        const runs = { ...saved?.runs }
        if (!runs[sample.route]) runs[sample.route] = sample.runs[sample.route]
        localStorage.setItem(key, JSON.stringify({ active: sample.active, runs }))
        window.location.assign('app.html')
      } catch {
        document.getElementById('message').textContent = '浏览器暂时无法读写试玩存档。'
      }
    })
  </script>
</body>
</html>
`)
