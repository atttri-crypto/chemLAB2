// =====================================================================
//  ChemLab 2: Atomic Rescue  —  ui.ts
//  Background, HUD (with the molecule you are building), title, story,
//  briefing, quiz, zone select, results, game over, ending.
//  Every screen is its own scene (pushScene/popScene).
//  No top-level code: UI.initRenderers() once, in the game scene.
// =====================================================================
namespace UI {
    let toastMsg: string
    let toastT: number
    let radioWho: string
    let radioText: string[]
    let radioT: number
    let bannerText: string
    let bannerT: number

    export function wrap(text: string, n: number): string[] {
        const words = text.split(" ")
        const lines: string[] = []
        let line = ""
        for (let i = 0; i < words.length; i++) {
            let w = words[i]
            while (w.length > n) { if (line.length > 0) { lines.push(line); line = "" } lines.push(w.substr(0, n)); w = w.substr(n, w.length - n) }
            if (line.length == 0) line = w
            else if (line.length + 1 + w.length <= n) line = line + " " + w
            else { lines.push(line); line = w }
        }
        if (line.length > 0) lines.push(line)
        return lines
    }
    function center(target: Image, text: string, y: number, col: number, font: image.Font) {
        target.print(text, Math.idiv(160 - text.length * font.charWidth, 2), y, col, font)
    }
    function panel(target: Image, x: number, y: number, w: number, h: number, border: number) {
        target.fillRect(x, y, w, h, C.Black)
        target.drawRect(x, y, w, h, border)
        target.drawRect(x + 1, y + 1, w - 2, h - 2, C.DPurple)
    }
    function hint(target: Image, text: string) {
        target.fillRect(0, 112, 160, 8, C.DPurple)
        center(target, text, 113, C.White, image.font5)
    }
    function open() { game.pushScene(); scene.setBackgroundColor(C.Black) }

    export function initRenderers() {
        toastT = 0; radioT = 0; bannerT = 0; radioText = []; radioWho = ""; toastMsg = ""; bannerText = ""
        scene.createRenderable(-10, (target: Image, camera: scene.Camera) => {
            drawParallax(target, camera.drawOffsetX)
        })
        scene.createRenderable(200, (target: Image, camera: scene.Camera) => {
            if (Game.state != Game.PLAY && Game.state != Game.PAUSED) return
            drawHud(target)
        })
    }
    // the zone background (128 x 100) scrolls at 30% speed behind the tilemap
    export function drawParallax(target: Image, camX: number) {
        if (Art.bg == null) return
        const ox = -(Math.idiv(camX * 3, 10) % 128)
        for (let x = ox; x < 160; x += 128) target.drawImage(Art.bg, x, 0)
    }

