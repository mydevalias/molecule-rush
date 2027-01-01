// Molecule Rush: the lessons. Each level teaches one idea, taken from the book "Everyday Chemistry".
//   idea     shown before the level: the concept, in plain words
//   how      what to do in this level
//   tip      the first hint shown in the arena
//   learned  shown when the level is finished: what it means, with a real-world example
//   goal     molecules to build, and how many of each
//   atoms    how many of each element float in the arena (kept topped up)
//   multi    true when atoms may hold on with more than one hand (double and triple bonds)
//   show     the molecule (or single atom) pictured for this level
globalThis.LEVELS = [
  {
    title: 'Atoms join up', show: 'H2',
    idea: 'Everything is made of atoms: you, the air, the stars. Atoms are far too small to see, and they rarely stay alone. When atoms join together, they make a molecule.',
    how: 'Drag one hydrogen atom, H, onto another and let go. Build 3 hydrogen molecules.',
    tip: 'Drag an H onto another H and let go.',
    learned: 'Two hydrogen atoms joined together make one hydrogen molecule, H₂. An atom is a single building block. A molecule is several of them joined.',
    goal: { H2: 3 }, atoms: { H: 6 },
  },
  {
    title: 'A formula is a recipe', show: 'H2O',
    idea: 'A chemical formula says which atoms are in a molecule, and how many. In H₂O, the small 2 means two hydrogen atoms and the O means one oxygen atom. A 1 is never written.',
    how: 'Hydrogen has one hand and oxygen has two. Fill both of oxygen’s hands to build 3 waters.',
    tip: 'Drag an H onto the red O.',
    learned: 'Hydrogen is a gas that explodes, and oxygen makes fires burn fiercely. Joined together they make water, which puts fires out. A compound can be completely unlike the elements it is made from.',
    goal: { H2O: 3 }, atoms: { H: 8, O: 3 },
  },
  {
    title: 'Hands are bonds', show: 'CH4',
    idea: 'The hands stand for bonds. An atom shares electrons with its neighbours until its outer shell is full. To get there, hydrogen makes 1 bond, oxygen 2, nitrogen 3 and carbon 4.',
    how: 'Build 2 ammonia and 2 methane. A molecule is finished when no hand is left empty.',
    tip: 'Blue N has three hands. Dark C has four.',
    learned: 'The number of hands decides the recipe. Carbon has four, so methane has to be CH₄, never CH₃ or CH₅. Methane is the gas in a gas cooker, and ammonia is made into fertiliser that helps feed the world.',
    goal: { NH3: 2, CH4: 2 }, atoms: { H: 10, N: 2, C: 2 },
  },
  {
    title: 'Full shells stay alone', show: 'He',
    idea: 'Helium’s outer shell is already full, so it has no hands and joins nothing. It belongs to the noble gases, a family of elements that hardly react with anything.',
    how: 'Build 2 waters and 2 methane. Try joining something to the pale blue helium, He, and see what happens.',
    tip: 'Helium, He, has no hands. Try joining it.',
    learned: 'Helium fills party balloons because it is light and will not burn. Neon, another noble gas, glows in shop signs. A full outer shell is settled and stable, so there is nothing to gain by joining.',
    goal: { H2O: 2, CH4: 2 }, atoms: { H: 8, O: 2, C: 2, He: 3 },
  },
  {
    title: 'Double bonds', show: 'CO2', multi: true,
    idea: 'Two atoms can hold each other with more than one hand. Each pair of hands is a pair of shared electrons. Sharing two pairs makes a double bond.',
    how: 'Join two O atoms, then tap one of them to add a second hand. Build 2 oxygen and 2 carbon dioxide.',
    tip: 'Join two O atoms, then tap one of them.',
    learned: 'O₂ is the oxygen in the air you breathe. In carbon dioxide, O=C=O, carbon uses all four of its hands in two double bonds. You breathe carbon dioxide out, and it makes the bubbles in fizzy drinks.',
    goal: { O2: 2, CO2: 2 }, atoms: { O: 6, C: 2 },
  },
  {
    title: 'Triple bonds', show: 'N2', multi: true,
    idea: 'Nitrogen needs three bonds. Two nitrogen atoms can share three pairs of electrons with each other. That is a triple bond, one of the strongest bonds there is.',
    how: 'Join two N atoms, then tap one of them twice. Build 3 nitrogen molecules.',
    tip: 'Join two N atoms, then tap one of them twice.',
    learned: 'Nitrogen makes up about 78% of the air. Its triple bond is so hard to break that nitrogen hardly reacts, so you breathe it in and out all day and it does nothing to you.',
    goal: { N2: 3 }, atoms: { N: 6 },
  },
];
