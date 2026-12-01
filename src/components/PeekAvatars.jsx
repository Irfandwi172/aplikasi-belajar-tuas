import React, { useMemo } from 'react';
import { useAppState } from '../hooks/useAppState';
import { makeAvatarSVG } from '../utils/avatar';

// Avatar perempuan & laki-laki yang mengintip dari atas kartu.
export default function PeekAvatars({ idPrefix }) {
  const s = useAppState();
  const girl = useMemo(() => makeAvatarSVG('girl', 'happy'), []);
  const boy = useMemo(() => makeAvatarSVG('boy', 'happy'), []);
  const isGirl = s.gender === 'girl';
  return (
    <div className="peek-avatars">
      <div className={`peek-ava girl idle-anim ${isGirl ? 'primary' : 'secondary'}`} id={`${idPrefix}-girl`}>
        <img src={girl} alt="Avatar Perempuan" />
        <div className="hands"><div className="hand" /><div className="hand" /></div>
      </div>
      <div className={`peek-ava boy idle-anim ${isGirl ? 'secondary' : 'primary'}`} id={`${idPrefix}-boy`} style={{ animationDelay: '-2s' }}>
        <img src={boy} alt="Avatar Laki-laki" />
        <div className="hands"><div className="hand" /><div className="hand" /></div>
      </div>
    </div>
  );
}