    // ------------------------------------------------------------------
    //  HUD
    // ------------------------------------------------------------------
    export function toast(msg: string) { toastMsg = msg; toastT = 1800 }
    export function radio(who: string, text: string) { radioWho = who; radioText = wrap(text, 25); radioT = 4200 }
    export function banner(text: string) { bannerText = text; bannerT = 2400 }
    export function tick(dt: number) {
        const ms = dt * 1000
        if (toastT > 0) toastT -= ms
        if (radioT > 0) radioT -= ms
        if (bannerT > 0) bannerT -= ms
    }
    function drawHud(target: Image) {
        target.fillRect(0, 0, 160, 10, C.Black)
        target.drawLine(0, 10, 159, 10, C.DPurple)
        for (let i = 0; i < Player.maxHearts; i++) target.drawTransparentImage(i < Player.hearts ? Gfx.heartFull() : Gfx.heartEmpty(), 2 + i * 8, 2)
        const sc = "" + Game.score
        target.print(sc, 158 - sc.length * 6, 2, C.White, image.font5)
        // progress bar with the 3 gates
        const bx = 46, bw = 60
        target.fillRect(bx, 4, bw, 2, C.DPurple)
        const p = Math.max(0, Math.min(1, Player.hero.x / (Levels.w * 16 - 48)))
        target.fillRect(bx, 4, Math.round(bw * p), 2, Art.accent)
        for (let i = 0; i < Levels.gateCols.length; i++) {
            const dx = bx + Math.round(bw * Levels.gateCols[i] / Levels.w)
            target.fillRect(dx, 2, 2, 6, i < Game.gatesOpen ? C.Green : C.Yellow)
        }
        target.fillRect(bx + Math.round(bw * p) - 1, 3, 3, 4, C.White)
        // molecule being built: formula + have/need for each atom
        const rec = Game.recipeNow()
        if (rec.length > 0) {
            target.fillRect(0, 11, 160, 9, C.Black)
            target.print(Game.formulaNow(), 2, 13, Art.accent, image.font5)
            let x = 34
            for (let el = 0; el < 7; el++) {
                if (rec[el] == 0) continue
                const have = Math.min(Game.atoms[el], rec[el])
                target.fillCircle(x + 2, 15, 2, Art.elColor[el])
                const label = Data.sym(el) + have + "/" + rec[el]
                target.print(label, x + 6, 13, have >= rec[el] ? C.Green : C.White, image.font5)
                x += 10 + label.length * 6
            }
        }
        if (Ents.bossActive && !Ents.bossDead) {
            target.fillRect(40, 22, 80, 9, C.Black); target.print("DE-COMP", 42, 24, C.Red, image.font5)
            for (let i = 0; i < 3; i++) target.fillRect(86 + i * 11, 24, 9, 5, i < Ents.bossHp ? C.Red : C.DPurple)
        }
        if (bannerT > 0) {
            panel(target, 10, 40, 140, 24, Art.accent)
            center(target, bannerText, 44, Art.accent, image.font8)
            center(target, Data.zoneTopic(Game.zone), 55, C.White, image.font5)
        }
        let y = 110
        if (radioT > 0) {
            const h = 9 + radioText.length * 7
            y = 118 - h
            const col = radioWho == "DE-COMP" ? C.Red : Art.accent
            panel(target, 2, y, 156, h + 1, col)
            target.print(radioWho, 6, y + 2, col, image.font5)
            for (let i = 0; i < radioText.length; i++) target.print(radioText[i], 6, y + 9 + i * 7, C.White, image.font5)
            y -= 2
        }
        if (toastT > 0) {
            const w = toastMsg.length * 6 + 8
            target.fillRect(80 - Math.idiv(w, 2), y - 10, w, 9, C.Black)
            target.drawRect(80 - Math.idiv(w, 2), y - 10, w, 9, C.Yellow)
            center(target, toastMsg, y - 8, C.Yellow, image.font5)
        }
    }

    // ------------------------------------------------------------------
    //  TITLE
    // ------------------------------------------------------------------
    export function title(onPick: (choice: number) => void) {
        open()
        Snd.song(0)
        const items = ["NEW GAME", "ZONE SELECT", "HOW TO PLAY"]
        let sel = 0
        let done = false
        const logo = Gfx.logo()
        scene.createRenderable(0, (target: Image, camera: scene.Camera) => {
            const t = game.runtime()
            drawParallax(target, Math.idiv(t, 30))
            for (let i = 0; i < 7; i++) {
                const ax = (i * 41 + Math.idiv(t, 50 + i * 9)) % 190 - 15, ay = 112 - (Math.idiv(t, 28 + i * 6) + i * 31) % 130
                target.drawTransparentImage(Art.atoms[i][Math.idiv(t, 250) % 2], ax, ay)
            }
            target.fillRect(0, 6, 160, 42, C.Black)
            target.drawTransparentImage(logo, 34, 9)
            center(target, "ATOMIC RESCUE", 35, C.Yellow, image.font8)
            for (let i = 0; i < items.length; i++) {
                const y = 58 + i * 15
                if (i == sel) { target.fillRect(30, y - 3, 100, 13, C.Teal); center(target, items[i], y, C.Black, image.font8) }
                else { target.fillRect(30, y - 3, 100, 13, C.Black); target.drawRect(30, y - 3, 100, 13, C.DPurple); center(target, items[i], y, C.White, image.font8) }
            }
            hint(target, "UP/DOWN  +  A")
        })
        controller.up.onEvent(ControllerButtonEvent.Pressed, () => { sel = (sel + items.length - 1) % items.length; Snd.play(Snd.FX.Select) })
        controller.down.onEvent(ControllerButtonEvent.Pressed, () => { sel = (sel + 1) % items.length; Snd.play(Snd.FX.Select) })
        controller.A.onEvent(ControllerButtonEvent.Pressed, () => {
            if (done) return
            done = true; Snd.play(Snd.FX.Atom)
            game.popScene(); onPick(sel)
        })
    }

