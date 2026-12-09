import { advance, advanceToNextEvent, choose as chooseEngine, createGame, currentEvent, openNextEvent, storyGapSummary } from './engine.js'
import { eraPeriodForYear, formatTangYear, publicEvents } from './content/world/index.js'
import { deserializeState, MAX_AGE, relationshipRoster, setAge, STAGES, stageForAge } from './model.js'
import { roleProfile, roleProfiles } from './content/index.js'
import { lifeEnding } from './ending.js'
import { optionHints } from './hints.js'
import {
  seasonLabels, registrationLabels, custodyLabels, storyLineLabels, locationLabels,
  personRoleLabels, studyLabels, studyTrackLabels, recordLabels, objectKindLabels,
  objectConditionLabels, obligationKindLabels, skillLabels, healthConditionLabels, officeStatusLabels,
} from './labels.js'

const engineStorageKey = 'guanzhong-engine-v1'
const root = document.querySelector('#app')
const modalRoot = document.querySelector('#modal-root')
const stageTabs = ['engine', 'engine-journal', 'sources']

let engineLife = readEngine()
let selectedOrigin = '739'
let customYear = 739
let sidebarTab = 'character'
let lastEngineDeltas = []
let lastChangedKeys = new Set()
let shouldAnimateNarrative = false

function readEngine() {
  try {
    const saved = localStorage.getItem(engineStorageKey)
    if (!saved) return null
    const parsed = deserializeState(saved)
    if (parsed.survival !== true) parsed.survival = true
    return parsed
  } catch {
    return null
  }
}

function writeEngine() {
  try {
    localStorage.setItem(engineStorageKey, JSON.stringify(engineLife))
    return true
  } catch {
    return false
  }
}

const html = (value) => String(value ?? '').replace(/[&<>"']/g, (symbol) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[symbol]
))

const optionLetters = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛']
const roleSeals = { farmer: '农', potter: '窑', teacher: '师', official: '官', soldier: '戍' }

const originPresets = [
  { id: '626', title: '初唐 · 武德九年（626）生', detail: '襁褓逢贞观初旱蝗，青壮享贞观轻徭丰年，暮年历永淳大饥' },
  { id: '712', title: '盛唐 · 先天元年（712）生', detail: '前半生尽享开元盛世米贱仓盈，四十三岁鼎盛时撞上安史兵燹' },
  { id: '739', title: '中唐 · 开元二十七年（739）生', detail: '从垂髫长起，至天宝十四载（755）年满十六踏入乱世' },
  { id: 'adult', title: '乱世 · 天宝十四载（755）十六岁起', detail: '略过童年，直接以十六岁少年直面范阳兵起' },
  { id: '789', title: '贞元 · 贞元五年（789）生', detail: '生于关辅大旱前夕，历两税钱重物轻、讨藩加赋与京师夜震' },
  { id: '850', title: '晚唐 · 大中四年（850）生', detail: '少见大中小康余晖，中年历咸通重敛，三十岁直面黄巢入长安' },
  { id: 'random', title: '天命 · 随机时代降生（626—855）', detail: '不预知后世治乱，开局随机落入大唐三百年间某一岁' },
]

const CUSTOM_YEAR_MIN = 618
const CUSTOM_YEAR_MAX = 860

function clampCustomYear(value) {
  return Math.max(CUSTOM_YEAR_MIN, Math.min(CUSTOM_YEAR_MAX, Math.round(Number(value) || CUSTOM_YEAR_MIN)))
}

function presetYearFor(id) {
  if (id === 'adult') return 755
  const year = Number(id)
  return Number.isInteger(year) && year >= CUSTOM_YEAR_MIN && year <= CUSTOM_YEAR_MAX ? year : null
}

function syncOriginSelection() {
  if (!root) return
  for (const card of root.querySelectorAll('[data-origin-select]')) {
    card.setAttribute('aria-pressed', card.dataset.originSelect === selectedOrigin ? 'true' : 'false')
  }
  const custom = root.querySelector('[data-origin-custom]')
  custom?.classList.toggle('is-selected', selectedOrigin === 'custom')
  const slider = root.querySelector('[data-origin-slider]')
  if (slider && slider.value !== String(customYear)) slider.value = String(customYear)
  const numberInput = root.querySelector('[data-origin-year-input]')
  if (numberInput && document.activeElement !== numberInput && numberInput.value !== String(customYear)) {
    numberInput.value = String(customYear)
  }
  const label = root.querySelector('[data-custom-year-label]')
  if (label) label.textContent = formatTangYear(customYear)
  const period = eraPeriodForYear(customYear)
  const era = root.querySelector('[data-custom-era]')
  if (era) era.textContent = period.label
  const note = root.querySelector('[data-custom-note]')
  if (note) note.textContent = period.summary
}

function engineDate(state) {
  return formatTangYear(state.clock.year) + ' · ' + state.clock.month + ' 月 · ' + (seasonLabels[state.world.season] ?? state.world.season)
}

