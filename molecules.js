// Molecule Rush: every molecule the game knows, with a short true fact about each.
// Each molecule: atoms [element, x, y] and bonds [from, to, hands]. x and y only lay out the picture.
globalThis.MOLECULES = {
  H2:    { name: 'Hydrogen', formula: 'H2', fact: 'The lightest gas there is.', atoms: [['H',-.5,0],['H',.5,0]], bonds: [[0,1,1]] },
  H2O:   { name: 'Water', formula: 'H2O', fact: 'Covers about 71% of Earth’s surface.', atoms: [['O',0,-.3],['H',-.85,.35],['H',.85,.35]], bonds: [[0,1,1],[0,2,1]] },
  NH3:   { name: 'Ammonia', formula: 'NH3', fact: 'Made into fertiliser that helps feed the world.', atoms: [['N',0,-.2],['H',-.95,.2],['H',0,.85],['H',.95,.2]], bonds: [[0,1,1],[0,2,1],[0,3,1]] },
  CH4:   { name: 'Methane', formula: 'CH4', fact: 'The main part of natural gas.', atoms: [['C',0,0],['H',-.75,-.75],['H',.75,-.75],['H',-.75,.75],['H',.75,.75]], bonds: [[0,1,1],[0,2,1],[0,3,1],[0,4,1]] },
  O2:    { name: 'Oxygen', formula: 'O2', fact: 'About a fifth of the air you breathe.', atoms: [['O',-.6,0],['O',.6,0]], bonds: [[0,1,2]] },
  CO2:   { name: 'Carbon dioxide', formula: 'CO2', fact: 'The bubbles in fizzy drinks.', atoms: [['C',0,0],['O',-1.15,0],['O',1.15,0]], bonds: [[0,1,2],[0,2,2]] },
  H2O2:  { name: 'Peroxide', formula: 'H2O2', fact: 'Hydrogen peroxide is used to bleach hair.', atoms: [['O',-.5,0],['O',.5,0],['H',-1.05,-.8],['H',1.05,.8]], bonds: [[0,1,1],[0,2,1],[1,3,1]] },
  CH2O:  { name: 'Formaldehyde', formula: 'CH2O', fact: 'Used to preserve museum specimens.', atoms: [['C',0,0],['O',0,-1.1],['H',-.85,.6],['H',.85,.6]], bonds: [[0,1,2],[0,2,1],[0,3,1]] },
  N2:    { name: 'Nitrogen', formula: 'N2', fact: 'Makes up about 78% of the air.', atoms: [['N',-.65,0],['N',.65,0]], bonds: [[0,1,3]] },
  HCN:   { name: 'Cyanide', formula: 'HCN', fact: 'Hydrogen cyanide smells of bitter almonds and is very poisonous.', atoms: [['C',0,0],['N',1.2,0],['H',-1,0]], bonds: [[0,1,3],[0,2,1]] },
  C2H2:  { name: 'Acetylene', formula: 'C2H2', fact: 'Burns hot enough to weld steel.', atoms: [['C',-.6,0],['C',.6,0],['H',-1.6,0],['H',1.6,0]], bonds: [[0,1,3],[0,2,1],[1,3,1]] },
  C2H6:  { name: 'Ethane', formula: 'C2H6', fact: 'A part of natural gas, turned into plastics.', atoms: [['C',-.5,0],['C',.5,0],['H',-.5,-1],['H',-1.5,0],['H',-.5,1],['H',.5,-1],['H',1.5,0],['H',.5,1]], bonds: [[0,1,1],[0,2,1],[0,3,1],[0,4,1],[1,5,1],[1,6,1],[1,7,1]] },
  C2H4:  { name: 'Ethylene', formula: 'C2H4', fact: 'The gas that tells fruit to ripen.', atoms: [['C',-.6,0],['C',.6,0],['H',-1.2,-.8],['H',-1.2,.8],['H',1.2,-.8],['H',1.2,.8]], bonds: [[0,1,2],[0,2,1],[0,3,1],[1,4,1],[1,5,1]] },
  CH4O:  { name: 'Methanol', formula: 'CH4O', fact: 'Used as racing fuel. Poisonous to drink.', atoms: [['C',-.5,0],['O',.55,0],['H',-.5,-1],['H',-1.5,0],['H',-.5,1],['H',1.2,.75]], bonds: [[0,1,1],[0,2,1],[0,3,1],[0,4,1],[1,5,1]] },
  CH5N:  { name: 'Methylamine', formula: 'CH5N', fact: 'Smells strongly of fish.', atoms: [['C',-.5,0],['N',.55,0],['H',-.5,-1],['H',-1.5,0],['H',-.5,1],['H',1.2,-.75],['H',1.2,.75]], bonds: [[0,1,1],[0,2,1],[0,3,1],[0,4,1],[1,5,1],[1,6,1]] },
  C2H6O: { name: 'Ethanol', formula: 'C2H6O', fact: 'The alcohol in hand gel, wine and beer.', atoms: [['C',-1,0],['C',0,0],['O',1.05,0],['H',-1,-1],['H',-2,0],['H',-1,1],['H',0,-1],['H',0,1],['H',1.7,.75]], bonds: [[0,1,1],[1,2,1],[0,3,1],[0,4,1],[0,5,1],[1,6,1],[1,7,1],[2,8,1]] },
  N2H4:  { name: 'Hydrazine', formula: 'N2H4', fact: 'Fuel for the small thrusters on satellites.', atoms: [['N',-.5,0],['N',.5,0],['H',-1.1,-.8],['H',-1.1,.8],['H',1.1,-.8],['H',1.1,.8]], bonds: [[0,1,1],[0,2,1],[0,3,1],[1,4,1],[1,5,1]] },
  C2H4O2:{ name: 'Vinegar acid', formula: 'C2H4O2', fact: 'Acetic acid gives vinegar its sour bite.', atoms: [['C',-.7,0],['C',.35,0],['O',.8,-1],['O',1.1,.75],['H',-.7,-1],['H',-1.7,0],['H',-.7,1],['H',2,.5]], bonds: [[0,1,1],[1,2,2],[1,3,1],[0,4,1],[0,5,1],[0,6,1],[3,7,1]] },
  CH4N2O:{ name: 'Urea', formula: 'CH4N2O', fact: 'How your body gets rid of spare nitrogen.', atoms: [['C',0,0],['O',0,-1.1],['N',-.95,.45],['N',.95,.45],['H',-1.85,0],['H',-.95,1.4],['H',1.85,0],['H',.95,1.4]], bonds: [[0,1,2],[0,2,1],[0,3,1],[2,4,1],[2,5,1],[3,6,1],[3,7,1]] },
  C3H8:  { name: 'Propane', formula: 'C3H8', fact: 'The bottled gas behind many barbecues.', atoms: [['C',-1,0],['C',0,0],['C',1,0],['H',-1,-1],['H',-2,0],['H',-1,1],['H',0,-1],['H',0,1],['H',1,-1],['H',2,0],['H',1,1]], bonds: [[0,1,1],[1,2,1],[0,3,1],[0,4,1],[0,5,1],[1,6,1],[1,7,1],[2,8,1],[2,9,1],[2,10,1]] },
};
