// pos = where the model stands, spot = where a visitor / mission marker stands.
export const LANDMARKS = [
  { id: 'rumi', name: 'Rumi Darwaza', pos: [-450, -40], spot: [-439, -20] },
  { id: 'bara', name: 'Bara Imambara', pos: [-525, -95], spot: [-489, -95] },
  { id: 'maze', name: 'Bhool Bhulaiya (game maze)', pos: [-520, -35], spot: [-491, -35] },
  { id: 'chhota', name: 'Chhota Imambara', pos: [-495, 45], spot: [-468, 45] },
  { id: 'clock', name: 'Husainabad Clock Tower', pos: [-418, 45], spot: [-430, 58] },
  { id: 'chowk', name: 'Chowk Market', pos: [-340, 0], spot: [-340, 10] },
  { id: 'aminabad', name: 'Aminabad', pos: [-245, 90], spot: [-219, 90] },
  { id: 'ganj', name: 'Hazratganj', pos: [0, 0], spot: [0, 10] },
  { id: 'charbagh', name: 'Charbagh Railway Station', pos: [-165, 285], spot: [-165, 241] },
  { id: 'busadda', name: 'Alambagh Bus Terminal', pos: [-345, 440], spot: [-345, 411] },
  { id: 'ambedkar', name: 'Ambedkar Memorial', pos: [385, 60], spot: [385, 108] },
  { id: 'riverfront', name: 'Gomti Riverfront', pos: [385, -205], spot: [385, -205] },
  { id: 'park', name: 'Janeshwar Mishra Park', pos: [380, -75], spot: [380, -40] },
  { id: 'university', name: 'University of Lucknow', pos: [0, -390], spot: [0, -352] },
  { id: 'iet', name: 'IET Lucknow', pos: [200, -400], spot: [200, -352] },
  { id: 'residency', name: 'The British Residency', pos: [-175, -82], spot: [-175, -24] },
  { id: 'zoo', name: 'Lucknow Zoo', pos: [200, -82], spot: [200, -24] },
  { id: 'lulu', name: 'Lulu Mall', pos: [200, 322], spot: [200, 250] },
  { id: 'ekana', name: 'Ekana Stadium', pos: [380, 318], spot: [380, 250] },
]
export const byId = Object.fromEntries(LANDMARKS.map((l) => [l.id, l]))