function computeEngineDiff(prev, next) {
  if (!prev || !next) return { pills: [], keys: new Set() }
  const pills = []
  const keys = new Set()
  const addDelta = (key, label, before, after, invert = false) => {
    const diff = (after ?? 0) - (before ?? 0)
    if (!diff) return
    keys.add(key)
    const positive = invert ? diff < 0 : diff > 0
    pills.push({
      text: label + ' ' + (diff > 0 ? '+' : '') + diff,
      tone: positive ? 'up' : 'down',
    })
  }
  const ageDiff = (next.character?.age ?? 0) - (prev.character?.age ?? 0)
  if (ageDiff > 0) pills.push({ text: '历经 ' + ageDiff + ' 年', tone: 'neutral' })

  addDelta('money', '现钱', prev.household?.resources?.money, next.household?.resources?.money)
  addDelta('food', '口粮', prev.household?.resources?.food, next.household?.resources?.food)
  addDelta('seed', '种粮', prev.household?.resources?.seed, next.household?.resources?.seed)
  addDelta('debt', '粮债', prev.household?.resources?.debt, next.household?.resources?.debt, true)
  addDelta('health', '康健', prev.character?.health, next.character?.health)
  addDelta('energy', '精力', prev.character?.energy, next.character?.energy)
  addDelta('reputation', '名声', prev.character?.reputation, next.character?.reputation)
  addDelta('learning', '识字', prev.character?.stats?.learning, next.character?.stats?.learning)
  addDelta('craft', '手艺', prev.character?.stats?.craft, next.character?.stats?.craft)
  addDelta('ties', '人缘', prev.character?.stats?.ties, next.character?.stats?.ties)
  addDelta('force', '武力', prev.character?.stats?.force, next.character?.stats?.force)
  addDelta('intellect', '智力', prev.character?.stats?.intellect, next.character?.stats?.intellect)
  return { pills, keys }
}

function vitalTone(value) {
  if (value <= 30) return 'is-low'
  if (value <= 60) return 'is-mid'
  return 'is-good'
}

function clampPct(value, max = 100) {
  return Math.max(0, Math.min(100, Math.round((Number(value || 0) / max) * 100)))
}

function renderDeltaStrip(pills) {
  if (!pills?.length) return ''
  return '<div class="delta-strip">' + pills.map(pill =>
    '<span class="delta-pill delta-' + pill.tone + '">' + html(pill.text) + '</span>'
  ).join('') + '</div>'
}

function classifyPerson(person) {
  const facts = person.facts ?? {}
  if (person.role === 'teacher' && (person.trust ?? 0) >= 50) return { label: '肯教你', tone: 'good' }
  if (person.role === 'classmate' && facts.friendly) return { label: '较着劲', tone: 'good' }
  if (person.role === 'classmate' && facts.rival) return { label: '有隔阂', tone: 'bad' }
  if (person.role === 'bookseller' && (person.trust ?? 0) >= 50) return { label: '肯赊账', tone: 'good' }
  if (facts.grudge) return { label: '看你不顺眼', tone: 'bad' }
  if (facts.bribed) return { label: '收过你的钱', tone: 'neutral' }
  if (facts.trusted) return { label: '信你', tone: 'good' }
  if (facts.helped) return { label: '肯搭手', tone: 'good' }
  if (facts.paidToll) return { label: '收过摊钱', tone: 'neutral' }
  if (facts.refused) return { label: '没交情', tone: 'bad' }
  if ((person.trust ?? 0) >= 60) return { label: '肯搭手', tone: 'good' }
  if ((person.trust ?? 0) >= 40) return { label: '一般', tone: 'neutral' }
  return { label: '冷淡', tone: 'bad' }
}

function personMemory(person) {
  const facts = person.facts ?? {}
  return facts.lent ? '他借过书给你'
    : facts.bought ? '你买过他的纸墨'
      : facts.paid ? '你交过束脩'
        : facts.worked ? '你替先生扫过院子'
          : facts.friendly ? '文会上与你切磋'
            : facts.rival ? '文会上你藏了私'
              : facts.grudge ? '你在集市上顶撞过他'
                : facts.trusted ? '你替他送过货'
                  : facts.helped ? '你替他说过话'
                    : facts.bribed ? '你递过钱'
                      : facts.paidToll ? '你交过摊钱'
                        : facts.refused ? '你推过他的活'
                          : facts.present ? '在县厅见过' : ''
}

