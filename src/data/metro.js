// Operational Red Line (north-south), 21 stations, listed from the airport.
export const RED_LINE = [
  'CCS International Airport', 'Amausi', 'Transport Nagar', 'Krishna Nagar', 'Singar Nagar', 'Alambagh',
  'Alambagh ISBT', 'Mawaiya', 'Durgapuri', 'Charbagh', 'Hussain Ganj', 'Sachivalaya', 'Hazratganj',
  'KD Singh Babu Stadium', 'Vishwavidyalaya', 'IT College', 'Badshahnagar', 'Lekhraj Market',
  'Bhootnath Market', 'Indira Nagar', 'Munshi Pulia',
]
export const HINDI = {
  Alambagh: 'आलमबाग़', 'Alambagh ISBT': 'आलमबाग़ बस स्टेशन', Charbagh: 'चारबाग़', Hazratganj: 'हज़रतगंज', Vishwavidyalaya: 'विश्वविद्यालय',
}
const DOORS = {
  'CCS International Airport': [-470, 410], Amausi: [-430, 370], 'Transport Nagar': [-390, 345], 'Krishna Nagar': [-365, 370], 'Singar Nagar': [-318, 345],
  Mawaiya: [-245, 340], Durgapuri: [-228, 300], 'Hussain Ganj': [-140, 120], Sachivalaya: [-105, 60], 'KD Singh Babu Stadium': [-70, -70],
  'IT College': [20, -340], Badshahnagar: [150, -340], 'Lekhraj Market': [220, -335], 'Bhootnath Market': [285, -320], 'Indira Nagar': [350, -325], 'Munshi Pulia': [420, -345],
}
export const PLAYABLE = [
  ...Object.entries(DOORS).map(([name, door]) => ({ name, door })),
  { name: 'Alambagh', door: [-270, 414] },
  { name: 'Alambagh ISBT', door: [-312, 414] },
  { name: 'Charbagh', door: [-214, 250] },
  { name: 'Hazratganj', door: [-78, 14] },
  { name: 'Vishwavidyalaya', door: [-78, -354] },
]
