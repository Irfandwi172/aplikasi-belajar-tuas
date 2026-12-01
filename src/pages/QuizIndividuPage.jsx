import React, { useMemo } from 'react';
import { useAppState } from '../hooks/useAppState';
import { makeAvatarSVG } from '../utils/avatar';
import {
  jrHandleInput, startJungleRunGame, stopJungleRun, jrCycleCameraAngle, jrToggleSummaryDrawer,
} from '../engine/jungleRun';

// Petualangan TuasEd (Quiz Individu).
// Scene 3D dikelola oleh engine/jungleRun.js (Three.js); komponen ini merender seluruh markup & overlay-nya.
export default function QuizIndividuPage({ onNavigate }) {
  const s = useAppState();
  const avatar = useMemo(() => makeAvatarSVG(s.gender, 'happy'), [s.gender]);
  const avatarEcstatic = useMemo(() => makeAvatarSVG(s.gender, 'ecstatic'), [s.gender]);
  const onEnter = (e) => e.key === 'Enter' && startJungleRunGame();

  return (
    <div className="jr-shell">
      <div className="jr-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button className="btn-pill-yellow btn-anim" style={{ padding: '7px 14px', fontSize: 13 }} onClick={() => { stopJungleRun(); onNavigate('view-quiz-options'); }}>&larr; KEMBALI</button>
          <h3 style={{ fontWeight: 900, fontSize: 18 }}>🌴 Petualangan TuasEd</h3>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="jr-angle-chip btn-anim" id="jr-angle-btn" onClick={jrCycleCameraAngle} title="Ganti sudut kamera">🎥 Sudut 1/5</button>
          <div style={{ fontSize: 13, fontWeight: 800, background: 'rgba(255,255,255,0.2)', padding: '5px 12px', borderRadius: 12 }} id="jr-player-tag">Petualang</div>
        </div>
      </div>

      <div className="jr-stage" id="jr-stage">
        <div className="jr-scene-box" id="jr-scene-box">
          <div id="jr-canvas-wrap" />
          <div className="jr-runner-layer" id="jr-runner-layer" aria-hidden="true">
            <div className="jr-runner-anchor" id="jr-runner-anchor">
              <div className="jr-runner-shadow" id="jr-runner-shadow" />
              <div className="jr-runner-body jr-state-idle" id="jr-runner-body" />
            </div>
          </div>
          <div className="jr-cam-banner" id="jr-cam-banner">🎥 Sudut Belakang</div>
          <div className="jr-turn-sign" id="jr-turn-sign">⚠️ BELOK!</div>
          <div className="jr-progress-dots" id="jr-progress-dots" aria-label="Kemajuan soal" />
          <div className="jr-coin-pill" id="jr-coin-pill" aria-label="Koin terkumpul"><span>🪙</span><span id="jr-coin-count">0</span></div>
        </div>

        {/* Kontrol manual */}
        <div className="jr-controls-dock" id="jr-controls-dock" onContextMenu={(e) => e.preventDefault()}>
          <div className="jr-ctrl-cluster">
            <button type="button" className="jr-ctrl-btn jr-btn-dir" id="jr-btn-left" aria-label="Geser Kiri">
              <span className="jr-ctrl-icon">◀</span><span className="jr-ctrl-lbl">KIRI</span>
            </button>
            <button type="button" className="jr-ctrl-btn jr-btn-dir" id="jr-btn-right" aria-label="Geser Kanan">
              <span className="jr-ctrl-icon">▶</span><span className="jr-ctrl-lbl">KANAN</span>
            </button>
          </div>
          <div className="jr-ctrl-cluster">
            <button type="button" className="jr-ctrl-btn jr-btn-lompat" id="jr-btn-jump" aria-label="Lompat">
              <span className="jr-ctrl-icon">⬆</span><span className="jr-ctrl-lbl">LOMPAT</span>
            </button>
            <button type="button" className="jr-ctrl-btn jr-btn-mundur" id="jr-btn-mundur" aria-label="Mundur">
              <span className="jr-ctrl-icon">↩</span><span className="jr-ctrl-lbl">MUNDUR</span>
            </button>
            <button type="button" className="jr-ctrl-btn jr-btn-melaju" id="jr-btn-forward" aria-label="Tahan Melaju">
              <span className="jr-ctrl-icon">🏃</span><span className="jr-ctrl-lbl">MELAJU</span>
            </button>
          </div>
        </div>

        {/* Dock soal */}
        <div className="jr-quiz-dock" id="jr-quiz-dock">
          <div className="jr-quiz-card-wrap">
            <div className="jr-dock-ava" id="jr-dock-ava"><img src={avatar} alt="Avatar Soal" /></div>
            <div className="jr-quiz-card" id="jr-quiz-card">
              <div className="jr-q-text" id="jr-q-text" />
              <div className="jr-opts-grid" id="jr-q-opts" />
              <div className="jr-q-feedback" id="jr-q-feedback" />
            </div>
          </div>
        </div>

        {/* Overlay 1: input data petualang */}
        <div className="jr-overlay jr-start-bg active" id="jr-start-overlay">
          <div className="jr-sun-glow" />
          <svg className="jr-parallax-layer jr-parallax-far" viewBox="0 0 1200 210" preserveAspectRatio="none"><path d="M0,210 L0,120 Q150,40 300,120 T600,110 T900,125 T1200,105 L1200,210 Z" fill="#2e7d32" /></svg>
          <svg className="jr-parallax-layer jr-parallax-near" viewBox="0 0 1200 155" preserveAspectRatio="none"><path d="M0,155 L0,85 Q120,25 240,85 T480,75 T720,90 T960,70 T1200,85 L1200,155 Z" fill="#1b5e20" /></svg>
          <div className="jr-leaf" style={{ left: '14%', animationDuration: '7s' }}>🍃</div>
          <div className="jr-leaf" style={{ left: '48%', animationDuration: '9s', animationDelay: '-3s' }}>🍂</div>
          <div className="jr-leaf" style={{ left: '82%', animationDuration: '8s', animationDelay: '-5s' }}>🌿</div>
          <svg className="jr-start-boulder" viewBox="0 0 100 100">
            <polygon points="50,5 85,20 96,55 78,88 42,96 12,76 6,40 26,14" fill="#7f8c8d" stroke="#2c3e50" strokeWidth="4" />
            <polygon points="34,26 62,22 72,48 48,60 26,46" fill="#95a5a6" opacity="0.65" />
          </svg>

          <div className="jr-start-wrap">
            <div className="jr-start-ava-box" id="jr-start-ava"><img src={avatar} alt="Avatar Petualang" /></div>
            <div className="jr-glass-card">
              <div style={{ textAlign: 'center' }}>
                <h3 style={{ fontSize: 23, fontWeight: 900, color: '#14532d', textShadow: '0 1px 0 rgba(255,255,255,0.7)' }}>PETUALANGAN TUASED</h3>
                <p style={{ fontSize: 13, fontWeight: 800, color: '#1e3a2f' }}>Isi data petualang sebelum berlari menaklukkan 15 pos tuas!</p>
              </div>
              <div className="jr-field" id="jr-field-nama">
                <span className="jr-field-icon">🧑</span>
                <input type="text" id="jr-inp-nama" placeholder="Nama Lengkap" defaultValue={s.name} onInput={() => jrHandleInput('nama')} onKeyDown={onEnter} />
                <span className="jr-field-check">✔</span>
              </div>
              <div className="jr-field" id="jr-field-absen">
                <span className="jr-field-icon">🔢</span>
                <input type="text" id="jr-inp-absen" placeholder="Nomor Absen" onInput={() => jrHandleInput('absen')} onKeyDown={onEnter} />
                <span className="jr-field-check">✔</span>
              </div>
              <button type="button" className="jr-btn-mulai" onClick={startJungleRunGame}>MULAI PETUALANGAN 🚀</button>
            </div>
          </div>
        </div>

        {/* Overlay 2: skor akhir */}
        <div className="jr-overlay jr-end-bg" id="jr-end-overlay">
          <canvas id="jr-end-confetti" />
          <div className="jr-end-card">
            <div className="jr-end-inner">
              <div className="jr-end-stagger" style={{ animationDelay: '0.05s' }}>
                <h2 style={{ fontWeight: 900, color: '#1e8449', fontSize: 21, marginBottom: 2 }}>PETUALANGAN SELESAI!</h2>
                <div id="jr-end-player" style={{ fontSize: 13, fontWeight: 800, color: '#64748b', marginBottom: 8 }} />
              </div>

              <div className="jr-end-ava-stage jr-end-stagger" style={{ animationDelay: '0.15s' }}>
                <div className="jr-end-ava" id="jr-end-ava-box"><img src={avatarEcstatic} alt="Avatar Hasil" /></div>
                <div className="jr-ring-wrap">
                  <svg className="jr-ring-svg" viewBox="0 0 100 100">
                    <circle className="jr-ring-bg" cx="50" cy="50" r="44" />
                    <circle className="jr-ring-fill" id="jr-ring-fill" cx="50" cy="50" r="44" />
                  </svg>
                  <div className="jr-ring-center">
                    <div className="jr-ring-score" id="jr-end-score">0</div>
                    <div className="jr-ring-pct" id="jr-end-pct">0%</div>
                  </div>
                </div>
              </div>

              <div className="jr-stars-row jr-end-stagger" style={{ animationDelay: '0.25s' }}>
                <span className="jr-star-item" id="jr-star-1">⭐</span>
                <span className="jr-star-item" id="jr-star-2">⭐</span>
                <span className="jr-star-item" id="jr-star-3">⭐</span>
              </div>

              <div className="jr-end-pills jr-end-stagger" style={{ animationDelay: '0.32s' }}>
                <span className="jr-end-pill" id="jr-end-correct">✅ 0 / 15 Benar</span>
                <span className="jr-end-pill" id="jr-end-coins">🪙 0 Koin</span>
                <span className="jr-end-pill rank" id="jr-end-rank">🏅 Penjelajah Pemula</span>
              </div>

              <button type="button" className="jr-summary-toggle jr-end-stagger" style={{ animationDelay: '0.38s' }} onClick={jrToggleSummaryDrawer}>
                <span>📋 Lihat Ringkasan 15 Jawaban</span><span id="jr-summary-arrow">▼</span>
              </button>
              <div className="jr-summary-drawer" id="jr-summary-drawer">
                <div className="jr-badge-grid" id="jr-badge-grid" />
                <div className="jr-badge-detail" id="jr-badge-detail">Klik nomor soal di atas untuk melihat detail jawaban.</div>
              </div>

              <div className="jr-end-actions jr-end-stagger" style={{ animationDelay: '0.44s' }}>
                <button type="button" className="jr-btn-replay" onClick={startJungleRunGame}>🔄 MAIN LAGI</button>
                <button type="button" className="jr-btn-menu" onClick={() => { stopJungleRun(); onNavigate('view-quiz-options'); }}>🏠 MENU QUIZ</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
