export const choice = (id, title, outcome, effects = {}, extras = {}) => ({ id, title, outcome, effects, ...extras })
export const scene = (id, title, dilemma, options, extras = {}) => ({ id, title, dilemma, options, ...extras })
export const risk = (rules, kind, cause, injured, override) => ({
  cause, injured, ...(override ?? rules.outcomes[kind]), adjustment: rules.deathAdjustment,
})
