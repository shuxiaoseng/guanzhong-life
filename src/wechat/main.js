import { campaigns } from '../data/campaigns.js'
import { transitionArt } from '../data/period-art.js'
import { familiesFor } from '../data/calendar.js'
import { gameReducer, getLife, lifeKey, loadGame, routeKey, saveGame } from '../game.js'
import { dayInterval, playbackSpeeds } from '../life-date.js'
import { isLightDailyResult } from '../daily-life.js'
import { createDrawing, palette as color } from './drawing.js'
import { drawScreen } from './screens.js'

const canvas = wx.createCanvas()
const context = canvas.getContext('2d')
const drawing = createDrawing(context)
const storage = {
  getItem: key => wx.getStorageSync(key),
  setItem: (key, value) => wx.setStorageSync(key, value),
}
const navigation = [['life', '人生'], ['journal', '手记'], ['history', '风物志']]
const images = {}
let game = loadGame(storage)
let view = game.active ? 'life' : 'start'
let dynasty = null
let period = null
let eraGroup = null
let category = 'any'
let returnFromHelp = view
let entry = null
let selected = null
let scroll = 0
let maxScroll = 0
let touch = null
let hitAreas = []
let scrollArea
let size
let speed = 0
let timer
let jumpFrom = null

function stopPlayback() {
  clearInterval(timer)
  timer = undefined
  speed = 0
}

function playAt(value) {
  const requested = value === speed ? 0 : value
  stopPlayback()
  if (!requested) return
  speed = requested
  timer = setInterval(() => {
    const state = getLife(game)?.state
    if (view !== 'life' || !state?.born || state.event || state.finished) {
      stopPlayback()
    } else {
      update({ type: 'advance', route: lifeKey(game.active), day: state.day })
      const next = getLife(game).state
      if (next.event || next.finished) {
        stopPlayback()
        scroll = 0
      }
    }
    render()
  }, dayInterval(speed))
}

function update(action) {
  game = gameReducer(game, action)
  saveGame(game, storage)
}

function navigate(nextView) {
  view = nextView
  entry = null
  scroll = 0
}

function enter(dynasty, category, period, replace = false) {
  const saved = game.runs[routeKey(dynasty, category, period)]
  const resume = saved && !replace
  if (!resume && period && !familiesFor(dynasty, period, category).length) return
  const seed = resume ? undefined : Math.floor(Math.random() * 2 ** 32)
  update({ type: resume ? 'resume' : 'birth', dynasty, category, period, seed, replace })
  selected = null
  navigate('life')
}

function act(type, value) {
  if (type === 'speed') {
    playAt(value)
    render()
    return
  }
  stopPlayback()
  if (type !== 'select') jumpFrom = null
  if (type === 'view') navigate(value)
  if (type === 'entry') { entry = value; scroll = 0 }
  if (type === 'select') selected = value
  if (type === 'start') {
    dynasty = null
    period = null
    eraGroup = null
    category = 'any'
    navigate('start')
  }
  if (type === 'help') {
    if (view !== 'help') { returnFromHelp = view; navigate('help') }
    else navigate(returnFromHelp)
  }
  if (type === 'dynasty') {
    dynasty = value
    period = null
    navigate('period')
  }
  if (type === 'era-group') {
    eraGroup = value
    navigate('eras')
  }
  if (type === 'year') {
    period = value
    navigate('origin')
  }
  if (type === 'period') {
    period = value
    category = 'any'
    navigate('origin')
  }
  if (type === 'category') category = value
  if (type === 'enter' && dynasty && period) enter(dynasty, category, period)
  if (type === 'resume') enter(value.dynasty, value.category, value.period)
  if (type === 'restart') enter(game.active.dynasty, game.active.category, game.active.period, true)
  if (['grow', 'advance', 'skip', 'choose', 'review', 'review-and-skip', 'repay-matter'].includes(type)) {
    const { state } = getLife(game)
    if (type === 'skip' || type === 'review-and-skip') jumpFrom = state.day
    update({ type, route: lifeKey(game.active), event: state.event?.id, option: selected, day: state.day, matter: value })
    selected = null
    navigate('life')
  }
  if (type === 'source') {
    wx.setClipboardData({
      data: value.source.url,
      fail: () => wx.showToast({ title: '未能复制链接', icon: 'none' }),
    })
  }
  render()
}

