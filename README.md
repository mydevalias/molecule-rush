# Molecule Rush

A chemistry learning game for the browser. Cartoon atoms have one hand for every bond they
make. Drag them together to build real molecules. Each level teaches one idea, based on
the book *Everyday Chemistry*.

Open `index.html` in a browser. There is no build step and nothing to install.

## Chapters and lessons

The home screen shows four chapters. The course always goes **a short presentation, then a game**:
every level has a picture lesson just before it. A lesson is 1–4 pages. Each page has a picture, most of
which can be played with, and beside it a short main idea with its key words in bold, a few short sentences
that explain it, and a “Try this” line for the picture. On wide screens the words sit on the left and the
picture on the right; on phones the picture goes on top. The level's idea sheet uses the same layout.

| Lesson | Comes before | Pictures |
|---|---|---|
| Everything is atoms | level 1 | zoom into chocolate, the elements and your body, a full stop of atoms, a hot–cold slider |
| Reading a formula | level 2 | tap a formula to count its atoms |
| Inside the atom | level 3 | the three particles, an atom you build one proton at a time, a stadium and a pea, clouds not planets |
| Electron shells | level 4 | a slider filling seats 2, 8, 8, full noble gas shells, empty seats as hands |
| Sharing two pairs | level 5 | two oxygens sharing one pair, then two |
| The strongest bonds | level 6 | single, double and triple bond energies for nitrogen and carbon |
| Carbon’s superpower | level 7 | a slider growing a chain from methane to candle wax, diamond and graphite |
| Isomers | level 8 | ethanol and dimethyl ether, with their boiling points |
| Carbon’s double bonds | level 9 | ethane, ethylene and acetylene, counting the hydrogens |
| The atoms of life | level 10 | the four elements of life, and urea from a body and from a lab |
| What a reaction is | level 11 | atoms swapping partners with a count before and after, a ball pushed over an energy hill |
| Energy in bonds | level 12 | break and join a bond, the energy balance of burning methane step by step |
| Counting atoms | level 13 | an equation you balance with + and − buttons |
| The periodic table | level 14 | rows and families, an element you tap, three families |
| Oxygen and sulfur | level 15 | the shells of oxygen and sulfur, water and hydrogen sulfide |
| Swapping hands | level 16 | a slider swapping methane's hydrogens for chlorines |
| Hands from the table | level 17 | tap a column to see how many hands it gives |

Lessons are in `lessons.js`, their pictures in `lessonart.js`.

## Levels

**Atoms and bonds**

| # | Idea | Build |
|---|---|---|
| 1 | Atoms join up into molecules | H₂ |
| 2 | A formula is a recipe | H₂O |
| 3 | Hands are bonds: H 1, O 2, N 3, C 4 | NH₃, CH₄ |
| 4 | Full shells stay alone (noble gases) | H₂O, CH₄, with helium drifting past |
| 5 | Double bonds | O₂, CO₂ |
| 6 | Triple bonds | N₂ |

**Carbon, the backbone of life**

| # | Idea | Build |
|---|---|---|
| 7 | Carbon chains: hydrocarbons and fuels | C₂H₆, C₃H₈ |
| 8 | Same atoms, new shape (isomers) | ethanol and dimethyl ether, both C₂H₆O |
| 9 | Carbon doubles up | C₂H₄, C₂H₂ |
| 10 | Molecules of life | urea, acetic acid |

**Reactions.** These levels start with whole molecules and a fixed set of atoms. Use the spark
to break them apart, then rebuild the same atoms. From level 12 the reactions happen in a test tube.

| # | Idea | Reaction |
|---|---|---|
| 11 | Atoms are rearranged, never created or destroyed | 2 H₂ + O₂ → 2 H₂O |
| 12 | Where the heat of burning comes from | CH₄ + 2 O₂ → CO₂ + 2 H₂O |
| 13 | Balancing equations | N₂ + 3 H₂ → 2 NH₃ |

**Element families.** Fluorine (F), chlorine (Cl) and sulfur (S) join the game. The idea sheets
show the first rows of the periodic table, with each element's hands.