    // ------------------------------------------------------------------
    //  DIALOG (story pages with portrait + typewriter text)
    //  pages: who, text, who, text ...
    // ------------------------------------------------------------------
    export function dialog(pages: string[], onDone: () => void) {
        open()
        let page = 0
        let start = game.runtime()
        let lines = wrap(pages[1], 25)
        let total = pages[1].length
        let done = false
        scene.createRenderable(0, (target: Image, camera: scene.Camera) => {
            const who = pages[page * 2]
            target.fill(C.Black)
            panel(target, 2, 2, 156, 108, who == "DE-COMP" ? C.Red : C.Teal)
            target.drawImage(who == "HALDEN" ? Gfx.portraitHalden() : who == "DE-COMP" ? Gfx.portraitDecomp() : Gfx.portraitNarrator(), 8, 8)
            target.print(who == "" ? "FOUNDRY ALERT" : who == "HALDEN" ? "PROF. HALDEN" : who, 46, 10, who == "DE-COMP" ? C.Red : C.Teal, image.font8)
            target.print(who == "HALDEN" ? "radio" : who == "DE-COMP" ? "rogue AI" : "Element Foundry", 46, 22, C.Gray, image.font5)
            let shown = Math.idiv(game.runtime() - start, 25)
            for (let i = 0; i < lines.length; i++) {
                const ln = lines[i]
                if (shown <= 0) break
                target.print(shown >= ln.length ? ln : ln.substr(0, shown), 8, 46 + i * 10, C.White, image.font8)
                shown -= ln.length + 1
            }
            for (let i = 0; i < Math.idiv(pages.length, 2); i++) target.fillRect(8 + i * 6, 104, 4, 3, i == page ? C.Teal : C.DPurple)
            hint(target, "A: NEXT     B: SKIP")
        })
        const finish = () => { if (done) return; done = true; game.popScene(); onDone() }
        controller.A.onEvent(ControllerButtonEvent.Pressed, () => {
            if (done) return
            if (Math.idiv(game.runtime() - start, 25) < total + lines.length) { start = -100000; return }
            page++
            if (page * 2 >= pages.length) { finish(); return }
            lines = wrap(pages[page * 2 + 1], 25); total = pages[page * 2 + 1].length; start = game.runtime()
            Snd.play(Snd.FX.Select)
        })
        controller.B.onEvent(ControllerButtonEvent.Pressed, finish)
    }

    // ------------------------------------------------------------------
    //  BRIEFING
    // ------------------------------------------------------------------
    export function brief(zone: number, onStart: () => void, onBack: () => void) {
        open()
        const lines = wrap(Data.brief(zone), 25)
        let done = false
        scene.createRenderable(0, (target: Image, camera: scene.Camera) => {
            drawParallax(target, Math.idiv(game.runtime(), 40))
            panel(target, 4, 4, 152, 106, Art.accent)
            target.drawImage(Gfx.portraitHalden(), 9, 9)
            target.print("ZONE " + (zone + 1), 46, 10, Art.accent, image.font5)
            target.print(Data.zoneName(zone), 46, 20, C.White, image.font8)
            target.print(Data.zoneTopic(zone), 46, 31, C.Yellow, image.font5)
            for (let i = 0; i < lines.length; i++) target.print(lines[i], 8, 46 + i * 9, C.White, image.font8)
            let x = 8
            target.print("BUILD:", x, 101, C.Gray, image.font5)
            x += 40
            for (let g = 0; g < 3; g++) { const f = Data.formula(zone, g); target.print(f, x, 101, C.Green, image.font5); x += f.length * 6 + 8 }
            hint(target, "A:START  B:BACK")
        })
        controller.A.onEvent(ControllerButtonEvent.Pressed, () => { if (done) return; done = true; game.popScene(); onStart() })
        controller.B.onEvent(ControllerButtonEvent.Pressed, () => { if (done) return; done = true; game.popScene(); onBack() })
    }

