# Aplikasi Belajar IPA — Tuas (React + Vite)

Konversi dari `index.html` tunggal ke proyek React.

## Menjalankan
```bash
npm install
npm run dev      # pengembangan
npm run build    # produksi (folder dist/)
```

## Struktur
```
src/
  App.jsx                    # shell: header, sidebar, routing antar-halaman
  main.jsx
  styles/app.css             # CSS asli (tidak diubah)
  components/                # Header, Sidebar, LoginModal, StartOptionsModal, PeekAvatars, ChoiceCard, ...
    flipbook/                # 12 halaman buku digital (FlipbookPages.jsx)
  pages/                     # Home, Materi, MateriTeks, MateriVideo, Simulasi,
                             # QuizOptions, QuizIndividu, QuizKelompok, Pengaturan, Pengembang
  engine/                    # game 3D Three.js (jungleRun.js, appleRace.js) + bridge ke React
  context/ModalContext.jsx   # pengganti alert/confirm
  hooks/useAppState.js
  utils/                     # store (localStorage), audio, avatar SVG, chibi3d, confetti, ...
  data/                      # soal, video, developers
  config/firebase.js         # konfigurasi Firebase & PIN guru
```

## Musik latar
Letakkan 3 file audio di `public/audio/` dengan nama:
- `musik-1.mp3` — semua halaman kecuali dua quiz game
- `musik-2.mp3` — Quiz Game Individu
- `musik-3.mp3` — Quiz Game Kelompok

Jika file lokal tidak ada, pemutar mencoba tautan Google Drive (`src/config/music.js`), tetapi Drive sering memblokir pemutaran langsung.
