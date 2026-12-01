// Store sederhana untuk state aplikasi (disimpan di localStorage).
// Dipakai oleh komponen React (via useAppState) dan oleh engine game 3D.
const STORAGE_KEY = 'tuased_app_state_v2';

export const appState = {
  name: 'Siswa',
  kelas: '8A',
  gender: 'girl',
  loggedIn: false,
  materiTeks: false,
  materiVideo: false,
  materiSimulasi: false,
  bestQuizScore: null,
  soundEnabled: true,
  backgroundMusicEnabled: false,
  musicMuted: false,
  interactiveGameAudioEnabled: true,
  groupGameAudioEnabled: true,
};

const listeners = new Set();
let version = 0;

export function loadAppState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) Object.assign(appState, JSON.parse(raw));
  } catch (e) { /* abaikan error storage */ }
}

export function saveAppState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch (e) { /* abaikan error storage */ }
}

export function notify() {
  version++;
  listeners.forEach((fn) => fn());
}

export function updateAppState(patch, { persist = true } = {}) {
  Object.assign(appState, patch);
  if (persist) saveAppState();
  notify();
}

export const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
export const getVersion = () => version;
