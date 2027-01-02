// Molecule Rush: the picture lessons, from the book Everyday Chemistry. Every level has one just before it,
// so the course always goes: a short presentation, then a game.
// Each lesson comes just before the level given in `before` (a number in LEVELS) and belongs to that level's part.
// Each page: a title, a picture from lessonart.js, the main idea in a sentence or two (text), a few short
// sentences that explain it (more), and, if the picture can be played with, what to try (try).
// **word** is shown in bold: use it for the one key idea of a page.
globalThis.LESSONS = [
  // ---------- Atoms and bonds ----------
  {
    id: 'atoms', title: 'Everything is atoms', before: 0, icon: 'atoms',
    pages: [
      { title: 'Break it, and break it again', art: 'zoom', text: 'Break chocolate into smaller and smaller bits. In the end you reach **atoms**: the tiny building blocks of everything.',
        more: 'A crumb is still chocolate. So is a speck. Go smaller and you reach molecules: small groups of atoms joined together. Break those apart and it is not chocolate any more. It is just atoms, mostly carbon, hydrogen and oxygen.',
        try: 'Tap Zoom in to go down, step by step, to the atoms.' },
      { title: 'About 90 kinds', art: 'elements', text: 'There are about 90 kinds of atom in nature. Each kind is called an **element**.',
        more: 'Like letters making words, elements make everything. Each has a short symbol: H for hydrogen, O for oxygen, C for carbon, N for nitrogen. You are mostly just these four. By weight you are about 65% oxygen, most of it in the water in your body.',
        try: 'Find H, O, C and N among the tiles.' },
      { title: 'Far too small to see', art: 'fullstop', text: 'About **5 million** carbon atoms would fit across one full stop.',
        more: 'An atom is about a ten-millionth of a millimetre across. No ordinary microscope can show one. Special microscopes scan a surface with an extremely sharp tip, and map the atoms one by one.' },
      { title: 'Always moving', art: 'moving', text: 'Atoms never stop moving. The hotter something is, the faster they go: that is what **temperature** is.',
        more: 'In a solid, the particles jiggle in place. In a liquid, they slide past each other. In a gas, they fly about freely. Heating speeds them up. Cooling slows them down.',
        try: 'Drag the slider from cold to hot.' },
    ],
  },
  {
    id: 'formula', title: 'Reading a formula', before: 1, icon: 'H2O',
    pages: [
      { title: 'A formula counts the atoms', art: 'formula', text: 'A **formula** is a short way to write what is in a molecule.',
        more: 'Each letter is an element. The small number after a letter counts that atom. No number means one. So H₂O means 2 hydrogen atoms and 1 oxygen atom.',
        try: 'Tap each formula and count its atoms.' },
    ],
  },
  {
    id: 'inside', title: 'Inside the atom', before: 2, icon: '6',
    pages: [
      { title: 'Three particles', art: 'particles', text: 'An atom has a tiny **nucleus** in the middle, made of protons and neutrons. Electrons are spread around it.',
        more: 'Protons are positive. Electrons are negative. Opposites attract, so the electrons stay near the nucleus. Neutrons have no charge. Electrons are very light: a proton is about 1,800 times heavier.' },
      { title: 'Protons decide', art: 'builder', text: 'The number of **protons** decides which element an atom is.',
        more: 'Every carbon atom has 6 protons. Every oxygen atom has 8. Add or take away a proton and it becomes a different element. A whole atom has as many electrons as protons.',
        try: 'Tap + proton and watch the name change.' },
      { title: 'Mostly empty', art: 'stadium', text: 'If an atom were a football stadium, its nucleus would be a **pea** on the centre spot.',
        more: 'The nucleus is about 100,000 times smaller across than the atom. So atoms are almost all empty space, and so are you. Things feel solid mostly because the electrons of one atom push away the electrons of the next.' },
      { title: 'Clouds, not planets', art: 'clouds', text: 'Electrons do not circle like planets. They are spread out like a **cloud**.',
        more: 'Nobody can say exactly where an electron is, only where it is likely to be. So chemists draw a cloud. The cloud comes in layers, called shells. The outer shell decides how an atom bonds.' },
    ],
  },
  {
    id: 'shells', title: 'Electron shells', before: 3, icon: '17',
    pages: [
      { title: 'Seats in rows', art: 'seats', text: 'Electrons fill **shells** from the inside out: 2 in the first, then 8, then 8.',
        more: 'Think of a cinema that fills from the front row. An atom fills its inner shell first, then starts the next. This 2, 8, 8 pattern works for the first 20 elements. After that it gets more complicated.',
        try: 'Slide to 10, then to 11: a new shell starts.' },
      { title: 'No empty seats', art: 'noble', text: 'A **full outer shell** is very stable. Helium, neon and argon have one, so they hardly react.',
        more: 'These are the noble gases. A full shell has no empty seats, so the atom has no hands to bond with. Helium fills party balloons. Neon glows red in signs. Argon is used inside some light bulbs.' },
      { title: 'Empty seats are hands', art: 'hands', text: 'Each **empty seat** in the outer shell is a hand.',
        more: 'In a bond, two atoms share a pair of electrons. The pair fills one empty seat in each atom. Carbon has 4 empty seats, so it has 4 hands. Oxygen has 2. Hydrogen’s only shell holds 2, so it needs just 1 more: 1 hand.' },
    ],
  },
  {
    id: 'double', title: 'Sharing two pairs', before: 4, icon: 'O2',
    pages: [
      { title: 'Sharing more than one pair', art: 'pairs', text: 'Two atoms can share **two pairs** of electrons. That is a double bond.',
        more: 'Each shared pair is one bond, drawn as one line. Oxygen has 2 hands. With one shared pair, each oxygen still has a hand free. With two pairs, both outer shells are full.',
        try: 'Tap Share a pair, then share a second one.' },
    ],
  },
  {
    id: 'triple', title: 'The strongest bonds', before: 5, icon: 'N2',
    pages: [
      { title: 'Stronger with every pair', art: 'strength', text: 'The more pairs two atoms share, the **stronger** the bond.',
        more: 'Nitrogen’s triple bond takes almost six times as much energy to break as a single one. That is why the nitrogen in the air hardly reacts. About four fifths of the air is nitrogen gas, N₂.',
        try: 'Switch between nitrogen and carbon.' },
    ],
  },
  // ---------- Carbon ----------
  {
    id: 'carbon', title: 'Carbon’s superpower', before: 6, icon: 'chain',
    pages: [
      { title: 'Chains of carbon', art: 'chains', text: 'Carbon atoms can join to each other in long **chains**.',
        more: 'Each carbon in a chain uses 2 hands to hold its neighbours. It has 2 left for hydrogen. Longer chains cling together more: short ones are gases, longer ones liquids, the longest solid wax. Few other elements can build chains like this.',
        try: 'Slide from 1 carbon to 30: gas, then liquid, then solid.' },
      { title: 'Same atoms, different stuff', art: 'forms', text: 'Diamond and pencil lead are both pure carbon. Only the **way the atoms are joined** is different.',
        more: 'Diamonds form deep underground, under huge heat and pressure. Factories can make them too. A single sheet of graphite, one atom thick, is called graphene. It was first separated in 2004, using sticky tape.',
        try: 'Switch between diamond and graphite.' },
    ],
  },
  {
    id: 'isomers', title: 'Isomers', before: 7, icon: 'CH3OCH3',
    pages: [
      { title: 'One formula, two molecules', art: 'isomers', text: 'The same atoms can be joined in **different orders**. Each order is a different substance.',
        more: 'Ethanol and dimethyl ether are both C₂H₆O. In ethanol, the O is at the end, holding an H. In dimethyl ether, the O is in the middle, between two carbons. That one change makes one a liquid and the other a gas.',
        try: 'Switch between them and look at where the O sits.' },
    ],
  },
  {
    id: 'cc', title: 'Carbon’s double bonds', before: 8, icon: 'C2H4',
    pages: [
      { title: 'Bonds between carbons', art: 'ccbonds', text: 'Two carbons can share one, two or three pairs. Each extra bond uses up **2 hands** that held hydrogen.',
        more: 'Ethane has a single bond and 6 hydrogens. Ethylene has a double bond and 4. Acetylene has a triple bond and only 2. Count the hands: each carbon still uses all four.',
        try: 'Tap Single, Double and Triple, and count the hydrogens.' },
    ],
  },
  {
    id: 'life', title: 'The atoms of life', before: 9, icon: 'CH4N2O',
    pages: [
      { title: 'Four elements, endless molecules', art: 'life', text: 'Living things are built mostly from four elements: **carbon, hydrogen, oxygen and nitrogen**.',
        more: 'Carbon is the backbone. It joins the others in endless ways, making sugars, fats, proteins and DNA. In 1828 Friedrich Wöhler made urea in a lab. It was exactly the same as the urea a body makes. Life follows the same rules as everything else.' },
    ],
  },
  // ---------- Reactions ----------
  {
    id: 'reactions', title: 'What a reaction is', before: 10, icon: 'hill',
    pages: [
      { title: 'Atoms swap partners', art: 'swap', text: 'In a reaction, bonds break and atoms join **new partners**. No atom is made or lost.',
        more: 'Two hydrogen molecules and one oxygen molecule go in. Two water molecules come out. There are 4 hydrogen and 2 oxygen atoms before, and the same after.',
        try: 'Tap React, then count the atoms.' },
      { title: 'A push over the hill', art: 'hill', text: 'Most reactions need a **push** to start, because some bonds must break first.',
        more: 'Breaking bonds costs energy, even in a reaction that gives energy out in the end. This start-up cost is called the activation energy. A match gives paper its push. Once it burns, its own heat pushes the next molecules over.',
        try: 'Give the ball a small push, then a big one.' },
    ],
  },
  {
    id: 'energy', title: 'Energy in bonds', before: 11, icon: 'bond',
    pages: [
      { title: 'Breaking takes, making gives', art: 'bond', text: 'Breaking a bond **takes energy in**. Making a bond **gives energy out**.',
        more: 'It is the same amount both ways: for an H–H bond, 436 kJ. Think of magnets: pulling them apart takes work, and they give it back when they snap together. Stronger bonds take more to break.',
        try: 'Tap Break it, then Join them.' },
      { title: 'More out than in', art: 'balance', text: 'Burning methane makes **stronger bonds** than it breaks. So more energy comes out than goes in.',
        more: 'The C–H and O=O bonds break. Then C=O and O–H bonds form, and they hold tighter. The difference is the heat of the flame. These are average bond energies. Measured, the heat is a little more: about 890 kJ.',
        try: 'Tap through the steps.' },
    ],
  },
  {
    id: 'balancing', title: 'Counting atoms', before: 12, icon: 'NH3',
    pages: [
      { title: 'The same atoms on both sides', art: 'balancer', text: 'An equation must have **the same atoms** on both sides. You balance it with the big numbers.',
        more: 'A big number in front counts molecules: 3 H₂ means three hydrogen molecules. The small numbers belong to the formula and never change: changing them would make a different substance.',
        try: 'Change the big numbers until both sides match.' },
    ],
  },
  // ---------- Element families ----------
  {
    id: 'table', title: 'The periodic table', before: 13, icon: 'table',
    pages: [
      { title: 'A map of the elements', art: 'map', text: 'The **periodic table** lists the elements in order of their protons.',
        more: 'Hydrogen has 1 proton, helium 2, lithium 3, and so on. When a shell is full, a new row starts. So the row tells you how many shells an atom has. The column tells you how many outer electrons it has.' },
      { title: 'Tap an element', art: 'tap', text: 'Atoms in one **column** have the same number of outer electrons.',
        more: 'Lithium and sodium each have 1 outer electron. Fluorine and chlorine each have 7. The outer electrons are the ones that meet other atoms, so a column behaves alike. Helium is the exception: its only shell is full with 2.',
        try: 'Tap Li, then Na: same column, same outer electrons.' },
      { title: 'Three families', art: 'families', text: 'Each column is a **family** of elements that behave alike.',
        more: 'Alkali metals fizz in water. Halogens make salts with metals. Noble gases hardly react at all. Sodium is a metal soft enough to cut with a knife. Chlorine is a poisonous green gas. Together they make table salt.' },
    ],
  },
  {
    id: 'sulfur', title: 'Oxygen and sulfur', before: 14, icon: 'H2S',
    pages: [
      { title: 'Same column, same hands', art: 'siblings', text: 'Sulfur sits right under oxygen. Both have **6 outer electrons**, so both have 2 hands.',
        more: 'Sulfur has one more shell, but its outer shell looks the same. So it makes molecules of the same shape: H₂S is shaped like H₂O. They are still different substances. Water is a liquid. Hydrogen sulfide is a gas that smells of rotten eggs.' },
    ],
  },
  {
    id: 'replace', title: 'Swapping hands', before: 15, icon: 'CHCl3',
    pages: [
      { title: 'Swapping a hand', art: 'replace', text: 'Chlorine has **one hand**, just like hydrogen. So it can take hydrogen’s place.',
        more: 'Swap methane’s hydrogens for chlorine, one at a time, and you get four new molecules. Each is a different substance. Chloroform, with three chlorines, was one of the first anaesthetics: it put patients to sleep for surgery.',
        try: 'Slide to swap hydrogens for chlorines.' },
    ],
  },
  {
    id: 'predict', title: 'Hands from the table', before: 16, icon: 'table',
    pages: [
      { title: 'The table gives the hands', art: 'predict', text: 'For the elements in this game, the column tells you the hands: **8 minus the outer electrons**.',
        more: 'Carbon’s column has 4 outer electrons, so 4 hands. Nitrogen’s has 5, so 3. Oxygen’s has 6, so 2. Fluorine’s has 7, so 1. Hydrogen is special: its shell holds only 2, so it has 1 hand.',
        try: 'Tap an element to see its column’s hands.' },
    ],
  },
];
