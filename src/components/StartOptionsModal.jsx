import React from 'react';
import PeekAvatars from './PeekAvatars';
import ChoiceCard from './ChoiceCard';

// Pop-up "Mau belajar atau bermain?"
export default function StartOptionsModal({ open, onClose, onNavigate }) {
  return (
    <div className={`overlay ${open ? 'active' : ''}`} id="modal-start-options">
      <div className="peek-wrapper" style={{ maxWidth: 540, marginTop: 110 }}>
        <PeekAvatars idPrefix="peek-start" />
        <div className="peek-card">
          <div className="peek-close" onClick={onClose}>Tutup</div>
          <h2 className="peek-title">MAU BELAJAR ATAU BERMAIN?</h2>
          <p className="peek-subtitle">Pilih dulu ya, nanti kita mulai bersama!</p>
          <div className="peek-choices">
            <ChoiceCard bg="#dff9fb" icon="📘" title="MATERI" onClick={() => { onClose(); onNavigate('view-materi'); }} />
            <ChoiceCard bg="#ffcccc" icon="🎮" title="QUIZ GAME" onClick={() => { onClose(); onNavigate('view-quiz-options'); }} />
          </div>
          <button className="btn-wide btn-anim" onClick={onClose}>KEMBALI</button>
        </div>
      </div>
    </div>
  );
}