function footerActions(state) {
  if (view === 'start') return state
    ? [{ label: '返回人生', action: () => act('view', 'life') }]
    : []
  if (view === 'period' || view === 'saves') return [{ label: '返回朝代', action: () => act('start') }]
  if (view === 'eras') return [{ label: '返回历史分期', action: () => act('view', 'period') }]
  if (view === 'families' || view === 'years') return [{ label: '返回投生', action: () => act('view', 'origin') }]
  if (view === 'origin') return [
    { label: '返回年号', action: () => act('view', 'eras') },
    { label: game.runs[routeKey(dynasty, category, period)] ? '继续这一世' : '随机投生', action: () => act('enter'),
      primary: true, disabled: !game.runs[routeKey(dynasty, category, period)] && !familiesFor(dynasty, period, category).length },
  ]
  if (view === 'help') return [{ label: '知道了', action: () => act('help'), primary: true }]
  if (view === 'restart') return [
    { label: '取消', action: () => act('view', 'life') },
    { label: '重新投生', action: () => act('restart'), primary: true },
  ]
  if (view !== 'life') return [{ label: '返回人生', action: () => act('view', 'life'), primary: true }]
  if (!state.born) return [{ label: state.year ? '开始这一生' : '来到八岁', action: () => act('grow'), primary: true }]
  if (state.finished) return [
    { label: '查看人生手记', action: () => act('view', 'journal') },
    { label: '再投一世', action: () => act('view', 'restart'), primary: true },
  ]
  if (state.pending) {
    if (isLightDailyResult(state.pending)) return [
      { label: '继续人生', action: () => act('review') },
      { label: '快进到抉择', action: () => act('review-and-skip'), primary: true },
    ]
    const last = state.year ? Boolean(state.death) : state.journal.length === state.events.length
    return [{ label: last ? '查看结局' : '继续人生', action: () => act('review'), primary: true }]
  }
  if (!state.event) return [
    { label: '过一天', action: () => act('advance', 1), size: 13 },
    ...playbackSpeeds.map(value => ({
      label: speed === value ? `暂停 ${value}×` : `${value}×`,
      action: () => act('speed', value), primary: speed === value, size: 13,
    })),
  ]
  return [{ label: '作出选择', action: () => act('choose'), primary: true, disabled: !selected }]
}

function resize() {
  const windowInfo = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
  const { windowWidth: width, windowHeight: height } = windowInfo
  const ratio = Math.min(windowInfo.pixelRatio || 1, 3)
  const safe = windowInfo.safeArea
  const capsule = wx.getMenuButtonBoundingClientRect?.()
  const safeTop = safe?.top ?? 0
  const top = Math.max(safeTop, capsule?.bottom > 0 && capsule.bottom < height / 4 ? capsule.bottom + 4 : 5)
  const bottom = Math.max(0, Math.min(42, height - (safe?.bottom ?? height)))
  size = { width, height, ratio, top, bottom }
  canvas.width = Math.round(width * ratio)
  canvas.height = Math.round(height * ratio)
  render()
}

function contains(area, point) {
  return point && point.x >= area.x && point.x < area.x + area.width
    && point.y >= area.y && point.y < area.y + area.height
}

