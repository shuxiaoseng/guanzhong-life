import { effect } from '../../effect.js'
import { hasLivingParent, resolveChild } from '../../../events.js'

// 农户与读书线的接桥：读书不是另一局，而是农忙、家计、孩子之间的一条岔路。
const flag = (key, value = true) => effect('flag', { key, value })
const resource = (key, delta) => effect('resource', { key, delta })
const health = delta => effect('health', { delta })
const stat = (key, delta) => effect('stat', { key, delta })
const ties = delta => effect('stat', { key: 'ties', delta })
const reputation = delta => effect('reputation', { delta })
const child = value => effect('person', { id: 'child', value })

export const farmStudyEvents = [
  {
    id: 'farmer-study-vs-field',
    roles: ['farmer'], location: 'home', stages: ['youth', 'young'],
    priority: 33, weight: 3, cooldownDays: 180, maxPerLife: 2,
    requires: {
      ageMin: 10, ageMax: 16,
      any: [{ flag: 'study-window-seen' }, { flag: 'path-study' }, { studyStage: 'curious' }],
    },
    basis: 'fiction',
    historyNote: '晨读与下地的冲突、半工半读为游戏虚构；唐代农家子弟读书机会与私塾背景需另核，本事件只写一家人的取舍。',
    title: '天没亮，先读书还是先下地',
    text: '天还黑着，灶上刚起火。你把借来的书摊在膝上，父亲已经在院里套绳，说今天要把东边那块地翻出来。书页上还留着昨晚的墨痕。读一段，还是先下地，或者两头都顾一点？',
    options: [
      { id: 'read', title: '趁天没亮读一段，再下地', days: 1, outcome: '你读到日头照上窗纸，才匆匆下地。父亲没有说什么，只把你落下的那段垄指给你看。', effects: [stat('learning', 3), health(-1), flag('morning-reader')] },
      { id: 'field', title: '把书合上，先跟父亲下地', days: 1, outcome: '你把书放回梁下，跟父亲下地。这一天翻完的垄，比预想的多。', effects: [resource('food', 1), ties(1), flag('field-first')] },
      { id: 'half', title: '读半段，再去干半天活', days: 1, outcome: '你读得不安心，活也干得不安心。两头都顾了一点，两头都欠一点。', effects: [stat('learning', 2), resource('food', 1), health(-1), flag('half-study-half-field')] },
    ],
  },
  {
    id: 'farmer-exam-vs-harvest',
    roles: ['farmer'], location: 'home', seasons: ['autumn'], stages: ['young', 'middle'],
    priority: 40, weight: 3, cooldownDays: 360, maxPerLife: 2,
    requires: { flag: 'path-study', studyStage: ['classics', 'prefectural'], ageMin: 18, ageMax: 38 },
    basis: 'fiction',
    historyNote: '秋收与州县试/省试撞期、请人代收为游戏虚构；唐代举子盘缠与农时背景见项目科举、农事资料，本事件不写具体考试年份。',
    title: '榜帖和镰刀撞在同一个月',
    text: state => hasLivingParent(state) && state.character.age <= 30
      ? '田里的粟已经黄了，县里却来了应举的文书。去考试，秋收就要托给别人；留下来收完，再赶路又怕误了日子。父亲在仓门前算了一下午，母亲把干粮口袋洗了又洗。'
      : '田里的粟已经黄了，县里却来了应举的文书。去考试，秋收就要托给别人；留下来收完，再赶路又怕误了日子。仓门前的账你自己算了一下午，干粮口袋也自己洗了。',
    options: [
      { id: 'harvest-first', title: '先把秋收收完，考试往后挪一挪', days: 2, outcome: '你和家人把粟割完，才重新翻开书。考试的日子已经近了，心里却没有那么慌。', effects: [resource('food', 1), stat('learning', 2), flag('exam-deferred')] },
      { id: 'exam-first', title: '把田托给邻人，先赶去应举', days: 2, outcome: '邻人答应替你看两天田。你背上书和干粮，天没亮就出了村。', effects: [stat('learning', 3), health(-1), flag('exam-first')] },
      { id: 'hire-help', title: '拿钱请短工，两头都顾', requires: { minResource: { money: 1 } }, days: 2, outcome: '你请了短工，又托邻人照看。钱花出去了，田和书都没有完全放下。', effects: [resource('money', -1), resource('food', 1), flag('hired-harvest-help')] },
    ],
  },
  {
    id: 'farmer-return-from-study',
    common: false, roles: ['farmer'], location: 'home', stages: ['youth', 'young', 'middle'],
    priority: 100, weight: 0, maxPerLife: 1,
    requires: { any: [{ flag: 'study-dropout' }, { flag: 'study-family' }, { flag: 'returned-home' }] },
    basis: 'fiction',
    historyNote: '退学/落第后回村教书、记账或下地为游戏推演；唐代落第举子的去向需按史料另核，本事件不把任何一条写成通制。',
    title: '书箱又放回了屋角',
    text: '书箱放回屋角，箱角还沾着路上的土。田里的活没有少，县学缺一个抄书的人，胡掌柜的铺子也缺一个记账的。你认得字，这在家里是新鲜事，在村里也未必用得上。',
    options: [
      { id: 'teach-village', title: '在村里教几个孩子认字，半日下地', days: 3, outcome: '你把旧书摊在祠堂的桌上，教几个孩子认自己的名字。下午仍旧下地，手上一边是墨，一边是土。', effects: [resource('money', 1), reputation(1), effect('study', { value: { stage: 'done' } }), flag('village-teacher')] },
      { id: 'field', title: '把书收起来，先顾好田', days: 2, outcome: '你把书塞回箱底，第二天一早就下了地。田没有辜负你，字也没有丢。', effects: [resource('food', 1), ties(1), effect('study', { value: { stage: 'done' } }), flag('back-to-field')] },
      { id: 'clerk', title: '去县里铺子记账，农忙再回来', days: 3, outcome: '胡掌柜让你管一摊账。农忙时你仍回村，带回来的钱比一季粮更稳。', effects: [resource('money', 2), ties(1), effect('study', { value: { stage: 'done' } }), flag('county-clerk')] },
    ],
  },
  {
    id: 'farmer-child-school',
    roles: ['farmer'], location: 'home', stages: ['young', 'middle'],
    priority: 34, weight: 3, cooldownDays: 360, maxPerLife: 2,
    requires: { flag: 'child', minChildAge: 6, maxChildAge: 14 },
    basis: 'fiction',
    historyNote: '农家孩子识字、半读半农为游戏虚构；唐代乡学、私塾与童蒙教育需另核，本事件只写一家人对“认字”的安排。',
    title: '孩子到了认字的年纪',
    text: '孩子从集上回来，在地上照着告示画了一个歪歪扭扭的字，问你念什么。私塾的束脩不低，田里也正缺一只手。你可以送他去认几个字，也可以让他先跟着下地，或者只去半天。',
    options: [
      { id: 'school', title: '送他去私塾，束脩从粮里省', requires: { minResource: { money: 2 } }, days: 3, outcome: '孩子背着旧布包去了私塾。回来时手上沾着墨，念给你听的第一句，是自家的姓。', effects: state => { const childId = resolveChild(state, { minAge: 6, maxAge: 14, role: 'youngest' }); return [resource('money', -2), effect('person', { id: childId, value: { trust: 62, facts: { schooled: true } } }), flag('child-schooled')] } },
      { id: 'field', title: '先跟着下地，字以后再认', days: 2, outcome: '孩子跟着你下地，学辨土、看水。晚上他仍会在地上画那个字，只是没有再来问你。', effects: state => { const childId = resolveChild(state, { minAge: 6, maxAge: 14, role: 'youngest' }); return [ties(1), effect('person', { id: childId, value: { trust: 52, facts: { field: true } } }), flag('child-field-first')] } },
      { id: 'half', title: '只去半天，剩下半天回家帮忙', days: 2, outcome: '孩子上午在私塾，下午跟你下地。两边都学得慢，却都不肯丢。', effects: state => { const childId = resolveChild(state, { minAge: 6, maxAge: 14, role: 'youngest' }); return [resource('money', -1), effect('person', { id: childId, value: { trust: 56, facts: { halfSchooled: true } } }), flag('child-half-school')] } },
    ],
  },
]
