// Molecule Rush: the short picture lessons, from the book Everyday Chemistry (chapters 1–4, 9, 12 and 16).
// Each lesson comes just before the level given in `before` (a number in LEVELS) and belongs to that level's part.
// Each page: a title, a picture from lessonart.js, the main idea in a sentence or two (text), a few more
// sentences that explain it (more), and, if the picture can be played with, what to try (try).
globalThis.LESSONS = [
  {
    id: 'atoms', title: 'Everything is atoms', before: 0, icon: 'atoms',
    pages: [
      { title: 'Break it, and break it again', art: 'zoom', text: 'Keep breaking a piece of chocolate into smaller bits. In the end you reach atoms, the tiny building blocks of everything.',
        more: 'A crumb is still chocolate, and so is a speck. Go smaller and you reach molecules: small groups of atoms joined together. Break those apart and what is left is no longer chocolate, only atoms, mostly carbon, hydrogen and oxygen.',
        try: 'Tap Zoom in to go down, step by step, to the atoms.' },
      { title: 'About 90 kinds', art: 'elements', text: 'There are about 90 kinds of atom in nature, called elements. Like letters making words, they make everything. You are mostly just four of them.',
        more: 'Each element has a short symbol: H for hydrogen, O for oxygen, C for carbon, N for nitrogen. By weight you are about 65% oxygen, most of it in the water in your body, then carbon, hydrogen and nitrogen.',
        try: 'Find H, O, C and N among the tiles.' },
      { title: 'Far too small to see', art: 'fullstop', text: 'About 5 million carbon atoms would fit across one full stop.',
        more: 'An atom is about a ten-millionth of a millimetre across. No ordinary microscope can show one. Special microscopes that scan a surface with an extremely sharp tip can map atoms one by one.' },
      { title: 'Always moving', art: 'moving', text: 'Atoms and molecules never stop moving. The hotter something is, the faster they go: that is what temperature is.',
        more: 'In a solid the particles jiggle in place. In a liquid they slide past each other, and in a gas they fly about freely. Heating something speeds its particles up, and cooling slows them down.',
        try: 'Drag the slider from cold to hot.' },
    ],
  },
  {
    id: 'inside', title: 'Inside the atom', before: 2, icon: '6',
    pages: [
      { title: 'Three particles', art: 'particles', text: 'An atom has a tiny nucleus of protons and neutrons. Much lighter electrons are spread around it.',
        more: 'Protons are positive and electrons are negative, so they attract each other: that holds the atom together. Neutrons have no charge. An electron is about 1,800 times lighter than a proton, so nearly all of an atom’s weight is in its nucleus.' },
      { title: 'Protons decide', art: 'builder', text: 'The number of protons decides which element an atom is. Add one and see. A whole atom has as many electrons as protons.',
        more: 'Every carbon atom has 6 protons and every oxygen atom has 8. Change the number of protons and you have a different element. The number of neutrons can vary a little without changing the element.',
        try: 'Tap + proton and watch the name change.' },
      { title: 'Mostly empty', art: 'stadium', text: 'If an atom were a football stadium, its nucleus would be a pea on the centre spot.',
        more: 'The nucleus is about 100,000 times smaller across than the whole atom. So atoms are almost entirely empty space, and so are you. Things feel solid mostly because the electrons of one atom push away the electrons of another.' },
      { title: 'Clouds, not planets', art: 'clouds', text: 'Electrons do not circle like planets. They are spread out like a cloud, in layers called shells.',
        more: 'Nobody can say exactly where an electron is, only where it is likely to be. That is why chemists draw a cloud. The cloud comes in layers, called shells, and the outer shell decides how an atom bonds.' },
    ],
  },
  {
    id: 'shells', title: 'Electron shells', before: 3, icon: '17',
    pages: [
      { title: 'Seats in rows', art: 'seats', text: 'Electrons fill shells from the inside out: 2 fit in the first shell, then 8, then 8. Slide to add electrons.',
        more: 'It is like a cinema filling from the front row. This simple 2, 8, 8 pattern works for the first 20 elements. After that the rows get bigger and the pattern gets more complicated.',
        try: 'Slide to 10, then to 11: a new shell starts.' },
      { title: 'Full shells stay alone', art: 'noble', text: 'A full outer shell is very stable. That is why helium, neon and argon hardly react.',
        more: 'These are the noble gases. A full outer shell has no empty seats, so the atom has no hands to bond with. Helium fills party balloons, neon glows red in signs, and argon is used inside some light bulbs.' },
      { title: 'Empty seats are hands', art: 'hands', text: 'Each empty seat in the outer shell is a hand. In a bond two atoms share a pair of electrons, and the pair fills a seat in both.',
        more: 'Carbon has 4 outer electrons and 4 empty seats, so it has 4 hands. Oxygen has 6, with 2 empty seats, so 2 hands. Hydrogen’s only shell holds just 2, so it needs 1 more: 1 hand.' },
    ],
  },
  {
    id: 'carbon', title: 'Carbon’s superpower', before: 6, icon: 'chain',
    pages: [
      { title: 'Chains of carbon', art: 'chains', text: 'Carbon atoms can join to each other in long chains. The longer the chain, the more the molecules cling together: gas, then liquid, then solid wax.',
        more: 'Each carbon in a chain uses two hands to hold its neighbours and has two left for hydrogen. Few other elements can build chains like this, which is why there are millions of carbon compounds.',
        try: 'Slide from 1 carbon to 30, and watch gas turn to liquid, then solid.' },
      { title: 'Same atoms, different stuff', art: 'forms', text: 'Diamond and pencil lead are both pure carbon. Only the way the atoms are joined is different.',
        more: 'Diamonds form deep underground under huge heat and pressure, and can now be made in factories too. A single sheet of graphite, one atom thick, is called graphene. It was first separated in 2004, using sticky tape.',
        try: 'Switch between diamond and graphite.' },
    ],
  },
  {
    id: 'reactions', title: 'What a reaction is', before: 10, icon: 'hill',
    pages: [
      { title: 'Atoms swap partners', art: 'swap', text: 'In a reaction, bonds break and the atoms join new partners. No atom is made or lost: count them before and after.',
        more: 'Two hydrogen molecules and one oxygen molecule go in, and two water molecules come out. There are 4 hydrogen and 2 oxygen atoms before, and the same after. That is why the two sides of an equation must balance.',
        try: 'Tap React, then count the atoms.' },
      { title: 'A push over the hill', art: 'hill', text: 'Most reactions need a push to start, because some bonds must break first. Try a small push, then a big one.',
        more: 'Even a reaction that gives out energy starts by breaking bonds, and that costs energy. This start-up cost is called the activation energy. A match gives paper that push. Once the paper is burning, its own heat pushes the next molecules over.',
        try: 'Give the ball a small push, then a big one.' },
    ],
  },
  {
    id: 'energy', title: 'Energy in bonds', before: 11, icon: 'bond',
    pages: [
      { title: 'Breaking takes, making gives', art: 'bond', text: 'Pulling a bond apart takes energy in. When the bond forms, the same energy comes out again, like magnets snapping together.',
        more: 'Breaking a bond always costs energy, and making one always gives energy out. For an H–H bond it is 436 kJ either way. Stronger bonds take more energy to break, and give more out when they form.',
        try: 'Tap Break it, then Join them.' },
      { title: 'More out than in', art: 'balance', text: 'Burning methane breaks weaker bonds and makes stronger ones. More energy comes out than goes in: that is the heat of the flame.',
        more: 'The C–H bonds of methane and the O=O bonds of oxygen break, then C=O and O–H bonds form. The energy was not stored inside the methane: it comes from the new bonds holding tighter. These are average bond energies. Measured, the heat is a bit more, about 890 kJ.',
        try: 'Tap through the steps.' },
    ],
  },
  {
    id: 'table', title: 'The periodic table', before: 13, icon: 'table',
    pages: [
      { title: 'A map of the elements', art: 'map', text: 'Elements go in order of their protons. Each row adds a shell, and elements in one column behave alike, like a family.',
        more: 'Hydrogen has 1 proton, helium 2, lithium 3, and so on. When a shell is full, a new row starts. So the row tells you how many shells an atom has, and the column tells you how many outer electrons.' },
      { title: 'Tap an element', art: 'tap', text: 'Tap a few and compare. Atoms in a column have the same number of outer electrons. Helium is the exception: its only shell is full with 2.',
        more: 'Lithium and sodium each have 1 outer electron. Fluorine and chlorine each have 7. The outer electrons are the ones that meet other atoms, so atoms in a column behave alike.',
        try: 'Tap Li, then Na: same column, same outer electrons.' },
      { title: 'Three families', art: 'families', text: 'Alkali metals fizz in water. Halogens make salts with metals. Noble gases hardly react at all.',
        more: 'The full table goes on to 118 elements, and the pattern holds. Sodium is a metal soft enough to cut with a knife. Chlorine is a poisonous green gas. Together they make sodium chloride: table salt.' },
    ],
  },
];
