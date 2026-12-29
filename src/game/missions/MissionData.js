import { byId } from '../../data/landmarks.js'
import { PLACES } from '../../data/places.js'
const at = (id, label) => ({ pos: byId[id].spot, label: label || `Reach ${byId[id].name}` })

const shop = (id) => { const p = PLACES.find((x) => x.id === id); return { pos: p.spot, buy: p.item, label: `Go to ${p.name}, press B and buy ${p.item}` } }

// helicopter steps: hover low to catch something, or fire at a target
const air = (id, verb, fire) => { const p = PLACES.find((x) => x.id === id); return { pos: p.spot, label: `${verb} at ${p.name}`, ...(fire ? { fire: true } : { heli: true }) } }

export const MISSIONS = [
  { id: 'patang', title: 'Patang Pakad (Helicopter)', giver: 'Chhotu', brief: 'Take the airport helicopter. Fly low and catch three runaway kites.', reward: 1500, anyOrder: true, steps: [air('charbagh', 'Fly low to catch the kite'), air('rumi', 'Fly low to catch the kite'), air('ekana', 'Fly low to catch the kite')] },
  { id: 'gubbara', title: 'Gubbara Nishana (Helicopter)', giver: 'Mela wale chacha', brief: 'Fire at the target balloons from your helicopter with K.', reward: 1800, anyOrder: true, steps: [air('gpo', 'Fire at the balloon', true), air('lulu', 'Fire at the balloon', true), air('phoenix', 'Fire at the balloon', true)] },
  { id: 'rescue', title: 'Hawai Ambulance (Helicopter)', giver: 'Doctor sahiba', brief: 'Pick up a patient and fly them to hospital.', reward: 2000, steps: [air('aminabad', 'Hover low to pick up the patient'), air('sgpgi', 'Fly the patient down')] },
  { id: 'nawabi', title: 'Nawabi Virasat', giver: 'Guide', brief: 'Collect souvenirs from old Lucknow.', reward: 900, anyOrder: true, steps: [shop('satkhanda'), shop('picturegallery'), shop('shahibaoli')] },
  { id: 'mallhop', title: 'Gomti Nagar Mall Hop', giver: 'Dost', brief: 'Shop across three malls.', reward: 1200, steps: [shop('funrepublicmall'), shop('wavemall'), shop('singaporemall')] },
  { id: 'campus', title: 'Campus Ka Chakkar', giver: 'Senior', brief: 'Run errands between campuses.', reward: 800, steps: [shop('iimlucknow'), shop('integraluniversity')] },
  { id: 'mandir', title: 'Teerth Yatra', giver: 'Nani', brief: 'Visit three holy places.', reward: 1000, steps: [shop('mankameshwarmandir'), shop('chandrikadevimandir'), shop('iskcontemple')] },
  { id: 'zoovisit', title: 'Chidiyaghar ki Sair', giver: 'Bachche', brief: 'Visit the zoo and buy a ticket.', reward: 400, steps: [shop('zoo')] },
  { id: 'dawat', title: 'Lakhnawi Dawat', giver: 'Ammi', brief: 'Bring kebab, then kulfi.', reward: 700, steps: [shop('tunday'), shop('prakash')] },
  { id: 'shaadi', title: 'Shaadi ki Shopping', giver: 'Khala', brief: 'Buy a kurta, bangles and itr.', reward: 1500, anyOrder: true, steps: [shop('chowk'), shop('singar'), shop('shahnajaf')] },
  { id: 'darshan', title: 'Mandir Darshan', giver: 'Dadi', brief: 'Collect prasad and laddoo.', reward: 600, steps: [shop('hanuman'), shop('aliganj')] },
  { id: 'train', title: 'Train Chhoot Jaayegi!', giver: 'A worried passenger', brief: 'Get your passenger to Charbagh before the train leaves.', time: 100, reward: 500, steps: [at('charbagh')] },
  { id: 'fare', title: 'Ganj se Alambagh', giver: 'Auto stand', brief: 'Pick up a passenger in Hazratganj and drop them at Alambagh. You need a vehicle.', reward: 600, vehicle: true, steps: [at('ganj', 'Pick up the passenger in Hazratganj'), at('busadda', 'Drop the passenger at Alambagh Bus Terminal')] },
  { id: 'aminabad', title: 'Aminabad ki Bheed', giver: 'A shopkeeper', brief: 'Weave through Aminabad and hand over three parcels.', time: 150, reward: 450, steps: [{ pos: [-219, 40], label: 'Parcel 1: north end of Aminabad' }, { pos: [-219, 160], label: 'Parcel 2: south end of Aminabad' }, { pos: [-290, 110], label: 'Parcel 3: Aminabad Road' }] },
  { id: 'delivery', title: 'Chowk ke Kebab', giver: 'Kebab shop', brief: 'Collect the order at Chowk and deliver it hot to Gomti Nagar.', time: 170, reward: 800, steps: [at('chowk', 'Collect the order at Chowk'), { pos: [449, -60], label: 'Deliver to Gomti Nagar' }] },
  { id: 'lost', title: 'Khoya Hua Batua', giver: 'A tourist', brief: 'A wallet was lost inside the Bhool Bhulaiya (fictional game maze). Find it.', reward: 550, steps: [at('maze', 'Go to the maze entrance'), { pos: [-531, -27], label: 'Find the wallet inside the maze' }, at('maze', 'Return to the entrance')] },
  { id: 'iet', title: 'Fest at IET', giver: 'A student', brief: 'Reach IET Lucknow before the campus event starts.', time: 130, reward: 500, steps: [at('iet')] },
  { id: 'explore', title: 'Lucknow Darshan', giver: 'Tourist office', brief: 'Visit six landmarks in any order.', reward: 1200, anyOrder: true, steps: [at('rumi'), at('clock'), at('ganj'), at('ambedkar'), at('riverfront'), at('university')] },
  { id: 'match', title: 'Match Day at Ekana', giver: 'A cricket fan', brief: 'The toss is soon. Reach Ekana Stadium from wherever you are.', time: 140, reward: 700, steps: [at('ekana')] },
  { id: 'weekend', title: 'Weekend Shopping', giver: 'A family', brief: 'Take the family to the zoo, then to Lulu Mall.', reward: 750, vehicle: true, steps: [at('zoo', 'Drive to Lucknow Zoo'), at('lulu', 'Drop the family at Lulu Mall')] },
  { id: 'rules', title: 'Zimmedar Shehri', giver: 'Traffic police', brief: 'Drive to Gomti Nagar. No red-light jumping, stay under 55 km/h. Three violations and you fail.', reward: 900, vehicle: true, rules: true, steps: [{ pos: [96, 6], label: 'Drive to Ashok Marg crossing' }, { pos: [296, 6], label: 'Continue to Gomti Nagar Link' }, at('ambedkar', 'Finish at Ambedkar Memorial')] },
]
