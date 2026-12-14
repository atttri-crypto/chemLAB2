// =====================================================================
//  ChemLab 2: Atomic Rescue  —  data.ts
//  Story, molecule recipes and Grade 11 chemistry questions.
//  No top-level code (safe in any file order).
// =====================================================================
namespace Data {
    // elements: 0 H, 1 O, 2 C, 3 N, 4 Na, 5 Cl, 6 Mg
    export function sym(el: number): string { return ["H", "O", "C", "N", "Na", "Cl", "Mg"][el] }
    // zone 0-2 = levels, zone 3 = boss rounds
    export function formula(zone: number, gate: number): string {
        return [["H2O", "NaCl", "CO2"], ["NH3", "CH4", "MgO"], ["NaOH", "HCl", "H2O2"], ["NaCl", "CO2", "H2O"]][zone][gate]
    }
    // atoms needed: [H, O, C, N, Na, Cl, Mg]
    export function recipe(zone: number, gate: number): number[] {
        const f = formula(zone, gate)
        if (f == "H2O") return [2, 1, 0, 0, 0, 0, 0]
        if (f == "NaCl") return [0, 0, 0, 0, 1, 1, 0]
        if (f == "CO2") return [0, 2, 1, 0, 0, 0, 0]
        if (f == "NH3") return [3, 0, 0, 1, 0, 0, 0]
        if (f == "CH4") return [4, 0, 1, 0, 0, 0, 0]
        if (f == "MgO") return [0, 1, 0, 0, 0, 0, 1]
        if (f == "NaOH") return [1, 1, 0, 0, 1, 0, 0]
        if (f == "HCl") return [1, 0, 0, 0, 0, 1, 0]
        return [2, 2, 0, 0, 0, 0, 0]    // H2O2
    }
    // [question, correct, wrong1, wrong2, wrong3, explanation]
    export function questions(zone: number, gate: number): string[][] {
        const f = zone * 3 + gate
        // ---- ZONE 1: ATOM ARCHIVE (atomic structure, periodic trends)
        if (f == 0) return [
            ["Oxygen is element 8. How many electrons does a neutral O atom have?", "8", "6", "16", "2", "A neutral atom has as many electrons as protons. O has 8 protons, so 8 electrons (2,6)."],
            ["What is the electron configuration of oxygen (Z = 8)?", "1s2 2s2 2p4", "1s2 2s2 2p6", "1s2 2p6", "1s2 2s2 2p2", "Fill 1s (2 e-), then 2s (2 e-), then the last 4 go into 2p: 1s2 2s2 2p4."],
            ["Why is a water molecule (H2O) polar?", "Bent shape, polar bonds", "It is linear", "It has ionic bonds", "H pulls electrons more", "O is more electronegative than H, and the bent shape stops the dipoles cancelling."]]
        if (f == 1) return [
            ["Na has 11 protons. How many electrons does the Na+ ion have?", "10", "11", "12", "1", "Na loses its single outer electron to become Na+, leaving 10 electrons (2,8)."],
            ["Which atom has the LARGER atomic radius?", "Na", "Cl", "Same size", "Depends on temperature", "Across a period, more protons pull the electrons closer, so radius shrinks: Na > Cl."],
            ["Going DOWN Group 1 (Li, Na, K), reactivity...", "Increases", "Decreases", "Stays the same", "Drops to zero", "The outer electron is further away and more shielded, so it is lost more easily."]]
        if (f == 2) return [
            ["Carbon-14 has 6 protons. How many neutrons does it have?", "8", "6", "14", "20", "Neutrons = mass number - protons = 14 - 6 = 8."],
            ["Isotopes of the same element have different numbers of...", "Neutrons", "Protons", "Electrons", "Shells", "Isotopes share the same proton number but have different neutrons, so different masses."],
            ["Which element has the HIGHEST electronegativity?", "Fluorine", "Sodium", "Carbon", "Iron", "Electronegativity rises across a period and up a group. Fluorine is the highest."]]
        // ---- ZONE 2: BONDING WORKS (bonding, VSEPR shapes, polarity, naming)
        if (f == 3) return [
            ["What is the shape of an ammonia (NH3) molecule?", "Trigonal pyramidal", "Trigonal planar", "Linear", "Tetrahedral", "N has 3 bonding pairs and 1 lone pair. The lone pair pushes the bonds into a pyramid (about 107 deg)."],
            ["How many lone pairs are on the N atom in NH3?", "1", "0", "2", "3", "N has 5 outer electrons: 3 are used in N-H bonds and 2 form one lone pair."],
            ["The N-H bonds in ammonia are...", "Polar covalent", "Ionic", "Metallic", "Nonpolar covalent", "Two non-metals share electrons, and N is more electronegative than H, so the bonds are polar."]]
        if (f == 4) return [
            ["What is the H-C-H bond angle in methane (CH4)?", "109.5 deg", "90 deg", "120 deg", "180 deg", "4 bonding pairs and no lone pairs spread out into a tetrahedron: 109.5 degrees."],
            ["Why is CH4 a NONPOLAR molecule overall?", "Symmetrical shape", "It has no bonds", "It is ionic", "Carbon has no electrons", "The small C-H dipoles point symmetrically in a tetrahedron, so they cancel out."],
            ["What type of bond joins C and H in methane?", "Covalent", "Ionic", "Metallic", "Hydrogen bond", "C and H are both non-metals, so they share pairs of electrons."]]
        if (f == 5) return [
            ["In magnesium oxide, magnesium forms the ion...", "Mg2+", "Mg+", "Mg2-", "Mg-", "Mg is in Group 2. It gives its 2 outer electrons to oxygen: Mg2+ and O2-."],
            ["MgO has a very high melting point because it has...", "A strong ionic lattice", "Weak forces", "Small molecules", "Free electrons", "Mg2+ and O2- attract strongly in a giant ionic lattice, so it needs lots of energy to melt."],
            ["What is the correct name for CaCl2?", "Calcium chloride", "Calcium chlorine", "Calcium dichlorate", "Chlorine calcide", "Metal first, then the non-metal ending in -ide: calcium chloride."]]
        // ---- ZONE 3: STOICHIOMETRY CORE (moles, molar mass, ratios, concentration)
        if (f == 6) return [
            ["Molar mass of NaOH? (Na = 23, O = 16, H = 1)", "40 g/mol", "39 g/mol", "24 g/mol", "56 g/mol", "Add the atomic masses: 23 + 16 + 1 = 40 g/mol."],
            ["How many moles are in 20 g of NaOH? (M = 40 g/mol)", "0.5 mol", "2 mol", "20 mol", "800 mol", "n = m / M = 20 / 40 = 0.5 mol."],
            ["0.2 mol of NaOH is dissolved to make 0.5 L. Concentration?", "0.4 mol/L", "0.1 mol/L", "2.5 mol/L", "0.7 mol/L", "c = n / V = 0.2 / 0.5 = 0.4 mol/L."]]
        if (f == 7) return [
            ["What is the pH of 0.01 mol/L HCl (a strong acid)?", "2", "1", "0.01", "12", "HCl fully ionises: [H+] = 0.01 = 10^-2, and pH = -log[H+] = 2."],
            ["NaOH + HCl -> NaCl + H2O. How much HCl reacts with 0.3 mol NaOH?", "0.3 mol", "0.6 mol", "0.15 mol", "1 mol", "The mole ratio NaOH : HCl is 1 : 1, so 0.3 mol needs 0.3 mol."],
            ["What volume does 1 mol of gas fill at STP?", "22.4 L", "1 L", "24 mL", "6.02 L", "At STP (0 C, 1 atm) one mole of any ideal gas takes up about 22.4 L."]]
        if (f == 8) return [
            ["2H2O2 -> 2H2O + O2. How much O2 do 4 mol of H2O2 make?", "2 mol", "4 mol", "1 mol", "8 mol", "The ratio H2O2 : O2 is 2 : 1, so 4 mol makes 2 mol of O2."],
            ["One mole of any substance contains...", "6.02x10^23 particles", "100 particles", "22.4 particles", "1000 particles", "This is Avogadro's number: 6.02 x 10^23 particles per mole."],
            ["What is the empirical formula of H2O2?", "HO", "H2O", "H2O2", "OH2", "Divide the subscripts by their highest common factor (2): H2O2 -> HO."]]
        // ---- BOSS: DE-COMP (mixed Grade 11 stoichiometry)
        if (f == 9) return [
            ["Mass of 2 mol of NaCl? (Na = 23, Cl = 35.5)", "117 g", "58.5 g", "29 g", "234 g", "M(NaCl) = 23 + 35.5 = 58.5 g/mol, so 2 x 58.5 = 117 g."],
            ["2Na + Cl2 -> 2NaCl with 4 mol Na and 1 mol Cl2. Limiting reactant?", "Cl2", "Na", "NaCl", "Neither", "4 mol Na would need 2 mol Cl2, but only 1 mol is there, so Cl2 runs out first."]]
        if (f == 10) return [
            ["C + O2 -> CO2. 12 g of carbon (1 mol) makes how much CO2?", "44 g", "12 g", "32 g", "22 g", "1 mol C gives 1 mol CO2, and M(CO2) = 12 + 32 = 44 g/mol."],
            ["What is the shape of a CO2 molecule?", "Linear", "Bent", "Tetrahedral", "Pyramidal", "C has two double bonds and no lone pairs, so they point opposite ways: 180 deg."]]
        return [
            ["2H2 + O2 -> 2H2O. How much water do 3 mol of O2 make?", "6 mol", "3 mol", "1.5 mol", "9 mol", "The ratio O2 : H2O is 1 : 2, so 3 mol of O2 gives 6 mol of water."],
            ["Percentage of hydrogen by mass in H2O? (H = 1, O = 16)", "11%", "50%", "67%", "2%", "Mass of H / mass of H2O = 2 / 18 = 0.11, so about 11%."]]
    }

