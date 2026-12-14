// =====================================================================
//  ChemLab 2: Atomic Rescue  —  art.ts
//  Connects the pixel art in gfx.ts to the game: animation frame lists,
//  tile sets for each zone and the animated liquid tile.
//  No top-level code: Art.init() once, Art.setZone(z) per level.
// =====================================================================
enum C { Clear = 0, White = 1, Red = 2, Pink = 3, Orange = 4, Yellow = 5, Teal = 6, Green = 7, Blue = 8, LBlue = 9, Purple = 10, Gray = 11, DPurple = 12, Tan = 13, Brown = 14, Black = 15 }

namespace Art {
    export enum T { Empty = 0, Top = 1, Fill = 2, Plat = 3, LiqTop = 4, Liq = 5, Metal = 6, Shards = 7, Gate0 = 8, Gate1 = 9, Gate2 = 10, Panel = 11, Window = 12, Shelf = 13, PipeH = 14, PipeV = 15, Sign = 16, Poster = 17, Vent = 18 }
    export let zone: number
    export let tiles: Image[]
    export let bg: Image
    export let accent: number
    export let liqColor: number
    let liqFrames: Image[]
    let liqTop: Image
    export let heroR: Image[]     // idle0, idle1, run0..3, jump, hurt
    export let heroL: Image[]
    export let blob: Image[]
    export let bot: Image[]
    export let fume: Image[]
    export let atoms: Image[][]   // [element][frame]
    export let elec: Image[]
    export let shower: Image[]
    export let portal: Image[]
    export let crumble: Image[]
    export let flame: Image[]
    export let orb: Image[]
    export let consoleImg: Image[]
    export let boss: Image[]
    export let elColor: number[]

    export function isSolid(t: number): boolean {
        return t == T.Top || t == T.Fill || t == T.Metal || t == T.Gate0 || t == T.Gate1 || t == T.Gate2
    }
    export function isGate(t: number): boolean { return t == T.Gate0 || t == T.Gate1 || t == T.Gate2 }

    export function init() {
        heroR = [Gfx.heroIdle0(), Gfx.heroIdle1(), Gfx.heroRun0(), Gfx.heroRun1(), Gfx.heroRun2(), Gfx.heroRun3(), Gfx.heroJump(), Gfx.heroHurt()]
        heroL = []
        for (let i = 0; i < heroR.length; i++) { const c = heroR[i].clone(); c.flipX(); heroL.push(c) }
        blob = [Gfx.blob0(), Gfx.blob1()]
        bot = [Gfx.bot0(), Gfx.bot1()]
        fume = [Gfx.fume0(), Gfx.fume1()]
        atoms = [[Gfx.atomH0(), Gfx.atomH1()], [Gfx.atomO0(), Gfx.atomO1()], [Gfx.atomC0(), Gfx.atomC1()], [Gfx.atomN0(), Gfx.atomN1()],
        [Gfx.atomNa0(), Gfx.atomNa1()], [Gfx.atomCl0(), Gfx.atomCl1()], [Gfx.atomMg0(), Gfx.atomMg1()]]
        elColor = [C.White, C.Red, C.Gray, C.Blue, C.Purple, C.Green, C.Teal]
        elec = [Gfx.elec0(), Gfx.elec1()]
        shower = [Gfx.shower0(), Gfx.shower1()]
        portal = [Gfx.portal0(), Gfx.portal1()]
        crumble = [Gfx.crumble0(), Gfx.crumble1()]
        flame = [Gfx.flame0(), Gfx.flame1(), Gfx.flame2(), Gfx.flame3()]
        orb = [Gfx.orb0(), Gfx.orb1()]
        consoleImg = [Gfx.console0(), Gfx.console1(), Gfx.console2()]
        boss = [Gfx.boss0(), Gfx.boss1(), Gfx.boss2()]
    }

    export function setZone(z: number) {
        zone = z
        let top: Image, fill: Image, plat: Image, liq: Image, panel: Image
        if (z == 0) { top = Gfx.t0_top(); fill = Gfx.t0_fill(); plat = Gfx.t0_plat(); liq = Gfx.t0_liq(); panel = Gfx.t0_panel(); liqFrames = [Gfx.t0_liqtop0(), Gfx.t0_liqtop1(), Gfx.t0_liqtop2()]; bg = Gfx.bg0() }
        else if (z == 1) { top = Gfx.t1_top(); fill = Gfx.t1_fill(); plat = Gfx.t1_plat(); liq = Gfx.t1_liq(); panel = Gfx.t1_panel(); liqFrames = [Gfx.t1_liqtop0(), Gfx.t1_liqtop1(), Gfx.t1_liqtop2()]; bg = Gfx.bg1() }
        else { top = Gfx.t2_top(); fill = Gfx.t2_fill(); plat = Gfx.t2_plat(); liq = Gfx.t2_liq(); panel = Gfx.t2_panel(); liqFrames = [Gfx.t2_liqtop0(), Gfx.t2_liqtop1(), Gfx.t2_liqtop2()]; bg = Gfx.bg2() }
        accent = [C.LBlue, C.Orange, C.Pink][z]
        liqColor = [C.Green, C.Yellow, C.Pink][z]
        liqTop = liqFrames[0].clone()
        tiles = [image.create(16, 16), top, fill, plat, liqTop, liq, Gfx.metal(), Gfx.shards(), Gfx.gate0(), Gfx.gate1(), Gfx.gate2(),
            panel, Gfx.d_window(), Gfx.d_shelf(), Gfx.d_pipeH(), Gfx.d_pipeV(), Gfx.d_sign(), Gfx.d_poster(), Gfx.d_vent()]
    }
    export function animateTiles(wave: number) {
        if (liqTop == null) return
        liqTop.fill(0)
        liqTop.drawTransparentImage(liqFrames[wave % 3], 0, 0)
    }
}