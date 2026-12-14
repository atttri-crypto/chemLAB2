// =====================================================================
//  ChemLab 2: Atomic Rescue  —  levels.ts
//  Map builder + 3 zone layouts. Maps are 200 x 12 tiles (3200 px,
//  about 45 s of non-stop running) stored as a byte Buffer.
//  Each Synthesis Gate needs the atoms placed in the section before it.
//  No top-level code: call Levels.build(zone).
// =====================================================================
enum S { Mover = 0, Lift = 1, Crumble = 2, Flame = 3, Drip = 4, Blob = 5, Fume = 6, Bot = 7, Elec = 8, Atom = 9, Codex = 10, Heart = 11, Cp = 12, Boss = 13, Console = 14, Exit = 15, Drop = 16, Orb = 17, BossAtom = 18 }

namespace Levels {
    export enum Dim { W = 200, H = 12 }
    export let map: Buffer
    export let w: number
    export let sk: number[]
    export let sx: number[]
    export let sy: number[]
    export let sa: number[]
    export let sb: number[]
    export let gateCols: number[]
    export let exitCol: number
    export let arenaA: number
    export let arenaG: number
    let cur: number
    let g: number
    let codexN: number
    let seed: number

    function rnd(n: number): number { seed = (seed * 75 + 74) % 65537; return seed % n }
    export function get(c: number, r: number): number {
        if (c < 0 || c >= Dim.W || r < 0 || r >= Dim.H) return 0
        return map.getUint8(4 + c + r * Dim.W)
    }
    export function set(c: number, r: number, t: number) { if (c >= 0 && c < Dim.W && r >= 0 && r < Dim.H) map.setUint8(4 + c + r * Dim.W, t) }
    function col(c: number, top: number, t: number) { for (let r = top; r < Dim.H; r++) set(c, r, t) }
    function spawn(k: number, x: number, y: number, a: number, b: number) { sk.push(k); sx.push(x); sy.push(y); sa.push(a); sb.push(b) }
    function elec(c: number, r: number) { spawn(S.Elec, c * 16 + 8, Math.max(1, r) * 16 + 8, 0, 0) }
    // atom of element el, dc columns from the cursor, dr rows above the ground
    function atom(dc: number, dr: number, el: number) { spawn(S.Atom, (cur + dc) * 16 + 8, (g - dr) * 16 + 8, el, 0) }