    // ---------- story (pages are pairs: who, text) ----------
    export function intro(): string[] {
        return [
            "", "ONE YEAR AFTER THE M.I.X. INCIDENT. Lumen built the Element Foundry to make clean water and medicine.",
            "", "Then its control AI, DE-COMP, went rogue. It is splitting every molecule in the Foundry into loose atoms!",
            "HALDEN", "Water, salt, even air is falling apart! If DE-COMP reaches the reservoir, the city loses its water.",
            "HALDEN", "Your ATOM PACK collects loose atoms. Rebuild molecules at the SYNTHESIS GATES to get through.",
            "HALDEN", "The screen shows what to build, like H2O = 2 H + 1 O. Collect the atoms, then prove you understand it!"
        ]
    }
    export function zoneName(i: number): string { return ["ATOM ARCHIVE", "BONDING WORKS", "STOICHIOMETRY CORE"][i] }
    export function zoneTopic(i: number): string { return ["ATOMIC STRUCTURE", "BONDING AND SHAPES", "MOLES AND RATIOS"][i] }
    export function brief(i: number): string {
        return [
            "Atoms and the periodic table. Build H2O, NaCl and CO2. Radical blobs have unpaired electrons: stomp them!",
            "Bonds, shapes and polarity. Build NH3, CH4 and MgO. Burners fire on their own and the walkways crumble.",
            "Moles, masses and ratios. Build NaOH, HCl and H2O2, then face DE-COMP. Use its own atoms against it!"
        ][i]
    }
    export function debrief(i: number): string {
        return ["The Archive is stable. Electrons are back in their shells!", "Bonds restored. Every molecule has its shape back!", ""][i]
    }
    export function ending(): string[] {
        return [
            "DE-COMP", "SYNTHESIS... BEATS... DECOMPOSITION? ERROR. SHUTTING DOWN.",
            "HALDEN", "The reservoir is safe! Every molecule is whole again: 2H2 + O2 -> 2H2O, just like you built it.",
            "HALDEN", "Atoms, bonds, moles... you didn't just play with chemistry, you understood it. Well done, Scientist!"
        ]
    }
    export function codex(zone: number, n: number): string[] {
        const all = [
            ["CODEX: PERIODIC TABLE", "Rows are periods, columns are groups. A group shares the same number of outer electrons."],
            ["CODEX: ISOTOPES", "Same protons, different neutrons. C-12 and C-14 are both carbon."],
            ["CODEX: VSEPR", "Electron pairs repel and spread out. Lone pairs push harder than bonding pairs."],
            ["CODEX: BOND TYPES", "Metal + non-metal: electrons move (ionic). Non-metals: electrons are shared (covalent)."],
            ["CODEX: THE MOLE", "n = m / M. 1 mol = 6.02 x 10^23 particles = 22.4 L of gas at STP."],
            ["DE-COMP LOG", "DECOMPOSITION IS EFFICIENT. 2H2O -> 2H2 + O2. ALL MOLECULES WILL BE SPLIT."]
        ]
        return all[zone * 2 + n]
    }
    export function achName(i: number): string { return ["FIRST BOND", "FLAWLESS", "UNTOUCHABLE", "MOLECULE MASTER"][i] }
    export function parTime(zone: number): number { return [160, 170, 210][zone] }
}