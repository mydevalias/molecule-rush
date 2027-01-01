// Molecule Rush: the short picture lessons, from the book Everyday Chemistry (chapters 1–4).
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
    id: 'table', title: 'The periodic table', before: 13, icon: 'table',
    pages: [
      { title: 'A map of the elements', art: 'map', text: 'Elements go in order of their protons. Each row adds a shell, and elements in one column behave alike, like a family.' },
      { title: 'Tap an element', art: 'tap', text: 'Tap a few and compare. Atoms in a column have the same number of outer electrons. Helium is the exception: its only shell is full with 2.' },
      { title: 'Three families', art: 'families', text: 'Alkali metals fizz in water. Halogens make salts with metals. Noble gases hardly react at all.' },
    ],
  },
];
