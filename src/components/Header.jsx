import React, { useMemo } from 'react';
import { useAppState } from '../hooks/useAppState';
import { makeAvatarSVG } from '../utils/avatar';

export default function Header() {
  const s = useAppState();
  const avatar = useMemo(() => makeAvatarSVG(s.gender, 'happy'), [s.gender]);
  return (
    <header>
      <div className="logo-area">
        <div className="logo-circle">IPAS</div>
        <div className="school-info">
          <h1>APLIKASI BELAJAR TUAS</h1>
          <p>SMPN 28 SURABAYA</p>
        </div>
      </div>
      <div className="user-area">
        <div className="user-info">
          <div className="user-name">{s.name}</div>
          <div className="user-class">Kelas {s.kelas}</div>
        </div>
        <div className="avatar-circle"><img src={avatar} alt="Avatar" /></div>
      </div>
    </header>
  );
}
