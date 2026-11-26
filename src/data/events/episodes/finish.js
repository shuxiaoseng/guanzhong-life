import { choice } from '../choices.js'

export function finish(id, title, outcome, effects = {}, next = null) {
  return choice(id, title, outcome, effects, { episodeFinish: true, episodeNext: next })
}
