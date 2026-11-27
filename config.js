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
  // modelled buildings (files in buildings/)
  buildings: {
    aeration:  { color: '#aab4be', link: 'https://mod-giser.github.io/aeration-tank/' },
    thickener: { color: '#c9b79c', link: 'https://mod-giser.github.io/thickener-tank/' }
  },
  // buildings that have no model yet: add / rename / delete lines here
  inProgressText: 'in progress',
  inProgress: [
    // name, E, N, radius (m) of the outline taken from the site plan
    ...[[774218,3450641],[774253,3450580],[774279,3450675],[774313,3450614],[774287,3450519],[774322,3450458],
        [774348,3450554],[774383,3450493],[774556,3450528],[774591,3450467],[774617,3450563],[774652,3450503]]
      .map(p => ({ name: 'Final sedimentation tank', E: p[0], N: p[1], r: 27.5 }))
  ]
};
