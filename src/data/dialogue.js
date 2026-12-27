export const PHRASES = [
  ['Pehle aap!', 'After you'], ['Aadaab arz hai!', 'Respectful greeting'], ['Muskuraiye, aap Lucknow mein hain!', 'Smile, you are in Lucknow'],
  ['Kahaan jaoge, janab?', 'Where to, sir?'], ['Aaiye huzoor!', 'Welcome, please come'], ['Tashreef rakhiye!', 'Please have a seat'],
  ['Arre janaab, zara suniye!', 'Excuse me, please listen'], ['Kya khidmat karein aapki?', 'How may I help you?'], ['Hukum kijiye, huzoor!', 'Tell me what you need'],
  ['Bade nawab ban rahe ho!', 'Acting like a big nawab!'], ['Ama yaar!', 'Oh come on, friend!'], ['Amma, kya baat hai!', 'Wow, how lovely!'],
  ['Ka ho bhaiya?', "What's up, brother?"], ['Ka haal ba?', 'How are you?'], ['Kaahe pareshaan ho?', 'Why so worried?'],
  ['Zara aaram se, janaab!', 'Take it easy, sir'], ['Bhai, toota hai kya?', 'Got any change?'], ['Badi bakaiti karat ho!', "You're talking a lot of nonsense"],
  ['Kya bhaukaal hai!', 'What swagger!'], ['Chalo, thodi tafri maarte hain!', "Let's go hang out"], ['Aaj toh ganjing hogi!', "Today we stroll Hazratganj"],
  ['Bhai, chakallas mach gayi!', 'What a commotion!'], ['Khairiyat toh hai, janaab?', 'Everything alright, sir?'], ['Badi meherbani, huzoor!', 'Much obliged'],
  ['Pehle chai, phir baat!', 'Tea first, then talk'],
]
const P = (i) => PHRASES[i][0]

export const ROLE_LINES = {
  auto: [P(3), 'Charbagh? Alambagh? Baithiye!', 'Meter se chalenge, janab. Baithiye!', 'Auto chahiye?'],
  erickshaw: ['E-rickshaw! Das rupaye sawari!', 'Aaiye bhaiya, ek seat khaali hai!', P(12)],
  shop: [P(4), P(7), P(8), 'Aaiye huzoor, chikankari dekh lijiye!', P(5)],
  vendor: ['Garam samose le lo!', 'Ek kadak chai aur do samose laga doon?', P(24), 'Tunday ke kebab khaaye hain ki nahi?'],
  student: ['Bhai, chai peene chalein?', 'Bhai, aaj class hai ya bunk?', P(19), P(18), P(17), P(21)],
  passenger: ['Bhaiya, station ka rasta kidhar hai?', 'Platform number bataiye, janaab!', 'Gaadi late hai phir se.', P(16)],
  police: ['Zara aaram se, janaab!', 'Signal dekh ke chaliye!', 'Helmet kahaan hai, bhaiya?'],
  office: [P(10), 'Ama yaar, itna traffic kyun hai?', 'Aaj phir office late!'],
  tourist: ['Ek photo kheench dijiye, please!', P(11), 'Rumi Darwaza kitna sundar hai!'],
  local: [P(0), P(1), P(2), P(6), P(9), P(10), P(13), P(14), P(22), P(23)],
  conductor: ['Charbagh, Kaiserbagh! Aa jao!', 'Ticket le lo, ticket!', 'Aage badhte chaliye!'],
  delivery: ['Bhaiya, yeh gali kidhar padegi?', 'Order thanda ho raha hai!'],
  player_cricket: ['Arre catch pakdo!', 'Howzzat!', 'Ek run, bhaag!'],
}
export const DISTRICT_LINES = {
  hazratganj: ['Aaj toh ganjing hogi!', 'Aaiye janaab, chikankari dekh lijiye!'],
  charbagh: ['Platform number bataiye, janaab!', 'Coolie chahiye, sahab?'],
  alambagh: ['Kahaan jaoge bhaiya? Alambagh se Charbagh?', 'Kanpur wali bus kab aayegi?'],
  aminabad: ['Bhaiya, dekh toh lo! Daam theek laga denge!', 'Arey bhai, aage badho! Peechhe jam lag raha hai!'],
  oldcity: ['Tunday ke kebab khaaye hain ki nahi?', 'Imambara shaam ko aur khoobsurat lagta hai.'],
  university: ['Bhai, aaj class hai ya bunk?', 'Canteen chalein?'],
  kaiserbagh: ['Residency ki deewarein bahut kuch kehti hain.'],
  narhi: ['Zoo chalein? Bachche zid kar rahe hain.'],
  ekana: ['Aaj match hai, bheed rahegi!', 'Mall mein sale lagi hai, yaar.'],
  gomti: ['Riverfront pe hawa acchi hai aaj.', 'Park mein cricket khelne chalein?'],
}
export const TIME_LINES = {
  morning: ['Subah ki chai ho jaaye!', 'School ki bus nikal jaayegi!'],
  day: ['Uff, aaj garmi bahut hai.'],
  evening: ['Shaam-e-Awadh ka mazaa hi alag hai.'],
  night: ['Raat ho gayi, ghar chalein.', 'Kulfi khaoge?'],
  rain: ['Arre baarish! Chhata nikaalo!', 'Sadak pe paani bhar gaya.'],
}
export const period = (h) => (h >= 5 && h < 11 ? 'morning' : h < 17 && h >= 11 ? 'day' : h >= 17 && h < 21 ? 'evening' : 'night')
