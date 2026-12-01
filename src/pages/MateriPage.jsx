import React from 'react';
import PeekAvatars from '../components/PeekAvatars';
import ChoiceCard from '../components/ChoiceCard';
import { useAppState } from '../hooks/useAppState';

// Pilihan materi: Teks / Video / Simulasi
export default function MateriPage({ onNavigate }) {
  const s = useAppState();
  return (
    <div className="peek-wrapper">
      <PeekAvatars idPrefix="peek-mat" />
      <div className="peek-card">
        <h2 className="peek-title">Pilih Materi Belajar</h2>
        <p className="peek-subtitle">Pilih salah satu materi di bawah ini ya!</p>
        <div className="peek-choices">
          <ChoiceCard bg="#dff9fb" icon="📘" title="MATERI TEKS" badge={{ done: s.materiTeks }} onClick={() => onNavigate('view-materi-teks')} />
          <ChoiceCard bg="#ffcccc" icon="🎬" title="VIDEO" badge={{ done: s.materiVideo }} onClick={() => onNavigate('view-materi-video')} />
          <ChoiceCard bg="#c8e6c9" icon="⚖️" title="SIMULASI" badge={{ done: s.materiSimulasi }} onClick={() => onNavigate('view-simulasi')} />
        </div>
        <button className="btn-wide glass-back btn-anim" onClick={() => onNavigate('view-home')}>Kembali ke Home</button>
      </div>
    </div>
  );
}
