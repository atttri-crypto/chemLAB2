// =====================================================================
//  ChemLab 2: Atomic Rescue  —  entities.ts
//  Platforms, hazards, enemies, atoms, pickups, checkpoints, exit portal
//  and the DE-COMP boss. No top-level code: Ents.spawnAll().
// =====================================================================
enum K { Hero = 201, Enemy = 202, Hazard = 203, Pickup = 204, Decor = 205, Plat = 206, Boss = 207, Fx = 208 }

class Ent {
    t: number = 0
    s: Sprite = null
    x0: number = 0
    y0: number = 0
    a: number = 0
    b: number = 0
    st: number = 0
    tm: number = 0
    ph: number = 0
    dx: number = 0
    dy: number = 0
    alive: boolean = true
}

namespace Ents {
    export let list: Ent[]
    export let plats: Ent[]
    export let bossE: Ent
    export let consoleE: Ent
    export let bossHp: number
    export let bossActive: boolean
    export let bossDead: boolean
    let bossStun: number
    let bossFire: number
    let bossDrop: number
    let bossHitT: number
    let bossDying: number
    let consoleCool: number

    export function clear() {
        const kinds = [K.Hero, K.Enemy, K.Hazard, K.Pickup, K.Decor, K.Plat, K.Boss, K.Fx]
        for (let i = 0; i < kinds.length; i++) sprites.destroyAllSpritesOfKind(kinds[i])
        list = []; plats = []
        bossE = null; consoleE = null; bossHp = 3; bossActive = false; bossDead = false
        bossStun = 0; bossFire = 2500; bossDrop = 1500; bossHitT = 0; bossDying = 0; consoleCool = 0
    }
    function add(t: number, s: Sprite, x0: number, y0: number, a: number, b: number): Ent {
        const e = new Ent()
        e.t = t; e.s = s; e.x0 = x0; e.y0 = y0; e.a = a; e.b = b; e.ph = randint(0, 628) / 100
        list.push(e)
        return e
    }
    function mk(img: Image, kind: number): Sprite {
        const s = sprites.create(img, kind)
        s.setFlag(SpriteFlag.Ghost, true)
        return s
    }
    // Box overlap. (overlapsWith() is always false for ghost sprites.)
    export function touch(a: Sprite, b: Sprite): boolean {
        return a.left + 2 < b.right - 1 && a.right - 2 > b.left + 1 && a.top + 1 < b.bottom - 1 && a.bottom - 1 > b.top + 1
    }
    export function popup(text: string, x: number, y: number, col: number) {
        const im = image.create(text.length * 6 + 2, 8)
        im.print(text, 1, 1, C.Black, image.font5)
        im.print(text, 0, 0, col, image.font5)
        const s = mk(im, K.Fx)
        s.setPosition(x, y); s.vy = -22; s.z = 20; s.lifespan = 800
    }

    export function spawnAll() {
        for (let i = 0; i < Levels.sk.length; i++) {
            const k = Levels.sk[i], x = Levels.sx[i], y = Levels.sy[i], a = Levels.sa[i], b = Levels.sb[i]
            let s: Sprite = null
            if (k == S.Mover || k == S.Lift) {
                s = mk(Gfx.mover(), K.Plat); s.left = x; s.top = y; s.z = -0.4
                plats.push(add(k, s, x, y, a, b))
            } else if (k == S.Crumble) {
                s = mk(Art.crumble[0], K.Plat); s.left = x; s.top = y; s.z = -0.4
                plats.push(add(k, s, x, y, a, b))
            } else if (k == S.Flame) {
                s = mk(Art.flame[0], K.Hazard); s.left = x; s.bottom = y; s.z = -0.3
                add(k, s, x, y, a, b)
            } else if (k == S.Drip) {
                s = mk(Gfx.pipe(), K.Decor); s.x = x; s.bottom = y; s.z = -0.5
                add(k, s, x, y, a, b).tm = randint(0, a)
            } else if (k == S.Blob) {
                s = sprites.create(Art.blob[0], K.Enemy); s.x = x; s.bottom = y; s.ay = 380; s.vx = -20
                add(k, s, x, y, a, b)
            } else if (k == S.Fume) {
                s = mk(Art.fume[0], K.Enemy); s.x = x; s.y = y; s.z = 2
                add(k, s, x, y, a, b)
            } else if (k == S.Bot) {
                s = mk(Art.bot[0], K.Enemy); s.x = x; s.y = y; s.z = 2
                add(k, s, x, y, a, b)
            } else if (k == S.Elec || k == S.Atom || k == S.Codex || k == S.Heart) {
                const img = k == S.Elec ? Art.elec[0] : k == S.Atom ? Art.atoms[a][0] : k == S.Codex ? Gfx.codex() : Gfx.medkit()
                s = mk(img, K.Pickup); s.x = x; s.y = y; s.z = 1
                add(k, s, x, y, a, b)
            } else if (k == S.Cp) {
                s = mk(Art.shower[0], K.Decor); s.left = x; s.bottom = y; s.z = -0.5
                add(k, s, x, y, a, b)
            } else if (k == S.Exit) {
                s = mk(Art.portal[0], K.Decor); s.x = x; s.bottom = y; s.z = -0.5
                add(k, s, x, y, a, b)
            } else if (k == S.Boss) {
                s = mk(Art.boss[0], K.Boss); s.x = x; s.y = y; s.z = 3
                bossE = add(k, s, x, y, a, b)
            } else if (k == S.Console) {
                s = mk(Art.consoleImg[0], K.Decor); s.x = x; s.bottom = y; s.z = -0.3
                consoleE = add(k, s, x, y, a, b)
            }
        }
    }

