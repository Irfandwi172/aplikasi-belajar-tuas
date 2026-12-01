import React, { useMemo } from 'react';
import { useAppState } from '../hooks/useAppState';
import { makeAvatarSVG } from '../utils/avatar';
import { stopGame } from '../engine/appleRace';
import { closeModalWithAnim } from '../utils/dom';

const COLORS = [
  ['#e53935', 'Merah', true], ['#1e88e5', 'Biru'], ['#43a047', 'Hijau'], ['#fb8c00', 'Oranye'],
  ['#8e24aa', 'Ungu'], ['#00acc1', 'Toska'], ['#d81b60', 'Pink'],
];
const EMBLEMS = ['🍎', '⚡', '🚀', '🌟', '🔥', '🏆', '🍀'];
const MEMBER_COLORS = ['#43a047', '#1e88e5', '#fb8c00', '#8e24aa', '#e53935'];
const ANGLES = [['🎥 Belakang'], ['🎥 Samping'], ['🎥 Depan'], ['🛸 Drone'], ['🚁 Orbit'], ['📺 Auto TV']];

const CartSvg = ({ width, height, bodyId }) => (
  <svg width={width} height={height} viewBox="0 0 120 90" aria-hidden="true">
    <path d="M8,46 L34,54 L88,54 L104,70" fill="none" stroke="#5d4037" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    <polygon id={bodyId} points="28,28 96,24 88,56 34,56" fill="#e53935" stroke="#2c3e50" strokeWidth="3" strokeLinejoin="round" />
    <circle cx="48" cy="24" r="9" fill="#ff1744" stroke="#b71c1c" strokeWidth="2" />
    <circle cx="64" cy="20" r="10" fill="#e53935" stroke="#b71c1c" strokeWidth="2" />
    <circle cx="80" cy="23" r="9" fill="#ff5252" stroke="#b71c1c" strokeWidth="2" />
    <circle cx="96" cy="70" r="14" fill="#37474f" stroke="#263238" strokeWidth="3.5" />
    <circle cx="96" cy="70" r="5" fill="#cfd8dc" />
    <path d="M40,56 L36,76" stroke="#5d4037" strokeWidth="5" strokeLinecap="round" />
  </svg>
);

