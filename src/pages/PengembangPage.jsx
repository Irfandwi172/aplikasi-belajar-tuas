import React, { useEffect, useRef, useState } from 'react';
import { DEVELOPERS } from '../data/developers';

function DevCard({ dev, index, visible, cardRef }) {
  const [imgFailed, setImgFailed] = useState(false);
  return (
    <article ref={cardRef} className={`dev-card ${visible ? 'is-visible' : ''}`} style={{ '--dev-accent': dev.accent }}>
      <span className="dev-order-tag">Pengembang {index + 1}</span>
      <div className="dev-avatar-frame">
        <div className={`dev-avatar-inner ${imgFailed ? 'img-failed' : ''}`}>
          <img className="dev-avatar-img" src={dev.photo} alt={dev.name} loading="lazy" onError={() => setImgFailed(true)} />
          <div className="dev-avatar-fallback" aria-hidden="true">{dev.initials}</div>
        </div>
      </div>
      <h3 className="dev-name">{dev.name}</h3>
      <span className="dev-role-badge">{dev.role}</span>
      <div className="dev-meta">
        <div className="dev-prodi">Teknologi Pendidikan</div>
        <div className="dev-univ">Universitas Negeri Surabaya</div>
      </div>
    </article>
  );
}

export default function PengembangPage({ active, onNavigate }) {
  const refs = useRef([]);
  const [visible, setVisible] = useState({});

  // Animasi muncul halus saat halaman dibuka / di-scroll
  useEffect(() => {
    if (!active) return undefined;
    setVisible({});
    if (!('IntersectionObserver' in window)) {
      setVisible(Object.fromEntries(DEVELOPERS.map((_, i) => [i, true])));
      return undefined;
    }
    const root = document.querySelector('.main-content');
    const timers = [];
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const idx = refs.current.indexOf(entry.target);
        timers.push(setTimeout(() => setVisible((v) => ({ ...v, [idx]: true })), Math.max(0, idx) * 85));
        obs.unobserve(entry.target);
      });
    }, { root, threshold: 0.12 });
    refs.current.forEach((el) => el && obs.observe(el));
    return () => { obs.disconnect(); timers.forEach(clearTimeout); };
  }, [active]);

  return (
    <div className="dev-section-wrap">
      <div className="dev-header-card">
        <div className="dev-header-pill">👥 TIM PENGEMBANG APLIKASI</div>
        <h2 className="dev-title">Profil Pengembang</h2>
        <p className="dev-subtitle">Tim di balik pembuatan aplikasi pembelajaran ini</p>
      </div>
      <div className="dev-grid">
        {DEVELOPERS.map((d, i) => (
          <DevCard key={d.name} dev={d} index={i} visible={!!visible[i]} cardRef={(el) => { refs.current[i] = el; }} />
        ))}
      </div>
      <footer className="dev-footer-bar">Teknologi Pendidikan - Universitas Negeri Surabaya</footer>
      <div style={{ textAlign: 'center', marginTop: 18 }}>
        <button className="btn-wide glass-back btn-anim" onClick={() => onNavigate('view-home')}>Kembali ke Home</button>
      </div>
    </div>
  );
}
