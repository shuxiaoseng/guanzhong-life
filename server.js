import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'

const contentTypes = new Map([
  ['/index.html', 'text/html; charset=utf-8'],
  ['/game/style.css', 'text/css; charset=utf-8'],
  ['/game/app.js', 'text/javascript; charset=utf-8'],
  ['/game/life.js', 'text/javascript; charset=utf-8'],
  ['/game/story.js', 'text/javascript; charset=utf-8'],
  ['/assets/guanzhong.jpg', 'image/jpeg'],
])

const port = Number(process.env.PORT ?? 5173)
createServer(async (request, response) => {
  const pathname = request.url?.split('?')[0]
  const page = pathname === '/' ? '/index.html' : pathname
  const type = contentTypes.get(page)
    ?? (page.endsWith('.js') ? 'text/javascript; charset=utf-8' : page.endsWith('.css') ? 'text/css; charset=utf-8' : undefined)
  if (!type) {
    response.writeHead(404).end('Not found')
    return
  }

  try {
    const body = await readFile(new URL('.' + page, import.meta.url))
    response.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' }).end(body)
  } catch {
    response.writeHead(404).end('Not found')
  }
}).listen(port, '127.0.0.1', () => {
  process.stdout.write(`关中一生 · http://127.0.0.1:${port}/\n`)
})
