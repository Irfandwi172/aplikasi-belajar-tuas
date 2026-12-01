import React from 'react';
import { useAppState } from '../hooks/useAppState';
import { updateAppState } from '../utils/store';

// Tombol mute musik latar di pojok layar.
export default function MuteButton() {
  const s = useAppState();
  return (
    <button
      type="button"
      className="mute-fab"
      aria-label={s.musicMuted ? 'Nyalakan musik' : 'Matikan musik'}
      title={s.musicMuted ? 'Nyalakan musik' : 'Matikan musik'}
      onClick={() => updateAppState({ musicMuted: !s.musicMuted })}
    >
      {s.musicMuted ? '🔇' : '🔊'}
    </button>
  );
}
