import React from 'react';
import PeekAvatars from '../components/PeekAvatars';
import ChoiceCard from '../components/ChoiceCard';
import { openJungleRunLobby } from '../engine/jungleRun';
import { initGame } from '../engine/appleRace';

const RunnerIcon = () => (
  <svg width="52" height="52" viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <path d="M8 28H16" stroke="#74b9ff" strokeWidth="3.2" strokeLinecap="round" />
    <path d="M5 36H14" stroke="#74b9ff" strokeWidth="3.2" strokeLinecap="round" />
    <path d="M10 44H17" stroke="#74b9ff" strokeWidth="2.8" strokeLinecap="round" />
    <circle cx="32" cy="17" r="6" fill="#0984e3" />
    <path d="M29 25L24 37L34 40L39 52" stroke="#0984e3" strokeWidth="5.2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M24 37L17 48L12 46" stroke="#0984e3" strokeWidth="5.2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M29 27L38 25L43 31" stroke="#0984e3" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M27 28L19 30L16 36" stroke="#0984e3" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="49" cy="16" r="10" fill="#f1c40f" stroke="#ffffff" strokeWidth="2.5" />
    <path d="M46.3 13.6C46.6 11.9 47.9 11 49.4 11C51 11 52.1 12 52.1 13.4C52.1 14.5 51.4 15.2 50.3 15.8C49.5 16.2 49.2 16.7 49.2 17.6" stroke="#2c3e50" strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="49.2" cy="21" r="1.4" fill="#2c3e50" />
  </svg>
);

export default function QuizOptionsPage({ onNavigate }) {
  return (
    <div className="peek-wrapper" style={{ maxWidth: 620 }}>
      <PeekAvatars idPrefix="peek-quiz" />
      <div className="peek-card">
        <h2 className="peek-title">Pilih Mode Quiz</h2>
        <p className="peek-subtitle">Mau bertualang sendiri atau balapan bersama kelompokmu?</p>
        <div className="peek-choices">
          <ChoiceCard bg="#dff9fb" title="QUIZ INDIVIDU" subtitle="Petualangan TuasEd" onClick={() => openJungleRunLobby()}>
            <RunnerIcon />
          </ChoiceCard>
          <ChoiceCard bg="#ffeaa7" icon="🛒" title="QUIZ KELOMPOK" subtitle="Balapan Gerobak Apel" onClick={() => { onNavigate('view-quiz-kelompok'); initGame(); }} />
        </div>
        <button className="btn-wide glass-back btn-anim" onClick={() => onNavigate('view-home')}>Kembali ke Home</button>
      </div>
    </div>
  );
}
