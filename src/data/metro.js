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
// Stations that have a playable entrance in this version.
export const PLAYABLE = [
  { name: 'Alambagh', door: [-270, 414] },
  { name: 'Alambagh ISBT', door: [-312, 414] },
  { name: 'Charbagh', door: [-214, 250] },
  { name: 'Hazratganj', door: [-78, 14] },
  { name: 'Vishwavidyalaya', door: [-78, -354] },
]
