// Molecule Rush: the first 18 elements, and the colours atoms are drawn in.
// Each element: symbol, name, neutrons in its most common isotope. Its place in the list + 1 is its atomic number.
globalThis.ELEMENTS = [
  ['H', 'Hydrogen', 0], ['He', 'Helium', 2], ['Li', 'Lithium', 4], ['Be', 'Beryllium', 5], ['B', 'Boron', 6], ['C', 'Carbon', 6],
  ['N', 'Nitrogen', 7], ['O', 'Oxygen', 8], ['F', 'Fluorine', 10], ['Ne', 'Neon', 10], ['Na', 'Sodium', 12], ['Mg', 'Magnesium', 12],
  ['Al', 'Aluminium', 14], ['Si', 'Silicon', 14], ['P', 'Phosphorus', 16], ['S', 'Sulfur', 16], ['Cl', 'Chlorine', 18], ['Ar', 'Argon', 22],
];
{
const INK = '#1d1926';
// body colour, shaded side, letter colour, for the elements in the game
globalThis.LOOK = {
  H: ['#ffffff', '#d9dbe8', INK], O: ['#e3262e', '#b3141f', '#fff'], N: ['#2464d8', '#1747a3', '#fff'],
  C: ['#46404f', '#2c2733', '#fff'], He: ['#7fe0dc', '#4fbdb9', INK],
  F: ['#bdf06e', '#93c94a', INK], Cl: ['#2fa84f', '#1d7d37', '#fff'], S: ['#fff27a', '#e0c93c', INK],
};
}