// Balapan Gerobak Apel (Quiz Kelompok).
// Logika realtime, arena 3D, dan papan skor berada di engine/appleRace.js; handler dipasang di `window.ar*`.
export default function QuizKelompokPage({ onNavigate }) {
  const s = useAppState();
  const avatar = useMemo(() => makeAvatarSVG(s.gender, 'happy'), [s.gender]);
  const w = window; // handler dari engine

  return (
    <>
      <canvas id="ar-confetti-canvas" />

      {/* Hitung mundur sinkron */}
      <div className="ar-countdown-overlay" id="ar-countdown-overlay">
        <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: 1, marginBottom: 12 }}>🍎 BERSIAP MENDORONG GEROBAK APEL! 🍎</div>
        <div className="ar-countdown-num" id="ar-countdown-num">3</div>
        <div style={{ fontSize: 15.5, fontWeight: 800, marginTop: 14, opacity: 0.92 }}>7 Kelompok siap berlomba menuju garis finish kebun apel!</div>
      </div>

      {/* Halaman Guru */}
      <div className="overlay" id="modal-ar-guru">
        <div className="popup-card" style={{ maxWidth: 540, textAlign: 'left' }}>
          <h2 style={{ fontWeight: 900, color: '#2e7d32', marginBottom: 6, textAlign: 'center' }}>⚙️ HALAMAN GURU</h2>
          <p style={{ fontSize: 13.5, fontWeight: 700, color: '#555', marginBottom: 14, textAlign: 'center' }}>Kelola ruangan <b>Balapan Gerobak Apel: Misteri Tuas Kelas 8</b>.</p>

          <div id="ar-guru-auth-box">
            <div className="input-group" style={{ marginBottom: 12 }}>
              <label>Masukkan PIN Guru (Default: 1234)</label>
              <input type="password" id="ar-guru-pin" placeholder="Masukkan PIN Guru" onKeyDown={(e) => e.key === 'Enter' && w.arUnlockGuru()} />
            </div>
            <div id="ar-guru-msg" style={{ color: '#c62828', fontWeight: 800, fontSize: 13, marginBottom: 10, display: 'none' }} />
            <button className="btn-start btn-anim" style={{ width: '100%', fontSize: 15, padding: 12, justifyContent: 'center', marginBottom: 10 }} onClick={() => w.arUnlockGuru()}>🔓 BUKA PANEL GURU</button>
          </div>

          <div id="ar-guru-controls" style={{ display: 'none' }}>
            <div style={{ background: '#f1f8e9', border: '2px solid #aed581', borderRadius: 14, padding: '10px 12px', marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, fontWeight: 900, color: '#1b5e20', marginBottom: 8 }}>
                <span>👥 Kelompok Terdaftar: <span id="ar-guru-count">0</span> / 7</span>
                <span id="ar-guru-status-lbl">Status: Menunggu</span>
              </div>
              <div id="ar-guru-group-list" style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 190, overflowY: 'auto' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button type="button" id="ar-btn-demo-bots" className="btn-pill-yellow btn-anim" style={{ width: '100%' }} onClick={() => w.arFillDemoBots()}>🤖 Lengkapi 7 Kelompok (Mode Demo)</button>
              <button type="button" className="btn-pill-yellow btn-anim" style={{ width: '100%', background: '#e53935', color: '#fff', boxShadow: '0 4px 0 #b71c1c' }} onClick={() => w.arGuruResetRoom()}>🔄 RESET RUANGAN BALAPAN</button>
            </div>
          </div>

          <div style={{ marginTop: 14, textAlign: 'center' }}>
            <button type="button" className="btn-wide btn-anim" style={{ padding: '10px 16px' }} onClick={() => closeModalWithAnim('modal-ar-guru')}>Tutup</button>
          </div>
        </div>
      </div>

      <div className="ar-shell">
        <div className="ar-topbar">
          <div className="ar-title-wrap">
            <button className="btn-pill-yellow btn-anim" style={{ padding: '7px 14px', fontSize: 13 }} onClick={() => { stopGame(); onNavigate('view-quiz-options'); }}>&larr; KEMBALI</button>
            <h2>🛒 Balapan Gerobak Apel: Misteri Tuas Kelas 8</h2>
          </div>
          <div className="ar-top-actions">
            <span className="ar-conn-pill"><span className="ar-conn-dot" id="ar-conn-dot" /><span id="ar-conn-text">Mode Demo Lokal</span></span>
            <button type="button" className="ar-icon-btn" onClick={() => w.arToggleMute()}>{s.groupGameAudioEnabled ? '🔊 Suara: ON' : '🔇 Suara: OFF'}</button>
            <button type="button" className="ar-icon-btn" onClick={() => w.arOpenGuruModal()}>⚙️ Halaman Guru</button>
          </div>
        </div>

        <div className="ar-demo-banner" id="ar-demo-banner">
          💡 Mode Demo Lokal aktif (Firebase belum dikonfigurasi). Kamu tetap bisa mencoba balapan bersama 6 kelompok bot!
        </div>

        {/* 1) Home game */}
        <div className="ar-screen active" id="ar-screen-home">
          <div className="ar-home-hero">
            <div className="ar-home-clouds" aria-hidden="true">
              <span className="ar-cloud-float" style={{ top: 10, left: '8%' }}>☁️</span>
              <span className="ar-cloud-float" style={{ top: 24, right: '12%', animationDelay: '-5s' }}>☁️</span>
            </div>
            <span style={{ position: 'relative', zIndex: 2, display: 'inline-block', background: '#fff59d', color: '#1b5e20', border: '2.5px solid #fbc02d', borderRadius: 99, padding: '5px 16px', fontSize: 12.5, fontWeight: 900, marginBottom: 8 }}>
              🏆 KOMPETISI REALTIME 7 KELOMPOK • IPA TUAS KELAS 8
            </span>
            <h3 style={{ position: 'relative', zIndex: 2, fontSize: 28, fontWeight: 900, color: '#1b5e20', lineHeight: 1.2 }}>BALAPAN GEROBAK APEL</h3>
            <p style={{ position: 'relative', zIndex: 2, fontSize: 14.5, fontWeight: 800, color: '#2e7d32', marginTop: 4 }}>Dorong gerobakmu, tangkap 20 apel dengan menjawab soal Tuas, dan hindari ranjau paku!</p>

            <div className="ar-home-stage">
              <div className="ar-home-runner-wrap">
                <img className="ar-home-ava" src={avatar} alt="Avatar Pembalap" />
                <CartSvg width={112} height={86} />
              </div>
              <div className="ar-home-tree-apple">🌳🍎</div>
            </div>

            <div className="ar-home-rules">
              <div className="ar-rule-card"><span className="ar-rule-ico">👥</span><b>5 Anggota/Kelompok</b><br />Menjawab soal bergiliran secara kompak.</div>
              <div className="ar-rule-card"><span className="ar-rule-ico">🍎</span><b>Tangkap 20 Apel</b><br />Jawab benar agar apel masuk ke gerobak!</div>
              <div className="ar-rule-card"><span className="ar-rule-ico">📍</span><b>Hindari Paku!</b><br />Geser kiri/kanan atau lompat agar ban tidak bocor.</div>
              <div className="ar-rule-card"><span className="ar-rule-ico">🏁</span><b>Juara Terbanyak</b><br />Apel terbanyak &amp; waktu tercepat naik podium!</div>
            </div>

            <button type="button" className="ar-btn-primary ready-pulse btn-anim" style={{ position: 'relative', zIndex: 2, maxWidth: 360 }} onClick={() => w.arGoToRegister()}>🚀 DAFTARKAN KELOMPOKMU</button>
          </div>
        </div>

        {/* 2) Pendaftaran kelompok */}
        <div className="ar-screen" id="ar-screen-lobby">
          <div className="ar-lobby-card">
            <div style={{ textAlign: 'center', marginBottom: 14 }}>
              <span style={{ display: 'inline-block', background: '#fff59d', color: '#2e7d32', border: '2px solid #fbc02d', borderRadius: 99, padding: '4px 14px', fontSize: 12, fontWeight: 900, marginBottom: 6 }}>🏎️ GARASI TIM BALAPAN GEROBAK APEL</span>
              <h3 style={{ fontSize: 25, fontWeight: 900, color: '#1b5e20' }}>DAFTARKAN KELOMPOK &amp; KRU PEMBALAP</h3>
              <p style={{ fontSize: 13.5, fontWeight: 700, color: '#558b2f' }}>Pilih warna gerobakmu, beri nama kelompok unik, dan isi tepat 5 anggota pembalap!</p>
            </div>

            <div className="ar-reg-preview">
              <div className="ar-reg-preview-left">
                <div className="ar-reg-cart-badge" id="ar-reg-cart-badge"><CartSvg width={72} height={58} bodyId="ar-preview-cart-body" /></div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 11.5, fontWeight: 900, color: '#558b2f', textTransform: 'uppercase' }}>Pratinjau Tim Balapmu</div>
                  <div className="ar-reg-team-title"><span id="ar-prev-emblem">🍎</span> <span id="ar-prev-name">Nama Kelompokmu</span></div>
                  <div id="ar-prev-crew" style={{ fontSize: 12, fontWeight: 700, color: '#546e7a', marginTop: 2 }}>👥 Kru: Belum ada anggota terisi</div>
                </div>
              </div>
              <div className="ar-reg-progress-wrap">
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 900, color: '#2e7d32' }}>
                  <span>Kelengkapan Data</span><span id="ar-reg-prog-txt">0 / 6</span>
                </div>
                <div className="ar-reg-prog-track"><div className="ar-reg-prog-fill" id="ar-reg-prog-fill" /></div>
              </div>
            </div>

            <div className="ar-error-box" id="ar-lobby-error" />

            <div className="ar-customizer-row">
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 900, color: '#2e7d32' }}>🎨 Pilih Warna Gerobak Tim:</div>
                <div className="ar-swatch-list" id="ar-swatch-list">
                  {COLORS.map(([c, label, sel]) => (
                    <button key={c} type="button" className={`ar-color-swatch ${sel ? 'selected' : ''}`} style={{ background: c }} aria-label={label} onClick={(e) => w.arRegPickColor(c, e.currentTarget)} />
                  ))}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 900, color: '#2e7d32' }}>🏅 Pilih Emblem Kelompok:</div>
                <div className="ar-swatch-list" id="ar-emblem-list">
                  {EMBLEMS.map((em, i) => (
                    <button key={em} type="button" className={`ar-emblem-btn ${i === 0 ? 'selected' : ''}`} onClick={(e) => w.arRegPickEmblem(em, e.currentTarget)}>{em}</button>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontWeight: 900, color: '#2e7d32', marginBottom: 6, fontSize: 14.5 }}>🛒 Nama Kelompok *</label>
              <div className="ar-team-input-row">
                <input type="text" id="ar-team-name" className="ar-input" placeholder="Contoh: Kelompok Tuas Kilat" maxLength={28} onInput={() => w.arUpdateRegPreview()} />
                <button type="button" className="ar-idea-btn" onClick={() => w.arRegRandomTeamName()}>🎲 Ide Nama</button>
              </div>
            </div>

            <label style={{ display: 'block', fontWeight: 900, color: '#2e7d32', marginBottom: 8, fontSize: 14.5 }}>👥 5 Anggota Kru Pembalap (Semua Wajib Diisi) *</label>
            <div className="ar-member-grid">
              {[1, 2, 3, 4, 5].map((n) => (
                <div key={n} className="ar-member-field" id={`ar-mf-${n}`}>
                  <div className="ar-member-head">
                    <span className="ar-member-badge"><span className="ar-member-num" style={{ background: MEMBER_COLORS[n - 1] }}>{n}</span> Pembalap #{n}</span>
                    <span className="ar-member-check">✔</span>
                  </div>
                  <input type="text" id={`ar-m${n}`} className="ar-input" placeholder={`Nama Anggota ${n}`} maxLength={24} onInput={() => w.arUpdateRegPreview()} />
                </div>
              ))}
            </div>

            <button className="ar-btn-primary btn-anim" id="ar-btn-join" onClick={() => w.arJoinArena()}>✅ DAFTAR &amp; MASUK RUANG TUNGGU</button>
            <div style={{ textAlign: 'center', marginTop: 10 }}>
              <button type="button" className="btn-wide glass-back btn-anim" style={{ maxWidth: 220, padding: '9px 14px', fontSize: 13.5 }} onClick={() => w.arBackToHome()}>&larr; Kembali ke Home Game</button>
            </div>
          </div>
        </div>

        {/* 3) Ruang tunggu */}
        <div className="ar-screen" id="ar-screen-waiting" style={{ textAlign: 'center' }}>
          <div className="ar-wait-counter" id="ar-wait-counter">0/7 kelompok sudah masuk</div>
          <div><span className="ar-wait-pulse">⏳ Menunggu 7 kelompok lengkap — Hitung mundur dimulai otomatis!</span></div>
          <div id="ar-demo-wait-bar" style={{ display: 'none', marginTop: 14 }}>
            <button type="button" className="btn-start btn-anim" style={{ fontSize: 15, padding: '11px 22px' }} onClick={() => w.arFillDemoBots()}>🤖 Lengkapi 6 Kelompok Bot &amp; Mulai Balapan</button>
          </div>
          <div className="ar-group-list" id="ar-wait-list" />
        </div>

        {/* 5) Arena balapan 3D */}
        <div className="ar-screen" id="ar-screen-race" style={{ padding: 10 }}>
          <div className="ar-orchard-stage">
            <div className="ar-orchard-sky">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span className="ar-pill" id="ar-hud-team" style={{ background: '#fff', color: '#1b5e20' }}>🛒 Kelompok</span>
                <span className="ar-pill apple" id="ar-hud-apples">🍎 0 / 20 Apel</span>
                <span className="ar-pill timer" id="ar-finish-indicator">0/7 Finish</span>
              </div>
              <div className="ar-angle-tabs">
                {ANGLES.map(([label], i) => (
                  <button key={i} type="button" className={`ar-angle-btn ${i === 0 ? 'active' : ''}`} id={`ar-ang-${i}`} onClick={() => w.arSetAngle(i)}>{label}</button>
                ))}
              </div>
            </div>

            <div className="ar-3d-viewport" id="ar-3d-viewport">
              <div id="ar-3d-wrap" />
              <div className="ar-labels-layer" id="ar-labels-layer" />

              <div className="ar-stage-hud">
                <div className="ar-hud-col">
                  <div className="ar-tv-badge">
                    <span className="ar-live-dot" /><span>LIVE BROADCAST</span>
                    <span className="ar-tv-cam-chip" id="ar-tv-cam-chip">CAM 1 • BELAKANG</span>
                  </div>
                  <div className="ar-canvas-badge" id="ar-dist-badge">🏁 Jarak ke Finish: 340 m</div>
                  <div className="ar-canvas-badge radar" id="ar-apple-radar">🍎 Arahkan ke Apel #1 di jalur TENGAH!</div>
                </div>
                <div className="ar-hud-col right">
                  <div className="ar-canvas-badge" id="ar-rank-badge">🏅 Posisi: #1</div>
                  <div className="ar-canvas-badge tire-ok" id="ar-tire-badge">🛞 Ban: Aman (Hindari Paku!)</div>
                </div>
              </div>

              <div className="ar-status-toast" id="ar-status-toast" />

              <div className="ar-controls-dock active" id="ar-controls-dock" onContextMenu={(e) => e.preventDefault()}>
                <div className="ar-ctrl-cluster">
                  <button type="button" className="ar-ctrl-btn ar-btn-dir" id="ar-btn-left" aria-label="Geser Kiri"><span className="ar-ctrl-ico">◀</span><span className="ar-ctrl-lbl">KIRI</span></button>
                  <button type="button" className="ar-ctrl-btn ar-btn-dir" id="ar-btn-right" aria-label="Geser Kanan"><span className="ar-ctrl-ico">▶</span><span className="ar-ctrl-lbl">KANAN</span></button>
                </div>
                <div className="ar-ctrl-cluster">
                  <button type="button" className="ar-ctrl-btn ar-btn-jump" id="ar-btn-jump" aria-label="Meloncat"><span className="ar-ctrl-ico">⬆</span><span className="ar-ctrl-lbl">LOMPAT</span></button>
                  <button type="button" className="ar-ctrl-btn ar-btn-drive ar-pulse-hint" id="ar-btn-drive" aria-label="Tahan untuk Melaju"><span className="ar-ctrl-ico">🏃</span><span className="ar-ctrl-lbl">MELAJU</span></button>
                  <button type="button" className="ar-ctrl-btn ar-btn-mundur" id="ar-btn-mundur" aria-label="Mundur"><span className="ar-ctrl-ico">↩</span><span className="ar-ctrl-lbl">MUNDUR</span></button>
                </div>
              </div>

              <div className="ar-quiz-overlay" id="ar-quiz-overlay">
                <div className="ar-question-dock" id="ar-question-dock">
                  <div className="ar-mode-banner apple-mode" id="ar-mode-banner">🍎 TANGKAP APEL! Jawab benar agar apel masuk ke gerobak!</div>
                  <div className="ar-q-header">
                    <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', alignItems: 'center' }}>
                      <span className="ar-pill" id="ar-q-num">📝 Apel #1/20</span>
                      <span className="ar-pill turn" id="ar-q-turn">🙋 Giliran: Anggota 1</span>
                      <span className="ar-pill apple" id="ar-q-apples">🍎 Apel: 0</span>
                    </div>
                    <span className="ar-pill timer" id="ar-q-timer">⏱️ 30 detik</span>
                  </div>
                  <div className="ar-timer-bar"><div className="ar-timer-fill" id="ar-timer-fill" /></div>
                  <div className="ar-q-text" id="ar-q-text">Memuat soal IPA Tuas...</div>
                  <div className="ar-opts-grid" id="ar-opts-grid" />
                  <div className="ar-feedback-banner" id="ar-feedback-banner" />
                </div>
              </div>
            </div>

            <div className="ar-broadcast-bar">
              <div className="ar-broadcast-head">
                <span>📡 PAPAN POSISI SEMENTARA (REALTIME 7 KELOMPOK)</span>
                <span id="ar-bc-my-rank">Peringkat Kita: #1</span>
              </div>
              <div className="ar-broadcast-grid" id="ar-broadcast-grid" />
            </div>
          </div>
        </div>

        {/* Menunggu kelompok lain finish */}
        <div className="ar-screen" id="ar-screen-finish-wait" style={{ textAlign: 'center', padding: '32px 18px' }}>
          <div style={{ maxWidth: 520, margin: '0 auto', background: '#fff', border: '4px solid #66bb6a', borderRadius: 26, padding: 26, boxShadow: '0 12px 30px rgba(46,125,50,0.16)' }}>
            <div style={{ fontSize: 56, marginBottom: 8 }}>🏁</div>
            <h3 style={{ fontSize: 26, fontWeight: 900, color: '#1b5e20', marginBottom: 6 }}>KELOMPOKMU SUDAH FINISH!</h3>
            <p id="ar-finish-summary" style={{ fontSize: 15, fontWeight: 800, color: '#2e7d32', marginBottom: 14 }}>Berhasil mengumpulkan 0 / 20 Apel!</p>
            <div className="ar-wait-pulse" style={{ marginBottom: 16 }}>⏳ Menunggu kelompok lain mencapai garis finish...</div>
            <div id="ar-finish-wait-list" style={{ display: 'flex', flexDirection: 'column', gap: 8, textAlign: 'left', marginBottom: 16 }} />
            <button type="button" className="btn-start btn-anim" style={{ fontSize: 15, padding: '11px 22px' }} onClick={() => w.arForceFinishDemo()}>🏆 Lihat Podium Sekarang</button>
          </div>
        </div>

        {/* 6) Podium */}
        <div className="ar-screen" id="ar-screen-podium" style={{ textAlign: 'center' }}>
          <div className="ar-podium-stage">
            <span style={{ display: 'inline-block', background: '#ffeb3b', color: '#1b5e20', borderRadius: 99, padding: '4px 16px', fontSize: 12, fontWeight: 900, marginBottom: 8 }}>🏆 HASIL AKHIR BALAPAN GEROBAK APEL 🏆</span>
            <h3 style={{ fontSize: 28, fontWeight: 900, textShadow: '0 3px 0 rgba(0,0,0,0.28)' }}>PODIUM JUARA TUAS KELAS 8</h3>
            <div className="ar-podium-wrap" id="ar-podium-wrap" />
          </div>
          <div style={{ background: '#fff', borderRadius: 20, padding: 16, border: '3px solid #c5e1a5', overflowX: 'auto' }}>
            <h4 style={{ fontSize: 17, fontWeight: 900, color: '#1b5e20', marginBottom: 8, textAlign: 'left' }}>📊 Klasemen Lengkap 7 Kelompok</h4>
            <table className="ar-table">
              <thead><tr><th>Peringkat</th><th>Kelompok</th><th>Apel</th><th>Waktu</th><th>Anggota</th></tr></thead>
              <tbody id="ar-podium-tbody" />
            </table>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap', marginTop: 18 }}>
            <button type="button" className="btn-start btn-anim" onClick={() => w.arPlayAgain()}>🔄 MAIN LAGI</button>
            <button type="button" className="btn-pill-yellow btn-anim" style={{ padding: '14px 26px', fontSize: 16 }} onClick={() => { stopGame(); onNavigate('view-quiz-options'); }}>🏠 MENU QUIZ</button>
          </div>
        </div>
      </div>
    </>
  );
}