function engineView() {
  if (!engineLife) {
    const descriptions = {
      farmer: '随家人下地，学辨种、分水、养牛与收粮，亦可寻机入塾读书。',
      potter: '在窑边长大，学练泥、制坯、看火候与市集行商。',
    }
    const eraButtons = originPresets.map(preset =>
      '<button type="button" class="era-option" data-origin-select="' + preset.id + '" aria-pressed="' + (selectedOrigin === preset.id ? 'true' : 'false') + '">' +
      '<div><strong>' + html(preset.title) + '</strong><span>' + html(preset.detail) + '</span></div>' +
      '<span class="era-check" aria-hidden="true">✓</span></button>'
    ).join('')
    const homes = Object.values(roleProfiles).filter(profile => profile.startable).map(profile =>
      '<button type="button" class="origin-card" data-engine-start="' + html(profile.id) + '">' +
      '<span class="origin-card-seal" aria-hidden="true">' + html(profile.seal ?? roleSeals[profile.id] ?? profile.label[0]) + '</span>' +
      '<strong>' + html(profile.label) + '人家</strong>' +
      '<span>' + html(profile.description ?? descriptions[profile.id] ?? '') + '</span>' +
      '<i aria-hidden="true">→</i></button>'
    ).join('')
    const customPeriod = eraPeriodForYear(customYear)
    const customControl = '<div class="origin-custom' + (selectedOrigin === 'custom' ? ' is-selected' : '') +
      '" data-origin-custom role="group" aria-label="自选出生年份">' +
      '<div class="origin-custom-head"><span class="origin-custom-label">自选生年</span>' +
      '<b data-custom-year-label>' + html(formatTangYear(customYear)) + '</b></div>' +
      '<div class="origin-custom-controls">' +
        '<input class="origin-year-range" type="range" min="' + CUSTOM_YEAR_MIN + '" max="' + CUSTOM_YEAR_MAX +
          '" step="1" value="' + customYear + '" data-origin-slider aria-label="拖动选择出生年份">' +
        '<input class="origin-year-input" type="number" min="' + CUSTOM_YEAR_MIN + '" max="' + CUSTOM_YEAR_MAX +
          '" step="1" value="' + customYear + '" data-origin-year-input aria-label="输入出生年份">' +
      '</div>' +
      '<p class="origin-custom-preview"><span data-custom-era>' + html(customPeriod.label) +
        '</span><span class="origin-custom-sep">·</span><span data-custom-note>' + html(customPeriod.summary) + '</span></p>' +
      '<span class="origin-custom-range">武德元年 618 — 咸通元年 860</span>' +
    '</div>'

    return '<section class="engine-start fade-in">' +
      '<div class="origin-landscape">' +
        '<div class="origin-landscape-top"><span class="origin-badge">大唐 · 京兆府</span><span class="origin-stamp" aria-hidden="true">關中</span></div>' +
        '<div class="origin-landscape-bottom"><h1 tabindex="-1">关中一生</h1>' +
        '<p class="origin-subtitle">田亩、窑火、乡邻与官簿，一步一择，走完大唐庶民的一生。</p></div>' +
      '</div>' +
      '<div class="origin-form">' +
        '<p class="origin-eyebrow">开卷立户</p>' +
        '<h2>你生在哪户人家？</h2>' +
        '<span class="origin-step-label">一 · 择定生年</span>' +
        '<div class="origin-era-grid" role="group" aria-label="选择出生年份">' + eraButtons + '</div>' +
        customControl +
        '<span class="origin-step-label">二 · 择定家世并启程</span>' +
        '<div class="origin-choices">' + homes + '</div>' +
      '</div></section>'
  }

  const profile = roleProfile(engineLife.character.role)
  const stage = stageForAge(engineLife.character.age)
  const stageIndex = STAGES.findIndex(item => item.id === stage.id)
  const exam = engineLife.character.exam ?? { track: null, stage: 'none' }
  const examName = { jinshi: '进士科', mingjing: '明经科', mingfa: '明法科', shu: '书科', suan: '算科' }
  const examLabel = exam.stage === 'passed' ? '及第 · 待选' : exam.stage === 'failed' ? '落第' : exam.track ? (examName[exam.track] ?? '应举') : '未应举'
  const study = engineLife.character.study ?? { stage: 'none', track: null }
  const studyLabel = (studyLabels[study.stage] ?? study.stage) + (study.track ? ' · ' + (studyTrackLabels[study.track] ?? study.track) : '')
  const office = engineLife.character.office ?? { status: 'none' }
  const officeLabel = office.status === 'serving'
    ? (office.title ?? '在任') + (office.rank ? ' · ' + office.rank : '') + ' · 考第 ' + office.evaluations
    : office.status === 'mourning'
      ? '守制中'
      : office.status === 'retired'
        ? (office.title ? office.title + ' · ' : '') + '已致仕'
        : officeStatusLabels[office.status] ?? '未入官'

  const event = currentEvent(engineLife)
  const last = engineLife.journal.at(-1)
  const finale = lifeEnding(engineLife)
  const season = engineLife.world.season ?? 'spring'
  const lineId = engineLife.story?.line
  const place = locationLabels[engineLife.world.location] ?? engineLife.world.location ?? '家中'
  const res = engineLife.household.resources

  const basisLabel = { historical: '史实', inference: '推演', fiction: '虚构' }
  const basisClass = { historical: 'basis-historical', inference: 'basis-inference', fiction: 'basis-fiction' }
  const eventMeta = event?.historyNote
    ? '<div class="history-note-box"><span class="basis-badge ' + (basisClass[event.basis] ?? 'basis-fiction') + '">' +
      (basisLabel[event.basis] ?? '说明') + '</span>' + html(event.historyNote) +
      (event.source?.url ? ' <a href="' + html(event.source.url) + '" target="_blank" rel="noopener noreferrer">查阅原文 ↗</a>' : '') + '</div>'
    : ''

  const skills = Object.entries(engineLife.character.skills ?? {})
    .filter(([, value]) => value > 0)
    .map(([key, value]) => (skillLabels[key] ?? key) + ' ' + value)

  const custody = engineLife.character.custody ?? 'free'
  const wanted = engineLife.character.wanted ?? 0
  const records = engineLife.character.record ?? []
  const statusParts = [
    custody === 'free' ? '' : (custodyLabels[custody] ?? custody) + (engineLife.character.custodyPlace ? ' · ' + engineLife.character.custodyPlace : ''),
    wanted > 0 ? '通缉 ' + wanted + ' 级' : '',
    records.length ? '案底：' + records.map(id => recordLabels[id] ?? id).join('、') : '',
  ].filter(Boolean)

  const roster = relationshipRoster(engineLife)
  const peopleHtml = roster.length
    ? '<ul class="roster-list">' + roster.map(person => {
      const att = classifyPerson(person)
      const mem = personMemory(person)
      return '<li class="roster-card"><div class="roster-top"><div class="roster-name"><b>' + html(person.name || person.id) +
        '</b><span class="roster-role">' + html(personRoleLabels[person.role] ?? person.role ?? '熟人') + '</span></div>' +
        '<span class="attitude-pill att-' + att.tone + '">' + html(att.label) + '</span></div>' +
        (mem ? '<p class="roster-memory">' + html(mem) + '</p>' : '') + '</li>'
    }).join('') + '</ul>'
    : '<p class="empty-note">眼下还没有真正来往的乡邻熟人。</p>'

  const objectList = Object.values(engineLife.objects).filter(object => object.id !== 'home')
  const objectsHtml = objectList.length
    ? '<div class="object-pills">' + objectList.map(object => {
      const kind = object.kind ?? object.id
      return '<span class="object-pill"><b>' + html(objectKindLabels[kind] ?? kind) + '</b><span>' +
        html(objectConditionLabels[object.condition] ?? object.condition) + '</span></span>'
    }).join('') + '</div>'
    : '<p class="empty-note">暂无额外家当。</p>'

  const debtItems = Object.values(engineLife.obligations ?? {})
  const debtsHtml = debtItems.length
    ? '<ul class="ledger-list">' + debtItems.map(item =>
      '<li><b>' + html(obligationKindLabels[item.kind] ?? item.kind) + '</b><span>' + html(item.note || item.amount) + '</span></li>'
    ).join('') + '</ul>'
    : '<p class="empty-note">眼下没有未了欠约。</p>'

  const publicEvents = (engineLife.world.public ?? [])
  const publicHtml = publicEvents.length
    ? '<ul class="ledger-list">' + publicEvents.map(item =>
      '<li><b>' + html(item.title) + '</b><span>' + html(formatTangYear(item.year)) + '</span></li>'
    ).join('') + '</ul>'
    : '<p class="empty-note">近来乡里尚算安稳。</p>'

  const recentJournal = engineLife.journal.slice(-4).reverse()
  const recentHtml = recentJournal.length
    ? '<ul class="ledger-list">' + recentJournal.map(entry =>
      '<li><b>' + html(entry.title) + '</b><span>' + html(formatTangYear(entry.year)) + '</span></li>'
    ).join('') + '</ul>'
    : '<p class="empty-note">尚未记下抉择。</p>'

  const recentDailyLogs = (engineLife.world.dailyLogs ?? []).slice(-3).reverse()
  const dailySidebarHtml = recentDailyLogs.length
    ? '<ul class="ledger-list daily-side-list">' + recentDailyLogs.map(item =>
      '<li><span>' + html(item.text || item.yearLine) + '</span><em>' + html(formatTangYear(item.year)) + '</em></li>'
    ).join('') + '</ul>'
    : '<p class="empty-note">岁月尚浅，还未记下家常。</p>'

  const abilityDefs = [
    ['learning', '识字', engineLife.character.stats.learning],
    ['craft', '手艺', engineLife.character.stats.craft],
    ['ties', '人缘', engineLife.character.stats.ties],
    ['reputation', '名声', engineLife.character.reputation],
    ['force', '武力', engineLife.character.stats.force],
    ['intellect', '智力', engineLife.character.stats.intellect],
  ]
  const statsHtml = abilityDefs.map(([key, label, value]) =>
    '<div class="stat' + (lastChangedKeys.has(key) ? ' just-changed' : '') + '">' +
    '<span class="stat-seal" aria-hidden="true">' + label[0] + '</span>' +
    '<div class="stat-content"><div class="stat-top"><p>' + label + '</p><b>' + value + '</b></div>' +
    '<div class="stat-bar"><i style="width:' + clampPct(value, 100) + '%"></i></div></div></div>'
  ).join('')

  const chips = [
    ...skills.map(text => '<span class="tag-chip">' + html(text) + '</span>'),
    ...(engineLife.character.interests ?? []).map(text => '<span class="tag-chip">喜 · ' + html(text) + '</span>'),
    ...(engineLife.character.conditions ?? []).map(text => '<span class="tag-chip tag-chip-warn">' + html(healthConditionLabels[text] ?? text) + '</span>'),
  ]

  const stageStepsHtml = STAGES.map((item, idx) => {
    const cls = idx === stageIndex ? 'active' : idx < stageIndex ? 'past' : ''
    return '<li class="' + cls + '" title="' + item.label + '（' + item.fromAge + '岁起）"><span class="stage-dot"></span><span>' + item.label.slice(0, 1) + '</span></li>'
  }).join('')

  const tabBody = sidebarTab === 'relations'
    ? peopleHtml
    : sidebarTab === 'world'
      ? '<div class="side-block"><h3>家当物件</h3>' + objectsHtml + '</div>' +
        '<div class="side-block"><h3>欠约</h3>' + debtsHtml + '</div>' +
        '<div class="side-block"><h3>岁时家常</h3>' + dailySidebarHtml + '</div>' +
        '<div class="side-block"><h3>世道大事</h3>' + publicHtml + '</div>' +
        '<div class="side-block"><h3>近事</h3>' + recentHtml + '</div>'
      : '<dl class="household">' +
          '<div><dt>归户</dt><dd>' + html(engineLife.household.registration.householdId === 'h-father' ? '父家' : engineLife.household.registration.householdId) + '</dd></div>' +
          '<div><dt>伴侣</dt><dd>' + (engineLife.household.partnerId ? html(engineLife.people[engineLife.household.partnerId]?.name ?? '已成家') : '未成家') + '</dd></div>' +
          '<div><dt>子嗣</dt><dd>' + (engineLife.household.children?.length ? engineLife.household.children.length + ' 人' : '无') + '</dd></div>' +
          '<div><dt>学业</dt><dd>' + html(studyLabel) + '</dd></div>' +
          '<div><dt>科举</dt><dd>' + html(examLabel) + '</dd></div>' +
          '<div><dt>仕途</dt><dd>' + html(officeLabel) + '</dd></div>' +
        '</dl>' +
        (chips.length ? '<div class="chip-group">' + chips.join('') + '</div>' : '') +
        '<div class="stats">' + statsHtml + '</div>'

  const endingBlock = finale
    ? '<div class="ending"><span class="ending-banner-note">一生终卷</span><p>' + html(finale.text) + '</p><dl>' +
      finale.facts.map(([key, value]) => '<div><dt>' + html(key) + '</dt><dd>' + html(value) + '</dd></div>').join('') +
      '</dl><div class="engine-actions"><button type="button" class="action" data-engine-journal>翻看全部手记</button>' +
      '<button type="button" class="outline" data-engine-export>导出存档</button>' +
      '<button type="button" class="quiet" data-engine-reset>重开一生</button></div></div>'
    : ''

  const storyHistory = (engineLife.story?.history ?? []).slice(-3)
  const storyRecap = storyHistory.length && !finale
    ? '<details class="story-recap"><summary>此前回响（' + storyHistory.length + ' 幕）</summary><ul>' +
      storyHistory.map(entry => '<li><b>' + html(entry.title) + '</b><span>' + html(entry.option) + '</span></li>').join('') +
      '</ul></details>'
    : ''

  const storyGap = event && !finale ? storyGapSummary(engineLife, event) : ''

  const recentDaily = !finale ? engineLife.world?.recentDaily : null
  const dailyBanner = recentDaily && (recentDaily.text || recentDaily.yearLine)
    ? '<div class="daily-vignette" aria-label="岁时家常">' +
        '<div class="daily-vignette-head"><span class="daily-badge">岁时家常</span>' +
        '<span class="daily-meta">' + html(formatTangYear(recentDaily.year)) + ' · ' + html(seasonLabels[recentDaily.season] ?? '岁末') + ' · ' + recentDaily.age + ' 岁</span></div>' +
        (recentDaily.text ? '<p class="daily-prose">' + html(recentDaily.text) + '</p>' : '') +
        (recentDaily.yearLine ? '<p class="daily-year-line"><b>岁末家计：</b>' + html(recentDaily.yearLine) + '</p>' : '') +
      '</div>'
    : ''

  const feedbackBanner = last && !finale
    ? '<div class="feedback" role="status"><span class="feedback-badge">上回抉择</span><div class="feedback-body">' +
      html(last.outcome) + renderDeltaStrip(lastEngineDeltas) + '</div></div>'
    : ''

  const choices = finale
    ? endingBlock
    : event
      ? '<div class="choices-header"><span>可选抉择</span><span class="choices-hint">按数字键 1–' + event.options.length + ' 可快捷择定</span></div>' +
        '<div class="choices" aria-label="可选行动">' + event.options.map((item, index) =>
          '<button type="button" class="choice" data-engine-choice="' + html(item.id) + '" data-shortcut="' + (index + 1) + '">' +
          '<span class="choice-letter" aria-hidden="true">' + (optionLetters[index] ?? index + 1) + '</span>' +
          '<span class="choice-body"><strong>' + html(item.title) + '</strong>' +
          (item.detail ? '<span>' + html(item.detail) + '</span>' : '') +
          (optionHints(item).length ? '<span class="choice-tags">' + optionHints(item).map(hint => '<i>' + html(hint) + '</i>').join('') + '</span>' : '') +
          '</span><span class="choice-arrow" aria-hidden="true">→</span></button>'
        ).join('') + '</div>'
      : '<div class="engine-idle"><p>眼下没有必须停下的事。日子会自己往前走，遇到事情再停。</p><div class="engine-actions">' +
        '<button type="button" class="action" data-engine-continue>继续过日子</button></div></div>'

  const purseItems = [
    ['money', '现钱', res.money, ''],
    ['food', '口粮', res.food, ''],
    ['seed', '种粮', res.seed ?? 0, ''],
  ]
  if ((res.debt ?? 0) > 0) purseItems.push(['debt', '粮债', res.debt, 'purse-debt'])

  const animClass = shouldAnimateNarrative ? ' fade-in' : ''

  return '<div class="game-layout engine-layout">' +
    '<div class="narrative">' +
      '<section class="hero scene-banner" data-season="' + html(season) + '">' +
        '<div class="hero-corner-actions"><button type="button" class="hero-ghost-btn" data-engine-reset aria-label="重开一生">重开一生</button></div>' +
        '<div class="hero-copy">' +
          '<p class="hero-meta">' +
            '<span class="meta-pill meta-pill-season">' + engineDate(engineLife) + '</span>' +
            '<span class="meta-pill">' + engineLife.character.age + ' 岁 · ' + html(stage.label) + '</span>' +
            (lineId ? '<span class="meta-pill meta-pill-line">' + html(storyLineLabels[lineId] ?? lineId) + '</span>' : '') +
          '</p>' +
          '<h1 tabindex="-1">' + html(finale?.title ?? event?.title ?? '寻常日子') + '</h1>' +
          '<p class="hero-place"><span>' + html(engineLife.world.place) + '</span><span class="hero-place-sep">·</span><span>' +
            html(place) + '</span><span class="hero-place-sep">·</span><span>' + html(profile?.label) + '</span></p>' +
        '</div>' +
        '<span class="hero-seal" aria-hidden="true">關中</span>' +
      '</section>' +
      '<section class="paper scene-paper' + animClass + '">' +
        feedbackBanner +
        dailyBanner +
        storyRecap +
        (storyGap ? '<p class="story-gap">' + html(storyGap) + '</p>' : '') +
        (event ? '<p class="story-text">' + html(event.text) + '</p>' : '') +
        choices +
        (eventMeta ? '<details class="story-source"><summary>这段故事的史实与推演说明</summary>' + eventMeta + '</details>' : '') +
      '</section>' +
    '</div>' +
    '<aside class="sidebar" aria-label="家计与人物状态">' +
      '<section class="side-card">' +
        '<div class="side-heading">' +
          '<div class="side-heading-title"><span class="role-seal-mini" aria-hidden="true">' + html(roleSeals[engineLife.character.role] ?? '民') + '</span><h2>家计簿</h2></div>' +
          '<span class="side-tag">' + html(profile?.label) + '</span>' +
        '</div>' +
        '<div class="house-meta-line"><strong>' + html(engineLife.household.legalStatus) + ' · ' + html(registrationLabels[engineLife.household.registration.status] ?? '待核') + '</strong><span>所在：' + html(place) + '</span></div>' +
        (statusParts.length ? '<div class="status-banner" role="alert">' + html(statusParts.join(' · ')) + '</div>' : '') +
        '<div class="vitals">' +
          '<div class="vital-item ' + vitalTone(engineLife.character.health) + (lastChangedKeys.has('health') ? ' just-changed' : '') + '">' +
            '<div class="vital-head"><span>康健</span><b>' + engineLife.character.health + '</b></div>' +
            '<div class="vital-bar"><div class="vital-fill" style="width:' + clampPct(engineLife.character.health) + '%"></div></div>' +
          '</div>' +
          '<div class="vital-item ' + vitalTone(engineLife.character.energy) + (lastChangedKeys.has('energy') ? ' just-changed' : '') + '">' +
            '<div class="vital-head"><span>精力</span><b>' + engineLife.character.energy + '</b></div>' +
            '<div class="vital-bar"><div class="vital-fill" style="width:' + clampPct(engineLife.character.energy) + '%"></div></div>' +
          '</div>' +
        '</div>' +
        '<dl class="purse' + (purseItems.length === 4 ? ' purse-4' : '') + '">' +
          purseItems.map(([key, label, value, extra]) =>
            '<div class="' + extra + (lastChangedKeys.has(key) ? ' just-changed' : '') + '"><dt>' + label + '</dt><dd>' + value + '</dd></div>'
          ).join('') +
        '</dl>' +
        '<div class="stage-track">' +
          '<div class="stage-track-head"><b>' + engineLife.character.age + ' 岁 · ' + html(stage.label) + '</b><span>' + html(formatTangYear(engineLife.clock.year)) + '</span></div>' +
          '<ol class="stage-steps" aria-label="人生阶段">' + stageStepsHtml + '</ol>' +
        '</div>' +
      '</section>' +
      '<section class="side-card">' +
        '<div class="side-tabs" role="tablist" aria-label="人物与世事详情">' +
          '<button type="button" class="side-tab" role="tab" data-side-tab="character" aria-selected="' + (sidebarTab === 'character' ? 'true' : 'false') + '">人物</button>' +
          '<button type="button" class="side-tab" role="tab" data-side-tab="relations" aria-selected="' + (sidebarTab === 'relations' ? 'true' : 'false') + '">人缘' + (roster.length ? '<span class="tab-count">' + roster.length + '</span>' : '') + '</button>' +
          '<button type="button" class="side-tab" role="tab" data-side-tab="world" aria-selected="' + (sidebarTab === 'world' ? 'true' : 'false') + '">世事</button>' +
        '</div>' +
        '<div class="side-tab-panel">' + tabBody + '</div>' +
        '<div class="utility-bar">' +
          '<button type="button" class="util-btn" data-engine-journal>手记</button>' +
          '<button type="button" class="util-btn" data-engine-export>导出</button>' +
          '<button type="button" class="util-btn" data-engine-import>导入</button>' +
          '<button type="button" class="util-btn util-btn-danger" data-engine-reset>重开</button>' +
          '<input type="file" id="engine-import-file" accept="application/json,.json" hidden>' +
        '</div>' +
      '</section>' +
    '</aside>' +
  '</div>'
}

