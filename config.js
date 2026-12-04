// Settings of the underground pipes viewer. Edit freely – no other file needs to change.
window.APP_CONFIG = {
  team: 'Alex West Survey Team',
  title: 'Alex West – Underground Pipes',
  subtitle: 'Preliminary – verify against the signed drawings · WGS 84 / UTM 35N · Z = level from sea level',
  ground: 1.00,                       // finished ground level (FGL)
  materials: { GRP: '#e67e22', HDPE: '#2962ff' },
  services: {
    'Sewage - grit removal to primary sedimentation': '#795548',
    'Primary effluent': '#ff9800',
    'Mixed liquor': '#9c27b0',
    'Final effluent': '#009688',
    'Sludge': '#5d4037',
    'Bypass - overflow': '#e91e63',
    'Effluent - outfall and pumping': '#03a9f4',
    'Service and fire water': '#d32f2f',
    'Unclassified': '#808080'
  },
  // from / to of every line (from the line list on the drawing)
  lines: {
    'UG-01': 'New grit removal tanks and fine screens → new primary sedimentation tanks',
    'UG-02': 'New primary sedimentation tanks → intermediate pump station',
    'UG-03': 'Existing primary sedimentation tank → intermediate pump station',
    'UG-04': 'Existing primary sedimentation tank → intermediate pump station',
    'UG-05': 'Intermediate pump station bypass → overflow bypass chamber (to UG-25)',
    'UG-06': 'Intermediate pump station bypass → overflow bypass chamber',
    'UG-07': 'Final tanks E, F, G, H → chlorine contact tank',
    'UG-07A': 'Final tanks E, F, G, H → chlorine contact tank',
    'UG-08': 'Distribution building → secondary distribution chamber, tanks I, J, K, L',
    'UG-09': 'Distribution building → secondary distribution chamber, tanks E, F, G, H',
    'UG-10': 'Distribution building → secondary distribution chamber, tanks A, B, C, D',
    'UG-11': 'Sludge, final tanks A, B, C, D, G, H → RAS/WAS pump station',
    'UG-11A': 'Sludge, final tanks → RAS/WAS pump station',
    'UG-11B': 'Sludge, final tanks → RAS/WAS pump station',
    'UG-12': 'Final tanks I, J, K, L → chlorine contact tank',
    'UG-12A': 'Final tanks I, J, K, L → chlorine contact tank',
    'UG-13': 'Sludge, final tanks I, J, K, L, E, F → RAS/WAS pump station',
    'UG-13A': 'Sludge, final tanks → RAS/WAS pump station',
    'UG-13B': 'Sludge, final tanks → RAS/WAS pump station',
    'UG-14E': 'Secondary distribution chamber → final tank E',
    'UG-14F': 'Secondary distribution chamber → final tank F',
    'UG-14G': 'Secondary distribution chamber → final tank G',
    'UG-14H': 'Secondary distribution chamber → final tank H',
    'UG-15': 'Final tanks A, B, C, D → chlorine contact tank',
    'UG-15A': 'Final tanks A, B, C, D → chlorine contact tank',
    'UG-16A': 'Secondary distribution chamber → final tank A',
    'UG-16B': 'Secondary distribution chamber → final tank B',
    'UG-16C': 'Secondary distribution chamber → final tank C',
    'UG-16D': 'Secondary distribution chamber → final tank D',
    'UG-17': 'Effluent overflow / bypass sump → outfall chamber at the lake',
    'UG-18': 'Effluent overflow / bypass sump → outfall chamber at the lake',
    'UG-19': 'Effluent sump → treated effluent pump',
    'UG-20': 'Effluent sump → treated effluent pump',
    'UG-21': 'Chlorine contact tank → fire / service / cold water feed tanks',
    'UG-22': 'Chlorine contact tank → fire / service / cold water feed tanks',
    'UG-23': 'RAS/WAS pump station → pre-dewatering building',
    'UG-24': 'Overflow from existing primary sedimentation → intermediate bypass chamber',
    'UG-25': 'Overflow bypass chamber → outfall chamber',
    'UG-26': 'Overflow bypass chamber → outfall chamber',
    'UG-27I': 'Secondary distribution chamber → final tank I',
    'UG-27J': 'Secondary distribution chamber → final tank J',
    'UG-27K': 'Secondary distribution chamber → final tank K',
    'UG-27L': 'Secondary distribution chamber → final tank L',
    'UG-28': 'Chlorine contact tank → service water channel',
    'UG-28A': 'Service water pumps at the chlorine contact tank',
  },
  // modelled buildings (files in buildings/)
  buildings: {
    aeration:  { color: '#aab4be', link: 'https://mod-giser.github.io/aeration-tank/' },
    thickener: { color: '#c9b79c', link: 'https://mod-giser.github.io/thickener-tank/' },
    distribution: { color: '#c9a227', link: 'https://mod-giser.github.io/aeration-tank/' }
  },
  // where pipes leave a modelled building (E, N, axis level of the pipe end). Edit / add lines freely.
  exitsText: 'Distribution building',
  exits: [
    { line: 'UG-08', size: 'DN2600', E: 774474.3, N: 3450615.4, Z: -1.33, to: 'secondary distribution chamber, tanks I, J, K, L' },
    { line: 'UG-09', size: 'DN2600', E: 774477.5, N: 3450609.8, Z: -1.33, to: 'secondary distribution chamber, tanks E, F, G, H' },
    { line: 'UG-10', size: 'DN2600', E: 774482.4, N: 3450602.6, Z: -1.36, to: 'secondary distribution chamber, tanks A, B, C, D' }
  ],
  // buildings that have no model yet: add / rename / delete lines here
  inProgressText: 'in progress',
  inProgress: [
    // name, E, N, radius (m) of the outline taken from the site plan
    { name: 'Final tank A', E: 774556, N: 3450528, r: 27.5 },
    { name: 'Final tank B', E: 774617, N: 3450563, r: 27.5 },
    { name: 'Final tank C', E: 774591, N: 3450467, r: 27.5 },
    { name: 'Final tank D', E: 774652, N: 3450503, r: 27.5 },
    { name: 'Final tank E', E: 774287, N: 3450519, r: 27.5 },
    { name: 'Final tank F', E: 774348, N: 3450554, r: 27.5 },
    { name: 'Final tank G', E: 774322, N: 3450458, r: 27.5 },
    { name: 'Final tank H', E: 774383, N: 3450493, r: 27.5 },
    { name: 'Final tank I', E: 774218, N: 3450641, r: 27.5 },
    { name: 'Final tank J', E: 774279, N: 3450675, r: 27.5 },
    { name: 'Final tank K', E: 774253, N: 3450580, r: 27.5 },
    { name: 'Final tank L', E: 774313, N: 3450614, r: 27.5 }
  ]
};
