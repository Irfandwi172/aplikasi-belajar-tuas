import React from 'react';

// Layar pembuka: ketukan pertama membuka izin audio browser.
export default function TapToStart({ onStart }) {
  return (
    <div className="tap-start" onClick={onStart} role="button" tabIndex={0} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onStart()}>
      <div className="tap-start-card">
        <div className="tap-start-logo">IPAS</div>
        <h1>APLIKASI BELAJAR TUAS</h1>
        <p>SMPN 28 SURABAYA</p>
        <div className="tap-start-btn">👆 Ketuk untuk memulai</div>
        <small>Aktifkan suara agar belajar lebih seru 🎵</small>
      </div>
    </div>
  );
}
