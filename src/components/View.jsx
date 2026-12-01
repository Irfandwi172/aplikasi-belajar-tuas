import React from 'react';

// Semua halaman tetap ter-mount (seperti versi HTML asli); hanya satu yang `active`.
export default function View({ id, active, centered = false, style, children }) {
  return (
    <div id={id} className={`view-section ${centered ? 'view-centered' : ''} ${active ? 'active' : ''}`} style={style}>
      {children}
    </div>
  );
}
