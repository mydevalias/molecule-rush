# Molecule Rush

A chemistry learning game for the browser. Cartoon atoms have one hand for every bond they
make. Drag them together to build real molecules. Each level teaches one idea, based on
the book *Everyday Chemistry*.

Open `index.html` in a browser. There is no build step and nothing to install.

## Levels

| # | Idea | Build |
|---|---|---|
| 1 | Atoms join up into molecules | H₂ |
| 2 | A formula is a recipe | H₂O |
| 3 | Hands are bonds: H 1, O 2, N 3, C 4 | NH₃, CH₄ |
| 4 | Full shells stay alone (noble gases) | H₂O, CH₄, with helium drifting past |
| 5 | Double bonds | O₂, CO₂ |
| 6 | Triple bonds | N₂ |

## Files

- `levels.js`: the lessons. Each level's idea, task, first hint, what was learned, the goal and the atoms in play. Add a level here.
- `molecules.js`: every molecule the game can recognise, with its picture layout and one true fact.
- `rules.js`: the game mechanics for one level. It is a plain state object changed only by `Rules.step` and `Rules.command`, with no drawing or input.
- `game.js`: drawing, pointer input and the level sheets (idea, build, level complete).
- `sound.js`: synthesised sound effects and music, with no audio files.
- `style.css`: layout and look.

Progress (which levels are finished) is kept in the browser's `localStorage`.