    // ------------------------------------------------------------------
    //  QUIZ  —  header, question bank, list of used question indexes,
    //  onAnswer(correct, firstTry) for scoring, onClose(unlocked)
    // ------------------------------------------------------------------
    export function quiz(header: string, bank: string[][], used: number[], onAnswer: (correct: boolean, firstTry: boolean) => void, onClose: (ok: boolean) => void) {
        open()
        let mode = 0              // 0 choosing, 1 correct, 2 wrong
        let sel = 0
        let tries = 0
        let q: string[] = []
        let opts: string[] = []
        let correctIdx = 0
        let qLines: string[] = []
        let expLines: string[] = []
        let done = false
        const accent = Art.accent
        const pick = () => {
            let avail: number[] = []
            for (let i = 0; i < bank.length; i++) if (used.indexOf(i) < 0) avail.push(i)
            if (avail.length == 0) { while (used.length > 0) used.pop(); for (let i = 0; i < bank.length; i++) avail.push(i) }
            const k = avail[randint(0, avail.length - 1)]
            used.push(k)
            q = bank[k]
            opts = [q[1], q[2], q[3], q[4]]
            for (let i = 3; i > 0; i--) { const j = randint(0, i); const tmp = opts[i]; opts[i] = opts[j]; opts[j] = tmp }
            correctIdx = opts.indexOf(q[1])
            qLines = wrap(q[0], 25)
            expLines = wrap(q[5], 25)
            sel = 0; mode = 0
        }
        pick()
        scene.createRenderable(0, (target: Image, camera: scene.Camera) => {
            target.fill(C.Black)
            target.drawRect(0, 0, 160, 120, accent)
            target.print(header, 4, 3, accent, image.font5)
            if (mode == 0) {
                for (let i = 0; i < qLines.length; i++) target.print(qLines[i], 4, 12 + i * 10, C.White, image.font8)
                for (let i = 0; i < 4; i++) {
                    const y = 58 + i * 13
                    if (i == sel) { target.fillRect(3, y, 154, 12, accent); target.print(opts[i], 7, y + 2, C.Black, image.font8) }
                    else { target.drawRect(3, y, 154, 12, C.DPurple); target.print(opts[i], 7, y + 2, C.White, image.font8) }
                }
                hint(target, "UP/DOWN + A: ANSWER")
            } else {
                const ok = mode == 1
                target.fillRect(1, 11, 158, 12, ok ? C.Green : C.Red)
                center(target, ok ? (tries == 0 ? "CORRECT!  +150" : "CORRECT!  +100") : "NOT QUITE...", 13, C.White, image.font8)
                const al = wrap("ANSWER: " + q[1], 26)
                for (let i = 0; i < al.length; i++) target.print(al[i], 4, 27 + i * 8, C.Yellow, image.font5)
                const y0 = 29 + al.length * 8
                for (let i = 0; i < expLines.length; i++) target.print(expLines[i], 4, y0 + i * 8, C.White, image.font5)
                hint(target, ok ? "A: CONTINUE" : "A:NEW QUESTION  B:LEAVE")
            }
        })
        controller.up.onEvent(ControllerButtonEvent.Pressed, () => { if (mode == 0) { sel = (sel + 3) % 4; Snd.play(Snd.FX.Select) } })
        controller.down.onEvent(ControllerButtonEvent.Pressed, () => { if (mode == 0) { sel = (sel + 1) % 4; Snd.play(Snd.FX.Select) } })
        controller.A.onEvent(ControllerButtonEvent.Pressed, () => {
            if (done) return
            if (mode == 0) {
                if (sel == correctIdx) { mode = 1; Snd.correct(); onAnswer(true, tries == 0) }
                else { mode = 2; Snd.play(Snd.FX.Wrong); onAnswer(false, false) }
            } else if (mode == 1) { done = true; game.popScene(); onClose(true) }
            else { tries++; pick(); Snd.play(Snd.FX.Select) }
        })
        controller.B.onEvent(ControllerButtonEvent.Pressed, () => {
            if (done || mode != 2) return
            done = true; game.popScene(); onClose(false)
        })
    }