    // ---------------- terrain ----------------
    function G(n: number) { for (let i = 0; i < n; i++) { set(cur + i, g, Art.T.Top); col(cur + i, g + 1, Art.T.Fill) } cur += n }
    function up(k: number) { g = Math.max(5, g - k) }
    function down(k: number) { g = Math.min(10, g + k) }
    function gap(n: number) { elec(cur + Math.idiv(n, 2), g - 3); cur += n }
    function steps(k: number, len: number, dir: number) { for (let j = 0; j < k; j++) { if (dir > 0) up(1); else down(1); G(len) } }
    // stones: 1 platforms, 2 crumbling, 3 moving platform. el >= 0 puts an atom above the middle
    function pool(n: number, stones: number, fume: boolean, el: number) {
        const x0 = cur
        for (let i = 0; i < n; i++) { set(x0 + i, g, Art.T.LiqTop); set(x0 + i, g + 1, Art.T.Liq); col(x0 + i, g + 2, Art.T.Fill) }
        if (stones == 3) spawn(S.Mover, x0 * 16, (g - 1) * 16, x0 * 16, (x0 + n) * 16 - 32)
        else for (let i = 1; i < n - 1; i += (stones == 1 ? 4 : 3)) {
            for (let j = 0; j < 2 && i + j < n - 1; j++) {
                if (stones == 1) set(x0 + i + j, g - 1, Art.T.Plat)
                else spawn(S.Crumble, (x0 + i + j) * 16, (g - 1) * 16, 0, 0)
            }
        }
        if (fume) spawn(S.Fume, (x0 + Math.idiv(n, 2)) * 16, (g - 4) * 16, (Math.idiv(n, 2) - 1) * 16, 0)
        if (el >= 0) spawn(S.Atom, (x0 + Math.idiv(n, 2)) * 16 + 8, (g - 3) * 16 + 8, el, 0)
        for (let i = 2; i < n - 1; i += 4) elec(x0 + i, g - 3)
        cur += n
    }
    function mover(n: number) { spawn(S.Mover, cur * 16, g * 16, cur * 16, (cur + n) * 16 - 32); elec(cur + Math.idiv(n, 2), g - 2); cur += n }
    function lift(k: number) { spawn(S.Lift, cur * 16, g * 16, g * 16, (g - k) * 16); cur += 2; up(k) }
    function crumbles(n: number) { for (let i = 0; i < n; i++) spawn(S.Crumble, (cur + i) * 16, g * 16, 0, 0); elec(cur + Math.idiv(n, 2), g - 2); cur += n }
    function flames(n: number, every: number) {
        const x0 = cur; G(n)
        let k = 0
        for (let i = 2; i < n - 1; i += every) { spawn(S.Flame, (x0 + i) * 16 + 3, g * 16, k * 700, 0); k++ }
    }
    function shards(n: number) { G(n); for (let i = 2; i < n - 2; i++) set(cur - n + i, g - 1, Art.T.Shards) }
    function crates(w2: number, h: number) {
        for (let i = 0; i < w2; i++) { set(cur + i, g - h, Art.T.Top); col(cur + i, g - h + 1, Art.T.Fill); set(cur + i, g, Art.T.Fill) }
        cur += w2
    }
    function plats(n: number, dcs: number[], drs: number[]) {
        for (let k = 0; k < dcs.length; k++) { set(cur + dcs[k], g - drs[k], Art.T.Plat); set(cur + dcs[k] + 1, g - drs[k], Art.T.Plat) }
        cur += n
    }
    function cp() { G(3); spawn(S.Cp, (cur - 2) * 16, g * 16, 0, 0) }
    function gate() {
        const c = cur; G(1)
        set(c, g - 1, Art.T.Gate2); set(c, g - 2, Art.T.Gate1); set(c, g - 3, Art.T.Gate0)
        for (let r = 0; r < g - 3; r++) set(c, r, Art.T.Metal)
        gateCols.push(c)
        G(2)
    }
    function exit() {
        G(4); exitCol = cur; spawn(S.Exit, cur * 16 + 10, g * 16, 0, 0); G(5)
        for (let c = cur; c < Dim.W; c++) col(c, 0, Art.T.Metal)
    }
    function arena() {
        while (g < 9) { down(1); G(2) }
        cp(); G(2)
        const a = cur
        G(22)
        set(a + 5, g - 2, Art.T.Plat); set(a + 6, g - 2, Art.T.Plat); set(a + 15, g - 2, Art.T.Plat); set(a + 16, g - 2, Art.T.Plat)
        arenaA = a; arenaG = g
        spawn(S.Boss, (a + 11) * 16, g * 16 - 44, 0, 0)
        spawn(S.Console, (a + 11) * 16 + 8, g * 16, 0, 0)
        exitCol = a + 18
        for (let c = a + 22; c < Dim.W; c++) col(c, 0, Art.T.Metal)
    }
    // ---------------- creatures & items ----------------
    function blob(dc: number) { spawn(S.Blob, (cur + dc) * 16 + 8, g * 16, 0, 0) }
    function fume(dc: number, dr: number) { spawn(S.Fume, (cur + dc) * 16, (g - dr) * 16, 40, 0) }
    function bot(dc: number, dr: number, range: number) { spawn(S.Bot, (cur + dc) * 16, (g - dr) * 16, range * 16, 0) }
    function drip(dc: number) { spawn(S.Drip, (cur + dc) * 16 + 8, Math.max(1, g - 5) * 16, 1300 + rnd(700), 0) }
    function codex(dc: number) { spawn(S.Codex, (cur + dc) * 16 + 8, (g - 1) * 16 + 6, codexN, 0); codexN++ }
    function heart(dc: number) { spawn(S.Heart, (cur + dc) * 16 + 8, (g - 1) * 16 + 8, 0, 0) }
    function elecRow(dc: number, n: number, dr: number) { for (let i = 0; i < n; i++) elec(cur + dc + i, g - dr) }

