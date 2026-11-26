import assert from 'node:assert/strict'
import test from 'node:test'
import { historicalFigures, figureById, figureNodesAt } from '../src/data/figures/index.js'

test('six historical figures have separate, ordered event lines', () => {
  assert.equal(historicalFigures.length, 6)
  assert.deepEqual(historicalFigures.map(f => f.id).sort(), [
    'hai-rui', 'li-shimin', 'qi-jiguang', 'qin-qiong', 'wei-zheng', 'zhu-yuanzhang',
  ])
  for (const figure of historicalFigures) {
    assert(figure.name && figure.dynasty && figure.reveal?.title, figure.id)
    assert(figure.source?.url, figure.id)
    assert(figure.nodes.length >= 10, figure.id)
    for (let i = 0; i < figure.nodes.length; i++) {
      const node = figure.nodes[i]
      if (i) assert(node.year >= figure.nodes[i - 1].year, `${figure.id}: year order`)
      assert(node.options.length >= 2, node.id)
      assert(node.source?.url, node.id)
      for (const option of node.options) {
        assert(option.id && option.title && option.outcome, `${node.id}/${option.id}`)
        assert(option.effects && typeof option.effects === 'object', `${node.id}/${option.id}`)
      }
    }
  }
  assert.equal(figureById('qin-qiong').name, '秦琼')
  assert.equal(figureNodesAt('qin-qiong', 24).length, 1)
})