    export function update(dt: number, t: number) {
        const hero = Player.hero
        const hx = hero.x
        const ms = dt * 1000
        const fr = Math.idiv(t, 220) % 2
        for (let i = list.length - 1; i >= 0; i--) {
            const e = list[i]
            if (!e.alive) { list.removeAt(i); continue }
            if (Math.abs(e.x0 - hx) > 200 && e.t != S.Mover && e.t != S.Lift && e.t != S.Boss) continue
            const s = e.s
            if (e.t == S.Mover || e.t == S.Lift) {
                e.ph += dt * 45 / Math.max(16, Math.abs(e.b - e.a)) * Math.PI
                const k = 0.5 - 0.5 * Math.cos(e.ph)
                const nx = e.t == S.Mover ? e.a + (e.b - e.a) * k : e.x0
                const ny = e.t == S.Lift ? e.a + (e.b - e.a) * k : e.y0
                e.dx = nx - s.left; e.dy = ny - s.top
                s.left = nx; s.top = ny
            } else if (e.t == S.Crumble) {
                if (e.st == 1) {
                    e.tm -= ms; s.left = e.x0 + randint(-1, 1)
                    if (e.tm <= 0) { e.st = 2; e.tm = 900; s.ay = 300; s.left = e.x0; Snd.play(Snd.FX.Crumble) }
                } else if (e.st == 2) {
                    e.tm -= ms
                    if (e.tm <= 0) { e.st = 3; e.tm = 3500; s.ay = 0; s.vy = 0; s.setFlag(SpriteFlag.Invisible, true) }
                } else if (e.st == 3) {
                    e.tm -= ms
                    if (e.tm <= 0) {
                        s.top = e.y0; s.left = e.x0
                        if (!touch(hero, s)) { e.st = 0; s.setImage(Art.crumble[0]); s.setFlag(SpriteFlag.Invisible, false) }
                    }
                }
            } else if (e.t == S.Flame) {
                const p = (t + e.a) % 3000
                if (p < 1100) { s.setImage(Art.flame[2 + Math.idiv(t, 90) % 2]); if (touch(hero, s) && hero.bottom < e.y0 + 2) Player.hurt(s.x) }
                else if (p > 2300) s.setImage(Art.flame[Math.idiv(t, 120) % 2 == 0 ? 1 : 0])
                else s.setImage(Art.flame[0])
                s.left = e.x0; s.bottom = e.y0
            } else if (e.t == S.Drip) {
                e.tm -= ms
                if (e.tm <= 0) { e.tm = e.a; const d = mk(Gfx.drop(), K.Hazard); d.x = e.x0; d.top = e.y0; d.ay = 300; add(S.Drop, d, e.x0, e.y0, 0, 0) }
            } else if (e.t == S.Drop) {
                const v = Levels.get(Math.idiv(s.x, 16), Math.idiv(s.bottom, 16))
                if (Art.isSolid(v) || v == Art.T.Plat || v == Art.T.LiqTop || s.top > 192) { kill(e); continue }
                if (touch(hero, s)) { Player.hurt(s.x); kill(e); continue }
            } else if (e.t == S.Blob) {
                if (e.st == 1) { e.tm -= ms; if (e.tm <= 0) kill(e); continue }
                s.setImage(Art.blob[fr])
                if (s.isHittingTile(CollisionDirection.Left)) s.vx = 20
                else if (s.isHittingTile(CollisionDirection.Right)) s.vx = -20
                if (s.isHittingTile(CollisionDirection.Bottom)) {
                    const v = Levels.get(Math.idiv(s.vx > 0 ? s.right + 1 : s.left - 1, 16), Math.idiv(s.bottom + 2, 16))
                    if (!Art.isSolid(v) && v != Art.T.Plat) s.vx = -s.vx
                }
                if (s.top > 192) { kill(e); continue }
                if (touch(hero, s)) {
                    if (Player.stomp(s)) { e.st = 1; e.tm = 200; s.vx = 0; s.setFlag(SpriteFlag.Ghost, true); s.destroy(effects.disintegrate, 200); Game.stomped(s.x, s.top) }
                    else Player.hurt(s.x)
                }
            } else if (e.t == S.Fume) {
                s.setImage(Art.fume[fr])
                s.x = e.x0 + Math.sin(t * 0.0007 + e.ph) * e.a
                s.y = e.y0 + Math.sin(t * 0.0019 + e.ph) * 8
                if (touch(hero, s)) Player.hurt(s.x)
            } else if (e.t == S.Bot) {
                if (e.st == 1) { s.vy += 300 * dt; if (s.top > 192) kill(e); continue }
                const ang = t * 0.0009 + e.ph
                s.x = e.x0 + Math.sin(ang) * e.a
                s.y = e.y0 + Math.sin(t * 0.0026) * 4
                s.setImage(Art.bot[fr])
                if (touch(hero, s)) {
                    if (Player.stomp(s)) { e.st = 1; Game.stomped(s.x, s.top) }
                    else Player.hurt(s.x)
                }
            } else if (e.t == S.Elec || e.t == S.Atom || e.t == S.Codex || e.t == S.Heart || e.t == S.BossAtom) {
                if (e.t == S.BossAtom) {
                    if (s.vy != 0 && s.bottom >= Levels.arenaG * 16) { s.bottom = Levels.arenaG * 16; s.vy = 0; s.ay = 0 }
                    e.tm -= ms
                    if (e.tm <= 0) { kill(e); continue }
                    s.setFlag(SpriteFlag.Invisible, e.tm < 2000 && Math.idiv(t, 100) % 2 == 0)
                } else s.y = e.y0 + Math.sin(t * 0.004 + e.ph) * 2
                if (e.t == S.Elec) s.setImage(Art.elec[fr])
                else if (e.t == S.Atom || e.t == S.BossAtom) s.setImage(Art.atoms[e.a][fr])
                if (touch(hero, s)) {
                    if (e.t == S.Elec) Game.gotElectron()
                    else if (e.t == S.Atom || e.t == S.BossAtom) Game.gotAtom(e.a, s.x, s.y)
                    else if (e.t == S.Codex) Game.gotCodex(e.a)
                    else Game.gotHeart(s.x, s.y)
                    kill(e); continue
                }
            } else if (e.t == S.Cp) {
                if (e.st == 0 && hx > e.x0 + 4 && Math.abs(hero.bottom - e.y0) < 24) {
                    for (let j = 0; j < list.length; j++) if (list[j].t == S.Cp && list[j].st == 1) { list[j].st = 0; list[j].s.setImage(Art.shower[0]) }
                    e.st = 1; s.setImage(Art.shower[1])
                    Player.setCheckpoint(e.x0 + 8, e.y0 - 10)
                    Game.toast("CHECKPOINT")
                    Snd.play(Snd.FX.Check)
                }
            } else if (e.t == S.Exit) {
                s.setImage(Art.portal[fr])
                if (touch(hero, s)) { Game.levelComplete(); return }
            } else if (e.t == S.Orb) {
                s.setImage(Art.orb[fr])
                const v = Levels.get(Math.idiv(s.x, 16), Math.idiv(s.bottom, 16))
                if (touch(hero, s)) { Player.hurt(s.x); kill(e); continue }
                if (Art.isSolid(v) || v == Art.T.Plat || s.top > 192) { s.destroy(effects.disintegrate, 150); e.alive = false; continue }
            }
        }
        if (bossE != null) updateBoss(dt, t)
    }
    function kill(e: Ent) { if (e.s != null) e.s.destroy(); e.alive = false }

