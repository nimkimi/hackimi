export interface City {
  name: string
  km: number
}

const list = new Intl.ListFormat('en-GB', { type: 'disjunction' })

export const citiesWithin = (km: number, cities: City[]) => cities.filter((city) => city.km <= km)

export function reachSentence(km: number, near: City[]) {
  const shows = near.length
    ? `a show in ${list.format(near.map((city) => city.name))} reaches you.`
    : 'none of these shows would reach you.'
  return `Within ${km} km of Bergen, ${shows}`
}
