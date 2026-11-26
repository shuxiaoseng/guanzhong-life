import { choice, scene } from './choices.js'

export const work = [
  scene('farm-seed', '前一年存下的种子不够', '算过开春要用的种粮，你发现还少两袋。邻户肯借，条件是秋后得一起出工。', [
    choice('borrow', '向邻里借种，约好秋后一同出力', '播种照原来的节气做了，你把约好的日子记进家用账。', { means: 7, ties: 5 }),
    choice('reduce', '缩种一块，留下些粮自用', '你少种了一截，但眼下的口粮不用从别人家张罗。', { health: 5, means: -4 }),
  ], { ages: [17, 62], when: { roles: ['农人'] } }),
  scene('farm-repay', '到约好还人情的时候了', '当初借种的邻户赶着收粮，还记得你说会来搭手。自家的活也排得满。', [
    choice('repay', '把自家的事往后挪一天', '邻户收完之后也回来帮你。两家算清旧账，又分了一些种。', { ties: 11, health: -4, means: 3 }),
    choice('pay', '匀一份收成，让邻户另请人', '对方收下粮，请了别人。来年两家办事少了些往来。', { means: -7, ties: -3 }),
  ], { when: { roles: ['农人'], after: { event: 'farm-seed', option: 'borrow', wait: 1, within: 3 } } }),
  scene('farm-water', '两块田等的是同一道水', '一阵少雨，两家都盼着水先进自家的地。上回约在哪天浇，如今谁也记不真切。', [
    choice('share', '约个顺序，两家轮着用', '田地都分到了一些水，忙完还能一起清理堵住的沟口。', { health: -4, ties: 11 }),
    choice('rent', '拿些家用，请人另帮一回', '水是够了，原先留着买农具的钱却少了些。', { means: -7, health: 5 }),
  ], { ages: [18, 65], when: { roles: ['农人'] } }),
  scene('farm-yield', '这一季收成有了余粮', '扣除家中用粮，仓里还留了几袋。集上价钱不错，旁边也有求种的熟人。', [
    choice('sell', '趁集日卖掉一部分', '担子空着回了家，你总算能补齐坏了许久的农具。', { means: 13, health: -4 }),
    choice('store', '多留一季，给急时留条路', '余粮留在屋里，后来有邻人急着借种，你也能匀出一点。', { ties: 8, means: 5 }),
  ], { ages: [19, 67], when: { roles: ['农人'] } }),
  scene('farm-rent', '田的主人要重议地租', '这季的租还没交齐，田主说来年要换个说法。村外也有一处地可以考虑。', [
    choice('stay', '把上年的收成摊开慢慢议', '两边算过实收，你又留下种了一季，租比原先重一些。', { means: -5, ties: 5 }),
    choice('leave', '另寻一处，先把农具搬走', '新田起头费力，熟人答应借你半季用得上的农具。', { health: -8, learning: 7 }),
  ], { ages: [20, 62], when: { families: ['T02', 'T03', 'M02'], roles: ['农人'] } }),
  scene('craft-break', '最后几件活有了毛病', '眼看交活就在明早，手上有几件成色不匀。重做要费工，也可能误了约定。', [
    choice('redo', '挑出来重做，给主顾递句话', '客人迟两日才拿到货，验过之后把后面一单也留给了你。', { means: -5, health: -6, ties: 10 }),
    choice('discount', '讲清毛病，少收一点钱', '客人要了其中还能用的几件。你记下下回该早点查哪一步。', { means: 4, learning: 7 }),
  ], { ages: [17, 64], when: { roles: ['匠人'] } }),
  scene('craft-apprentice', '有人送孩子来拜师', '熟人说孩子肯学，却还帮不了什么忙。收下来，至少得抽出一季慢慢教。', [
    choice('accept', '先收下，从最简单的活教起', '孩子几次做坏手里的东西，后来终于能独自做完一件。', { means: -6, ties: 9, learning: 5 }),
    choice('refer', '介绍给正缺学徒的同行', '同行愿意试一试，你偶尔去问孩子学得如何。', { ties: 7, health: 4 }),
  ], { ages: [25, 66], when: { roles: ['匠人'], minStats: { learning: 45 } } }),
  scene('craft-first-order', '徒弟想独自接一单活', '你曾带的徒弟认得主顾，也终于做得了全套活，问你肯不肯借几件工具。', [
    choice('lend', '借他工具，帮他看最后一遍', '第一单顺利交付。他回来还工具时，也带回一笔请你帮忙的活。', { means: 9, ties: 10 }),
    choice('sell', '把旧工具便宜卖给他', '他从此有了自己的家当。你也得以换一件用得顺手的新工具。', { means: 8, learning: 5 }),
  ], { when: { roles: ['匠人'], after: { event: 'craft-apprentice', option: 'accept', wait: 2, within: 8 } } }),
  scene('craft-tool', '手上那件旧工具断了', '这是你最顺手的一件工具。修好便宜，换一件新的则得先拿出些积蓄。', [
    choice('repair', '试着照旧样修好', '修了两回，还是把最常用的一件东西留下了。', { health: -3, learning: 8 }),
    choice('buy', '换件新工具，趁早把活接起来', '花去一笔钱，新东西却让你少废了许多工。', { means: -8, health: 9 }),
  ], { ages: [17, 68], when: { roles: ['匠人'] } }),
  scene('craft-loom-shift', '布庄托你多赶两匹布', '布庄愿意加一点工钱，要求在下一次集日交货。家里也有几件拖着没做完的活。', [
    choice('take', '只多接自己赶得出来的一匹', '你晚歇了几天，最后准时把布交过去。', { means: 9, health: -6 }),
    choice('share', '叫上认识的织户，分着做', '两家约好各做一段。日后再有急活，布庄也来找你们商量。', { means: 5, ties: 10 }),
  ], { ages: [17, 58], when: { families: ['T25', 'T26', 'M25', 'M26'], roles: ['匠人'] } }),
  scene('craft-kiln', '等一窑陶器出炉', '头一窑日用器还没烧完，主顾已在等货。师傅劝你别抢时间，家里的米却快用完。', [
    choice('wait', '耐心等一窑烧稳', '你多费了一阵工夫，挑出来的成品大多能按约交付。', { means: 7, learning: 7, health: -3 }),
    choice('split', '先拿旧货补上急用的几件', '客人收下能用的旧货，余下那几件等下一趟来取。', { means: 4, ties: 8 }),
  ], { ages: [17, 59], when: { families: ['T21', 'T24', 'M22', 'M24'], roles: ['匠人'] } }),
  scene('daylabor-wages', '这一旬工钱没结全', '聘你做活的人说自己也在等回款，先给得出一半。同行问要不要一起去把数目记清。', [
    choice('record', '请同行作证，把欠款写明白', '晚些时候你收到一部分欠款，下一次上工前先谈好了条件。', { means: 6, learning: 5, ties: 5 }),
    choice('switch', '结掉到手的部分，找别家活', '换活花了几日。以后你多认得一处肯雇人的地方。', { means: -3, ties: 8 }),
  ], { ages: [17, 66], when: { roles: ['雇工', '乡里雇工'] } }),
  scene('daylabor-referral', '老同伴说有一处长活', '先前一起做过工的人问你肯不肯去一户做长活。工钱不高，至少能知道何时结算。', [
    choice('take', '先做一季，把日用稳住', '你每隔一段日子都能拿到工钱，家里不用总向人赊粮。', { means: 10, health: -5 }),
    choice('stay', '留在原处，做活时间自己定', '工钱有多有少，好在家里有事时腾得出手。', { health: 7, ties: 4 }),
  ], { ages: [19, 62], when: { roles: ['雇工', '乡里雇工'] } }),
]
