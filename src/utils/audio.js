// Audio synth sederhana (Web Audio API, tanpa file eksternal)
import { appState } from './store';

// Dipakai agar efek suara tahu halaman aktif (diisi oleh App)
export const audioContext = { currentView: 'view-home' };

    let _audioCtx = null;
    let _backgroundMusicTimer = null;
    let _backgroundMusicStep = 0;
    let _backgroundMusicGains = [];
    const BACKGROUND_MELODY = [392, 494, 587, 494, 440, 523, 659, 523, 392, 494, 587, 698, 659, 587, 494, 440];

    function getAudioCtx() {
        if (!_audioCtx) {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (Ctx) _audioCtx = new Ctx();
        }
        if (_audioCtx && _audioCtx.state === 'suspended') _audioCtx.resume().catch(() => {});
        return _audioCtx;
    }

    function playBackgroundNote() {
        const ctx = getAudioCtx();
        if (!ctx) return false;
        const frequency = BACKGROUND_MELODY[_backgroundMusicStep % BACKGROUND_MELODY.length];
        _backgroundMusicStep++;
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        const startAt = ctx.currentTime + 0.02;
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(frequency, startAt);
        gain.gain.setValueAtTime(0.0001, startAt);
        gain.gain.exponentialRampToValueAtTime(0.025, startAt + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.34);
        oscillator.connect(gain);
        gain.connect(ctx.destination);
        _backgroundMusicGains.push(gain);
        oscillator.onended = () => {
            gain.disconnect();
            const index = _backgroundMusicGains.indexOf(gain);
            if (index !== -1) _backgroundMusicGains.splice(index, 1);
        };
        oscillator.start(startAt);
        oscillator.stop(startAt + 0.36);
        return true;
    }

    export function startBackgroundMusic() {
        if (_backgroundMusicTimer) return true;
        if (!playBackgroundNote()) return false;
        _backgroundMusicTimer = setInterval(playBackgroundNote, 420);
        return true;
    }

    export function stopBackgroundMusic() {
        if (_backgroundMusicTimer) clearInterval(_backgroundMusicTimer);
        _backgroundMusicTimer = null;
        if (_audioCtx) {
            _backgroundMusicGains.forEach(gain => {
                gain.gain.cancelScheduledValues(_audioCtx.currentTime);
                gain.gain.setTargetAtTime(0.0001, _audioCtx.currentTime, 0.015);
            });
        }
    }

    function isCurrentGameAudioEnabled() {
        const view = audioContext.currentView;
        if (view === 'view-quiz-individu') return !!appState.interactiveGameAudioEnabled;
        if (view === 'view-quiz-kelompok') return !!appState.groupGameAudioEnabled;
        return true;
    }

    export function playTone(freq = 520, dur = 0.12, type = 'sine', vol = 0.12) {
        if (!appState.soundEnabled) return;
        try {
            const ctx = getAudioCtx();
            if (!ctx) return;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, ctx.currentTime);
            gain.gain.setValueAtTime(vol, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + dur);
        } catch (e) {}
    }

    export function playSfx(kind) {
        if (!appState.soundEnabled || !isCurrentGameAudioEnabled()) return;
        if (kind === 'click') playTone(620, 0.07, 'triangle', 0.08);
        else if (kind === 'ok') { playTone(523, 0.1, 'sine', 0.12); setTimeout(() => playTone(659, 0.12, 'sine', 0.12), 90); setTimeout(() => playTone(784, 0.18, 'sine', 0.12), 180); }
        else if (kind === 'no') { playTone(240, 0.14, 'sawtooth', 0.1); setTimeout(() => playTone(180, 0.2, 'sawtooth', 0.1), 130); }
        else if (kind === 'coin') { playTone(880, 0.07, 'sine', 0.1); setTimeout(() => playTone(1174, 0.12, 'sine', 0.1), 65); }
        else if (kind === 'jump') { playTone(340, 0.09, 'triangle', 0.1); setTimeout(() => playTone(540, 0.1, 'triangle', 0.08), 55); }
        else if (kind === 'page') { playTone(420, 0.05, 'triangle', 0.06); }
    }
