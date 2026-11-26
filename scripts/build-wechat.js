import { copyFile, mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'
import { campaigns } from '../src/data/campaigns.js'
import { transitionArt } from '../src/data/period-art.js'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const out = resolve(root, 'dist-wechat')

await build({
  root,
  configFile: false,
  publicDir: false,
  build: {
    target: 'es2017',
    outDir: out,
    emptyOutDir: false,
    lib: {
      entry: resolve(root, 'src/wechat/main.js'),
      name: 'AHistoryOfOrdinaryLives',
      formats: ['iife'],
      fileName: () => 'game.js',
    },
  },
})

await mkdir(resolve(out, 'art'), { recursive: true })
const files = [...new Set([...campaigns.map(campaign => campaign.art), ...Object.values(transitionArt)])].map(art => art.slice(1))
await Promise.all([...files].map(file => copyFile(resolve(root, 'public', file), resolve(out, file))))

await writeFile(resolve(out, 'game.json'), JSON.stringify({ deviceOrientation: 'portrait' }, null, 2))
try {
  await writeFile(resolve(out, 'project.config.json'), JSON.stringify({
    projectname: '重生之我在古代当皇帝',
    compileType: 'game',
    miniprogramRoot: './',
    appid: 'touristappid',
    isGameTourist: true,
    setting: { es6: false, minified: false, useCompilerPlugins: false },
  }, null, 2), { flag: 'wx' })
} catch (error) {
  if (error.code !== 'EEXIST') throw error
}
console.log(`微信开发者工具导入目录 ${out}`)