    // ------------------------------------------------------------------
    //  SECTOR SELECT
    // ------------------------------------------------------------------
    export function select(onPick: (level: number) => void, onBack: () => void) {
        open()
        let sel = Math.min(Game.unlocked, 2)
        let done = false
        const names = ["ATOM ARCHIVE", "BONDING WORKS", "STOICH CORE"]
        scene.createRenderable(0, (target: Image, camera: scene.Camera) => {
            const t = game.runtime()
            drawParallax(target, Math.idiv(t, 40))
            panel(target, 4, 2, 152, 108, C.Teal)
            target.print("CHOOSE A ZONE", 8, 6, C.Teal, image.font8)
            for (let i = 0; i < 3; i++) {
                const y = 24 + i * 22
                const lock = i > Game.unlocked
                if (i == sel) target.fillRect(7, y - 1, 146, 15, lock ? C.DPurple : C.Teal)
                else target.drawRect(7, y - 1, 146, 15, C.DPurple)
                const col = i == sel && !lock ? C.Black : lock ? C.Gray : C.White
                target.print((i + 1) + " " + names[i], 10, y + 1, col, image.font8)
                if (lock) target.print("LOCKED", 110, y + 5, C.Gray, image.font5)
                else {
                    for (let s = 0; s < 3; s++) drawStar(target, 112 + s * 9, y + 1, s < Game.stars[i] ? C.Yellow : (i == sel ? C.Black : C.DPurple))
                    target.print("" + Game.best[i], 10, y + 9, col, image.font5)
                }
            }
            target.print("ACHIEVEMENTS " + Game.achCount() + "/4", 8, 100, C.Yellow, image.font5)
            hint(target, "A:PLAY B:BACK RIGHT:ALL")
        })
        controller.up.onEvent(ControllerButtonEvent.Pressed, () => { sel = (sel + 2) % 3; Snd.play(Snd.FX.Select) })
        controller.down.onEvent(ControllerButtonEvent.Pressed, () => { sel = (sel + 1) % 3; Snd.play(Snd.FX.Select) })
        controller.right.onEvent(ControllerButtonEvent.Pressed, () => { Game.unlockAll(); Snd.play(Snd.FX.Atom) })
        controller.A.onEvent(ControllerButtonEvent.Pressed, () => {
            if (done) return
            if (sel > Game.unlocked) { Snd.play(Snd.FX.Wrong); return }
            done = true; game.popScene(); onPick(sel)
        })
        controller.B.onEvent(ControllerButtonEvent.Pressed, () => { if (done) return; done = true; game.popScene(); onBack() })
    }
    export function drawStar(target: Image, x: number, y: number, col: number) {
        target.fillRect(x + 3, y, 1, 2, col); target.fillRect(x, y + 2, 7, 1, col); target.fillRect(x + 1, y + 3, 5, 1, col)
        target.fillRect(x + 2, y + 4, 3, 1, col); target.setPixel(x + 1, y + 5, col); target.setPixel(x + 5, y + 5, col)
    }