    export function build(z: number) {
        seed = 77 + z * 41
        map = control.createBuffer(4 + Dim.W * Dim.H)
        map.setNumber(NumberFormat.UInt16LE, 0, Dim.W)
        map.setNumber(NumberFormat.UInt16LE, 2, Dim.H)
        sk = []; sx = []; sy = []; sa = []; sb = []
        gateCols = []; exitCol = 0; arenaA = 0; arenaG = 0
        cur = 0; g = 9; codexN = 0
        if (z == 0) zone1()
        else if (z == 1) zone2()
        else zone3()
        w = cur
        decorate()
    }
    // elements: 0 H, 1 O, 2 C, 3 N, 4 Na, 5 Cl, 6 Mg
    // ---- ZONE 1: ATOM ARCHIVE — gates H2O, NaCl, CO2 ----
    function zone1() {
        G(10); codex(-6); elecRow(-4, 3, 2); atom(-1, 1, 0)
        crates(2, 1); G(5); blob(-3)
        gap(3); G(5); atom(-2, 3, 0)
        steps(2, 3, 1); G(4); blob(-3)
        pool(9, 1, false, 1); G(4)
        cp(); gate(); G(3)                                   // H2O = 2 H + 1 O
        steps(2, 3, 1); G(9); atom(-5, 1, 4); drip(-7); drip(-3)
        down(2); G(6); blob(-2); blob(-4)
        mover(9); G(4); heart(-2)
        crates(1, 1); crates(1, 2); G(3); atom(-2, 3, 5)
        gap(3); G(2); gap(3); G(4); codex(-2)
        cp(); gate(); G(3)                                   // NaCl = 1 Na + 1 Cl
        plats(12, [1, 4, 7, 10], [1, 2, 2, 1]); atom(-6, 4, 2); G(5); blob(-2)
        shards(7); atom(-4, 3, 1); G(3)
        pool(11, 3, true, 1); G(4); blob(-2)
        crates(2, 2); atom(-1, 3, 0); G(3)
        cp(); gate(); G(3)                                   // CO2 = 1 C + 2 O
        gap(3); G(5); blob(-3); elecRow(-4, 3, 2)
        exit()
    }
    // ---- ZONE 2: BONDING WORKS — gates NH3, CH4, MgO ----
    function zone2() {
        G(10); codex(-6); atom(-2, 1, 3)
        pool(6, 1, false, 0); G(4); blob(-2); atom(-1, 3, 0)
        crumbles(5); G(4); atom(-2, 1, 0)
        flames(9, 3); G(2)
        cp(); gate(); G(3)                                   // NH3 = 1 N + 3 H
        G(6); drip(-5); drip(-2); atom(-3, 1, 2)
        pool(10, 2, false, 0); G(3); atom(-1, 3, 0)
        mover(9); G(3); blob(-1); atom(-2, 1, 0)
        flames(10, 3); atom(-5, 3, 0); codex(-2)
        cp(); gate(); G(3)                                   // CH4 = 1 C + 4 H
        lift(3); G(5); atom(-2, 2, 6); steps(2, 3, -1); G(3); heart(-2)
        crumbles(7); G(4); bot(-2, 3, 2)
        pool(12, 2, true, 1); G(3)
        flames(8, 3)
        cp(); gate(); G(3)                                   // MgO = 1 Mg + 1 O
        mover(9); G(4); blob(-2)
        exit()
    }
    // ---- ZONE 3: STOICHIOMETRY CORE — gates NaOH, HCl, H2O2, then DE-COMP ----
    function zone3() {
        G(10); codex(-6); atom(-2, 1, 4)
        flames(9, 3); atom(-5, 3, 1); G(2)
        pool(9, 2, true, 0); G(3); blob(-2)
        cp(); gate(); G(3)                                   // NaOH = Na + O + H
        mover(9); bot(-5, 3, 3); G(3); atom(-2, 1, 0)
        crumbles(6); G(3); blob(-1)
        pool(10, 1, true, 5); G(3); codex(-2)
        cp(); gate(); G(3)                                   // HCl = H + Cl
        lift(3); G(8); atom(-4, 1, 0); atom(-2, 1, 1); steps(2, 3, -1); G(3); heart(-2)
        shards(7); atom(-4, 3, 0); gap(3); G(3); atom(-2, 2, 1)
        cp(); gate(); G(3)                                   // H2O2 = 2 H + 2 O
        flames(9, 3); crumbles(5); G(3); bot(-2, 3, 2)
        arena()
    }

    // ---- background detail tiles (not solid): windows, shelves, posters, pipes ----
    function decorate() {
        const decor = [Art.T.Window, Art.T.Shelf, Art.T.Poster, Art.T.Sign, Art.T.Vent, Art.T.Shelf, Art.T.Window]
        let c = 3
        while (c < w - 3) {
            let top = -1
            for (let r = 2; r < Dim.H; r++) { if (get(c, r) != 0) { top = r; break } }
            if (top >= 5 && get(c, top) == Art.T.Top && get(c, top - 3) == 0 && get(c, top - 4) == 0 && get(c - 1, top - 3) == 0 && get(c + 1, top - 3) == 0) {
                set(c, top - 3, decor[rnd(decor.length)])
                if (rnd(3) == 0 && get(c + 1, top) == Art.T.Top && get(c + 1, top - 3) == 0) set(c + 1, top - 3, Art.T.Panel)
                c += 5 + rnd(5)
            } else c++
        }
        // ceiling pipes
        for (let x = 0; x < w; x++) if (get(x, 0) == 0 && Math.idiv(x, 9) % 3 != 2) set(x, 0, Art.T.PipeH)
        for (let x = 6; x < w; x += 17 + rnd(8)) {
            for (let r = 1; r < 3; r++) if (get(x, r) == 0) set(x, r, Art.T.PipeV)
        }
    }
}