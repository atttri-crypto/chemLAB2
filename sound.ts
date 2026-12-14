// =====================================================================
//  ChemLab 2: Atomic Rescue  —  sound.ts
//  Background music for every screen + custom sound effects.
//  No top-level code: Snd.init() once.
// =====================================================================
namespace Snd {
    let fx: music.Playable[]
    let current: number
    export enum FX { Jump = 0, Atom = 1, Electron = 2, Hurt = 3, Stomp = 4, Wrong = 5, Gate = 6, Check = 7, BossHit = 8, Beam = 9, Select = 10, Crumble = 11, Shot = 12, Splash = 13 }

    function se(w: WaveShape, f0: number, f1: number, ms: number, eff: SoundExpressionEffect): music.Playable {
        return music.createSoundEffect(w, f0, f1, 200, 0, ms, eff, InterpolationCurve.Linear)
    }
    export function init() {
        current = -1
        fx = [
            se(WaveShape.Square, 280, 620, 120, SoundExpressionEffect.None),       // jump
            se(WaveShape.Sine, 660, 1500, 140, SoundExpressionEffect.None),        // atom collected
            se(WaveShape.Triangle, 1300, 1800, 60, SoundExpressionEffect.None),    // electron
            se(WaveShape.Sawtooth, 440, 90, 260, SoundExpressionEffect.None),      // hurt
            se(WaveShape.Square, 320, 80, 130, SoundExpressionEffect.None),        // stomp
            se(WaveShape.Sawtooth, 220, 110, 360, SoundExpressionEffect.Vibrato),  // wrong answer
            se(WaveShape.Noise, 300, 40, 450, SoundExpressionEffect.None),         // gate opens
            se(WaveShape.Sine, 600, 950, 220, SoundExpressionEffect.None),         // checkpoint
            se(WaveShape.Noise, 900, 60, 600, SoundExpressionEffect.None),         // boss hit
            se(WaveShape.Square, 200, 1600, 420, SoundExpressionEffect.Warble),    // synthesis beam
            se(WaveShape.Square, 900, 900, 40, SoundExpressionEffect.None),        // menu select
            se(WaveShape.Noise, 500, 100, 200, SoundExpressionEffect.None),        // crumble
            se(WaveShape.Square, 700, 300, 120, SoundExpressionEffect.None),       // boss shot
            se(WaveShape.Noise, 1200, 200, 300, SoundExpressionEffect.None)        // splash
        ]
    }
    export function play(k: number) { music.play(fx[k], music.PlaybackMode.InBackground) }
    export function correct() { music.play(music.stringPlayable("C5 E5 G5 C6", 480), music.PlaybackMode.InBackground) }
    export function fanfare() { music.play(music.stringPlayable("G4 C5 E5 G5 E5 G5 C6 C6", 360), music.PlaybackMode.InBackground) }

    // 0 title, 1-3 zones, 4 boss, 5 victory
    export function song(k: number) {
        if (k == current) return
        current = k
        music.stopAllSounds()
        const tunes = [
            "C5 G4 E4 G4 C5 D5 E5 E5 D5 C5 A4 C5 G4 G4 E4 G4",
            "E4 G4 B4 G4 C5 B4 G4 E4 F4 A4 C5 A4 B4 G4 D4 G4",
            "A3 A3 C4 A3 D4 A3 E4 D4 A3 A3 C4 A3 G3 G3 B3 D4",
            "D4 F4 A4 F4 D4 F4 A4 C5 B3 D4 G4 D4 C4 E4 G4 E4",
            "E4 E4 G4 E4 A4 G4 E4 D4 E4 E4 B4 A4 G4 A4 B4 B4",
            "C5 E5 G5 E5 F5 A5 C6 A5 G5 E5 C5 E5 D5 G5 C6 C6"]
        const tempo = [140, 150, 165, 150, 190, 170]
        music.play(music.stringPlayable(tunes[k], tempo[k]), music.PlaybackMode.LoopingInBackground)
    }
    export function stop() { current = -1; music.stopAllSounds() }
}