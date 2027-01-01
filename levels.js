// Molecule Rush: the lessons. Each level teaches one idea, taken from the book "Everyday Chemistry".
//   idea     shown before the level: the concept, in plain words
//   how      what to do in this level
//   tip      the first hint shown in the arena
//   learned  shown when the level is finished: what it means, with a real-world example
//   goal     molecules to build, and how many of each
//   atoms    how many of each element float in the arena (kept topped up)
//   multi    true when atoms may hold on with more than one hand (double and triple bonds)
//   show     the molecule (or single atom) pictured for this level
//   part     the group of levels it belongs to, shown as a heading on the level list
//   reaction { from, to }: instead of goal and atoms, start with whole molecules and rebuild the same atoms
//   tools    tools the player can use in this level, such as 'spark' (see TOOLS in game.js)
globalThis.LEVELS = [
  {
    part: 'Atoms and bonds', title: 'Atoms join up', show: 'H2',
    idea: 'Everything is made of atoms: you, the air, the stars. Atoms are far too small to see, and they rarely stay alone. When atoms join together, they make a molecule.',
    how: 'Drag one hydrogen atom, H, onto another and let go. Build 3 hydrogen molecules.',
    tip: 'Drag an H onto another H and let go.',
    learned: 'Two hydrogen atoms joined together make one hydrogen molecule, H₂. An atom is a single building block. A molecule is several of them joined.',
    goal: { H2: 3 }, atoms: { H: 6 },
  },
  {
    part: 'Atoms and bonds', title: 'A formula is a recipe', show: 'H2O',
    idea: 'A chemical formula says which atoms are in a molecule, and how many. In H₂O, the small 2 means two hydrogen atoms and the O means one oxygen atom. A 1 is never written.',
    how: 'Hydrogen has one hand and oxygen has two. Fill both of oxygen’s hands to build 3 waters.',
    tip: 'Drag an H onto the red O.',
    learned: 'Hydrogen is a gas that explodes, and oxygen makes fires burn fiercely. Joined together they make water, which puts fires out. A compound can be completely unlike the elements it is made from.',
    goal: { H2O: 3 }, atoms: { H: 8, O: 3 },
  },
  {
    part: 'Atoms and bonds', title: 'Hands are bonds', show: 'CH4',
    idea: 'The hands stand for bonds. An atom shares electrons with its neighbours until its outer shell is full. To get there, hydrogen makes 1 bond, oxygen 2, nitrogen 3 and carbon 4.',
    how: 'Build 2 ammonia and 2 methane. A molecule is finished when no hand is left empty.',
    tip: 'Blue N has three hands. Dark C has four.',
    learned: 'The number of hands decides the recipe. Carbon has four, so methane has to be CH₄, never CH₃ or CH₅. Methane is the gas in a gas cooker, and ammonia is made into fertiliser that helps feed the world.',
    goal: { NH3: 2, CH4: 2 }, atoms: { H: 10, N: 2, C: 2 },
  },
  {
    part: 'Atoms and bonds', title: 'Full shells stay alone', show: 'He',
    idea: 'Helium’s outer shell is already full, so it has no hands and joins nothing. It belongs to the noble gases, a family of elements that hardly react with anything.',
    how: 'Build 2 waters and 2 methane. Try joining something to the pale blue helium, He, and see what happens.',
    tip: 'Helium, He, has no hands. Try joining it.',
    learned: 'Helium fills party balloons because it is light and will not burn. Neon, another noble gas, glows in shop signs. A full outer shell is settled and stable, so there is nothing to gain by joining.',
    goal: { H2O: 2, CH4: 2 }, atoms: { H: 8, O: 2, C: 2, He: 3 },
  },
  {
    part: 'Atoms and bonds', title: 'Double bonds', show: 'CO2', multi: true,
    idea: 'Two atoms can hold each other with more than one hand. Each pair of hands is a pair of shared electrons. Sharing two pairs makes a double bond.',
    how: 'Join two O atoms, then tap one of them to add a second hand. Build 2 oxygen and 2 carbon dioxide.',
    tip: 'Join two O atoms, then tap one of them.',
    learned: 'O₂ is the oxygen in the air you breathe. In carbon dioxide, O=C=O, carbon uses all four of its hands in two double bonds. You breathe carbon dioxide out, and it makes the bubbles in fizzy drinks.',
    goal: { O2: 2, CO2: 2 }, atoms: { O: 6, C: 2 },
  },
  {
    part: 'Atoms and bonds', title: 'Triple bonds', show: 'N2', multi: true,
    idea: 'Nitrogen needs three bonds. Two nitrogen atoms can share three pairs of electrons with each other. That is a triple bond, one of the strongest bonds there is.',
    how: 'Join two N atoms, then tap one of them twice. Build 3 nitrogen molecules.',
    tip: 'Join two N atoms, then tap one of them twice.',
    learned: 'Nitrogen makes up about 78% of the air. Its triple bond is so hard to break that nitrogen hardly reacts, so you breathe it in and out all day and it does nothing to you.',
    goal: { N2: 3 }, atoms: { N: 6 },
  },
  {
    part: 'Carbon, the backbone of life', title: 'Carbon chains', show: 'C3H8',
    idea: 'Carbon can join to other carbon atoms, in chains that can be thousands of atoms long. Few other elements can do this. Each carbon in a chain still has hands to spare for other atoms.',
    how: 'Join the carbons into a chain first, then fill every free hand with hydrogen. Build 2 ethane and 1 propane.',
    tip: 'Join two C atoms first, then add the H atoms.',
    learned: 'Molecules of only carbon and hydrogen are called hydrocarbons, and they are our fuels. One carbon is methane (natural gas), three is propane (barbecue gas), four is butane (lighters), and about eight is petrol. A plastic carrier bag is a chain thousands of carbons long.',
    goal: { C2H6: 2, C3H8: 1 }, atoms: { C: 3, H: 10 },
  },
  {
    part: 'Carbon, the backbone of life', title: 'Same atoms, new shape', show: 'CH3OCH3',
    idea: 'A formula lists the atoms, but not how they are joined. The same atoms can be joined in different orders, and each order is a different substance.',
    how: 'Both cards are C₂H₆O. Look closely at where the O sits, and build 1 of each.',
    tip: 'Look at the cards: where does the O sit in each?',
    learned: 'Both are C₂H₆O. Ethanol is a liquid that boils at 78 °C. Dimethyl ether is a gas that boils at −24 °C. Same atoms, different arrangement, different substance. Chemists call these isomers.',
    goal: { C2H6O: 1, CH3OCH3: 1 }, atoms: { C: 3, H: 9, O: 2 },
  },
  {
    part: 'Carbon, the backbone of life', title: 'Carbon doubles up', show: 'C2H4', multi: true,
    idea: 'Carbon can also make double and triple bonds with other carbon atoms. Each extra bond between the carbons uses up hands that would otherwise hold hydrogen.',
    how: 'Join two C atoms and tap to add hands between them. Build 1 ethylene and 1 acetylene.',
    tip: 'Join two C atoms, then tap one of them to add a hand.',
    learned: 'Ethylene is the gas that ripens fruit: a ripe banana in a bag makes the others ripen faster. Joined into very long chains, ethylene becomes polythene, the plastic of carrier bags. Acetylene burns hot enough to weld steel.',
    goal: { C2H4: 1, C2H2: 1 }, atoms: { C: 4, H: 6 },
  },
  {
    part: 'Carbon, the backbone of life', title: 'Molecules of life', show: 'CH4N2O', multi: true,
    idea: 'Living things are built mostly from carbon, hydrogen, oxygen and nitrogen. Carbon is the backbone: it bonds to all the others in endless ways. Sugars, fats, proteins and DNA are all built like this, only much bigger.',
    how: 'Build 1 urea and 1 acetic acid. Both have a C=O double bond, so look at the cards carefully.',
    tip: 'Start with the C=O double bond in each.',
    learned: 'Your body makes urea to get rid of spare nitrogen. In 1828 Friedrich Wöhler made urea in a laboratory, from chemicals that had never been alive. It showed that the molecules of life follow the same rules as everything else. Acetic acid gives vinegar its sour taste.',
    goal: { CH4N2O: 1, C2H4O2: 1 }, atoms: { C: 3, H: 8, N: 2, O: 3 },
  },
  {
    part: 'Reactions', title: 'Atoms are rearranged', show: 'H2O', multi: true,
    idea: 'In a chemical reaction, bonds break and new bonds form. The atoms leave their old partners and join new ones. Atoms are never created or destroyed, only rearranged.',
    how: 'You have 2 hydrogen molecules and 1 oxygen molecule, and no other atoms. Drag the spark onto each bond to break it, then rebuild the same atoms into 2 waters.',
    tip: 'Drag the spark onto a bond, the arms between two atoms.',
    learned: '2 H₂ + O₂ → 2 H₂O. Four hydrogen atoms and two oxygen atoms before, and the same after. In real life a spark breaks only a few molecules. Their loose atoms steal partners from other molecules, which frees more atoms, over and over: a chain reaction. That is why hydrogen and oxygen explode instead of burning gently. It is also the reaction that powered the main engines of the Space Shuttle.',
    reaction: { from: { H2: 2, O2: 1 }, to: { H2O: 2 } }, tools: ['spark'],
  },
  {
    part: 'Reactions', title: 'Where the heat comes from', show: 'CO2', multi: true,
    idea: 'Breaking a bond always takes energy, and making one always gives energy out. When methane burns, the new bonds are stronger than the old ones, so more energy comes out than goes in. That is the heat of the flame.',
    how: 'Drag the methane and both oxygen molecules into the test tube. Then light it with the spark above the tube or the flame below it, and watch the energy bar.',
    tip: 'Drag the molecules into the test tube on the right.',
    learned: 'CH₄ + 2 O₂ → CO₂ + 2 H₂O. This is the blue flame of a gas cooker. The energy was not stored in the methane: it comes from the new bonds in carbon dioxide and water holding more tightly than the old ones. A spark or a flame is only needed at the start. After that, the heat of each reaction breaks the next molecules. The numbers are for a mole, the standard amount chemists count in: about 16 grams of methane.',
    reaction: { from: { CH4: 1, O2: 2 }, to: { CO2: 1, H2O: 2 }, keepsGoing: true }, tube: true, tools: ['tube', 'spark', 'flame'],
  },
  {
    part: 'Reactions', title: 'Balancing equations', show: 'NH3', multi: true,
    idea: 'The big numbers in an equation count molecules. They are chosen so that every atom on the left turns up on the right. You may change the big numbers, but never the small ones: those decide what the substance is.',
    how: 'There are more molecules here than you need. Put exactly what the equation asks for into the tube, then find the energy that makes it react. Anything extra is left over.',
    tip: 'Read the equation card: how many of each go in?',
    fizzle: 'Nothing happens. A spark is only a quick kick, and nitrogen’s triple bond is one of the strongest bonds there is. This reaction needs steady heat.',
    learned: 'N₂ + 3 H₂ → 2 NH₃: 2 nitrogen and 6 hydrogen atoms on each side. Unlike burning, this reaction does not keep itself going: it runs only while it is kept hot. Factories make ammonia this way for fertiliser, which helps feed billions of people. Heat alone makes it far too slowly, so they also use high pressure and an iron catalyst.',
    reaction: { from: { N2: 1, H2: 3 }, to: { NH3: 2 } }, start: { N2: 2, H2: 4 }, tube: true, tools: ['tube', 'spark', 'flame'],
  },
  {
    part: 'Element families', title: 'Families in columns', show: 'Cl', art: 'table', families: [6],
    idea: 'The periodic table puts elements that behave alike in the same column, like a family. Atoms in one column have the same number of outer electrons, so they have the same number of hands. Fluorine and chlorine share a column. Each needs just one more electron to fill its outer shell, so each has one hand.',
    how: 'Build 1 hydrogen fluoride, 1 hydrogen chloride and 1 chlorine molecule. F is fluorine and Cl is chlorine: one hand each.',
    tip: 'F and Cl each have one hand, like H.',
    learned: 'Fluorine and chlorine are halogens, a name that means “salt maker”: with metals they make salts, such as the sodium chloride of table salt. Hydrogen chloride dissolved in water is hydrochloric acid. Your stomach makes it to help break down food.',
    goal: { HF: 1, HCl: 1, Cl2: 1 }, atoms: { H: 2, F: 1, Cl: 3 },
  },
  {
    part: 'Element families', title: 'Oxygen’s sibling', show: 'H2S', art: 'table', families: [5], multi: true,
    idea: 'Sulfur sits right under oxygen in the periodic table. Same column, same number of outer electrons, so sulfur has two hands, just like oxygen. That means it builds molecules with the same shapes.',
    how: 'Build 1 hydrogen sulfide, shaped like water, and 1 carbon disulfide, shaped like carbon dioxide with two double bonds.',
    tip: 'S is sulfur. It has two hands, like O.',
    learned: 'H₂S has the same shape as H₂O, and CS₂ the same shape as CO₂: family members build alike. They are still different substances. Water is a liquid, but hydrogen sulfide is a smelly gas at room temperature. The hands decide the shape, not everything else.',
    goal: { H2S: 1, CS2: 1 }, atoms: { H: 2, S: 3, C: 1 },
  },
  {
    part: 'Element families', title: 'Taking hydrogen’s place', show: 'CCl2F2',
    idea: 'Fluorine and chlorine have one hand each, just like hydrogen. So they can take hydrogen’s place. Swap some of methane’s hydrogens for chlorine or fluorine and you get new molecules, with new properties.',
    how: 'Give each carbon four partners, as in methane. Build 1 chloroform, with three chlorines, and 1 Freon, with two chlorines and two fluorines.',
    tip: 'Each C needs four partners. Check the cards.',
    learned: 'Freon, CCl₂F₂, cooled fridges and pushed the spray out of spray cans for decades. Then scientists found that it breaks down the ozone layer high in the sky, which shields us from the sun’s ultraviolet light. In 1987 countries agreed to phase it out, and the ozone layer is slowly healing.',
    goal: { CHCl3: 1, CCl2F2: 1 }, atoms: { C: 2, H: 1, Cl: 5, F: 2 },
  },
  {
    part: 'Element families', title: 'Reading the table', show: 'C2F4', art: 'table', families: [0, 3, 4, 5, 6], multi: true,
    idea: 'Now the table tells you every atom’s hands: hydrogen 1, carbon 4, nitrogen 3, oxygen and sulfur 2, fluorine and chlorine 1. Chemists read it like this all the time to work out what a molecule can look like.',
    how: 'Build 1 tetrafluoroethylene, with a C=C double bond, and 1 methanethiol, which is methanol with sulfur in place of oxygen.',
    tip: 'Start with the C=C double bond.',
    learned: 'Joined into long chains, tetrafluoroethylene becomes PTFE, also called Teflon. It is so slippery that almost nothing sticks to it, which is why it coats non-stick pans. It was discovered by accident in 1938. Natural gas has no smell of its own, so sulfur molecules like methanethiol are added to it, to make leaks easy to notice.',
    goal: { C2F4: 1, CH4S: 1 }, atoms: { C: 3, F: 4, H: 4, S: 1 },
  },
];
