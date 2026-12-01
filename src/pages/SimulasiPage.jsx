import React, { useEffect, useState } from 'react';
import { useAppState } from '../hooks/useAppState';
import { updateAppState } from '../utils/store';
import { playSfx } from '../utils/audio';

const BEBAN = [
  { id: 1, w: 5, width: 52, height: 42, bg: '#ffeaa7' },
  { id: 2, w: 5, width: 52, height: 42, bg: '#ffeaa7' },
  { id: 3, w: 10, width: 56, height: 50, bg: '#f1c40f' },
  { id: 4, w: 10, width: 56, height: 50, bg: '#f1c40f' },
  { id: 5, w: 15, width: 60, height: 58, bg: '#f39c12', color: '#fff' },
  { id: 6, w: 20, width: 62, height: 64, bg: '#e67e22', color: '#fff' },
];
// Slot pada papan: sisi, jarak (m)
const SLOTS = [
  { key: 'L3', side: 'left', d: 3 }, { key: 'L2', side: 'left', d: 2 }, { key: 'L1', side: 'left', d: 1 },
  null,
  { key: 'R1', side: 'right', d: 1 }, { key: 'R2', side: 'right', d: 2 }, { key: 'R3', side: 'right', d: 3 },
];

export default function SimulasiPage({ onNavigate, active }) {
  const s = useAppState();
  const [placed, setPlaced] = useState({}); // { slotKey: bebanId }
  const [selected, setSelected] = useState(null);
  const [dragOver, setDragOver] = useState(null);

  const slotOf = (id) => Object.keys(placed).find((k) => placed[k] === id);
  const trayItems = BEBAN.filter((b) => !slotOf(b.id));

  let momenKiri = 0, momenKanan = 0, countKiri = 0, countKanan = 0;
  SLOTS.forEach((sl) => {
    if (!sl || !placed[sl.key]) return;
    const w = BEBAN.find((b) => b.id === placed[sl.key]).w;
    if (sl.side === 'left') { momenKiri += w * sl.d; countKiri++; } else { momenKanan += w * sl.d; countKanan++; }
  });
  const balanced = momenKiri === momenKanan && countKiri > 0 && countKanan > 0;
  const deg = Math.max(-17, Math.min(17, (momenKanan - momenKiri) * 0.45));

  let status = { text: 'TARIK BEBAN KE PAPAN JUNGKAT-JUNGKIT!', color: '#2c3e50' };
  if (countKiri || countKanan) {
    if (balanced) status = { text: `⚖️ SEIMBANG! (Kiri: ${momenKiri} N·m = Kanan: ${momenKanan} N·m)`, color: '#1e8449' };
    else if (momenKiri > momenKanan) status = { text: `⬅️ MIRING KIRI (Kiri: ${momenKiri} N·m > Kanan: ${momenKanan} N·m)`, color: '#c0392b' };
    else status = { text: `➡️ MIRING KANAN (Kiri: ${momenKiri} N·m < Kanan: ${momenKanan} N·m)`, color: '#d35400' };
  }

  // Tandai simulasi tuntas saat seimbang
  useEffect(() => {
    if (balanced && !s.materiSimulasi) {
      updateAppState({ materiSimulasi: true });
      playSfx('ok');
    }
  }, [balanced, s.materiSimulasi]);

  const placeInSlot = (id, slotKey) => {
    setPlaced((prev) => {
      const next = { ...prev };
      const old = Object.keys(next).find((k) => next[k] === id);
      if (old) delete next[old];
      next[slotKey] = id; // beban lama di slot (jika ada) otomatis kembali ke tray
      return next;
    });
    setSelected(null);
    playSfx('click');
  };
  const returnToTray = (id) => {
    setPlaced((prev) => {
      const next = { ...prev };
      const old = Object.keys(next).find((k) => next[k] === id);
      if (old) delete next[old];
      return next;
    });
    setSelected(null);
  };
  const reset = () => { setPlaced({}); setSelected(null); playSfx('click'); };

  const renderBeban = (b) => (
    <div
      key={b.id}
      className="beban"
      draggable
      style={{ width: b.width, height: b.height, background: b.bg, color: b.color, outline: selected === b.id ? '4px solid #3498db' : 'none' }}
      onDragStart={(e) => { setSelected(b.id); e.dataTransfer.setData('text/plain', String(b.id)); }}
      onClick={(e) => {
        e.stopPropagation();
        playSfx('click');
        if (slotOf(b.id)) return returnToTray(b.id);
        setSelected(b.id);
      }}
    >{b.w} N</div>
  );

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
        <button className="btn-pill-yellow btn-anim" onClick={() => onNavigate('view-materi')}>&larr; KEMBALI</button>
        <span style={{ fontSize: 13, fontWeight: 800, color: '#1e8449', background: '#fff', padding: '6px 14px', borderRadius: 14, border: '2px solid #a9dfbf' }}>
          ⚖️ Laboratorium Virtual Kesetimbangan Tuas (w × Lb = F × Lk)
        </span>
      </div>

      <div className="q-box">
        <div id="sim-container">
          <svg className="sim-nature-bg" viewBox="0 0 800 430" preserveAspectRatio="none">
            <circle cx="95" cy="68" r="34" fill="#fff59d" opacity="0.9" />
            <g className="sim-cloud"><ellipse cx="230" cy="65" rx="46" ry="18" fill="#ffffff" opacity="0.88" /><ellipse cx="262" cy="58" rx="34" ry="16" fill="#ffffff" opacity="0.88" /></g>
            <g className="sim-cloud" style={{ animationDelay: '-4s' }}><ellipse cx="620" cy="82" rx="52" ry="19" fill="#ffffff" opacity="0.85" /><ellipse cx="655" cy="74" rx="36" ry="16" fill="#ffffff" opacity="0.85" /></g>
            <path d="M0,275 Q180,225 360,275 T800,275 L800,430 L0,430 Z" fill="#66bb6a" opacity="0.45" />
          </svg>

          <div id="sim-status" style={{ color: status.color }}>{status.text}</div>
          <button id="sim-reset" className="btn-anim" onClick={reset}>🔄 RESET</button>

          <div className="papan" id="sim-papan" style={{ transform: `translateX(-50%) rotate(${deg}deg)` }}>
            {SLOTS.map((sl, i) => {
              if (!sl) return <div key="gap" className="papan-center-gap" />;
              const occupant = BEBAN.find((b) => b.id === placed[sl.key]);
              return (
                <div
                  key={sl.key}
                  className={`drop-slot ${dragOver === sl.key ? 'drag-over' : ''}`}
                  data-dist={`${sl.d} m`}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(sl.key); }}
                  onDragLeave={() => setDragOver(null)}
                  onDrop={(e) => {
                    e.preventDefault(); setDragOver(null);
                    const id = selected ?? Number(e.dataTransfer.getData('text/plain'));
                    if (id) placeInSlot(id, sl.key);
                  }}
                  onClick={() => selected && placeInSlot(selected, sl.key)}
                >
                  {occupant && renderBeban(occupant)}
                </div>
              );
            })}
          </div>
          <div className="tumpu" />
        </div>

        <div style={{ fontSize: 13.5, fontWeight: 800, color: '#555', marginBottom: 10, textAlign: 'center' }}>
          💡 Seret (atau klik lalu klik kotak pada papan) beban ke sisi kiri dan kanan hingga papan <b>SEIMBANG (w × Lb = F × Lk)</b>!
        </div>

        <div
          className="beban-tray"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); const id = selected ?? Number(e.dataTransfer.getData('text/plain')); if (id) returnToTray(id); }}
        >
          {trayItems.map(renderBeban)}
        </div>
      </div>
    </>
  );
}
