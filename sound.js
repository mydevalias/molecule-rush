// All sound is synthesised, so there are no audio files. Sound.start() must be called from a click or key press.
{
const SCALE = [0, 2, 4, 7, 9];                        // major pentatonic: no two notes clash
const note = n => 261.63 * 2 ** ((SCALE[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12);
const TUNE = [0, 2, 4, 2, 5, 4, 2, null, 1, 3, 4, 3, 6, 4, 3, null, 0, 2, 4, 5, 7, 5, 4, 2, 3, 4, 3, 1, 0, null, 0, null];
const BASS = [0, 0, 3, 3, 1, 1, 0, 0];
let ctx, out, timer, beat = 0, due = 0, on = true, playing = false, fast = false;

function tone(freq, at, length, type, volume, slideTo) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, at);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, at + length);
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(volume, at + .008); g.gain.exponentialRampToValueAtTime(.0001, at + length);
  o.connect(g).connect(out); o.start(at); o.stop(at + length + .02);
}
function schedule() {                                  // queue the next notes a little ahead of time
  if (!playing || ctx.state !== 'running') return;
  if (due < ctx.currentTime) due = ctx.currentTime + .05;
  while (due < ctx.currentTime + .25) {
    const n = TUNE[beat % 32];
    if (n !== null) tone(note(n + 5), due, .16, 'triangle', .05);
    if (beat % 4 === 0) tone(note(BASS[Math.floor(beat / 4) % 8] - 10), due, .3, 'sine', .14);
    if (beat % 4 === 2) tone(1900, due, .03, 'square', .008);
    beat++; due += fast ? .135 : .175;
  }
}
const EFFECTS = {
  grab: t => tone(330, t, .07, 'sine', .15, 440),
  join: t => { tone(note(5), t, .1, 'triangle', .25); tone(note(7), t + .06, .14, 'triangle', .25); },
  tighten: (t, n) => { for (let i = 0; i <= n; i++) tone(note(6 + i * 2), t + i * .05, .12, 'triangle', .22); },
  miss: t => tone(200, t, .1, 'sine', .15, 140),
  letgo: t => tone(500, t, .22, 'triangle', .2, 160),
  made: t => { tone(note(5), t, .12, 'triangle', .2); tone(note(8), t + .07, .18, 'triangle', .2); },
  order: (t, combo) => { for (let i = 0; i < 4; i++) tone(note(5 + Math.min(combo, 8) + i), t + i * .07, .28, 'triangle', .26); },
  expired: t => { tone(260, t, .2, 'sawtooth', .07, 180); tone(200, t + .2, .3, 'sawtooth', .07, 110); },
  zap: t => tone(900, t, .25, 'sawtooth', .09, 90),
  pop: t => tone(600, t, .12, 'square', .07, 1500),
  tick: t => tone(880, t, .05, 'square', .05),
  end: t => [5, 7, 9, 10].forEach((n, i) => tone(note(n), t + i * .13, .5, 'triangle', .25)),
};
globalThis.Sound = {
  start() {
    try {
      if (!ctx) {
        ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = on ? .8 : 0; out.connect(ctx.destination);
        timer = setInterval(schedule, 80);
      }
      ctx.resume();
    } catch { ctx = null; }
  },
  play(name, arg) { if (ctx && on && ctx.state === 'running') EFFECTS[name](ctx.currentTime, arg); },
  music(run, hurry = false) { playing = run; fast = hurry; },
  set on(v) { on = v; if (ctx) out.gain.value = v ? .8 : 0; },
  get on() { return on; },
};
}
