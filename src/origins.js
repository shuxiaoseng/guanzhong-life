import { originalHouseholdDetails } from './data/origin-households.js'
import { familyApprenticeships } from './data/origin-apprenticeships.js'
import { randomFor } from './event-chances.js'

const parents = { father: '父亲', mother: '母亲' }
const has = (object, key) => Object.prototype.hasOwnProperty.call(object, key)
const present = person => person?.status === 'alive' && !person.away

function person(label, details) {
  return { label, status: 'alive', known: true, away: false, ...details }
}

export function resolveOrigin(family, dynasty, period, seed) {
  const { originDetails, ...base } = family
  const details = originDetails ?? originalHouseholdDetails[family.id] ?? {}
  const variations = details.variations ?? []
  const variant = variations.length ? variations[Math.floor(randomFor(seed, `origin:variant:${family.id}`) * variations.length)] : undefined
  const people = {}
  for (const [key, label] of Object.entries(parents)) {
    const info = has(details, key) ? details[key] : {}
    if (info !== null) people[key] = person(label, { job: family[key], ...info })
  }
  for (const [key, info] of Object.entries(details.kin ?? {})) people[key] = person(info.label, info)
  const care = details.care ?? Object.keys(parents).filter(key => present(people[key]))
  const apprenticeships = familyApprenticeships[family.id]
  return { ...base, origin: {
    version: 1, dynasty, period,
    rank: details.rank ?? base.rank, home: details.home ?? base.place,
    people, care, lead: details.lead, narrative: details.narrative,
    title: variant?.title, opening: variant?.opening ?? details.narrative?.opening,
    ...(apprenticeships ? { apprenticeships: { father: apprenticeships[0], mother: apprenticeships[1] } } : {}),
  } }
}

export function originFromSave(snapshot, id, dynasty, period) {
  const origin = snapshot?.origin
  if (snapshot?.id !== id || origin?.version !== 1 || origin.dynasty !== dynasty || origin.period !== period) return undefined
  if (typeof snapshot.name !== 'string' || typeof snapshot.place !== 'string'
    || !snapshot.initial || !Array.isArray(snapshot.story) || !origin.people || !Array.isArray(origin.care)) return undefined
  return snapshot
}

export function currentOrigin(origin) {
  return origin ? { people: { ...origin.people }, care: origin.care } : null
}

export function livingParents(origin) {
  return Object.entries(parents).filter(([key]) => origin.people[key]?.known
    && origin.people[key].status === 'alive').map(([, label]) => label)
}

export function familyElders(origin) {
  return [...new Set([...origin.care, ...Object.keys(parents)])].flatMap(key => {
    const person = origin.people[key]
    return person?.known && person.status === 'alive' && key !== 'neighbor' ? [person.label] : []
  })
}

export function homeRelatives(origin) {
  return [...new Set([...Object.keys(parents), ...origin.care])].flatMap(key => {
    const person = origin.people[key]
    if (!person?.known || !present(person) || key === 'neighbor') return []
    const name = person.label
    return has(parents, key) ? [{ name, loseParent: name, completes: [`bereavement-${name}`] }]
      : [{ name, originChange: { [key]: { status: 'dead' } } }]
  })
}

export function updateOrigin(origin, option, age) {
  if (!origin || (!option.loseParent && !option.originChange)) return origin
  const people = { ...origin.people }
  const lost = Object.keys(parents).find(key => parents[key] === option.loseParent)
  if (lost && people[lost]) people[lost] = { ...people[lost], status: 'dead' }
  for (const [key, change] of Object.entries(option.originChange ?? {})) {
    if (people[key]) people[key] = { ...people[key], ...change }
  }
  let care = origin.care.filter(key => present(people[key]))
  if (!care.length && age < 16) {
    const relative = Object.keys(people).find(key => present(people[key]) && people[key].known)
    if (relative) care = [relative]
    else {
      people.neighbor = person('邻里', { job: '暂且收留你' })
      care = ['neighbor']
    }
  }
  return { people, care }
}

function description(person) {
  if (!person?.known) return '不详'
  const pieces = [person.job]
  if (person.former) pieces.push(`曾${person.former}`)
  if (person.status === 'dead') pieces.push('已故')
  else if (person.status === 'missing') pieces.push('下落不明')
  else if (person.away) pieces.push('在外')
  return pieces.filter(Boolean).join(' · ')
}

export function originPeople(family, current) {
  const origin = current ?? family.origin
  if (!origin) return Object.entries(parents).map(([key, label]) => [label, family[key]])
  return [
    ['生父', description(origin.people.father)],
    ['生母', description(origin.people.mother)],
    ...origin.care.filter(key => !has(parents, key) && origin.people[key]?.known)
      .map(key => [origin.people[key].label, description(origin.people[key])]),
  ]
}

export function originCareLabel(origin) {
  return origin?.care.map(key => origin.people[key]?.label).filter(Boolean).join('、') ?? ''
}