function engineJournalView() {
  if (!engineLife) {
    return '<div class="secondary paper fade-in"><div class="secondary-header"><div><h1 tabindex="-1">新人生手记</h1><p class="intro">还没有开始新人生。</p></div>' +
      '<a class="action" href="#engine">去开启新人生</a></div></div>'
  }
  const decisionItems = engineLife.journal.map((entry, index) => ({
    kind: 'decision',
    day: entry.day ?? 0,
    order: index * 2 + 1,
    year: entry.year,
    season: entry.season,
    title: entry.title,
    outcome: entry.outcome,
  }))
  const dailyItems = (engineLife.world.dailyLogs ?? []).map((entry, index) => ({
    kind: 'daily',
    day: entry.day ?? 0,
    order: index * 2,
    year: entry.year,
    season: entry.season,
    text: entry.text,
    yearLine: entry.yearLine,
  }))
  const combined = [...decisionItems, ...dailyItems].sort((a, b) => (b.day - a.day) || (b.order - a.order))
  const rows = combined.map(entry => entry.kind === 'daily'
    ? '<li class="journal-daily"><time>' + html(formatTangYear(entry.year)) + ' · ' + html(seasonLabels[entry.season] ?? '岁末') + ' · 家常</time><div>' +
      (entry.text ? '<p>' + html(entry.text) + '</p>' : '') +
      (entry.yearLine ? '<p class="journal-year-line">' + html(entry.yearLine) + '</p>' : '') +
      '</div></li>'
    : '<li><time>' + html(formatTangYear(entry.year)) + ' · ' + html(seasonLabels[entry.season] ?? entry.season) + '</time><div><h3>' + html(entry.title) + '</h3><p>' + html(entry.outcome) + '</p></div></li>'
  ).join('')
  const choices = engineLife.journal.filter(entry => entry.eventId !== 'life-end').length
  const dailyCount = dailyItems.length
  return '<div class="secondary paper fade-in"><div class="secondary-header"><div><h1 tabindex="-1">新人生手记</h1><p class="intro">共记下 ' + choices + ' 次抉择' +
    (dailyCount ? '，另录岁时家常 ' + dailyCount + ' 则' : '') + '，按岁月倒序排录。</p></div>' +
    '<a class="outline" href="#engine">← 返回新人生</a></div>' +
    (rows ? '<ol class="journal">' + rows + '</ol>' : '<p class="intro">还没有记下抉择。</p>') + '</div>'
}

