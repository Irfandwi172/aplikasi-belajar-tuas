import React from 'react';
import { showChoiceAnim, peekLook, peekReset } from '../utils/ui';

// Kartu pilihan (Materi / Quiz / dll) di dalam kartu peek.
export default function ChoiceCard({ bg, icon, title, subtitle, badge, onClick, children }) {
  return (
    <div
      className="choice-card card-hover"
      onClick={(e) => showChoiceAnim(e.currentTarget, onClick)}
      onMouseEnter={(e) => peekLook(e.currentTarget)}
      onMouseLeave={peekReset}
    >
      {badge && <span className={`badge ${badge.done ? 'tuntas' : 'belum'}`}>{badge.done ? '✔ TUNTAS' : 'BELUM TUNTAS'}</span>}
      <div className="icon-circle" style={{ background: bg }}>{children || <span style={{ fontSize: 40 }}>{icon}</span>}</div>
      <h3>{title}</h3>
      {subtitle && <p style={{ fontSize: 12, fontWeight: 700, color: '#7f8c8d', marginTop: 4 }}>{subtitle}</p>}
    </div>
  );
}
