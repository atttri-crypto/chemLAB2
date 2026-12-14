// =====================================================================
//  ChemLab 2: Atomic Rescue  —  main.ts
//  Game flow, atom inventory, Synthesis Gates, score, saving.
//  This is the ONLY file with top-level code (the last line).
// =====================================================================
namespace Game {
    export const PLAY = 1
    export const PAUSED = 2
    export const MENU = 0
    export let state: number
    export let zone: number
    export let score: number
    export let atoms: number[]        // collected atoms: H, O, C, N, Na, Cl, Mg
    export let gatesOpen: number
    export let electrons: number
    export let totalElectrons: number
    export let wrong: number
    export let hits: number
    export let unlocked: number
    export let best: number[]
    export let stars: number[]
    export let ach: number
    let used: number[]
    let gateCool: number
    let lastT: number
    let startT: number
    let wave: number
    let hinted: boolean

    export function boot() {
        state = MENU; zone = 0; score = 0; atoms = [0, 0, 0, 0, 0, 0, 0]; gatesOpen = 0; electrons = 0; totalElectrons = 0
        wrong = 0; hits = 0; used = []; gateCool = 0; lastT = game.runtime(); startT = 0; wave = 0; hinted = false
        load()
        Snd.init()
        Art.init()
        Art.setZone(0)
        Levels.build(0)
        UI.initRenderers()
        game.onUpdate(update)
        game.onUpdateInterval(160, () => { wave++; Art.animateTiles(wave) })
        scene.setBackgroundColor(C.Black)
        showTitle()
    }

    // ---------------- save data ----------------
    function load() {
        unlocked = settings.exists("cl2_unlocked") ? settings.readNumber("cl2_unlocked") : 0
        ach = settings.exists("cl2_ach") ? settings.readNumber("cl2_ach") : 0
        best = []; stars = []
        for (let i = 0; i < 3; i++) {
            best.push(settings.exists("cl2_best" + i) ? settings.readNumber("cl2_best" + i) : 0)
            stars.push(settings.exists("cl2_stars" + i) ? settings.readNumber("cl2_stars" + i) : 0)
        }
    }
    function save() {
        settings.writeNumber("cl2_unlocked", unlocked)
        settings.writeNumber("cl2_ach", ach)
        for (let i = 0; i < 3; i++) { settings.writeNumber("cl2_best" + i, best[i]); settings.writeNumber("cl2_stars" + i, stars[i]) }
    }
    export function unlockAll() { unlocked = 2; save() }
    export function unlock(i: number) {
        if (((ach >> i) & 1) != 0) return
        ach = ach | (1 << i); save()
        UI.toast("TROPHY: " + Data.achName(i))
    }
    export function achCount(): number { let n = 0; for (let i = 0; i < 4; i++) if (((ach >> i) & 1) != 0) n++; return n }
    export function totalBest(): number { return best[0] + best[1] + best[2] }
    export function totalStars(): number { return stars[0] + stars[1] + stars[2] }
    // (the zone select screen reads these names)
    export let level: number

    // ---------------- menus ----------------
    function showTitle() {
        state = MENU
        Art.setZone(0)
        UI.title((choice: number) => {
            if (choice == 0) UI.dialog(Data.intro(), () => showBrief(0))
            else if (choice == 1) showSelect()
            else UI.dialog(["", "MOVE: LEFT/RIGHT. JUMP: A or UP (hold to go higher). DOWN + A drops through a platform.",
                "", "Collect ATOMS. The top bar shows the molecule to build, like H2O = 2 H + 1 O.",
                "", "Walk into a SYNTHESIS GATE with the right atoms, then answer a chemistry question to open it."], showTitle)
        })
    }
    function showSelect() {
        state = MENU
        Art.setZone(Math.min(unlocked, 2))
        Snd.song(0)
        UI.select((z: number) => showBrief(z), showTitle)
    }
    function showBrief(z: number) {
        state = MENU
        Art.setZone(z)
        UI.brief(z, () => startLevel(z), showSelect)
    }