function openDialog({ title, message, confirmLabel = '确定', cancelLabel = '取消', danger = false, onConfirm = null }) {
  if (!modalRoot) {
    if (onConfirm && window.confirm(message)) onConfirm()
    return
  }
  const hasCancel = Boolean(onConfirm)
  modalRoot.innerHTML =
    '<div class="modal-backdrop" data-modal-close>' +
      '<div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title">' +
        '<h2 id="modal-title">' + html(title) + '</h2>' +
        '<p>' + html(message) + '</p>' +
        '<div class="modal-actions">' +
          (hasCancel ? '<button type="button" class="outline" data-modal-cancel>' + html(cancelLabel) + '</button>' : '') +
          '<button type="button" class="action' + (danger ? ' modal-btn-danger' : '') + '" data-modal-confirm>' + html(confirmLabel) + '</button>' +
        '</div>' +
      '</div>' +
    '</div>'
  modalRoot.hidden = false
  const close = () => {
    modalRoot.hidden = true
    modalRoot.innerHTML = ''
  }
  modalRoot.onclick = (event) => {
    if (event.target.matches('[data-modal-close], [data-modal-cancel]')) {
      close()
    } else if (event.target.matches('[data-modal-confirm]')) {
      close()
      onConfirm?.()
    }
  }
  modalRoot.querySelector('[data-modal-confirm]')?.focus()
}