| # | Idea | Build |
|---|---|---|
| 14 | Families in columns: same column, same hands | HF, HCl, Cl₂ |
| 15 | Sulfur is oxygen's sibling | H₂S (like water), CS₂ (like carbon dioxide) |
| 16 | Halogens can take hydrogen's place | chloroform CHCl₃, Freon CCl₂F₂ |
| 17 | Reading the table | tetrafluoroethylene C₂F₄, methanethiol CH₄S |

Sulfur can sometimes use more than two hands, as in SO₂. The game leaves that out and keeps
to the simple rule.

## Controls

- **Drag** an atom onto another to join them.
- **Tap the joined hands** of a bond to add a hand (from level 5 on): single becomes double, then triple.
- **Press and hold the joined hands** to take one hand off. Hold an atom to pull it free of all its bonds.
- With a mouse, **right-click** or press **Delete** over a bond or atom to do the same at once.
- **↺** restarts the level with every atom back where it began.

## Tools

Some levels give the player a tool. Each one stands for a real idea from the book.

- **Spark** (level 11): drag it onto a bond, or tap it and then the bond, to break that bond.
  It stands for activation energy: breaking a bond always takes energy in. In that level it is
  the only way to break bonds, and the player rebuilds the atoms by hand.
- **Test tube** (levels 12–13): drag whole molecules in, and out again. With enough energy the
  atoms inside rearrange by themselves into the products.
- **Spark and flame by the tube**: the spark above the tube is a quick kick of energy, the flame
  below it is steady heat while it is on. A reaction marked `keepsGoing` (burning) needs only the
  kick, because each round's heat breaks the next molecules. Any other reaction runs only while
  the flame is on, so ammonia ignores the spark.
- **Energy bar**: it drops while bonds break and rises while new ones form, using average bond
  energies in kJ per mole (`BOND_ENERGY` in `rules.js`). Burning methane ends 802 kJ up, the
  measured heat of combustion.

Whatever is left over in the tube has to be dragged out before the level ends, so putting in the
exact amounts is part of the puzzle (level 13 has spare molecules). Tools are listed in `TOOLS`
in `game.js`. A level turns them on with `tools`, `tube: true`, `reaction.keepsGoing` and
`start` (the molecules in the arena, if they differ from the equation) in `levels.js`.

## Files

- `levels.js`: the levels. Each level's part, idea, task, first hint, what was learned, and either a goal with the atoms in play or a reaction. Add a level here.
- `lessons.js`: the picture lessons, and which level each comes before.
- `lessonart.js`: the lesson pictures, drawn as SVG, some with a slider or buttons.
- `elements.js`: the first 18 elements (symbol, name, neutrons) and the colours atoms are drawn in.
- `molecules.js`: every molecule the game can recognise, with its picture layout and one true fact.
- `test/`: the tests, see below.
- `rules.js`: the game mechanics for one level. It is a plain state object changed only by `Rules.step` and `Rules.command`, with no drawing or input.
- `game.js`: drawing, pointer input, the chapters and course order, and the sheets (home, chapter, lesson, idea, level complete).
- `sound.js`: synthesised sound effects and music, with no audio files.
- `style.css`: layout and look.

Progress (finished levels and read lessons) is kept in the browser's `localStorage`.

## Tests

```
npm test
```

This needs Node 22 or later and nothing else: the tests load the game's own files with Node's built-in
test runner, and GitHub runs them on every push.

- `test/engine.test.js`: the rules, one check each: hands, joining, no rings, recognising molecules in any
  build order, isomers, formulas, extra hands, loosening, the spark, topping up, reactions keeping every
  atom, the test tube's spark, flame and energy. It also plays thousands of random moves on every level,
  checking after each one that no atom has too many bonds and no atom is lost, and that a replay of the same
  moves gives the same game.
- `test/data.test.js`: every molecule uses exactly its atoms' hands and matches its formula, every level can
  be built from its atoms, every equation balances and has bond energies, every level has a lesson just
  before it, and every lesson has short pages, closed **bold** marks, titles of its own and pictures that exist.
- `test/levels.test.js`: plays every level to the end on several seeds, as a player would, and the tube
  levels on a laptop-sized and a phone-sized screen.

