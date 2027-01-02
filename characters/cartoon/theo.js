RIG.PEOPLE = RIG.PEOPLE || {};
RIG.PEOPLE.theo = { name: 'Theo', about: 'about 30, calm and friendly', build: { foot: .93, heads: 6.7, neck: .9, neckw: .9 }, skin: { c: '#F3BE93', d: '#C98A5F' }, hair: { style: 'swept', c: '#5A3A28', l: '#8A6145' }, face: { browa: -0.25, jaw: .98, len: .9, brow: .88, browy: .008, browc: '#3F2A1E', iris: ['#4A2C1C', '#6B4028'] },
  top: { kind: 'tee', c: '#4E8F86', fold: '#33695F' }, bottom: { kind: 'jeans', c: '#4A6592', dark: '#394F76', fold: '#2B3D60' }, shoes: { kind: 'trainer', c: '#F1EEE6', sole: '#FFFFFF', lace: '#8FB5AF', stripe: '#4E8F86' }, wrist: { kind: 'watch', c: '#3B2A22' },
  walk: { text: 'An easy, even walk; the arms swing loosely and he looks around.', speed: 1.3, style: 'normal' },
  stand: RIG.merge(RIG.POSES.standPocket, { head: { yaw: -6, tilt: 2 } }) };