function sourcesView() {
  const cards = publicEvents.map(event => {
    const source = event.source ?? {}
    return '<article class="source-item"><time class="source-year">' + html(formatTangYear(event.year)) + '</time><div><h3>' +
      html(source.title ?? event.title) + '</h3><p>' + html(source.quote ?? event.historyNote ?? event.title) +
      '</p>' + (source.url ? '<a href="' + html(source.url) + '" target="_blank" rel="noopener noreferrer">读原文 <span aria-hidden="true">↗</span></a>' : '') +
      '</div></article>'
  }).join('')
  return '<div class="secondary paper fade-in"><div class="secondary-header"><div><h1 tabindex="-1">史料辑录</h1>' +
    '<p class="intro">公共事件的年份、地区与制度骨架；到户后果为游戏推演。</p></div>' +
    '<a class="outline" href="#engine">← 返回新人生</a></div>' + cards + '</div>'
}

function render(moveFocus = false) {
  let tab = location.hash.slice(1) || 'engine'
  if (tab === 'life' || tab === 'journal' || tab === 'comparison') tab = 'engine'
  if (!stageTabs.includes(tab)) tab = 'engine'
  root.innerHTML = tab === 'engine' ? engineView() : tab === 'engine-journal' ? engineJournalView() : sourcesView()
  shouldAnimateNarrative = false

  const journalLink = document.querySelector('nav [data-journal-link]')
  if (journalLink) {
    journalLink.href = '#engine-journal'
    journalLink.dataset.tab = 'engine-journal'
  }
  for (const link of document.querySelectorAll('[data-tab]')) {
    if (link.dataset.tab === tab) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  }
  if (moveFocus) root.querySelector('h1')?.focus()
}

