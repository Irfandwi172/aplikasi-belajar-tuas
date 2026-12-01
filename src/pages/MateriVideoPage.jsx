import React, { useState } from 'react';
import { VIDEO_DATA } from '../data/videos';
import { useAppState } from '../hooks/useAppState';
import { useModal } from '../context/ModalContext';
import { updateAppState } from '../utils/store';
import { playSfx } from '../utils/audio';

function VideoCard({ v, watched, onWatch }) {
  const [thumbFailed, setThumbFailed] = useState(false);
  return (
    <div className="menu-card card-hover video-card">
      <a className={`video-thumb-link ${thumbFailed ? 'is-fallback' : ''}`} href={v.url} target="_blank" rel="noopener noreferrer" onClick={() => onWatch(false)}>
        {!thumbFailed && <img className="video-thumb-img" src={v.thumb} alt={v.title} loading="lazy" onError={() => setThumbFailed(true)} />}
        <div className="video-play-btn">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="#fff"><polygon points="8,5 19,12 8,19" /></svg>
        </div>
        <div className="video-thumb-fallback"><span className="video-fallback-title">🎬 {v.title}</span></div>
      </a>
      <div className="video-card-body">
        <a className="video-title-link" href={v.url} target="_blank" rel="noopener noreferrer" onClick={() => onWatch(false)}>{v.title}</a>
        <p className="video-desc">{v.desc}</p>
        <div className="video-card-footer">
          <a className="video-yt-link" href={v.url} target="_blank" rel="noopener noreferrer" onClick={() => onWatch(false)}>▶️ Buka di YouTube</a>
          <button className="fb-tool-btn" style={{ padding: '4px 10px', fontSize: 11.5 }} onClick={() => onWatch(true)}>
            {watched ? '✔ Tuntas' : 'Tandai Selesai'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function MateriVideoPage({ onNavigate }) {
  const s = useAppState();
  const { showAlert } = useModal();
  const markWatched = (showMsg) => {
    updateAppState({ materiVideo: true });
    playSfx('ok');
    if (showMsg) showAlert('Video Tuntas! 🎬', 'Mantap! Status materi video sudah tercatat TUNTAS.');
  };
  return (
    <div className="video-section-wrap">
      <div className="video-header-bar">
        <button className="btn-pill-yellow btn-anim" onClick={() => onNavigate('view-materi')}>&larr; KEMBALI</button>
        <span style={{ fontSize: 13, fontWeight: 800, color: '#1A6FA8', background: '#fff', padding: '6px 14px', borderRadius: 14, border: '2px solid #cde4f5' }}>
          🎬 Video Pembelajaran Tuas
        </span>
      </div>
      <div className="video-grid">
        {VIDEO_DATA.map((v) => <VideoCard key={v.id} v={v} watched={s.materiVideo} onWatch={markWatched} />)}
      </div>
    </div>
  );
}