function render() {
  if (!size) return
  const { width, height, ratio, top, bottom } = size
  const { fill, border, text } = drawing
  const frameWidth = Math.min(width, 530)
  const frame = (width - frameWidth) / 2
  const margin = 10
  const life = getLife(game)
  const state = life?.state
  const inLife = state?.born && ['life', 'history', 'journal'].includes(view)
  const actions = footerActions(state)
  const bodyTop = top + (inLife ? 88 : 51)
  const footerTop = height - bottom - (actions.length ? 61 : 0)
  const actionTargets = []
  let inBody = false

  function target(x, y, width, height, action) {
    const minY = inBody ? Math.max(y, bodyTop) : y
    const maxY = inBody ? Math.min(y + height, footerTop) : y + height
    if (maxY > minY) actionTargets.push({ x, y: minY, width, height: maxY - minY, action })
  }

  function button(x, y, width, height, label, action, options = {}) {
    const { active = false, primary = false, disabled = false, size = 15 } = options
    const solid = primary || active
    fill(x, y, width, height, disabled ? '#9a7165' : solid ? color.red : color.panel)
    border(x, y, width, height, solid ? color.deep : color.rule)
    if (primary) border(x + 3, y + 3, width - 6, height - 6, color.gold)
    text(label, x + width / 2, y + (height - size) / 2 - 1, size, solid ? color.panel : color.deep, true, 'center')
    if (!disabled) target(x, y, width, height, action)
  }

  context.setTransform(ratio, 0, 0, ratio, 0, 0)
  fill(0, 0, width, height, color.background)
  fill(frame + 11, top + 8, 31, 31, color.red)
  border(frame + 13, top + 10, 27, 27, color.gold)
  text('生', frame + 26.5, top + 12, 21, color.panel, true, 'center')
  const right = frame + frameWidth - margin
  const showStart = !['start', 'period', 'eras', 'years', 'origin', 'families', 'saves', 'help'].includes(view)
  const title = '重生之我在古代当皇帝'
  const titleWidth = right - (showStart ? 110 : 35) - (frame + 54)
  const titleSize = Math.min(23, Math.floor(titleWidth / title.length))
  text(title, frame + 48, top + (47 - titleSize) / 2, titleSize, color.ink, true)
  if (showStart) button(right - 70, top + 5, 70, 39, '投生簿', () => act('start'), { size: 14 })
  button(right - (showStart ? 110 : 35), top + 5, 35, 39, '？', () => act('help'))

  const tabWidth = (frameWidth - margin * 2 - 10) / 3
  if (inLife) navigation.forEach(([id, label], index) => {
    button(frame + margin + (tabWidth + 5) * index, top + 49, tabWidth, 34, label, () => act('view', id), { active: id === view })
  })

  scrollArea = { x: frame, y: bodyTop, width: frameWidth, height: footerTop - bodyTop }
  context.save()
  context.beginPath()
  context.rect(scrollArea.x, scrollArea.y, scrollArea.width, Math.max(0, scrollArea.height))
  context.clip()
  inBody = true
  const contentEnd = drawScreen({
    ...drawing, x: frame + margin, width: frameWidth - 2 * margin,
    top: bodyTop - scroll, target, button,
  }, { game, life, view, dynasty, period, eraGroup, category, entry, selected, images, act,
    skippedDays: jumpFrom === null ? 0 : state.day - jumpFrom })
  inBody = false
  context.restore()

  maxScroll = Math.max(0, Math.ceil(contentEnd + scroll + 5 - footerTop))
  if (scroll > maxScroll) {
    scroll = maxScroll
    render()
    return
  }
  if (maxScroll > 0 && scrollArea.height > 0) {
    const track = scrollArea.height - 10
    const thumb = Math.max(23, track * scrollArea.height / (scrollArea.height + maxScroll))
    fill(frame + frameWidth - 5, bodyTop + 5 + (track - thumb) * scroll / maxScroll, 2, thumb, color.rule)
  }

  fill(frame, footerTop, frameWidth, height - footerTop, color.background)
  fill(frame + margin, footerTop, frameWidth - margin * 2, 1, color.rule)
  let actionLeft = frame + margin
  if (view === 'life' && state.born && !state.finished && !state.year) {
    const index = state.journal.length + (state.pending ? 0 : 1)
    text(`第 ${index} / ${state.events.length} 幕`, actionLeft, footerTop + 22, 15, color.muted)
    actionLeft += 114
  }
  const actionWidth = (right - actionLeft - (actions.length - 1) * 8) / Math.max(1, actions.length)
  actions.forEach((item, index) => {
    button(actionLeft + index * (actionWidth + 8), footerTop + 8, actionWidth, 45, item.label, item.action, item)
  })
  hitAreas = actionTargets
}

function point(item) {
  return item ? { x: item.clientX ?? item.pageX ?? item.x, y: item.clientY ?? item.pageY ?? item.y } : null
}

wx.onTouchStart(event => {
  if (event.touches.length !== 1) {
    touch = null
    return
  }
  const start = point(event.touches[0])
  touch = { start, scroll, movable: contains(scrollArea, start), moved: false }
})
wx.onTouchMove(event => {
  const current = point(event.touches[0])
  if (!touch || !current) return
  const dy = current.y - touch.start.y
  touch.moved ||= Math.abs(dy) > 7 || Math.abs(current.x - touch.start.x) > 7
  if (touch.movable && touch.moved) {
    scroll = Math.max(0, Math.min(maxScroll, touch.scroll - dy))
    render()
  }
})
wx.onTouchEnd(event => {
  const end = point(event.changedTouches[0])
  const start = touch
  touch = null
  if (!start || start.moved) return
  hitAreas.find(area => contains(area, start.start) && contains(area, end))?.action()
})
wx.onTouchCancel(() => { touch = null })
wx.onWindowResize?.(resize)
wx.onHide?.(() => {
  stopPlayback()
  render()
})

resize()
for (const art of [...campaigns.map(campaign => campaign.art), ...Object.values(transitionArt)]) {
  const image = wx.createImage()
  image.onload = () => {
    images[art] = image
    render()
  }
  image.src = art.slice(1)
}