    // ---------------- level ----------------
    export function startLevel(z: number) {
        zone = z; level = z
        Art.setZone(z)
        Levels.build(z)
        Ents.clear()
        const W = Levels.Dim.W, H = Levels.Dim.H
        const walls = image.create(W, H)
        for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (Art.isSolid(Levels.get(c, r))) walls.setPixel(c, r, 2)
        tiles.setCurrentTilemap(tiles.createTilemap(Levels.map, walls, Art.tiles, TileScale.Sixteen))
        Ents.spawnAll()
        Player.create(24, 9 * 16 - 12)
        score = 0; atoms = [0, 0, 0, 0, 0, 0, 0]; gatesOpen = 0; electrons = 0; wrong = 0; hits = 0; used = []; gateCool = 0
        totalElectrons = 0; for (let i = 0; i < Levels.sk.length; i++) if (Levels.sk[i] == S.Elec) totalElectrons++
        lastT = game.runtime(); startT = lastT
        state = PLAY
        Snd.song(z + 1)
        UI.banner(Data.zoneName(z))
        UI.radio("HALDEN", "First molecule: " + Data.formula(z, 0) + ". Collect the atoms, then find the Synthesis Gate!")
    }
    export function putTile(c: number, r: number, t: number) {
        Levels.set(c, r, t)
        const loc = tiles.getTileLocation(c, r)
        tiles.setTileAt(loc, Art.tiles[t])
        tiles.setWallAt(loc, Art.isSolid(t))
    }

    // ---------------- molecules ----------------
    function bossRound(): number { return 3 - Ents.bossHp }
    export function recipeNow(): number[] {
        if (Ents.bossActive && !Ents.bossDead) return Data.recipe(3, Math.min(2, bossRound()))
        if (gatesOpen < 3) return Data.recipe(zone, gatesOpen)
        return []
    }
    export function formulaNow(): string {
        if (Ents.bossActive && !Ents.bossDead) return Data.formula(3, Math.min(2, bossRound()))
        if (gatesOpen < 3) return Data.formula(zone, gatesOpen)
        return ""
    }
    export function hasRecipe(): boolean {
        const r = recipeNow()
        for (let el = 0; el < 7; el++) if (atoms[el] < r[el]) return false
        return r.length > 0
    }
    export function missingText(): string {
        const r = recipeNow()
        let txt = ""
        for (let el = 0; el < 7; el++) if (atoms[el] < r[el]) txt = txt + (r[el] - atoms[el]) + " " + Data.sym(el) + " "
        return txt
    }
    function consume() {
        const r = recipeNow()
        for (let el = 0; el < 7; el++) atoms[el] -= r[el]
    }
    // which atom DE-COMP drops next: usually one you still need
    export function dropElement(): number {
        const r = recipeNow()
        if (randint(0, 9) < 7) for (let el = 0; el < 7; el++) if (atoms[el] < r[el]) return el
        return randint(0, 6)
    }

    function update() {
        const t = game.runtime()
        let dt = (t - lastT) / 1000
        lastT = t
        if (dt > 0.05) dt = 0.05
        if (dt < 0) dt = 0
        if (state != PLAY) return
        UI.tick(dt)
        Player.update(dt, t)
        if (state != PLAY) return
        Ents.update(dt, t)
        if (state != PLAY) return
        // synthesis gates
        const hero = Player.hero
        if (gateCool > 0) gateCool -= dt * 1000
        const ac = Math.idiv(hero.right + 2, 16)
        if (gateCool <= 0 && (Art.isGate(Levels.get(ac, Math.idiv(hero.y, 16))) || Art.isGate(Levels.get(ac, Math.idiv(hero.bottom - 2, 16))))) touchGate(ac)
    }

    // ---------------- questions ----------------
    function answered(correct: boolean, firstTry: boolean) {
        if (correct) score += firstTry ? 150 : 100
        else wrong++
    }
    function touchGate(col: number) {
        const idx = Levels.gateCols.indexOf(col)
        if (idx < 0) return
        gateCool = 1200
        if (!hasRecipe()) {
            Player.hero.x -= 10
            UI.toast("NEED " + missingText())
            if (!hinted) { hinted = true; UI.radio("HALDEN", "Not enough atoms for " + formulaNow() + "! Look around, they glow and spin.") }
            Snd.play(Snd.FX.Wrong)
            return
        }
        state = PAUSED
        used = []
        UI.quiz("SYNTHESIS GATE: " + formulaNow(), Data.questions(zone, idx), used, answered, (ok: boolean) => {
            state = PLAY; lastT = game.runtime(); Player.ignoreA = true
            if (ok) {
                const f = formulaNow()
                consume()
                for (let r = 0; r < Levels.Dim.H; r++) if (Art.isGate(Levels.get(col, r))) putTile(col, r, 0)
                gatesOpen++
                scene.cameraShake(3, 300); Snd.play(Snd.FX.Gate)
                Ents.popup(f + " BUILT!", Player.hero.x - 20, Player.hero.top - 6, C.Green)
                if (gatesOpen < 3) UI.radio("HALDEN", f + " rebuilt! Next molecule: " + formulaNow() + ".")
                else UI.radio("HALDEN", zone < 2 ? "All 3 molecules rebuilt! Head for the exit portal." : "Gates open! DE-COMP is just ahead...")
            } else {
                gateCool = 1200
                Player.hero.x -= 14
            }
        })
    }
    export function bossQuiz() {
        state = PAUSED
        used = []
        UI.quiz("SYNTHESIZER: " + formulaNow(), Data.questions(3, Math.min(2, bossRound())), used, answered, (ok: boolean) => {
            state = PLAY; lastT = game.runtime(); Player.ignoreA = true
            if (ok) { consume(); Ents.bossHit() }
        })
    }

