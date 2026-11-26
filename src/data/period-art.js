import { calendarTitle } from './calendar.js'

export const transitionArt = {
  wuzhou: '/art/wuzhou.webp',
  five: '/art/five-dynasties.webp',
  song: '/art/early-song.webp',
  nanming: '/art/southern-ming.webp',
  qing: '/art/early-qing.webp',
}

export function bannerAt(campaign, state, period) {
  const title = calendarTitle(campaign.id, campaign.dynasty, state.year ?? 0, period)
  const transition = {
    '唐与武周': transitionArt.wuzhou,
    '武周': transitionArt.wuzhou,
    '唐末五代': transitionArt.five,
    '五代十国': transitionArt.five,
    '宋初': transitionArt.song,
    '南明': transitionArt.nanming,
    '明清易代': state.place === '北方' ? transitionArt.qing : transitionArt.nanming,
    '清初': transitionArt.qing,
  }[title]
  return { title, art: transition ?? campaign.art, position: transition ? 'center 50%' : campaign.artPosition }
}
