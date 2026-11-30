import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve, sep } from 'node:path'

const root = fileURLToPath(new URL('.', import.meta.url))
const entry = fileURLToPath(import.meta.url)

const contentTypes = new Map([
  ['/index.html', 'text/html; charset=utf-8'],
  ['/game/style.css', 'text/css; charset=utf-8'],
  ['/game/app.js', 'text/javascript; charset=utf-8'],
  ['/game/life.js', 'text/javascript; charset=utf-8'],
  ['/game/story.js', 'text/javascript; charset=utf-8'],
  ['/assets/guanzhong.jpg', 'image/jpeg'],
])

function contentTypeFor(page) {
  return contentTypes.get(page)
    ?? (page.endsWith('.js') ? 'text/javascript; charset=utf-8' : page.endsWith('.css') ? 'text/css; charset=utf-8' : undefined)
}

// 只允许读项目目录内的文件；`..` 之类的路径在解析后会被挡在根目录之外。
export function resolveAsset(page) {
  if (typeof page !== 'string' || !page.startsWith('/')) return null
  let target
  try {
    target = resolve(root, '.' + page)
  } catch {
    return null
  }
  if (target !== root && !target.startsWith(root.endsWith(sep) ? root : root + sep)) return null
  return target
}

export function createGameServer() {
  return createServer(async (request, response) => {
    const pathname = request.url?.split('?')[0] ?? '/'
    const page = pathname === '/' ? '/index.html' : pathname
    const type = contentTypeFor(page)
    const target = resolveAsset(page)
    if (!type || !target) {
      response.writeHead(404).end('Not found')
      return
    }

    try {
      const body = await readFile(target)
      response.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' }).end(body)
    } catch {
      response.writeHead(404).end('Not found')
    }
  })
}

if (process.argv[1] && resolve(process.argv[1]) === entry) {
  const port = Number(process.env.PORT ?? 5173)
  createGameServer().listen(port, '127.0.0.1', () => {
    process.stdout.write(`关中一生 · http://127.0.0.1:${port}/\n`)
  })
}
