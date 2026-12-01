import React, { useMemo } from 'react';
import { useAppState } from '../hooks/useAppState';
import { makeAvatarSVG } from '../utils/avatar';
import { showChoiceAnim } from '../utils/ui';

const MATERI_ITEMS = [
  { key: 'materiTeks', label: 'MATERI TEKS' },
  { key: 'materiVideo', label: 'VIDEO' },
  { key: 'materiSimulasi', label: 'SIMULASI TUAS' },
];
const MOODS = ['sad', 'confused', 'happy', 'ecstatic'];
const SLOT_LABELS = ['Ayo Berlatih Lagi!', 'Lumayan, Bisa Lebih Baik!', 'Bagus Sekali!', 'Luar Biasa! Master Tuas!'];

export default function HomePage({ onNavigate, onStart }) {
  const s = useAppState();
  const myAvatar = useMemo(() => makeAvatarSVG(s.gender, 'happy'), [s.gender]);
  const moodAvatars = useMemo(() => MOODS.map((m) => makeAvatarSVG(s.gender, m)), [s.gender]);

  const doneCount = MATERI_ITEMS.filter((it) => s[it.key]).length;
  const pct = Math.round((doneCount / 3) * 100);

  const score = s.bestQuizScore;
  const hasScore = score !== null && score !== undefined;
  const activeSlot = !hasScore ? 0 : score < 50 ? 1 : score < 70 ? 2 : score < 85 ? 3 : 4;

  return (
    <>
      <div className="banner-home">
        <div className="banner-text">
          <h2>HALO, {s.name.toUpperCase()}!</h2>
          <p style={{ fontWeight: 700, fontSize: 18, marginBottom: 20 }}>AYO BELAJAR MATERI TUAS BERSAMA</p>
          <button className="btn-start btn-anim glass-action" style={{ fontSize: 18, padding: '10px 30px' }} onClick={onStart}>
            START <span className="start-arrow">&rarr;</span>
          </button>
        </div>
        <div className="banner-avatar"><img src={myAvatar} alt="Avatar Karakter" /></div>
      </div>

      <div className="home-grid">
        <div className="menu-card card-hover" onClick={() => onNavigate('view-materi')}>
          <div className="icon-circle" style={{ background: 'var(--light-blue)' }}><span style={{ fontSize: 40 }}>📘</span></div>
          <h3 style={{ fontSize: 24, marginBottom: 15, fontWeight: 900 }}>MATERI</h3>
          <div style={{ textAlign: 'left', width: '100%', fontWeight: 700, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {MATERI_ITEMS.map((it) => (
              <div key={it.key}>
                <span style={{ color: s[it.key] ? '#2ecc71' : '#95a5a6', display: 'inline-block', width: 16, textAlign: 'center' }}>{s[it.key] ? '✔' : '✖'}</span>{' '}
                {it.label}:{' '}
                <span style={{ fontSize: 12, color: s[it.key] ? '#2ecc71' : '#e74c3c' }}>{s[it.key] ? 'TUNTAS' : 'BELUM TUNTAS'}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 20, width: '100%' }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#7f8c8d', textAlign: 'left' }}>{doneCount} dari 3 materi tuntas</div>
            <div className="materi-prog-bar"><div className="materi-prog-fill" style={{ width: `${pct}%` }} /></div>
          </div>
        </div>

        <div className="menu-card card-hover" style={{ position: 'relative', overflow: 'hidden' }} onClick={() => onNavigate('view-quiz-options')}>
          <h3 style={{ fontSize: 26, fontWeight: 900 }}>QUIZ GAME</h3>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 10, margin: '15px 0', height: 90 }}>
            {moodAvatars.map((src, i) => (
              <div key={i} className={`avatar-slot ${hasScore ? (i + 1 === activeSlot ? 'active' : 'dimmed') : ''}`}>
                <img src={src} alt={MOODS[i]} />
              </div>
            ))}
          </div>
          <div style={{ fontWeight: 900, color: 'var(--primary-blue)', fontSize: 16, marginBottom: 5, minHeight: 20 }}>
            {hasScore ? SLOT_LABELS[activeSlot - 1] : ''}
          </div>
          <div className="quiz-score-track">
            <div style={{ background: 'var(--accent-yellow)', height: '100%', width: hasScore ? `${Math.min(100, Math.max(0, score))}%` : '0%', transition: 'width 0.5s' }} />
            <div id="lbl-quiz" style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', fontWeight: 900, fontSize: 12, width: '100%', textAlign: 'center' }}>
              {hasScore ? `SKOR TERTINGGI: ${score}%` : 'BELUM ADA PERCOBAAN'}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
