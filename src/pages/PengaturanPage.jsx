import React, { useEffect, useState } from 'react';
import GenderPicker from '../components/GenderPicker';
import { isValidClass } from '../components/LoginModal';
import { useAppState } from '../hooks/useAppState';
import { useModal } from '../context/ModalContext';
import { updateAppState } from '../utils/store';
import { setAudioPreference } from '../utils/preferences';
import { playSfx } from '../utils/audio';

const AUDIO_ROWS = [
  { key: 'musicOn', title: 'Musik latar aplikasi', desc: 'Musik berbeda untuk halaman umum, Quiz Individu, dan Quiz Kelompok.' },
  { key: 'interactiveGameAudioEnabled', title: 'Audio game interaktif', desc: 'Efek suara untuk Petualangan TuasEd.' },
  { key: 'groupGameAudioEnabled', title: 'Audio game kelompok', desc: 'Efek suara Balapan Gerobak Apel.' },
];

export default function PengaturanPage() {
  const s = useAppState();
  const { showAlert, showConfirm } = useModal();
  const [nama, setNama] = useState(s.name);
  const [kelas, setKelas] = useState(s.kelas);
  const [gender, setGender] = useState(s.gender);
  const [kelasTouched, setKelasTouched] = useState(false);

  // Sinkron saat profil berubah dari tempat lain (mis. login)
  useEffect(() => { setNama(s.name); setKelas(s.kelas); setGender(s.gender); }, [s.name, s.kelas, s.gender]);

  const save = () => {
    if (!nama.trim()) return showAlert('Perhatian', 'Nama tidak boleh kosong.');
    if (!isValidClass(kelas)) {
      setKelasTouched(true);
      return showAlert('Format Kelas Tidak Valid', 'Isi kelas dengan angka terlebih dahulu, lalu huruf. Contoh: 8A.');
    }
    updateAppState({ name: nama.trim(), kelas: kelas.trim(), gender });
    playSfx('ok');
    showAlert('Tersimpan!', 'Profil belajarmu berhasil diperbarui.');
  };

  const resetProgress = () =>
    showConfirm('Reset Progres?', 'Semua status ketuntasan materi dan skor kuis akan dikembalikan ke awal. Lanjutkan?', () => {
      updateAppState({ materiTeks: false, materiVideo: false, materiSimulasi: false, bestQuizScore: null });
      showAlert('Berhasil', 'Progres belajar telah direset.');
    });

  return (
    <div className="q-box">
      <h2 style={{ fontSize: 26, fontWeight: 900, color: 'var(--primary-blue)', marginBottom: 6 }}>⚙️ PENGATURAN AKUN &amp; APLIKASI</h2>
      <p style={{ fontSize: 14, fontWeight: 700, color: '#7f8c8d', marginBottom: 20 }}>Sesuaikan profil belajarmu, karakter, dan preferensi suara di sini.</p>

      <fieldset className="audio-settings">
        <legend>🔊 PENGATURAN AUDIO</legend>
        {AUDIO_ROWS.map((r) => (
          <label key={r.key} className="audio-setting-row" htmlFor={`audio-${r.key}`}>
            <span className="audio-setting-copy"><strong>{r.title}</strong><span>{r.desc}</span></span>
            <input id={`audio-${r.key}`} type="checkbox" checked={r.key === 'musicOn' ? !s.musicMuted : !!s[r.key]} onChange={(e) => (r.key === 'musicOn' ? updateAppState({ musicMuted: !e.target.checked }) : setAudioPreference(r.key, e.target.checked))} />
          </label>
        ))}
      </fieldset>

      <div className="input-group">
        <label htmlFor="set-nama">NAMA SISWA</label>
        <input type="text" id="set-nama" placeholder="Nama lengkapmu" value={nama} onChange={(e) => setNama(e.target.value)} />
      </div>
      <div className="input-group">
        <label htmlFor="set-kelas">KELAS</label>
        <input type="text" id="set-kelas" placeholder="Contoh: 8B" value={kelas} onChange={(e) => { setKelas(e.target.value); setKelasTouched(true); }} />
        <small style={{ display: kelasTouched && kelas.trim() && !isValidClass(kelas) ? 'block' : 'none', color: '#c0392b', fontWeight: 700, marginTop: 6 }}>
          Isi kelas dengan angka terlebih dahulu, lalu huruf. Contoh: 8A.
        </small>
      </div>
      <div className="input-group">
        <label>KARAKTER AVATAR</label>
        <div style={{ display: 'flex', gap: 14, marginTop: 8 }}>
          <GenderPicker small value={gender} onChange={(g) => { playSfx('click'); setGender(g); }} />
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 20 }}>
        <button className="btn-start btn-anim glass-action" style={{ flex: 1, justifyContent: 'center', fontSize: 16, padding: '13px 20px' }} onClick={save}>💾 SIMPAN PERUBAHAN</button>
        <button className="btn-pill-yellow btn-anim glass-action glass-action-danger" style={{ padding: '13px 20px' }} onClick={resetProgress}>🗑️ RESET PROGRES</button>
      </div>
    </div>
  );
}
