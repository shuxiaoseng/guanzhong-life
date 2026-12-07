import { readFile } from 'node:fs/promises'
import { advanceToNextEvent, choose, createGame, currentEvent, openNextEvent } from '../../game/engine.js'
import { lifeEnding } from '../../game/ending.js'
import { MAX_AGE, setAge } from '../../game/model.js'

const record = JSON.parse(await readFile(new URL('./分支重放记录.json', import.meta.url), 'utf8'))
const route = record.routes.find(item => item.id === Number(process.argv[2]))
if (!route) {
  console.error(`请提供路线编号 1–${record.routes.length}，例如 node docs/试玩复盘/重放.mjs 1`)
  process.exit(1)
}

const { year, role, seed } = route.start
const adult = year === 'adult'
let state = createGame({
  seed,
  year: adult ? 755 : Number(year),
  roleId: role,
  story: adult && role === 'farmer' ? 'adult' : role,
  survival: true,
})
if (adult) {
  if (role === 'potter') state.story.scene = 'story-potter-teen'
  state = setAge(state, 16)
}
state = openNextEvent(state)

for (const [index, [eventId, optionId]] of route.steps.entries()) {
  if (state.character.alive && !state.pending) {
    state = openNextEvent(advanceToNextEvent(state, undefined, MAX_AGE))
  }
  const event = currentEvent(state)
  const option = event?.options.find(candidate => candidate.id === optionId)
  if (event?.id !== eventId || !option) {
    throw new Error(`第 ${index + 1} 步无法重放 ${eventId}/${optionId}。实际事件 ${event?.id ?? '无'}`)
  }

  const next = choose(state, eventId, optionId)
  const entry = next.journal.findLast(item => item.eventId === eventId && item.optionId === optionId)
  console.log(`${index + 1}. ${state.clock.year} 年 ${state.clock.month} 月 · ${state.character.age} 岁 · ${event.title} → ${option.title}`)
  console.log(`   ${entry.outcome}`)
  state = openNextEvent(next)
}
if (state.character.alive && !state.pending) {
  state = openNextEvent(advanceToNextEvent(state, undefined, MAX_AGE))
}
const ending = lifeEnding(state)
if (ending?.text !== route.summary) {
  throw new Error('重放所得终卷与记录有差异。')
}
console.log(`\n${ending.title}\n${ending.text}`)
