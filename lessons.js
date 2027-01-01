// Molecule Rush: the short picture lessons, from the book Everyday Chemistry (chapters 1–4, 9, 12 and 16).
// Each lesson comes just before the level given in `before` (a number in LEVELS) and belongs to that level's part.
// Each page: a title, a picture from lessonart.js, and one or two short sentences.
globalThis.LESSONS = [
  {
    id: 'atoms', title: 'Everything is atoms', before: 0, icon: 'atoms',
    pages: [
      { title: 'Break it, and break it again', art: 'zoom', text: 'Keep breaking a piece of chocolate into smaller bits. In the end you reach atoms, the tiny building blocks of everything.' },
      { title: 'About 90 kinds', art: 'elements', text: 'There are about 90 kinds of atom in nature, called elements. Like letters making words, they make everything. You are mostly just four of them.' },
      { title: 'Far too small to see', art: 'fullstop', text: 'About 5 million carbon atoms would fit across one full stop.' },
      { title: 'Always moving', art: 'moving', text: 'Atoms and molecules never stop moving. The hotter something is, the faster they go: that is what temperature is.' },
    ],
  },
  {
    id: 'inside', title: 'Inside the atom', before: 2, icon: '6',
    pages: [
      { title: 'Three particles', art: 'particles', text: 'An atom has a tiny nucleus of protons and neutrons. Much lighter electrons are spread around it.' },
      { title: 'Protons decide', art: 'builder', text: 'The number of protons decides which element an atom is. Add one and see. A whole atom has as many electrons as protons.' },
      { title: 'Mostly empty', art: 'stadium', text: 'If an atom were a football stadium, its nucleus would be a pea on the centre spot.' },
      { title: 'Clouds, not planets', art: 'clouds', text: 'Electrons do not circle like planets. They are spread out like a cloud, in layers called shells.' },
    ],
  },
  {
    id: 'shells', title: 'Electron shells', before: 3, icon: '17',
    pages: [
      { title: 'Seats in rows', art: 'seats', text: 'Electrons fill shells from the inside out: 2 fit in the first shell, then 8, then 8. Slide to add electrons.' },
      { title: 'Full shells stay alone', art: 'noble', text: 'A full outer shell is very stable. That is why helium, neon and argon hardly react.' },
      { title: 'Empty seats are hands', art: 'hands', text: 'Each empty seat in the outer shell is a hand. In a bond two atoms share a pair of electrons, and the pair fills a seat in both.' },
    ],
  },
  {
    id: 'carbon', title: 'Carbon’s superpower', before: 6, icon: 'chain',
    pages: [
      { title: 'Chains of carbon', art: 'chains', text: 'Carbon atoms can join to each other in long chains. The longer the chain, the more the molecules cling together: gas, then liquid, then solid wax.' },
      { title: 'Same atoms, different stuff', art: 'forms', text: 'Diamond and pencil lead are both pure carbon. Only the way the atoms are joined is different.' },
    ],
  },
  {
    id: 'reactions', title: 'What a reaction is', before: 10, icon: 'hill',
    pages: [
      { title: 'Atoms swap partners', art: 'swap', text: 'In a reaction, bonds break and the atoms join new partners. No atom is made or lost: count them before and after.' },
      { title: 'A push over the hill', art: 'hill', text: 'Most reactions need a push to start, because some bonds must break first. Try a small push, then a big one.' },
    ],
  },
  {
    id: 'energy', title: 'Energy in bonds', before: 11, icon: 'bond',
    pages: [
      { title: 'Breaking takes, making gives', art: 'bond', text: 'Pulling a bond apart takes energy in. When the bond forms, the same energy comes out again, like magnets snapping together.' },
      { title: 'More out than in', art: 'balance', text: 'Burning methane breaks weaker bonds and makes stronger ones. More energy comes out than goes in: that is the heat of the flame.' },
    ],
  },
  {
    id: 'table', title: 'The periodic table', before: 13, icon: 'table',
    pages: [
      { title: 'A map of the elements', art: 'map', text: 'Elements go in order of their protons. Each row adds a shell, and elements in one column behave alike, like a family.' },
      { title: 'Tap an element', art: 'tap', text: 'Tap a few and compare. Atoms in a column have the same number of outer electrons. Helium is the exception: its only shell is full with 2.' },
      { title: 'Three families', art: 'families', text: 'Alkali metals fizz in water. Halogens make salts with metals. Noble gases hardly react at all.' },
    ],
  },
];
