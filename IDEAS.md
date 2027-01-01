# Molecule Rush — Ideas to Make It Better & Longer

Exploration notes for expanding Molecule Rush from a 13-level chemistry game into a deeper, longer, and more tactile learning experience while keeping its zero-build, *Everyday Chemistry* feel.

---

## 1. Make It Longer: New Chemistry Chapters (13 → ~28 Levels)

Currently the game covers 5 elements (`H`, `O`, `N`, `C`, `He`), 21 molecules, and 13 levels across 3 parts. Adding 4–5 new parts introduces genuinely new mechanics instead of just larger versions of the same puzzles.

1. **Part 4 — Element Families (Halogens & Sulfur)**
   - Add `Cl`, `F` (1 hand) and `S` (2 hands) — building `HCl`, `Cl₂`, `H₂S`, `SO₂`, `C₂F₄` (Teflon monomer).
   - Teaches *why* elements in the same column of the periodic table have the same number of hands (`O` and `S` behave like siblings; `H`, `F`, `Cl` all make 1 bond).
2. **Part 5 — Carbon Rings & Shapes**
   - Allow bonding two atoms *inside the same molecule* (currently blocked in [rules.js](rules.js) because molecules are assumed to be trees).
   - Unlocks cyclopropane, cyclohexane, benzene, and simple ring skeletons.
3. **Part 6 — Ions, Salts & Acids (New Core Mechanic)**
   - Introduce electron *transfer* instead of sharing: `Na` or `Mg` hands over a glowing electron to `Cl` or `O`, turning them into `+` and `−` charged ions that attract magnetically into salts (`NaCl`, `MgO`).
   - Add acid–base neutralization (`HCl + NaOH → NaCl + H₂O`).
4. **Part 7 — Deeper Reactions (Balancing, Catalysts & Energy)**
   - **Real equation balancing:** Level 13 ([levels.js](levels.js)) currently pre-spawns the exact balanced reactants. Add a pre-step or dispenser where players pick how many reactant molecules to add, or include excess reactants so leftover molecules visually teach *limiting reagents*.
   - **Catalyst zones:** In the Haber process (`N₂ + 3 H₂ → 2 NH₃`) or a catalytic converter (`2 CO + O₂ → 2 CO₂`), make `N≡N` genuinely hard to break unless dragged onto an iron/platinum catalyst pad that weakens the triple bond.
   - **Bond-energy bar:** Show energy going *in* when breaking bonds and *bursting out* with heat sparks when stronger bonds form in combustion (`CH₄ + 2 O₂ → CO₂ + 2 H₂O`).
5. **Part 8 — Everyday Chemistry & Giant Chains**
   - Short polymer chains (linking ethylene monomers), soap/polarity concepts, or building a simple amino acid (glycine) and joining two with a peptide bond (releasing `H₂O`).

---

## 2. Make It Longer: Replayable Modes & Collection

6. **Molecule Field Guide (Discovery Book)**
   - [molecules.js](molecules.js) already includes 6 real molecules (`H₂O₂`, `CH₂O`, `HCN`, `CH₄O`, `CH₅N`, `N₂H₄`) not required by any level.
   - Turn those (plus 30+ new ones) into an illustrated collectible book (`14 / 50 discovered`) displaying structure, formula, and everyday facts—rewarding curiosity during regular play.
7. **Free Lab (Sandbox Mode)**
   - Pick any unlocked elements to float in the arena, experiment freely, see live names/formulas/facts for anything built, and hunt for undiscovered entries in the Field Guide.
8. **"Molecule Rush" Arcade Mode**
   - Live up to the title with an optional wave/order-queue mode separate from the calm campaign: molecule orders arrive on a queue, completing them builds a combo streak, and unlocked elements mix in as rounds escalate.
9. **Mastery / Mystery Challenges**
   - Formula-only goal cards that hide the structure diagram (e.g., *"Find 2 different isomers of C₄H₁₀"* or *"Build CH₂O from the formula alone"*), shifting from visual copying to real chemistry problem-solving.

---

## 3. Make It Better: Controls & Gameplay Feel

10. **Break a Single Bond (Not the Whole Atom)**
    - Currently long-pressing an atom breaks *all* of its bonds ([rules.js](rules.js)), which is punishing on larger molecules like propane or acetic acid.
    - Let players tap/hold/right-click/swipe a **single bond** to disconnect just that link, while keeping long-press on an atom as "release all".
11. **Better Multi-Bond Targeting**
    - Enlarge the bond-midpoint `+` hit target (currently `13px` in [game.js](game.js)) and visually highlight which bond will tighten so multi-bond molecules like `CO₂` and acetic acid feel smooth on both touch and mouse.
12. **HUD Reset / Undo & Calmer WIP Molecules**
    - Add a **Reset level** button in the HUD (especially helpful in reaction levels if atoms get tangled).
    - Slightly dampen random drift on partially built molecules so works-in-progress don't wander away while grabbing the next atom.
13. **Live Atom Counter in Reaction Levels**
    - Show a live conservation tally (`C: 1 · H: 4 · O: 4`) and highlight reactant/product terms in the equation card as bonds break and form.

---

## 4. Make It Better: Visuals, Personality & Audio

14. **Distinct Chapter Themes**
    - Replace the single yellow honeycomb background ([game.js](game.js)) with per-chapter palettes and subtle patterns (sunny yellow for *Atoms & Bonds*, green/teal for *Carbon & Life*, warm amber/coral for *Reactions*, crisp blue for *Ions & Salts*).
15. **More Atom Personality & Visual Feedback**
    - Noble gases (`He`, `Ne`) wobble/sparkle with a "full shell" halo when bumped.
    - Bonds stretch and glow with heat sparks while held to break, with triple bonds vibrating harder than single bonds.
    - Add a simple outer-shell / periodic table mini-diagram on intro cards so players visually connect "hands" to valence electrons.
16. **Richer Audio ([sound.js](sound.js))**
    - Add 3–4 chapter melodies (or harmonic layers that build as goal cards fill up) instead of a single 32-beat loop.
    - Split the mute toggle into separate **Music** and **SFX** controls.

---

## 5. Under-the-Hood Upgrades Needed to Scale Cleanly

17. **Generalize [rules.js](rules.js) for Rings & Arbitrary Elements**
    - Upgrade `signature()` from tree-only hashing to general small-graph canonicalization so cyclic molecules work cleanly without infinite recursion.
    - Update `formulaOf()` from hardcoded `['C', 'H', 'N', 'O']` to standard Hill notation (`C`, `H`, then all remaining elements alphabetically).
18. **Automated Level & Molecule Validator**
    - Because [rules.js](rules.js) has no DOM dependencies, add a small Node test script to verify every molecule has a unique valid signature, every atom's valence sums cleanly, and every reaction conserves exact atom counts as content scales to 50+ molecules and 30 levels.

---

## Suggested Starting Bundles

- **Quick high-impact win:** Single-bond snipping + Discovery Book + Sandbox + Chapter themes + Reset / Music–SFX split.
- **Big content expansion:** Halogens/Sulfur + Carbon Rings + Balancing & Catalyst reactions.
- **Arcade twist:** Timed "Molecule Rush" order mode + Mastery formula-only puzzles.
