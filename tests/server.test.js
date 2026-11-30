import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import { createGameServer, resolveAsset } from '../server.js'

test('resolveAsset keeps requests inside the project root', () => {
  const inside = resolveAsset('/game/app.js')
  assert.ok(inside?.endsWith('/game/app.js'))
  assert.equal(resolveAsset('/../secret.js'), null)
  assert.equal(resolveAsset('/../../../../tmp/probe.js'), null)
  assert.equal(resolveAsset('game/app.js'), null)
  assert.equal(resolveAsset(null), null)
})

test('the static server serves the shell and refuses traversal', async (t) => {
  const server = createGameServer()
  await new Promise(done => server.listen(0, '127.0.0.1', done))
  t.after(() => new Promise(done => server.close(done)))
  const { port } = server.address()

  const request = path => new Promise((done, fail) => {
    http.get({ host: '127.0.0.1', port, path }, response => {
      let body = ''
      response.on('data', chunk => { body += chunk })
      response.on('end', () => done({ status: response.statusCode, body }))
    }).on('error', fail)
  })

  const index = await request('/')
  assert.equal(index.status, 200)
  assert.match(index.body, /关中一生/)

  const app = await request('/game/app.js')
  assert.equal(app.status, 200)
  assert.match(app.body, /engineView/)

  const traversal = await request('/../../../../tmp/probe.js')
  assert.equal(traversal.status, 404)

  const missing = await request('/nope.txt')
  assert.equal(missing.status, 404)
})