    // ---------------- DE-COMP boss ----------------
    function updateBoss(dt: number, t: number) {
        const b = bossE.s
        const hero = Player.hero
        const a = Levels.arenaA
        const cx = (a + 11) * 16, base = Levels.arenaG * 16 - 44
        const ms = dt * 1000
        if (bossDead) return
        if (!bossActive) {
            if (hero.x > (a + 2) * 16) {
                bossActive = true
                for (let r = 0; r < Levels.arenaG; r++) Game.putTile(a - 1, r, Art.T.Metal)
                scene.cameraShake(4, 500); Snd.play(Snd.FX.BossHit); Snd.song(4)
                Game.radio("DE-COMP", "SYNTHESIS DETECTED. I WILL SPLIT YOU INTO ATOMS.")
                consoleE.s.setImage(Art.consoleImg[1])
            }
            return
        }
        // synthesizer console
        if (consoleCool > 0) consoleCool -= ms
        if (consoleCool <= 0 && bossDying == 0 && touch(hero, consoleE.s)) {
            consoleCool = 1500
            if (Game.hasRecipe()) Game.bossQuiz()
            else Game.toast("NEED " + Game.missingText())
        }
        if (bossDying > 0) {
            bossDying += ms
            b.y += 10 * dt
            b.setImage(Art.boss[Math.idiv(t, 120) % 2 == 0 ? 1 : 2])
            if (bossDying > 2600) {
                bossDead = true
                b.destroy(effects.fire, 600)
                const p = mk(Art.portal[0], K.Decor); p.x = Levels.exitCol * 16 + 10; p.bottom = Levels.arenaG * 16; p.z = -0.5
                add(S.Exit, p, p.x, p.bottom, 0, 0)
                const en = sprites.allOfKind(K.Enemy)
                for (let i = 0; i < en.length; i++) en[i].destroy()
                Game.radio("HALDEN", "DE-COMP is offline! Get to the portal!")
                Snd.song(5)
                Game.unlock(3)
            }
            return
        }
        if (bossHitT > 0) bossHitT -= ms
        if (bossStun > 0) {
            bossStun -= ms
            b.setImage(Art.boss[bossHitT > 0 ? 1 : 2])
            b.y += ((base + 16) - b.y) * Math.min(1, dt * 2)
            return
        }
        b.setImage(Art.boss[0])
        b.x += ((cx + Math.sin(t * 0.00045) * 120) - b.x) * Math.min(1, dt * 1.5)
        b.y += ((base + Math.sin(t * 0.0016) * 6) - b.y) * Math.min(1, dt * 2)
        const rage = 3 - bossHp
        // throws radical orbs
        bossFire -= ms
        if (bossFire <= 0) {
            bossFire = 2400 - rage * 450
            const shots = rage >= 2 ? 2 : 1
            for (let k = 0; k < shots; k++) {
                const tt = 1 + k * 0.3
                const tgx = hero.x + (k == 0 ? hero.vx * 0.4 : randint(-40, 40))
                const p = mk(Art.orb[0], K.Hazard)
                p.x = b.x; p.y = b.y + 14; p.ay = 300
                p.vx = (tgx - p.x) / tt; p.vy = (hero.bottom - p.y - 150 * tt * tt) / tt
                add(S.Orb, p, p.x, p.y, 0, 0)
            }
            Snd.play(Snd.FX.Shot)
        }
        // splits molecules: drops loose atoms (mostly ones you need)
        bossDrop -= ms
        if (bossDrop <= 0) {
            bossDrop = 2200
            const el = Game.dropElement()
            const s = mk(Art.atoms[el][0], K.Pickup)
            s.x = Math.max((a + 1) * 16, Math.min((a + 21) * 16, b.x + randint(-30, 30))); s.y = b.y + 12; s.ay = 200; s.vy = -40
            add(S.BossAtom, s, s.x, s.y, el, 0).tm = 9000
        }
        if (touch(hero, b)) Player.hurt(b.x)
    }
    export function bossHit() {
        bossHp--; bossStun = 3000; bossHitT = 500
        scene.cameraShake(6, 600); Snd.play(Snd.FX.Beam); Snd.play(Snd.FX.BossHit)
        popup("SYNTHESIS!", bossE.s.x - 28, bossE.s.y - 24, C.Yellow)
        if (bossHp > 0) Game.radio("DE-COMP", bossHp == 2 ? "ERROR. MOLECULE REBUILT. RECALCULATING..." : "CORE UNSTABLE! STOP BONDING ATOMS!")
        else { bossDying = 1; consoleE.s.setImage(Art.consoleImg[2]); Game.radio("HALDEN", "Direct hit! DE-COMP is breaking down!") }
    }
}