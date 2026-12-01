import { useSyncExternalStore } from 'react';
import { appState, subscribe, getVersion } from '../utils/store';

// Membaca appState (store global) dan re-render saat berubah.
export function useAppState() {
  useSyncExternalStore(subscribe, getVersion);
  return appState;
}
