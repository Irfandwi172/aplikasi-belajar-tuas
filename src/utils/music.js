import { MUSIC_TRACKS, MUSIC_VOLUME } from '../config/music';

// Pemutar musik latar: loop, hanya satu trek terdengar, pindah trek = fade out lalu fade in.
const els = {};
let target = null;
let unlocked = false;
let timer = null;
const STEP = 0.04;

function getEl(name) {
  if (els[name]) return els[name];
  const cfg = MUSIC_TRACKS[name];
  const a = new Audio();
  a.loop = true;
  a.preload = 'auto';
  a.volume = 0;
  a._i = 0;
  a.src = cfg.sources[0];
  a.addEventListener('error', () => {
    if (a._i < cfg.sources.length - 1) {
      a._i += 1;
      a.src = cfg.sources[a._i];
      if (!a.paused || a._want) a.play().catch(() => {});
    }
  });
  els[name] = a;
  return a;
}

function tick() {
  let busy = false;
  // 1) trek yang bukan target memudar sampai senyap
  Object.keys(els).forEach((n) => {
    const a = els[n];
    if (n === target || a.paused) return;
    a.volume = Math.max(0, a.volume - STEP);
    if (a.volume <= 0.001) { a.pause(); a._want = false; } else busy = true;
  });
  // 2) trek target baru menyala setelah semua trek lama senyap
  if (target && unlocked) {
    const a = getEl(target);
    const othersPlaying = Object.keys(els).some((n) => n !== target && !els[n].paused);
    if (othersPlaying) busy = true;
    else {
      if (a.paused) { a.volume = 0; a._want = true; a.play().catch(() => {}); }
      if (a.volume < MUSIC_VOLUME) { a.volume = Math.min(MUSIC_VOLUME, a.volume + STEP); busy = true; }
    }
  }
  if (!busy && timer) { clearInterval(timer); timer = null; }
}

function kick() {
  if (!timer) timer = setInterval(tick, 50);
  tick();
}

/** Tentukan trek yang harus terdengar (null = senyap). */
export function setMusicScene(name) { target = name; kick(); }

/** Panggil di dalam klik/ketuk pertama pengguna agar browser mengizinkan suara. */
export function unlockMusic() { unlocked = true; kick(); }