    // ---------------- pickups & events ----------------
    export function addScore(n: number, x: number, y: number) { score += n; Ents.popup("+" + n, x, y, C.Yellow) }
    export function gotElectron() { electrons++; score += 10; Snd.play(Snd.FX.Electron) }
    export function gotAtom(el: number, x: number, y: number) {
        atoms[el]++; score += 25; Snd.play(Snd.FX.Atom)
        Ents.popup("+" + Data.sym(el), x - 6, y - 10, Art.elColor[el] == C.Gray ? C.White : Art.elColor[el])
    }
    export function gotHeart(x: number, y: number) {
        Snd.play(Snd.FX.Check)
        if (Player.hearts < Player.maxHearts) { Player.hearts++; Ents.popup("+1 HEART", x - 20, y - 6, C.Pink) }
        else addScore(100, x, y - 6)
    }
    export function gotCodex(n: number) {
        score += 50; Snd.play(Snd.FX.Check)
        const c = Data.codex(zone, n)
        state = PAUSED
        UI.dialog([c[0].indexOf("DE-COMP") >= 0 ? "DE-COMP" : "", c[0] + ": " + c[1]], () => { state = PLAY; lastT = game.runtime(); Player.ignoreA = true })
    }
    export function stomped(x: number, y: number) { addScore(50, x, y) }
    export function toast(msg: string) { UI.toast(msg) }
    export function radio(who: string, text: string) { UI.radio(who, text) }

    // ---------------- end of level ----------------
    export function gameOver() {
        state = PAUSED
        Snd.stop()
        UI.gameOver(() => {
            score = Math.max(0, score - 250)
            Player.respawnAtCheckpoint()
            state = PLAY; lastT = game.runtime(); Player.ignoreA = true
            Snd.song(Ents.bossActive ? 4 : zone + 1)
        }, () => { Ents.clear(); showSelect() })
    }
    export function levelComplete() {
        if (state != PLAY) return
        state = MENU
        Snd.stop(); Snd.fanfare()
        const secs = Math.idiv(game.runtime() - startT, 1000)
        const timeBonus = Math.max(0, (Data.parTime(zone) - secs) * 5)
        const heartBonus = Player.hearts * 50
        score += timeBonus + heartBonus
        const st = 1 + (electrons * 10 >= totalElectrons * 8 ? 1 : 0) + (wrong == 0 ? 1 : 0)
        if (zone == 0) unlock(0)
        if (wrong == 0) unlock(1)
        if (hits == 0) unlock(2)
        if (score > best[zone]) best[zone] = score
        if (st > stars[zone]) stars[zone] = st
        unlocked = Math.max(unlocked, Math.min(2, zone + 1))
        save()
        const mm = Math.idiv(secs, 60), ss = secs % 60
        const rows = ["TIME", "MOLECULES BUILT", "ELECTRONS", "WRONG ANSWERS", "BONUS", "SCORE"]
        const vals = [mm + ":" + (ss < 10 ? "0" : "") + ss, "" + (gatesOpen + (zone == 2 ? 3 : 0)), electrons + "/" + totalElectrons, "" + wrong, "+" + (timeBonus + heartBonus), "" + score]
        const z = zone
        Ents.clear()
        UI.results(z < 2 ? "ZONE RESTORED!" : "DE-COMP DEFEATED!", rows, vals, st, Data.debrief(z), () => {
            if (z < 2) showBrief(z + 1)
            else { Snd.song(5); UI.dialog(Data.ending(), () => UI.finale(showTitle)) }
        }, showSelect)
    }
}

Game.boot()