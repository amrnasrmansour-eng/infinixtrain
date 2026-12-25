/* All sounds are made in code. Nothing plays until the player turns sound on. */
export function makeSound() {
  let ac = null, out = null, on = false, nb = null;
  const env = (g, a, v, d, t) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  const osc = (type, f0, f1, v, a, d, at = 0) => { const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + a + d); env(g, a, v, d, t); o.connect(g).connect(out); o.start(t); o.stop(t + a + d + .05); };
  const noise = (type, f0, f1, q, v, a, d, at = 0) => { const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + a + d); env(g, a, v, d, t); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + a + d + .05); };
  const S = {
    pick: () => { osc('triangle', 520, 880, .12, .005, .07); },
    tick: (i = 0) => osc('sine', 620 + i * 130, 640 + i * 130, .14, .004, .1),
    whoosh: () => noise('bandpass', 300, 1700, .8, .22, .18, .35),
    snap: (p = .5) => { noise('highpass', 2600, 1800, .7, .32, .001, .035); noise('bandpass', 1300, 700, 2, .3, .001, .06, .012); osc('sine', 170 - p * 70, 42, .75 * (.6 + p * .4), .003, .2 + p * .14); },
    wrong: () => { osc('sawtooth', 150, 105, .12, .01, .14); osc('sawtooth', 142, 98, .12, .01, .16, .1); },
    charge: () => { osc('sine', 240, 980, .13, .05, .5); osc('triangle', 480, 1960, .05, .05, .5); },
    flow: () => { noise('lowpass', 300, 900, 6, .28, .3, 1.1); for (let i = 0; i < 6; i++) osc('sine', 380 + Math.random() * 300, 760 + Math.random() * 300, .06, .01, .08, .15 + i * .15); },
    click: () => { noise('highpass', 3200, 2400, 1, .28, .001, .022); osc('square', 1500, 700, .05, .001, .02); },
    shot: () => { noise('lowpass', 5200, 300, .8, .42, .001, .16); osc('sawtooth', 420, 60, .2, .001, .13); },
    riser: (d = 1.5) => { osc('sawtooth', 55, 330, .1, d * .9, .12); noise('bandpass', 250, 4200, 1.2, .2, d * .92, .1); },
    boom: () => { osc('sine', 120, 26, 1, .004, 1.1); osc('triangle', 62, 24, .5, .004, 1.3); noise('lowpass', 2400, 90, .6, .6, .002, .7); noise('highpass', 3000, 6000, .7, .2, .001, .09); },
    power: () => [196, 293.7, 392, 587.3].forEach((f, i) => { osc('sine', f, f, .15, .06, 1.2, i * .1); osc('triangle', f * 2, f * 2, .04, .06, .9, i * .1); }),
    chord: () => [98, 196, 246.9, 293.7, 392].forEach(f => { osc('sawtooth', f, f, .035, .03, 1.6); osc('sine', f, f, .11, .03, 1.9); })
  };
  const play = (n, x) => { if (!on || !ac || !S[n]) return; try { S[n](x); } catch (e) { } };
  play.toggle = () => {
    on = !on; if (!on) return false;
    try { if (!ac) { ac = new (globalThis.AudioContext || globalThis.webkitAudioContext)(); const c = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = .8; out.connect(c).connect(ac.destination); nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } ac.resume(); } catch (e) { on = false; }
    return on;
  };
  play.close = () => { on = false; if (ac) ac.close().catch(() => { }); };
  return play;
}
