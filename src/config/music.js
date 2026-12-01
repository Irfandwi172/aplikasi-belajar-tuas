// Tiga trek musik latar. File ada di public/audio/
export const MUSIC_TRACKS = {
  // Semua halaman kecuali dua halaman quiz game
  utama: { sources: ['/audio/SOUND_INTI.mp3'] },
  // Hanya Quiz Game Individu
  individu: { sources: ['/audio/SOUND_GAME_INDIVIDU.mp3'] },
  // Hanya Quiz Game Kelompok
  kelompok: { sources: ['/audio/SOUND_KELOMPOK.mp3'] },
};

export const MUSIC_VOLUME = 0.5;

export const sceneForView = (view) =>
  view === 'view-quiz-individu'
    ? 'individu'
    : view === 'view-quiz-kelompok'
    ? 'kelompok'
    : 'utama';