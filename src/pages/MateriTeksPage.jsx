import React, { useCallback, useEffect, useRef, useState } from 'react';
import FlipbookPage from '../components/flipbook/FlipbookPages';
import { FB_TITLES, FB_TOTAL } from '../components/flipbook/titles';
import { useModal } from '../context/ModalContext';
import { updateAppState } from '../utils/store';
import { playSfx } from '../utils/audio';
import { fireConfetti } from '../utils/confetti';

// Buku digital (flipbook) Modul IPA — Tuas
export default function MateriTeksPage({ onNavigate }) {
  const { showAlert } = useModal();
  const wrapperRef = useRef(null);
  const [page, setPage] = useState(1);
  const [fontScale, setFontScale] = useState(1);
  const [soundOn, setSoundOn] = useState(false);
  const [tocOpen, setTocOpen] = useState(false);
  const [nativeFs, setNativeFs] = useState(false);
  const [pseudoFs, setPseudoFs] = useState(false);
  const [flip, setFlip] = useState(null); // {dir, key}
  const [winW, setWinW] = useState(window.innerWidth);

  const isFs = nativeFs || pseudoFs;
  const spread = isFs && winW >= 768;
  const leftPg = page % 2 === 1 ? page : page - 1;
  const rightPg = Math.min(FB_TOTAL, leftPg + 1);

  useEffect(() => { document.documentElement.style.setProperty('--fb-scale', fontScale); }, [fontScale]);
  useEffect(() => { document.body.classList.toggle('fb-fs-active', isFs); return () => document.body.classList.remove('fb-fs-active'); }, [isFs]);
  useEffect(() => {
    const onFs = () => setNativeFs(document.fullscreenElement === wrapperRef.current);
    const onResize = () => setWinW(window.innerWidth);
    document.addEventListener('fullscreenchange', onFs);
    window.addEventListener('resize', onResize);
    return () => { document.removeEventListener('fullscreenchange', onFs); window.removeEventListener('resize', onResize); };
  }, []);

  const triggerFlip = (dir) => {
    setFlip({ dir, key: Date.now() });
    setTimeout(() => setFlip(null), 560);
  };

  const next = () => {
    const step = spread ? 2 : 1;
    if (page + step <= FB_TOTAL || (spread && page < FB_TOTAL - 1)) {
      setPage(Math.min(FB_TOTAL, page + step));
      if (soundOn) playSfx('page');
      triggerFlip('next');
    }
  };
  const prev = () => {
    const step = spread ? 2 : 1;
    if (page > 1) {
      setPage(Math.max(1, page - step));
      if (soundOn) playSfx('page');
      triggerFlip('prev');
    }
  };
  const goTo = useCallback((p) => {
    setPage(Math.max(1, Math.min(FB_TOTAL, p)));
    if (soundOn) playSfx('page');
  }, [soundOn]);

  const exitFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    setPseudoFs(false);
    setNativeFs(false);
  };
  const toggleFullscreen = () => {
    if (isFs) return exitFullscreen();
    const wrap = wrapperRef.current;
    if (wrap?.requestFullscreen) wrap.requestFullscreen().catch(() => setPseudoFs(true));
    else setPseudoFs(true);
  };

  const markComplete = () => {
    updateAppState({ materiTeks: true });
    playSfx('ok');
    fireConfetti('fb-confetti-canvas');
    showAlert('Materi Teks Tuntas! 🎉', 'Keren! Kamu telah menyelesaikan seluruh Modul Digital Tuas.');
  };

  const renderPage = (p, side) => (
    <div className={`fb-page ${side ? `fb-page-${side}` : ''} ${p === 1 ? 'cover-page' : ''}`}>
      <FlipbookPage key={p} page={p} goTo={goTo} onComplete={markComplete} />
      {side !== 'right' && p > 1 && <div className="fb-corner left-corner" onClick={prev} title="Halaman Sebelumnya" />}
      {side !== 'left' && p < FB_TOTAL && <div className="fb-corner right-corner" onClick={next} title="Halaman Berikutnya" />}
    </div>
  );

  const indicator = spread ? `Halaman ${leftPg}–${rightPg} / ${FB_TOTAL}` : `Halaman ${page} / ${FB_TOTAL}`;
  const progress = ((spread ? rightPg : page) / FB_TOTAL) * 100;
  const prevDisabled = spread ? leftPg <= 1 : page <= 1;
  const nextDisabled = spread ? rightPg >= FB_TOTAL : page >= FB_TOTAL;

  return (
    <>
      <canvas id="fb-confetti-canvas" />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
        <button className="btn-pill-yellow btn-anim" onClick={() => onNavigate('view-materi')}>&larr; KEMBALI</button>
        <span style={{ fontSize: 13, fontWeight: 800, color: '#1A6FA8', background: '#fff', padding: '6px 14px', borderRadius: 14, border: '2px solid #cde4f5' }}>
          📖 Modul Digital IPA — Tuas (Pengungkit)
        </span>
      </div>

      <div className={`fb-wrapper ${pseudoFs ? 'fb-pseudo-fs' : ''}`} id="fb-wrapper" ref={wrapperRef}>
        <div className="fb-toolbar">
          <div className="fb-toolbar-group">
            <button className="fb-tool-btn fb-fs-back-btn btn-anim" title="Kembali ke Pilihan Materi" onClick={() => { exitFullscreen(); onNavigate('view-materi'); }}>&larr; Kembali</button>
            <span className="fb-page-indicator">{indicator}</span>
            <button className="fb-tool-btn btn-anim" onClick={() => setTocOpen((o) => !o)}>📑 Daftar Isi</button>
          </div>
          <div className="fb-toolbar-group">
            <button className="fb-tool-btn btn-anim" title="Zoom Out (Perkecil Teks)" onClick={() => { setFontScale((s) => Math.max(0.82, +(s - 0.08).toFixed(2))); playSfx('click'); }}>🔍- Zoom Out</button>
            <button className="fb-tool-btn btn-anim" title="Zoom In (Perbesar Teks)" onClick={() => { setFontScale((s) => Math.min(1.3, +(s + 0.08).toFixed(2))); playSfx('click'); }}>🔍+ Zoom In</button>
            <button className={`fb-tool-btn btn-anim ${soundOn ? 'active-btn' : ''}`} title="Suara Balik Kertas" onClick={() => { const n = !soundOn; setSoundOn(n); if (n) playSfx('page'); }}>
              {soundOn ? '🔊 Suara: ON' : '🔇 Suara: OFF'}
            </button>
            <button className="fb-tool-btn btn-anim" title="Layar Penuh" onClick={toggleFullscreen}>{isFs ? '✕ Keluar Penuh' : '⛶ Layar Penuh'}</button>
          </div>
        </div>

        <div className="fb-progress-track"><div className="fb-progress-fill" style={{ width: `${progress}%` }} /></div>

        <div className={`fb-toc-drawer ${tocOpen ? 'open' : ''}`}>
          <h4>
            <span>📑 DAFTAR ISI CEPAT</span>
            <button className="fb-tool-btn" style={{ padding: '3px 9px' }} onClick={() => setTocOpen(false)}>✕</button>
          </h4>
          <div className="fb-toc-quick-list">
            {FB_TITLES.map((t, i) => (
              <div key={t} className={`fb-toc-quick-item ${i + 1 === page ? 'current' : ''}`} onClick={() => { goTo(i + 1); setTocOpen(false); }}>
                <span>{t}</span><span>Hal {i + 1}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="fb-stage">
          <button className="fb-nav-arrow btn-anim" aria-label="Halaman Sebelumnya" disabled={prevDisabled} onClick={prev}>◀</button>
          <div className="fb-book-viewport">
            <div className={`fb-book ${spread ? 'spread-mode' : 'single-mode'}`}>
              {spread ? (
                <>
                  {renderPage(leftPg, 'left')}
                  {renderPage(rightPg, 'right')}
                </>
              ) : renderPage(page, null)}
              {flip && <div key={flip.key} className={`fb-flip-sheet ${flip.dir === 'next' ? 'flip-next' : 'flip-prev'}`} />}
            </div>
          </div>
          <button className="fb-nav-arrow btn-anim" aria-label="Halaman Berikutnya" disabled={nextDisabled} onClick={next}>▶</button>
        </div>
      </div>
    </>
  );
}
