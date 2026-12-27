import { LANDMARKS } from './landmarks.js'
import { nearestRoadPoint } from './map.js'
const EXTRA = `gpo,GPO Clock Tower,20,14,Postcard,20
sahara,Sahara Ganj Mall,60,-30,T-shirt,399
vidhan,Vidhan Sabha,-100,45,Guide book,80
kgmu,KGMU Hospital,-240,-120,First-aid kit,150
daliganj,Daliganj Bridge,-230,-210,Roasted bhutta,30
hanuman,Hanuman Setu Mandir,100,-200,Prasad,50
aliganj,Aliganj Hanuman Mandir,100,-430,Laddoo,120
kapoorthala,Kapoorthala Market,-40,-345,Notebook,40
indira,Indira Nagar Bhootnath,300,-335,Kurta,350
polytechnic,Polytechnic Chauraha,455,-300,Kulhad chai,20
phoenix,Phoenix Palassio,455,370,Sneakers,1200
sgpgi,SGPGI,100,395,Fruit basket,100
amausi,Lucknow Airport,-440,395,Airport coffee,150
singar,Singar Nagar,-300,340,Bangles,60
krishna,Krishna Nagar Market,-390,375,Slippers,150
naka,Naka Hindola,-190,200,Phone charger,250
kaisarbagh,Kaiserbagh Bus Stand,-150,-10,Bus ticket,40
begum,Begum Hazrat Mahal Park,-60,-50,Peanuts,20
shahnajaf,Shah Najaf Imambara,70,-110,Itr perfume,200
sikandar,Sikandar Bagh,130,-130,Plant sapling,60
nbri,Botanical Garden,145,-60,Garden ticket,30
jama,Jama Masjid,-545,40,Sheermal,40
tunday,Tunday Kababi Chowk,-300,-12,Tunday kebab,120
prakash,Prakash Kulfi,-245,105,Kulfi,60
royal,Royal Cafe Ganj,-30,-12,Basket chaat,150
sharma,Sharma ji ki Chai,45,12,Bun makkhan chai,50
idris,Idris Biryani,-448,-130,Biryani,180
yahiyaganj,Yahiyaganj Bazaar,-330,60,Brass lota,220
dilkusha,Dilkusha Kothi,180,100,Souvenir,100
martiniere,La Martiniere College,135,45,Pencil box,70
marine,Marine Drive Gomti Nagar,310,-190,Ice cream,50`.split('\n').map((r) => {
  const [id, name, x, z, item, price] = r.split(',')
  const p = nearestRoadPoint(+x, +z)
  const side = p.road.axis === 'x' ? [p.x, p.road.c - 10] : [p.road.c + 10, p.z]
  return { id, name, spot: [p.x, p.z], sign: side, item, price: +price }
})
const SELL = { zoo: ['Zoo ticket', 80], chowk: ['Chikankari kurta', 450], aminabad: ['Chikankari dupatta', 300], lulu: ['Shopping bag', 500], ekana: ['Match ticket', 300], charbagh: ['Platform ticket', 10] }
export const PLACES = [...LANDMARKS.map((l) => { const [item, price] = SELL[l.id] || ['Souvenir', 50]; return { ...l, item, price } }), ...EXTRA]
export const placeNear = (x, z) => PLACES.find((p) => Math.hypot(p.spot[0] - x, p.spot[1] - z) < 12)
