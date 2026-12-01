import { updateAppState } from './store';

const KEYS = ['interactiveGameAudioEnabled', 'groupGameAudioEnabled'];

// Preferensi efek suara game. Musik latar diatur lewat `musicMuted` (tombol mute / Pengaturan).
export function setAudioPreference(setting, enabled) {
  if (!KEYS.includes(setting)) return;
  updateAppState({ [setting]: !!enabled });
}
