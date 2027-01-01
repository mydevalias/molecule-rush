# Molecule Rush

A chemistry learning game for the browser. Cartoon atoms have one hand for every bond they
make. Drag them together to build real molecules. Each level teaches one idea, based on
the book *Everyday Chemistry*.

Open `index.html` in a browser. There is no build step and nothing to install.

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
to break them apart, then rebuild the same atoms.

| # | Idea | Reaction |
|---|---|---|
| 11 | Atoms are rearranged, never created or destroyed | 2 H₂ + O₂ → 2 H₂O |
| 12 | Where the heat of burning comes from | CH₄ + 2 O₂ → CO₂ + 2 H₂O |
| 13 | Balancing equations | N₂ + 3 H₂ → 2 NH₃ |

## Controls

- **Drag** an atom onto another to join them.
- **Tap the joined hands** of a bond to add a hand (from level 5 on): single becomes double, then triple.
- **Press and hold the joined hands** to take one hand off. Hold an atom to pull it free of all its bonds.
- With a mouse, **right-click** or press **Delete** over a bond or atom to do the same at once.
- **↺** restarts the level with every atom back where it began.

## Tools

Some levels give the player a tool. Each one stands for a real idea from the book.

- **Spark** (levels 11–13): drag it onto a bond, or tap it and then the bond, to break that bond.
  It stands for activation energy: breaking a bond always takes energy in. In these levels it is
  the only way to break bonds.

Tools are listed in `TOOLS` in `game.js`, and a level turns one on with `tools: ['spark']` in `levels.js`.

## Files

- `levels.js`: the lessons. Each level's part, idea, task, first hint, what was learned, and either a goal with the atoms in play or a reaction. Add a level here.
- `molecules.js`: every molecule the game can recognise, with its picture layout and one true fact.
- `rules.js`: the game mechanics for one level. It is a plain state object changed only by `Rules.step` and `Rules.command`, with no drawing or input.
- `game.js`: drawing, pointer input and the level sheets (idea, build, level complete).
- `sound.js`: synthesised sound effects and music, with no audio files.
- `style.css`: layout and look.

Progress (which levels are finished) is kept in the browser's `localStorage`.
