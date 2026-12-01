import { choose, currentScene, ending, phases, places, replay, resources, world } from './life.js'
import { advance, advanceUntilEvent, choose as chooseEngine, createGame, currentEvent, openNextEvent } from './engine.js'
import { deserializeState, relationshipRoster, setAge, stageForAge } from './model.js'
import { roleProfile, roleProfiles } from './content/index.js'
import { lifeEnding } from './ending.js'

const storageKey = 'guanzhong-life-v1'
const root = document.querySelector('#app')
const stageTabs = ['life', 'engine', 'engine-journal', 'journal', 'sources', 'comparison']
const engineStorageKey = 'guanzhong-engine-v1'
let life = read()
let feedback = null
let engineLife = readEngine()

function read() {
  try {
    return replay(JSON.parse(localStorage.getItem(storageKey) ?? '[]'))
  } catch {
    return replay()
  }
}

function write() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(life.journal.map(({ event, choice }) => ({ event, choice }))))
    return true
  } catch {
    return false
  }
}

function readEngine() {
  try {
    const saved = localStorage.getItem(engineStorageKey)
    return saved ? deserializeState(saved) : null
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

const seasonLabels = { spring: '春', summer: '夏', autumn: '秋', winter: '冬' }
const registrationLabels = { registered: '已登记', pending: '待附户', disputed: '有争' }
const custodyLabels = { free: '自由身', prison: '在狱', escape: '逃亡', bandit: '亡命' }
const storyLineLabels = { water: '水线', ox: '牛线', grain: '粮线', study: '学线' }
const locationLabels = { home: '家', market: '集市', 'county-gate': '县门', school: '学堂', warehouse: '货栈', field: '田里', kiln: '窑上', road: '路上', prison: '狱中', camp: '山寨' }
const personRoleLabels = { farmer: '农户', weaver: '织作', neighbor: '邻人', clerk: '差役', shopkeeper: '货栈掌柜', scribe: '书吏', 'tax-clerk': '里正', 'neighbor-east': '东邻', teacher: '塾师', classmate: '同窗', bookseller: '书铺', father: '父亲', mother: '母亲', spouse: '配偶', child: '孩子', merchant: '客商', apprentice: '学徒', aunt: '姨母' }
const studyLabels = { none: '未入学', curious: '蒙学', school: '入塾', classics: '举业', prefectural: '待州县试', capital: '待省试', failed: '落第', dropped: '退学', done: '结业' }
const studyTrackLabels = { classic: '经', law: '律', scribe: '书算', mixed: '杂览' }
const recordLabels = { 'wrongful-conviction': '冤狱', banditry: '盗案', escape: '越狱' }
const objectKindLabels = { field: '田', kiln: '窑', ox: '牛', home: '屋' }
const objectConditionLabels = {
  'in-hand': '在手', standing: '完好', sown: '已下种', tended: '已锄草', watered: '有水', ploughed: '已耕',
  drought: '受旱', flooded: '受淹', repaired: '已修', new: '新置', firing: '烧过', loaded: '装窑', fired: '出窑', bought: '新买', covered: '已遮盖',
}

function engineDate(state) {
  return '公元 ' + state.clock.year + ' 年 · ' + state.clock.month + ' 月 · ' + (seasonLabels[state.world.season] ?? state.world.season)
}

function engineView() {
  if (!engineLife) {
    const descriptions = { farmer: '随家人下地，学辨种、分水与收粮。', potter: '在窑边长大，学练泥、制坯与看火。' }
    const homes = Object.values(roleProfiles).filter(profile => profile.startable).map(profile =>
      '<button type="button" class="origin-card" data-engine-start="' + html(profile.id) + '"><strong>' + html(profile.label) +
      '</strong><span>' + html(descriptions[profile.id]) + '</span><i aria-hidden="true">→</i></button>').join('')
    return '<section class="engine-start"><div class="origin-landscape"><h1 tabindex="-1">关中一生</h1></div>' +
      '<div class="origin-form"><h2>你生在哪户人家？</h2><label for="engine-origin">人生起点</label>' +
      '<select id="engine-origin"><option value="739">739 年出生 · 到 755 年满十六岁</option>' +
      '<option value="789">789 年出生 · 次年关辅大旱</option><option value="adult">755 年 · 直接从十六岁开始</option></select>' +
      '<div class="origin-choices">' + homes + '</div></div></section>'
  }
  const profile = roleProfile(engineLife.character.role)
  const stage = stageForAge(engineLife.character.age).label
  const exam = engineLife.character.exam ?? { track: null, stage: 'none' }
  const examName = { jinshi: '进士科', mingjing: '明经科', mingfa: '明法科', shu: '书科', suan: '算科' }
  const examLabel = exam.stage === 'passed' ? '及第·待选' : exam.stage === 'failed' ? '落第' : exam.track ? (examName[exam.track] ?? '应举') : '未应举'
  const study = engineLife.character.study ?? { stage: 'none', track: null }
  const studyLabel = (studyLabels[study.stage] ?? study.stage) + (study.track ? ' · ' + (studyTrackLabels[study.track] ?? study.track) : '')
  const office = engineLife.character.office ?? { status: 'none' }
  const officeLabel = office.status === 'serving' ? (office.title ?? '在任') + ' · ' + (office.rank ?? '') + ' · 考第 ' + office.evaluations : office.status === 'mourning' ? '守制中' : '未入官'
  const event = currentEvent(engineLife)
  const last = engineLife.journal.at(-1)
  const finale = lifeEnding(engineLife)
  const basisLabel = { historical: '史实', inference: '推演', fiction: '虚构' }
  const eventMeta = event?.historyNote ? '<p class="history-tag">' + (basisLabel[event.basis] ?? '说明') + ' · ' + html(event.historyNote) + (event.source?.url ? ' <a href="' + html(event.source.url) + '" target="_blank" rel="noopener noreferrer">原文</a>' : '') + '</p>' : ''
  const skillLabels = { farm: '农事', kiln: '窑火' }
  const skills = Object.entries(engineLife.character.skills ?? {})
    .filter(([, value]) => value > 0)
    .map(([key, value]) => (skillLabels[key] ?? key) + ' ' + value)
  const custody = engineLife.character.custody ?? 'free'
  const wanted = engineLife.character.wanted ?? 0
  const records = engineLife.character.record ?? []
  const statusParts = [
    custody === 'free' ? '' : (custodyLabels[custody] ?? custody) + (engineLife.character.custodyPlace ? ' · ' + engineLife.character.custodyPlace : ''),
    wanted > 0 ? '通缉 ' + wanted + ' 级' : '',
    records.length ? '案底 ' + records.map(id => recordLabels[id] ?? id).join('、') : '',
  ].filter(Boolean)
  const people = relationshipRoster(engineLife).map(person => {
    const facts = person.facts ?? {}
    const attitude = person.role === 'teacher' && (person.trust ?? 0) >= 50 ? '肯教你'
      : person.role === 'classmate' && facts.friendly ? '较着劲'
        : person.role === 'classmate' && facts.rival ? '有隔阂'
          : person.role === 'bookseller' && (person.trust ?? 0) >= 50 ? '肯赊账'
            : facts.grudge ? '看你不顺眼'
      : facts.bribed ? '收过你的钱'
        : facts.trusted ? '信你'
          : facts.helped ? '肯搭手'
            : facts.paidToll ? '收过你的摊钱'
              : facts.refused ? '没交情'
                : (person.trust ?? 0) >= 60 ? '肯搭手' : (person.trust ?? 0) >= 40 ? '一般' : '冷淡'
    const memory = facts.lent ? '他借过书给你'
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
    return '<li><div><b>' + html(person.name || person.id) + '</b>' + (memory ? '<small>' + html(memory) + '</small>' : '') + '</div><span>' +
      html(personRoleLabels[person.role] ?? person.role ?? '熟人') + ' · ' + html(attitude) + '</span></li>'
  }).join('')
  const objects = Object.values(engineLife.objects).filter(object => object.id !== 'home').map(object =>
    '<li><b>' + html(objectKindLabels[object.kind] ?? object.kind) + '</b><span>' + html(objectConditionLabels[object.condition] ?? object.condition) + '</span></li>').join('')
  const debts = Object.values(engineLife.obligations).map(item =>
    '<li><b>' + html(item.kind) + '</b><span>' + html(item.note || item.amount) + '</span></li>').join('')
  const publicEvents = (engineLife.world.public ?? []).map(item => '<li><b>' + html(item.title) + '</b><span>' + item.year + ' 年</span></li>').join('')
  const recentJournal = engineLife.journal.slice(-5).reverse().map(entry => '<li><b>' + html(entry.title) + '</b><span>' + html(entry.outcome) + '</span></li>').join('')
  const stats = [
    ['康健', engineLife.character.health], ['精力', engineLife.character.energy], ['名声', engineLife.character.reputation],
    ['识字', engineLife.character.stats.learning], ['手艺', engineLife.character.stats.craft],
    ['人缘', engineLife.character.stats.ties], ['武力', engineLife.character.stats.force], ['智力', engineLife.character.stats.intellect],
  ].map(([label, value]) => '<div class="stat"><span class="stat-seal" aria-hidden="true">' + label[0] + '</span><div><p>' + label + '</p><b>' + value + '</b></div></div>').join('')
  const endingBlock = finale
    ? '<div class="ending"><p>' + html(finale.text) + '</p><dl>' + finale.facts.map(([key, value]) =>
      '<div><dt>' + html(key) + '</dt><dd>' + html(value) + '</dd></div>').join('') +
      '</dl><div class="engine-actions"><button type="button" class="outline" data-engine-journal>全部手记</button>' +
      '<button type="button" class="outline" data-engine-export>导出存档</button>' +
      '<button type="button" class="quiet" data-engine-reset>重开一生</button></div></div>'
    : ''
  const storyRecap = (engineLife.story?.history ?? []).slice(-3).map(entry =>
    '<li><b>' + html(entry.title) + '</b><span>' + html(entry.option) + '</span></li>').join('')
  const choices = finale ? endingBlock : event ? '<div class="choices" aria-label="可选行动">' + event.options.map((item, index) =>
     '<button type="button" class="choice" data-engine-choice="' + html(item.id) + '">' +
    '<span class="choice-letter" aria-hidden="true">' + (optionLetters[index] ?? index + 1) + '</span><span class="choice-body"><strong>' + html(item.title) +
    '</strong>' + (item.detail ? '<span>' + html(item.detail) + '</span>' : '') +
    '</span><span class="choice-arrow" aria-hidden="true">→</span></button>').join('') + '</div>'
    : '<div class="engine-idle"><p>眼下没有必须停下的事。</p><div class="engine-actions"><button type="button" class="action" data-engine-day>过一日</button><button type="button" class="outline" data-engine-year>' + (engineLife.character.age < 8 ? '长大些 · 遇事停下' : '过一年') + '</button></div></div>'
  const place = locationLabels[engineLife.world.location] ?? engineLife.world.location ?? '家'
  const resources = engineLife.household.resources
  return '<div class="game-layout engine-layout"><div class="narrative"><section class="hero scene-banner"><div class="hero-copy"><p class="hero-meta"><span>' +
    engineDate(engineLife) + '</span><span>' + engineLife.character.age + ' 岁 · ' + html(stage) + '</span></p>' +
    '<h1 tabindex="-1">' + html(finale?.title ?? event?.title ?? '寻常日子') + '</h1><p class="hero-place">' +
    html(engineLife.world.place) + ' · ' + html(place) + ' · ' + html(profile?.label) + '</p>' +
    '<div class="engine-top-actions"><button type="button" class="quiet" data-engine-reset aria-label="重开一生">重开一生</button></div></div></section>' +
    '<section class="paper scene-paper">' + (storyRecap ? '<div class="story-recap"><p>此前</p><ul>' + storyRecap + '</ul></div>' : '') + (event ? '<p class="story-text">' + html(event.text) + '</p>' : '') + choices +
    (last && !finale ? '<div class="feedback" role="status"><strong>上回抉择</strong><div>' + html(last.outcome) + '</div></div>' : '') +
    (eventMeta ? '<details class="story-source"><summary>这段故事的依据</summary>' + eventMeta + '</details>' : '') + '</section></div>' +
    '<aside class="sidebar"><section class="side-card"><div class="side-heading"><h2>家计</h2><span>' + html(profile?.label) + '</span></div>' +
    '<dl class="purse">' + [['现钱', resources.money], ['口粮', resources.food], ['康健', engineLife.character.health]].map(([label, value]) =>
      '<div><dt>' + label + '</dt><dd>' + value + '</dd></div>').join('') + '</dl>' +
    '<details><summary>人物与家户</summary><p class="house-name">' + html(engineLife.household.legalStatus) + ' · ' + html(registrationLabels[engineLife.household.registration.status] ?? '待核') + '</p>' +
    '<dl class="household"><div><dt>年龄</dt><dd>' + engineLife.character.age + ' 岁</dd></div><div><dt>归户</dt><dd>' + html(engineLife.household.registration.householdId === 'h-father' ? '父家' : engineLife.household.registration.householdId) + '</dd></div><div><dt>所在</dt><dd>' + html(locationLabels[engineLife.world.location] ?? engineLife.world.location ?? '家') + '</dd></div><div><dt>科举</dt><dd>' + examLabel + '</dd></div><div><dt>学业</dt><dd>' + html(studyLabel) + '</dd></div><div><dt>官职</dt><dd>' + officeLabel + '</dd></div><div><dt>伴侣</dt><dd>' + (engineLife.household.partnerId ? html(engineLife.people[engineLife.household.partnerId]?.name ?? '已成家') : '未成家') + '</dd></div><div><dt>孩子</dt><dd>' + (engineLife.household.children?.length ? engineLife.household.children.length + ' 个' : '无') + '</dd></div><div><dt>现钱</dt><dd>' + engineLife.household.resources.money + '</dd></div><div><dt>口粮</dt><dd>' + engineLife.household.resources.food + '</dd></div><div><dt>粮债</dt><dd>' + engineLife.household.resources.debt + '</dd></div></dl>' +
    (engineLife.character.interests?.length ? '<p>兴趣 · ' + html(engineLife.character.interests.join('、')) + '</p>' : '') +
    (engineLife.character.conditions?.length ? '<p>身体近况 · ' + html(engineLife.character.conditions.join('、')) + '</p>' : '') +
    (skills.length ? '<p>本事 · ' + html(skills.join('、')) + '</p>' : '') +
    (statusParts.length ? '<p>境况 · ' + html(statusParts.join(' · ')) + '</p>' : '') +
    '<div class="stats">' + stats + '</div></details></section><section class="side-card"><details><summary>人缘与近事</summary><ul class="relations">' + (people || '<li><span>还没有真正来往的人。</span></li>') + '</ul>' +
    '<div class="relations"><h3>物件</h3><ul>' + (objects || '<li><span>暂无</span></li>') + '</ul></div>' +
    '<div class="relations"><h3>世道</h3><ul>' + (publicEvents || '<li><span>暂无大事</span></li>') + '</ul></div>' +
    (engineLife.story?.line ? '<div class="relations"><h3>故事线</h3><ul><li><b>' + html(storyLineLabels[engineLife.story.line] ?? engineLife.story.line) + '</b><span>' + (engineLife.story.history?.length ?? 0) + ' 次回忆</span></li></ul></div>' : '') + '<div class="relations"><h3>近事</h3><ul>' + (recentJournal || '<li><span>还没有记下抉择。</span></li>') + '</ul></div>' + '<div class="relations"><h3>欠约</h3><ul>' + (debts || '<li><span>暂无</span></li>') + '</ul></div>' +
    '</details><div class="engine-actions"><button type="button" class="outline" data-engine-journal>全部手记</button><button type="button" class="outline" data-engine-export>导出存档</button><button type="button" class="outline" data-engine-import>导入存档</button><button type="button" class="quiet" data-engine-reset>重开</button><input type="file" id="engine-import-file" accept="application/json,.json" hidden></div></section></aside></div>'
}

const html = (value) => String(value ?? '').replace(/[&<>"']/g, (symbol) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[symbol]
))
const numbers = ['一', '二', '三', '四']
const optionLetters = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛']

function sourceCard(record) {
  return '<article class="source-item"><time>' + record.year + ' 年</time><div><h3>' + record.title +
    '</h3><p>' + record.fact + '</p><a href="' + record.url + '" target="_blank" rel="noopener noreferrer">读《资治通鉴》原文 <span aria-hidden="true">↗</span></a></div></article>'
}

function hero(scene, result) {
  const date = scene ?? { year: 800, era: '贞元十六年', season: '秋', category: '人生结局' }
  const start = scene?.id === 'birth'
  const title = scene?.title ?? result.title
  return '<section class="hero' + (start ? ' hero-opening' : '') + '"><div class="hero-copy">' +
    '<p class="hero-meta"><span>' + date.era + '</span><span>' + date.year + ' 年 · ' + date.season + '</span></p>' +
    '<h1 tabindex="-1">' + html(title) + '</h1>' + (start ? '<p class="hero-place">京兆府 · 关中乡里</p>' : '<p class="hero-place">' + html(places[life.place]) + '</p>') +
    '</div><span class="hero-seal" aria-hidden="true">關中</span></section>'
}

function sidebar(scene) {
  const currentPhase = phases.findIndex((phase) => phase.id === scene?.phase)
  const status = Object.entries(resources).map(([key, item]) => (
    '<div class="stat"><span class="stat-seal" aria-hidden="true">' + item.symbol + '</span><div><p>' + item.label +
    '</p><b>' + life[key] + '</b><small> ' + item.unit + '</small></div></div>'
  )).join('') + '<div class="stat"><span class="stat-seal" aria-hidden="true">名</span><div><p>名声</p><b>' + life.reputation + '</b></div></div>'
  const timeline = phases.map((phase, index) => {
    const active = currentPhase === index
    const past = !scene || index < currentPhase
    return '<li class="' + (active ? 'active' : past ? 'past' : '') + '"' + (active ? ' aria-current="step"' : '') +
      '><span class="timeline-dot">' + (past ? '✓' : numbers[index]) + '</span><div><b>' + phase.label + '</b><small>' + phase.years + '</small></div></li>'
  }).join('')

  const relations = []
  if (life.spouse || life.zhouFavor || life.zhouDebt) relations.push(['周家', life.zhouDebt ? '种粮债未清' : life.zhouFavor > 0 ? '肯搭手' : '姻亲'])
  if (life.neighborFavor || life.neighborLoan || life.neighborShortchanged) relations.push(['周老六', life.neighborLoan ? '借粮未还' : life.neighborShortchanged ? '借过掺陈粮的粮' : life.neighborFavor > 0 ? '肯搭手' : '少来往'])
  if (life.child) relations.push(['孩子', life.heir ? '接了田界与旧账' : life.childCare || '已能自立'])
  const relationList = relations.length ? '<div class="relations"><h3>人缘</h3><ul>' + relations.map(([name, note]) => '<li><b>' + html(name) + '</b><span>' + html(note) + '</span></li>').join('') + '</ul></div>' : ''

  return '<aside class="sidebar" aria-label="家户与进度"><section class="side-card"><div class="side-heading"><h2>家户簿</h2><span>京兆府</span></div>' +
    '<div class="house-name"><strong>关中自耕农家</strong><span>良人 · ' + life.register + '</span></div>' +
    '<dl class="household"><div><dt>父亲</dt><dd>种粟</dd></div><div><dt>母亲</dt><dd>养蚕缫丝</dd></div><div><dt>当前营生</dt><dd>' + html(life.work) +
    '</dd></div><div><dt>所在</dt><dd>' + html(places[life.place]) + '</dd></div>' +
    (life.childRegister ? '<div><dt>子女归户</dt><dd>' + html(life.childRegister.status + ' · ' + life.childRegister.register) + '</dd></div>' : '') +
    '</dl>' + relationList + '<div class="stats">' + status + '</div></section><section class="side-card time-card"><div class="side-heading"><h2>这一生</h2></div><ol class="timeline">' + timeline + '</ol></section></aside>'
}

function choiceItems(scene) {
  return scene.choices.map((item, index) => (
    '<button type="button" class="choice' + (index === 0 ? ' choice-first' : '') + '" data-choice="' + html(item.id) + '"' +
    (item.reason ? ' disabled' : '') + '><span class="choice-letter" aria-hidden="true">' + optionLetters[index] + '</span>' +
    '<span class="choice-body"><strong>' + html(item.title) + '</strong><span>' + html(item.reason || item.detail) +
    '</span></span><span class="choice-arrow" aria-hidden="true">↗</span></button>'
  )).join('')
}

function lifeView() {
  const scene = currentScene(life)
  const result = ending(life)
  let main
  if (result) {
    const facts = result.facts.map(([key, value]) => '<div><dt>' + key + '</dt><dd>' + html(value) + '</dd></div>').join('')
    main = '<section class="paper ending"><div class="section-label">人生结局</div><p>' + result.text + '</p><dl>' + facts + '</dl>' +
      '<div class="actions"><a class="action" href="#comparison">打开同年异乡 <span aria-hidden="true">↗</span></a><button type="button" class="quiet" data-restart>重走这一生</button></div></section>'
  } else {
    const changes = Object.entries(life.journal.at(-1)?.deltas ?? {}).filter(([, amount]) => amount)
      .map(([key, amount]) => resources[key].label + ' ' + (amount > 0 ? '+' : '') + amount).join(' · ')
    const update = feedback
      ? '<div class="feedback" role="status"><strong>上回抉择</strong><div>' + html(feedback) +
        (changes ? '<small>' + html(changes) + '</small>' : '') + '</div></div>'
      : ''
    const history = scene.history ? '<details class="story-source"><summary>此时的史料</summary>' + sourceCard(world[scene.history]) + '</details>' : ''
    const age = scene.year === 730 ? '' : '<span>' + (scene.year - 730) + ' 岁</span>'
    main = '<section class="paper"><div class="section-label"><span>' + scene.category + '</span>' + age +
      '</div><p class="story-text">' + html(scene.text) + '</p>' + update +
      '<section class="choices" aria-label="可选行动">' + choiceItems(scene) + '</section>' + history + '</section>'
  }
  return '<div class="game-layout"><div class="narrative">' + hero(scene, result) + main + '</div>' + sidebar(scene) + '</div>'
}

function journalRows(entries) {
  return entries.map((entry) => (
    '<li><time>' + entry.year + '</time><div><h3>' + html(entry.decision) + '</h3><p>' + html(entry.result) +
    '</p><small>' + html(entry.location) + '</small></div></li>'
  )).join('')
}

function engineJournalView() {
  if (!engineLife) return '<div class="secondary paper"><h1 tabindex="-1">新人生手记</h1><p class="intro">还没有开始新人生。</p><a class="quiet" href="#engine">去新人生</a></div>'
  const rows = engineLife.journal.slice().reverse().map(entry =>
    '<li><time>' + entry.year + ' 年 · ' + (seasonLabels[entry.season] ?? entry.season) + '</time><div><h3>' + html(entry.title) + '</h3><p>' + html(entry.outcome) + '</p></div></li>').join('')
  return '<div class="secondary paper"><h1 tabindex="-1">新人生手记</h1><p class="intro">共 ' + engineLife.journal.length + ' 次抉择。</p>' +
    (rows ? '<ol class="journal">' + rows + '</ol>' : '<p class="intro">还没有记下抉择。</p>') +
    '<a class="quiet" href="#engine">返回新人生</a></div>'
}

function laterView(tab) {
  if (tab === 'sources') return '<div class="secondary paper"><h1 tabindex="-1">史料</h1>' +
    '<p class="intro">这些是这一生经过的历史节点。家庭和各次抉择为游戏剧情。</p>' +
    Object.values(world).map(sourceCard).join('') + '</div>'

  if (tab === 'comparison' && ending(life)) {
    const turningPoints = ['reserve', 'fall', 'rebuild', 'tax', 'old']
    const entries = life.journal.filter((entry) => turningPoints.includes(entry.event))
    const encountered = life.journal.filter((entry) => entry.history)
    const history = encountered.map((entry) => '<li><strong>' + world[entry.history].title + '</strong><p>' +
      html(world[entry.history].fact) + '</p><small>本局 · ' + html(entry.location + ' · ' + entry.title) + '</small></li>').join('')
    const result = ending(life)
    return '<div class="secondary paper"><h1 tabindex="-1">同年异乡</h1><p class="intro">关中农户 · 已完成人生</p>' +
      '<h2>关键选择</h2><ol class="journal">' + journalRows(entries) + '</ol>' +
      '<h2>结局</h2><p>' + result.title + '。' + result.text + '</p>' +
      '<h2>史料与本局经历</h2><ul class="history-list">' + history + '</ul><a class="quiet" href="#life">返回结局</a></div>'
  }

  return '<div class="secondary paper"><h1 tabindex="-1">人生手记</h1>' +
    (life.journal.length ? '<ol class="journal">' + journalRows(life.journal) + '</ol>' : '<p class="intro">尚未记下抉择。</p>') +
    '<a class="quiet" href="#life">返回人生</a></div>'
}

function render(moveFocus = false) {
  let tab = location.hash.slice(1) || (life.journal.length && !engineLife ? 'life' : 'engine')
  if (tab === 'comparison' && !ending(life)) {
    history.replaceState(null, '', '#life')
    tab = 'life'
  }
  if (!stageTabs.includes(tab)) tab = 'life'
  root.innerHTML = tab === 'engine' ? engineView() : tab === 'engine-journal' ? engineJournalView() : tab === 'life' ? lifeView() : laterView(tab)
  const journalLink = document.querySelector('nav [data-journal-link]')
  if (tab === 'engine' || tab === 'engine-journal') journalLink.href = '#engine-journal'
  else if (tab === 'life' || tab === 'journal') journalLink.href = '#journal'
  journalLink.dataset.tab = journalLink.hash.slice(1)
  for (const link of document.querySelectorAll('[data-tab]')) {
    if (link.dataset.tab === tab) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  }
  if (moveFocus) root.querySelector('h1')?.focus()
}

root.addEventListener('click', (event) => {
  const button = event.target.closest('button')
  if (!button) return
  if (button.matches('[data-restart]')) {
    if (!window.confirm('重走会覆盖本机的这份人生记录，确定重来吗？')) return
    life = replay()
    feedback = write() ? null : '本机存档不可用，刷新后会丢失进度。'
    render(true)
  } else if (button.dataset.engineStart) {
    const origin = document.querySelector('#engine-origin').value
    const year = origin === 'adult' ? 755 : Number(origin)
    const story = origin !== 'adult' && button.dataset.engineStart === 'farmer' ? 'farmer' : undefined
    const newborn = createGame({ seed: Date.now() & 0xffff, year, roleId: button.dataset.engineStart, story })
    engineLife = origin === 'adult' ? setAge(newborn, 16) : openNextEvent(newborn)
    writeEngine()
    render(true)
  } else if (button.dataset.engineChoice) {
    const event = currentEvent(engineLife)
    if (!event) return
    const next = chooseEngine(engineLife, event.id, button.dataset.engineChoice)
    if (!next) return
    engineLife = openNextEvent(next)
    writeEngine()
    render(true)
  } else if (button.hasAttribute('data-engine-day') || button.hasAttribute('data-engine-year')) {
    const days = button.hasAttribute('data-engine-year') ? 360 : 1
    engineLife = engineLife.character.age < 8
      ? advanceUntilEvent(engineLife, undefined, days)
      : openNextEvent(advance(engineLife, days))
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
    if (!window.confirm('重开新人生会覆盖本机的新内容库存档，确定吗？')) return
    engineLife = null
    localStorage.removeItem(engineStorageKey)
    render(true)
  } else if (button.dataset.choice) {
    const scene = currentScene(life)
    const next = scene && choose(life, scene.id, button.dataset.choice)
    if (!next) return
    life = next
    const saved = write()
    feedback = life.journal.at(-1).result + (saved ? '' : ' 本机存档不可用，刷新后会丢失进度。')
    render(true)
  }
})
document.addEventListener('change', async (event) => {
  if (event.target.id !== 'engine-import-file') return
  const file = event.target.files?.[0]
  if (!file) return
  try {
    const imported = deserializeState(await file.text())
    engineLife = imported
    writeEngine()
    location.hash = '#engine'
    render(true)
  } catch {
    window.alert('这份存档无法读取：字段缺失或版本不匹配。')
  }
})

window.addEventListener('hashchange', () => render(true))
render()
