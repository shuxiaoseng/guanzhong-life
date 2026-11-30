export const farmer = {
  id: 'farmer', startable: true, label: '农户', tags: ['farm', 'land'],
  dailyEvents: ['farmer-seed-select', 'farmer-ox-loan', 'farmer-irrigation', 'farmer-storage', 'farmer-land-tax', 'farmer-rent', 'common-market-day', 'common-rain'],
  objects: ['field', 'home'],
}