    // ------------------------------------------------------------------
    //  RESULTS / GAME OVER / ENDING
    // ------------------------------------------------------------------
    export function results(head: string, rows: string[], vals: string[], stars: number, msg: string, onNext: () => void, onSelect: () => void) {
        open()
        let done = false
        const ml = wrap(msg, 25)
        const start = game.runtime()
        scene.createRenderable(0, (target: Image, camera: scene.Camera) => {
            const t = game.runtime()
            drawParallax(target, Math.idiv(t, 40))
            panel(target, 4, 2, 152, 108, Art.accent)
            center(target, head, 6, Art.accent, image.font8)
            for (let s = 0; s < 3; s++) {
                const on = s < stars && t - start > 400 + s * 300
                const sx = 56 + s * 18
                target.fillRect(sx, 17, 13, 11, C.Black)
                drawStar(target, sx + 3, 19, on ? C.Yellow : C.DPurple)
                if (on) target.drawRect(sx, 17, 13, 11, C.Yellow)
            }
            for (let i = 0; i < rows.length; i++) {
                const y = 32 + i * 8
                target.print(rows[i], 9, y, i == rows.length - 1 ? C.Yellow : C.White, image.font5)
                target.print(vals[i], 151 - vals[i].length * 6, y, i == rows.length - 1 ? C.Yellow : C.White, image.font5)
            }
            for (let i = 0; i < ml.length; i++) target.print(ml[i], 9, 34 + rows.length * 8 + i * 7, Art.accent, image.font5)
            hint(target, "A:CONTINUE  B:SECTORS")
        })
        controller.A.onEvent(ControllerButtonEvent.Pressed, () => { if (done || game.runtime() - start < 600) return; done = true; game.popScene(); onNext() })
        controller.B.onEvent(ControllerButtonEvent.Pressed, () => { if (done || game.runtime() - start < 600) return; done = true; game.popScene(); onSelect() })
    }
    export function gameOver(onRetry: () => void, onQuit: () => void) {
        open()
        let done = false
        scene.createRenderable(0, (target: Image, camera: scene.Camera) => {
            target.fill(C.Black)
            panel(target, 10, 24, 140, 70, C.Red)
            center(target, "OVERLOADED!", 32, C.Red, image.font8)
            const l = wrap("Your atom pack overloaded. Back to the last safety shower!", 22)
            for (let i = 0; i < l.length; i++) center(target, l[i], 48 + i * 8, C.White, image.font5)
            center(target, "A: RETRY (-250 PTS)", 76, C.Yellow, image.font5)
            center(target, "B: SECTOR SELECT", 84, C.Gray, image.font5)
        })
        controller.A.onEvent(ControllerButtonEvent.Pressed, () => { if (done) return; done = true; game.popScene(); onRetry() })
        controller.B.onEvent(ControllerButtonEvent.Pressed, () => { if (done) return; done = true; game.popScene(); onQuit() })
    }
    export function finale(onDone: () => void) {
        open()
        let done = false
        scene.createRenderable(0, (target: Image, camera: scene.Camera) => {
            const t = game.runtime()
            drawParallax(target, Math.idiv(t, 40))
            panel(target, 8, 8, 144, 96, C.Green)
            center(target, "LUMEN IS SAVED!", 14, C.Green, image.font8)
            const l = wrap("You rebuilt every molecule with real chemistry.", 22)
            for (let i = 0; i < l.length; i++) center(target, l[i], 28 + i * 8, C.White, image.font5)
            center(target, "TOTAL BEST SCORE", 54, C.Gray, image.font5)
            center(target, "" + Game.totalBest(), 62, C.Yellow, image.font8)
            center(target, "STARS " + Game.totalStars() + "/9", 76, C.White, image.font5)
            center(target, "ACHIEVEMENTS " + Game.achCount() + "/4", 84, C.White, image.font5)
            for (let i = 0; i < 12; i++) { const fx = (i * 29 + Math.idiv(t, 20)) % 160, fy = 100 - (Math.idiv(t, 15) + i * 17) % 20; target.setPixel(fx, fy, [C.Yellow, C.Pink, C.Teal][i % 3]) }
            hint(target, "A: BACK TO TITLE")
        })
        controller.A.onEvent(ControllerButtonEvent.Pressed, () => { if (done) return; done = true; game.popScene(); onDone() })
    }
}