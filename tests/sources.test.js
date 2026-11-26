import assert from 'node:assert/strict'
import test from 'node:test'
import { historyByDynasty } from '../src/data/calendar.js'
import { mingHistory } from '../src/data/history/ming.js'
import { tangHistory } from '../src/data/history/tang.js'
import { historicalDisasters } from '../src/data/historical-disasters.js'
import { warPeriods } from '../src/data/war-periods.js'

const accessibleHosts = new Set([
  'gj.zdic.net', 'hhl.cnkgraph.com', 'ctext.org', 'www.shidianguji.com',
  'www.chnmuseum.cn', 'www.cacms.ac.cn', 'news.nankai.edu.cn', 'zhonghua.5000yan.com',
  'www.dpm.org.cn',
])
const records = [...tangHistory, ...mingHistory]

test('every history event cites a source with title and url', () => {
  for (const record of records) {
    assert.ok(record.source?.title, record.id)
    assert.ok(record.source?.url, record.id)
  }
})

test('most history events cite a primary source rather than the popular reader', () => {
  const primary = records.filter(record => !record.source.url.includes('5000yan'))
  assert.ok(primary.length >= 40, `primary sources: ${primary.length}`)
  const stories = records.filter(record => record.source.url.includes('5000yan'))
  assert.ok(stories.every(record => record.story), 'events keeping the popular reader should expose it as a story link')
})

test('all in-game source links point at an accessible host', () => {
  const entries = [
    ...records.map(record => ({ id: record.id, source: record.source })),
    ...Object.values(historyByDynasty).flat().map(event => ({ id: event.id, source: event.source })),
    ...Object.values(historicalDisasters).flat().map(event => ({ id: event.id, source: event.source })),
    ...warPeriods.flatMap(war => war.sources.map(source => ({ id: war.id, source }))),
  ]
  for (const { id, source } of entries) {
    if (!source?.url) continue
    assert.ok(accessibleHosts.has(new URL(source.url).host), `${id}: ${source.url}`)
  }
})
