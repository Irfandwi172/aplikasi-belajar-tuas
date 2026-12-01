import React, { useMemo } from 'react';
import { makeAvatarSVG } from '../utils/avatar';

// Pilihan karakter perempuan / laki-laki (dipakai di Login & Pengaturan).
export default function GenderPicker({ value, onChange, small = false }) {
  const girl = useMemo(() => makeAvatarSVG('girl', 'happy'), []);
  const boy = useMemo(() => makeAvatarSVG('boy', 'happy'), []);
  const fs = small ? 13 : 14;
  return (
    <>
      <div className={`gender-btn btn-anim ${value === 'girl' ? 'selected' : ''}`} onClick={() => onChange('girl')}>
        <img src={girl} alt="Perempuan" />
        <div style={{ fontSize: fs }}>PEREMPUAN</div>
      </div>
      <div className={`gender-btn btn-anim ${value === 'boy' ? 'selected' : ''}`} onClick={() => onChange('boy')}>
        <img src={boy} alt="Laki-laki" />
        <div style={{ fontSize: fs }}>LAKI-LAKI</div>
      </div>
    </>
  );
}
