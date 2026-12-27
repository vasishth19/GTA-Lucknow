export const RANKS = [[0, 'Naya Mehmaan'], [600, 'Lakhnawi'], [1800, 'Ganjing Expert'], [3500, 'Sheher ka Ustaad'], [6000, 'Nawab']]
export const rankOf = (xp) => [...RANKS].reverse().find((r) => xp >= r[0])[1]
export const nextRank = (xp) => RANKS.find((r) => r[0] > xp)

// Hidden "Tehzeeb sikke", all on pavements or in open squares.
export const COINS = [
  [-60, 11], [60, -11], [170, 11], [260, -11], [-160, 11], [-330, 109], [-211, 180], [-119, 219],
  [-190, 252], [-343, 418], [-461, -70], [-475, 45], [-420, 66], [-340, -11], [-439, 180], [385, 112],
  [420, -196], [380, -46], [-20, -362], [220, -362], [-175, -22], [222, -24], [236, 250], [352, 250],
  [89, -300], [311, -300], [-89, 320], [200, 411],
]
export const PLACES_FOR_FARES = ['ganj', 'charbagh', 'busadda', 'chowk', 'aminabad', 'rumi', 'university', 'iet', 'ambedkar', 'riverfront', 'zoo', 'lulu', 'ekana', 'residency']
