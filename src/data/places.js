import { LANDMARKS } from './landmarks.js'
import { nearestRoadPoint } from './map.js'
const EXTRA = `lucknowjunction,Lucknow Junction,-55,241,Platform ticket,10
aishbaghjunction,Aishbagh Junction,-300,180,Platform ticket,10
satkhanda,Satkhanda,-470,40,Lassi,40
picturegallery,Picture Gallery,-450,30,Samosa,15
shahibaoli,Shahi Baoli,-470,-70,Souvenir,100
teelewalimasjid,Teele Wali Masjid,-500,-90,Kulfi,60
kudiaghat,Kudia Ghat,-430,-190,Chai,15
goldarwaza,Gol Darwaza,-390,30,Kurta,350
akbarigate,Akbari Gate,-360,60,Book,120
nakkhasmarket,Nakkhas Market,-320,100,Jalebi,50
musabagh,Musa Bagh,-550,-140,Lassi,40
motimahal,Moti Mahal,70,-140,Samosa,15
chattarmanzil,Chattar Manzil,20,-130,Souvenir,100
safedbaradari,Safed Baradari,-90,-30,Kulfi,60
statemuseum,State Museum,160,-70,Chai,15
bhatkhandeuniversity,Bhatkhande University,-110,-40,Kurta,350
ravindralaya,Ravindralaya,-200,220,Book,120
planetarium,Planetarium,-40,-80,Jalebi,50
sciencecity,Science City,70,-400,Lassi,40
kukrailforest,Kukrail Forest,230,-460,Samosa,15
ecopark,Eco Park,-250,330,Souvenir,100
lohiapark,Lohia Park,330,-120,Kulfi,60
gomtinagarstation,Gomti Nagar Station,520,-90,Chai,15
indirapratishthan,Indira Pratishthan,420,-60,Kurta,350
highcourt,High Court,450,60,Book,120
funrepublicmall,Fun Republic Mall,300,-90,Jalebi,50
wavemall,Wave Mall,350,-150,Lassi,40
singaporemall,Singapore Mall,480,-20,Samosa,15
phoenixunitedmall,Phoenix United Mall,-280,320,Souvenir,100
patrakarpuram,Patrakar Puram,380,-130,Kulfi,60
mankameshwarmandir,Mankameshwar Mandir,-130,-250,Chai,15
chandrikadevimandir,Chandrika Devi Mandir,-540,-440,Kurta,350
iskcontemple,ISKCON Temple,250,420,Book,120
stjosephcathedral,St Joseph Cathedral,40,40,Jalebi,50
nakagurudwara,Naka Gurudwara,-170,215,Lassi,40
alambaghkothi,Alambagh Kothi,-330,300,Samosa,15
bijlipasiqila,Bijli Pasi Qila,-200,440,Souvenir,100
smritiupvan,Smriti Upvan,-230,380,Kulfi,60
lohiahospital,Lohia Hospital,400,-40,Chai,15
iimlucknow,IIM Lucknow,-500,-470,Kurta,350
ambedkaruniversity,Ambedkar University,-90,460,Book,120
integraluniversity,Integral University,120,-470,Jalebi,50
amityuniversity,Amity University,540,160,Lassi,40
nishatganjmarket,Nishatganj Market,60,-300,Samosa,15
butlerpalace,Butler Palace,160,-20,Souvenir,100
vikasnagarmarket,Vikas Nagar Market,120,-380,Kulfi,60
rajajipuram,Rajajipuram,-520,220,Chai,15
aishbagheidgah,Aishbagh Eidgah,-260,140,Kurta,350
ghantagharpark,Ghanta Ghar Park,-430,10,Book,120
lalbaradari,Lal Baradari,-30,-150,Jalebi,50
mahanagarmarket,Mahanagar Market,110,-330,Lassi,40
telibaghmarket,Telibagh Market,60,450,Samosa,15
gpo,GPO Clock Tower,20,14,Postcard,20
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
export const COUNTERS = [['Jeans', 899], ['Sneakers', 1200], ['Perfume', 500], ['Phone cover', 200], ['Popcorn', 120], ['Cold coffee', 90]]
  .map(([item, price], i) => ({ item, price, at: [2500 + (i % 2 ? 10 : -10), 2490 + Math.floor(i / 2) * 9] }))
export const kindOf = (p) => (/charbagh railway|gomti nagar station|junction/i.test(p.name) ? 'rail' : /mall|phoenix/i.test(p.name) ? 'mall' : /university|college|iim|iet|martiniere/i.test(p.name) ? 'college' : null)
export const LABELS = { rail: ['Platform ticket', 'Station chai', 'Magazine', 'Water bottle', 'Poori sabzi', 'Luggage tag'], mall: ['Jeans', 'Sneakers', 'Perfume', 'Phone cover', 'Popcorn', 'Cold coffee'], college: ['Library book', 'Canteen samosa', 'ID card', 'Lab coat', 'Notes photocopy', 'Canteen chai'] }
export const placeNear = (x, z) => x > 2000 ? COUNTERS.map((c) => ({ ...c, name: `${c.item} store`, spot: c.at })).find((c) => Math.hypot(c.at[0] - x, c.at[1] - z) < 4) : PLACES.find((p) => Math.hypot(p.spot[0] - x, p.spot[1] - z) < 12)