root.addEventListener('click', (event) => {
  const customBar = event.target.closest('[data-origin-custom]')
  if (customBar) {
    selectedOrigin = 'custom'
    syncOriginSelection()
  }
  const button = event.target.closest('button')
  if (!button) return

  if (button.dataset.originSelect) {
    selectedOrigin = button.dataset.originSelect
    const presetYear = presetYearFor(selectedOrigin)
    if (presetYear != null) customYear = presetYear
    render(false)
  } else if (button.dataset.sideTab) {
    sidebarTab = button.dataset.sideTab
    lastChangedKeys = new Set()
    render(false)
  } else if (button.dataset.engineStart) {
    const isAdult = selectedOrigin === 'adult'
    const presetYear = presetYearFor(selectedOrigin)
    const year = selectedOrigin === 'random'
      ? 626 + Math.floor(Math.random() * 230)
      : selectedOrigin === 'custom'
        ? clampCustomYear(customYear)
        : (presetYear ?? 739)
    const roleId = button.dataset.engineStart
    const profile = roleProfile(roleId)
    const story = roleId === 'farmer'
      ? (isAdult ? 'adult' : 'farmer')
      : profile?.storyStart
        ? roleId
        : roleId === 'potter' ? 'potter' : undefined
    const newborn = createGame({ seed: Date.now() & 0xffff, year, roleId, story, survival: true })
    if (isAdult) {
      if (story === 'potter') newborn.story.scene = 'story-potter-teen'
      else if (profile?.adultStoryStart) newborn.story.scene = profile.adultStoryStart
    }
    engineLife = openNextEvent(isAdult ? setAge(newborn, 16) : newborn)
    lastEngineDeltas = []
    lastChangedKeys = new Set()
    sidebarTab = 'character'
    shouldAnimateNarrative = true
    writeEngine()
    render(true)
  } else if (button.dataset.engineChoice) {
    const current = currentEvent(engineLife)
    if (!current) return
    const prev = engineLife
    const next = chooseEngine(engineLife, current.id, button.dataset.engineChoice)
    if (!next) return
    engineLife = openNextEvent(next)
    if (!engineLife.pending && engineLife.character.alive !== false) {
      engineLife = openNextEvent(advanceToNextEvent(engineLife, undefined, MAX_AGE))
    }
    const diff = computeEngineDiff(prev, engineLife)
    lastEngineDeltas = diff.pills
    lastChangedKeys = diff.keys
    shouldAnimateNarrative = true
    writeEngine()
    render(true)
  } else if (button.hasAttribute('data-engine-continue')) {
    const prev = engineLife
    engineLife = openNextEvent(advanceToNextEvent(engineLife, undefined, MAX_AGE))
    const diff = computeEngineDiff(prev, engineLife)
    lastEngineDeltas = diff.pills
    lastChangedKeys = diff.keys
    shouldAnimateNarrative = true
    writeEngine()
    render(true)
  } else if (button.hasAttribute('data-engine-journal')) {
    location.hash = '#engine-journal'
  } else if (button.hasAttribute('data-engine-export')) {
    if (!engineLife) return
    const blob = new Blob([JSON.stringify(engineLife, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'guanzhong-engine-save.json'
    link.click()
    URL.revokeObjectURL(url)
  } else if (button.hasAttribute('data-engine-import')) {
    document.querySelector('#engine-import-file')?.click()
  } else if (button.hasAttribute('data-engine-reset')) {
    openDialog({
      title: '重开新人生',
      message: '重开会覆盖本机当前的新人生存档，确定要清空并回到开卷页吗？',
      confirmLabel: '确定重开',
      danger: true,
      onConfirm: () => {
        engineLife = null
        lastEngineDeltas = []
        lastChangedKeys = new Set()
        localStorage.removeItem(engineStorageKey)
        shouldAnimateNarrative = true
        render(true)
      },
    })
  }
})

document.addEventListener('input', (event) => {
  const target = event.target
  if (!target.matches('[data-origin-slider], [data-origin-year-input]')) return
  if (target.value === '') return
  const value = Number(target.value)
  if (!Number.isFinite(value)) return
  customYear = clampCustomYear(value)
  selectedOrigin = 'custom'
  syncOriginSelection()
})

document.addEventListener('change', async (event) => {
  const target = event.target
  if (target.matches('[data-origin-year-input]')) {
    customYear = clampCustomYear(target.value)
    selectedOrigin = 'custom'
    syncOriginSelection()
    if (target.value !== String(customYear)) target.value = String(customYear)
    return
  }
  if (target.id !== 'engine-import-file') return
  const file = target.files?.[0]
  if (!file) return
  try {
    const imported = deserializeState(await file.text())
    engineLife = imported
    lastEngineDeltas = []
    lastChangedKeys = new Set()
    shouldAnimateNarrative = true
    writeEngine()
    location.hash = '#engine'
    render(true)
  } catch {
    openDialog({
      title: '无法读取存档',
      message: '这份存档文件格式有误，或字段缺失、版本不匹配，未能导入。',
      confirmLabel: '知道了',
    })
  }
})

document.addEventListener('keydown', (event) => {
  if (modalRoot && !modalRoot.hidden) {
    if (event.key === 'Escape') {
      modalRoot.hidden = true
      modalRoot.innerHTML = ''
    }
    return
  }
  if (event.metaKey || event.ctrlKey || event.altKey) return
  const tag = document.activeElement?.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
  if (/^[1-8]$/.test(event.key)) {
    const choiceBtn = root.querySelector('button.choice[data-shortcut="' + event.key + '"]:not(:disabled)')
    if (choiceBtn) {
      event.preventDefault()
      choiceBtn.click()
    }
  }
})

window.addEventListener('hashchange', () => {
  shouldAnimateNarrative = true
  render(true)
})

render()
