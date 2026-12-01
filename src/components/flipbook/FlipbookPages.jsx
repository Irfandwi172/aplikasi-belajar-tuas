import React, { useState } from 'react';
import { FB_TITLES } from './titles';
import { playSfx } from '../../utils/audio';

const PageNum = ({ p }) => (p > 1 ? <div className="fb-page-num">{p}</div> : null);

/* ---------- komponen kecil reusable ---------- */
function MiniQuiz({ question, options }) {
  const [res, setRes] = useState(null);
  return (
    <div className="fb-mini-quiz fb-anim-item">
      <b>⚡ Mini-Quiz:</b> {question}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
        {options.map((o) => (
          <button key={o.label} className="fb-mini-btn" onClick={() => { playSfx(o.ok ? 'ok' : 'no'); setRes(o); }}>{o.label}</button>
        ))}
      </div>
      <div style={{ marginTop: 6, fontWeight: 800, fontSize: 12.5, color: res?.ok ? '#16a34a' : '#dc2626' }}>
        {res ? `${res.ok ? '✅' : '❌'} ${res.msg}` : ''}
      </div>
    </div>
  );
}

function FlipCard({ alt, front, back }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div className={`fb-flip-card fb-anim-item ${flipped ? 'flipped' : ''}`} onClick={() => { setFlipped((f) => !f); playSfx('click'); }}>
      <div className="fb-flip-inner">
        <div className={`fb-flip-face fb-flip-front ${alt ? 'alt' : ''}`}>
          <span>{front}</span>
          <span style={{ fontSize: 12, background: '#fff', padding: '4px 8px', borderRadius: 8 }}>Klik balik!</span>
        </div>
        <div className="fb-flip-face fb-flip-back">{back}</div>
      </div>
    </div>
  );
}

const Chips = ({ items }) => (
  <div className="fb-example-chips">{items.map((t) => <span key={t} className="fb-example-chip">{t}</span>)}</div>
);

/* ---------- Halaman 1: Sampul ---------- */
function Cover() {
  return (
    <div className="fb-cover-wrap fb-anim-item">
      <div className="fb-ribbon-red">MODUL DIGITAL IPA • KELAS VIII</div>
      <div>
        <div className="fb-cover-title">PESAWAT SEDERHANA<br />TUAS (PENGUNGKIT)</div>
        <div className="fb-ribbon-yellow" style={{ display: 'inline-block', marginTop: 8 }}>Belajar Interaktif • Mudah • Menyenangkan</div>
      </div>
      <svg width="220" height="125" viewBox="0 0 220 125" aria-hidden="true">
        <g className="fb-plane-anim">
          <polygon points="24,28 52,18 40,34" fill="#3498db" opacity="0.85" />
          <polygon points="40,34 52,18 44,40" fill="#1A6FA8" opacity="0.85" />
        </g>
        <g className="fb-lever-anim">
          <rect x="25" y="84" width="170" height="12" rx="6" fill="#F2A900" stroke="#2c3e50" strokeWidth="3" />
          <rect x="34" y="54" width="32" height="30" rx="6" fill="#e74c3c" stroke="#2c3e50" strokeWidth="2.5" />
          <text x="50" y="74" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="900">w</text>
          <circle cx="176" cy="70" r="14" fill="#16A085" stroke="#2c3e50" strokeWidth="2.5" />
          <text x="176" y="75" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="900">F</text>
        </g>
        <polygon points="110,92 92,120 128,120" fill="#1A6FA8" stroke="#2c3e50" strokeWidth="3" />
      </svg>
      <div className="fb-cover-footer">
        <div className="fb-cover-uni">SMPN 28 SURABAYA • TEKNOLOGI PENDIDIKAN UNESA</div>
        <div className="fb-cover-blue-tag">Kurikulum Merdeka • IPA Terpadu</div>
        <div className="fb-swipe-hint">Klik tombol ▶ atau pojok halaman untuk membuka buku →</div>
      </div>
    </div>
  );
}

/* ---------- Halaman 2: Daftar isi ---------- */
const Toc = ({ goTo }) => (
  <>
    <PageNum p={2} />
    <h2 className="fb-h1 fb-anim-item">📑 DAFTAR ISI MODUL</h2>
    <p style={{ marginBottom: 10, fontWeight: 700, color: '#546e7a' }}>Klik salah satu judul di bawah untuk langsung menuju halamannya:</p>
    <div className="fb-anim-item">
      {FB_TITLES.map((t, i) => (
        <div key={t} className="fb-toc-row" onClick={() => goTo(i + 1)}>
          <span>{i + 1}. {t}</span><span className="fb-toc-dots" /><span className="fb-toc-pg">Hal {i + 1}</span>
        </div>
      ))}
    </div>
  </>
);

/* ---------- Halaman 3: Tujuan ---------- */
const GOALS = [
  'Menjelaskan pengertian pesawat sederhana dan prinsip kerja tuas (pengungkit).',
  'Membedakan tuas jenis pertama, kedua, dan ketiga beserta contohnya dalam kehidupan sehari-hari.',
  'Mengidentifikasi penerapan prinsip tuas pada sistem gerak tubuh manusia.',
  'Menghitung besar gaya kuasa (F) dan keuntungan mekanis (KM) pada tuas.',
];
function Goals() {
  const [checked, setChecked] = useState({});
  return (
    <>
      <PageNum p={3} />
      <h2 className="fb-h1 teal fb-anim-item">🎯 TUJUAN PEMBELAJARAN</h2>
      <div className="fb-flow-box fb-anim-item">Alur Belajar: Pahami Konsep → Kenali 3 Jenis Tuas → Hitung Rumus → Uji di Simulasi &amp; Quiz!</div>
      <p style={{ fontSize: 12.5, fontWeight: 700, color: '#607d8b', marginBottom: 8 }}>Klik setiap target di bawah untuk menandai kesiapan belajarmu:</p>
      {GOALS.map((g, i) => (
        <div key={i} className={`fb-goal-item fb-anim-item ${checked[i] ? 'checked' : ''}`} onClick={() => { setChecked((c) => ({ ...c, [i]: !c[i] })); playSfx('click'); }}>
          <div className="fb-goal-check">✓</div>
          <div>{g}</div>
        </div>
      ))}
    </>
  );
}

/* ---------- Halaman 4 ---------- */
const WhatIs = () => (
  <>
    <PageNum p={4} />
    <h2 className="fb-h1 fb-anim-item">💡 APA ITU PESAWAT SEDERHANA?</h2>
    <p className="fb-anim-item" style={{ marginBottom: 12 }}><b>Pesawat sederhana</b> adalah alat mekanik yang dapat mengubah arah atau besaran suatu gaya sehingga pekerjaan manusia menjadi lebih mudah dan ringan.</p>
    <FlipCard front="🤔 Apakah pesawat sederhana mengurangi besar usaha (W)?" back={<><b>TIDAK!</b> Usaha total tetap sama, tetapi gaya yang kamu keluarkan menjadi jauh lebih kecil dan praktis.</>} />
    <FlipCard alt front="🔧 Apa saja 4 jenis pesawat sederhana?" back={<><b>1. Tuas (Pengungkit)</b>, 2. Bidang Miring, 3. Katrol, dan 4. Roda Berporos. Pada modul ini kita fokus mendalami <b>Tuas</b>!</>} />
    <div className="fb-star-burst fb-anim-item">✨ Inti Konsep: Tuas mempermudah kerja dengan memanfaatkan titik tumpu dan panjang lengan!</div>
  </>
);

/* ---------- Halaman 5 ---------- */
const BENEFITS = [
  { t: '1. Memperkecil Gaya Kuasa 💪', d: 'Dengan linggis atau gerobak dorong, benda berat ratusan Newton dapat diangkat dengan tenaga yang jauh lebih kecil.' },
  { t: '2. Mengubah Arah Gaya 🔄', d: 'Saat mengungkit batu ke atas, kamu cukup menekan gagang tuas ke arah bawah yang lebih nyaman bagi tubuh.' },
  { t: '3. Mempercepat & Mempermudah Pekerjaan ⚡', d: 'Gunting, pinset, dan stapler membantu pekerjaan sehari-hari selesai lebih rapi, presisi, dan hemat tenaga.' },
];
function Benefits() {
  const [open, setOpen] = useState({ 0: true });
  return (
    <>
      <PageNum p={5} />
      <h2 className="fb-h1 teal fb-anim-item">⚙️ MANFAAT PESAWAT SEDERHANA</h2>
      <p style={{ marginBottom: 10, fontWeight: 700, color: '#546e7a' }}>Klik setiap kartu untuk melihat penjelasannya:</p>
      {BENEFITS.map((b, i) => (
        <div key={i} className={`fb-benefit-card fb-anim-item ${open[i] ? 'active' : ''}`} onClick={() => { setOpen((o) => ({ ...o, [i]: !o[i] })); playSfx('click'); }}>
          <b>{b.t}</b>
          <div className="fb-benefit-anim">{b.d}</div>
        </div>
      ))}
    </>
  );
}

/* ---------- Halaman 6: Bagian tuas ---------- */
const PARTS = [
  { id: 'tumpu', icon: '🔺', name: 'Titik Tumpu (T):', desc: 'Poros tetap tempat batang tuas berputar.' },
  { id: 'beban', icon: '📦', name: 'Titik Beban (w):', desc: 'Tempat meletakkan benda yang akan diangkat.' },
  { id: 'kuasa', icon: '💪', name: 'Titik Kuasa (F):', desc: 'Tempat gaya dorong atau tarik diberikan.' },
  { id: 'lb', icon: '📏', name: 'Lengan Beban (Lb):', desc: 'Jarak dari titik beban ke titik tumpu.' },
  { id: 'lk', icon: '📐', name: 'Lengan Kuasa (Lk):', desc: 'Jarak dari titik kuasa ke titik tumpu.' },
];
function PartsOfLever() {
  const [part, setPart] = useState(null);
  const hl = (id) => (part === id ? 'fb-highlight-part' : undefined);
  return (
    <>
      <PageNum p={6} />
      <h2 className="fb-h1 fb-anim-item">⚖️ MENGENAL BAGIAN-BAGIAN TUAS</h2>
      <svg width="100%" height="118" viewBox="0 0 320 118" style={{ background: '#f4f9fd', borderRadius: 14, border: '2px solid #d6eaf8', marginBottom: 10 }}>
        <rect x="28" y="64" width="264" height="10" rx="5" fill="#F2A900" stroke="#2c3e50" strokeWidth="2.5" />
        <g className={hl('tumpu')}>
          <polygon points="120,74 104,106 136,106" fill="#1A6FA8" stroke="#2c3e50" strokeWidth="2.5" />
          <text x="120" y="116" textAnchor="middle" fontSize="10" fontWeight="900" fill="#1A6FA8">Tumpu (T)</text>
        </g>
        <g className={hl('beban')}>
          <rect x="36" y="34" width="32" height="30" rx="5" fill="#e74c3c" stroke="#2c3e50" strokeWidth="2" />
          <text x="52" y="54" textAnchor="middle" fontSize="12" fontWeight="900" fill="#fff">w</text>
        </g>
        <g className={hl('kuasa')}>
          <line x1="274" y1="22" x2="274" y2="58" stroke="#16A085" strokeWidth="4" strokeLinecap="round" />
          <polygon points="274,64 267,52 281,52" fill="#16A085" />
          <text x="274" y="16" textAnchor="middle" fontSize="11" fontWeight="900" fill="#16A085">Kuasa (F)</text>
        </g>
        <g className={hl('lb')}>
          <line x1="52" y1="84" x2="118" y2="84" stroke="#e74c3c" strokeWidth="2.5" strokeDasharray="4 2" />
          <text x="85" y="96" textAnchor="middle" fontSize="10" fontWeight="900" fill="#e74c3c">Lb</text>
        </g>
        <g className={hl('lk')}>
          <line x1="122" y1="84" x2="274" y2="84" stroke="#16A085" strokeWidth="2.5" strokeDasharray="4 2" />
          <text x="198" y="96" textAnchor="middle" fontSize="10" fontWeight="900" fill="#16A085">Lk</text>
        </g>
      </svg>
      <p style={{ fontSize: 12, fontWeight: 800, color: '#607d8b', marginBottom: 6 }}>Klik tombol di bawah untuk menyorot bagian pada gambar:</p>
      {PARTS.map((p) => (
        <button key={p.id} className={`fb-part-btn ${part === p.id ? 'active' : ''}`} onClick={() => { playSfx('click'); setPart(p.id); }}>
          {p.icon} <b>{p.name}</b> {p.desc}
        </button>
      ))}
    </>
  );
}

/* ---------- Halaman 7-9: Jenis tuas ---------- */
const LeverType = ({ p, title, titleClass, ciri, urutan, urutanColor, extra, chips, quiz }) => (
  <>
    <PageNum p={p} />
    <h2 className={`fb-h1 ${titleClass} fb-anim-item`}>{title}</h2>
    <div className="fb-type-box fb-anim-item">
      <b>Ciri Utama:</b> {ciri}<br />
      <span style={{ color: urutanColor, fontWeight: 900 }}>{urutan}</span>
    </div>
    <div className="fb-type-box fb-anim-item">
      {extra}
      <Chips items={chips} />
    </div>
    <MiniQuiz {...quiz} />
  </>
);

const Type1 = () => (
  <LeverType
    p={7} title="1️⃣ TUAS JENIS PERTAMA" titleClass="red"
    ciri={<><u>Titik Tumpu (T)</u> berada di <b>tengah</b> antara Beban (w) dan Kuasa (F).</>}
    urutan="Urutan: Beban — TUMPU — Kuasa" urutanColor="#A94442"
    extra={<b>Contoh Sehari-hari:</b>}
    chips={['✂️ Gunting', '⚖️ Jungkat-jungkit', '🔧 Tang', '🔨 Pencabut Paku']}
    quiz={{ question: 'Mengapa gunting termasuk tuas jenis pertama?', options: [
      { label: 'Sekrup (tumpu) di tengah', ok: true, msg: 'Benar! Sekrup gunting di tengah menjadi titik tumpu.' },
      { label: 'Beban di tengah', ok: false, msg: 'Kurang tepat, yang di tengah adalah titik tumpu.' },
    ] }}
  />
);
const Type2 = () => (
  <LeverType
    p={8} title="2️⃣ TUAS JENIS KEDUA" titleClass="teal"
    ciri={<><u>Titik Beban (w)</u> berada di <b>tengah</b> antara Tumpu (T) dan Kuasa (F).</>}
    urutan="Urutan: Tumpu — BEBAN — Kuasa" urutanColor="#16A085"
    extra={<><b>Keunggulan:</b> Lengan kuasa (Lk) selalu lebih panjang daripada lengan beban (Lb), sehingga <b>KM selalu &gt; 1</b> (menghemat gaya).</>}
    chips={['🛒 Gerobak Roda Satu', '🍾 Pembuka Tutup Botol', '🌰 Pemecah Kemiri', '📄 Pemotong Kertas']}
    quiz={{ question: 'Pada gerobak dorong roda satu, di manakah posisi rodanya?', options: [
      { label: 'Di ujung depan (Titik Tumpu)', ok: true, msg: 'Tepat! Roda di depan menjadi titik tumpu dan muatan di tengah menjadi beban.' },
      { label: 'Di pegangan tangan', ok: false, msg: 'Salah, di pegangan tangan adalah titik kuasa.' },
    ] }}
  />
);
const Type3 = () => (
  <LeverType
    p={9} title="3️⃣ TUAS JENIS KETIGA" titleClass=""
    ciri={<><u>Titik Kuasa (F)</u> berada di <b>tengah</b> antara Tumpu (T) dan Beban (w).</>}
    urutan="Urutan: Tumpu — KUASA — Beban" urutanColor="#1A6FA8"
    extra={<><b>Keunggulan:</b> Memperbesar jarak gerak dan ketelitian (presisi), meski gaya kuasa lebih besar dari beban (KM &lt; 1).</>}
    chips={['🥢 Pinset / Sumpit', '📎 Stapler', '🧹 Sapu', '🎣 Alat Pancing']}
    quiz={{ question: 'Tips hafal cepat posisi tengah Tuas 1-2-3 adalah...', options: [
      { label: 'T - B - K (Tumpu, Beban, Kuasa)', ok: true, msg: 'Benar! T-B-K (Tumpu, Beban, Kuasa) di tengah untuk Jenis 1, 2, 3.' },
      { label: 'K - B - T', ok: false, msg: 'Terbalik! Urutan posisi tengahnya adalah T-B-K.' },
    ] }}
  />
);

/* ---------- Halaman 10: Tuas pada tubuh ---------- */
const BODY_ITEMS = [
  { id: 'head', title: '1. Leher Menengadah (Tuas Jenis I)', desc: 'Sendi leher = Tumpu di tengah antara beban kepala & otot leher.' },
  { id: 'foot', title: '2. Kaki Berjinjit (Tuas Jenis II)', desc: 'Ujung jari kaki = Tumpu, berat badan = Beban di tengah, otot betis = Kuasa.' },
  { id: 'arm', title: '3. Lengan Mengangkat Barbel (Tuas Jenis III)', desc: 'Siku = Tumpu, otot bisep = Kuasa di tengah, tangan = Beban.' },
];
function Body() {
  const [focus, setFocus] = useState('head');
  return (
    <>
      <PageNum p={10} />
      <h2 className="fb-h1 teal fb-anim-item">🧍 TUAS PADA TUBUH MANUSIA</h2>
      <p style={{ fontSize: 12.5, fontWeight: 700, color: '#546e7a' }}>Klik bagian tubuh di sebelah kanan untuk melihat animasi gerakannya:</p>
      <div className="fb-body-grid fb-anim-item">
        <svg viewBox="0 0 120 185" style={{ width: '100%', background: '#f4f9fd', borderRadius: 14, border: '2px solid #d6eaf8' }}>
          <g className={focus === 'head' ? 'fb-nod' : undefined}>
            <circle cx="60" cy="24" r="14" fill="#ffe0b2" stroke="#2c3e50" strokeWidth="2.5" />
          </g>
          <rect x="44" y="42" width="32" height="58" rx="12" fill="#3498db" stroke="#2c3e50" strokeWidth="2.5" />
          <g className={focus === 'arm' ? 'fb-bend' : undefined}>
            <path d="M76 52 L92 74 L108 62" stroke="#ffe0b2" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <circle cx="110" cy="60" r="5" fill="#e74c3c" />
          </g>
          <line x1="52" y1="100" x2="50" y2="158" stroke="#2c3e50" strokeWidth="8" strokeLinecap="round" />
          <line x1="68" y1="100" x2="70" y2="158" stroke="#2c3e50" strokeWidth="8" strokeLinecap="round" />
          <g className={focus === 'foot' ? 'fb-tiptoe' : undefined}>
            <rect x="40" y="156" width="20" height="8" rx="4" fill="#16A085" />
            <rect x="64" y="156" width="22" height="8" rx="4" fill="#16A085" />
          </g>
        </svg>
        <div>
          {BODY_ITEMS.map((b) => (
            <button key={b.id} className={`fb-hotspot-btn ${focus === b.id ? 'active' : ''}`} onClick={() => { playSfx('click'); setFocus(b.id); }}>
              <b>{b.title}</b><br />
              <span style={{ fontSize: 11.5, color: '#546e7a' }}>{b.desc}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

/* ---------- Halaman 11: Kalkulator ---------- */
const CALC_DEFAULT = { w: 100, lb: 1, f: 50, lk: 2 };
function Calculator() {
  const [v, setV] = useState(CALC_DEFAULT);
  const set = (k) => (e) => setV((p) => ({ ...p, [k]: +e.target.value }));
  const tl = v.w * v.lb;
  const tr = v.f * v.lk;
  const km = v.lk / v.lb;
  const diff = tr - tl;
  const angle = Math.max(-16, Math.min(16, diff * 0.08));
  const badge = Math.abs(diff) < 0.5
    ? { text: '⚖️ SEIMBANG!', cls: 'balanced' }
    : diff < 0 ? { text: '⬅️ Berat ke Kiri (Beban)', cls: 'tilt-left' } : { text: '➡️ Berat ke Kanan (Kuasa)', cls: 'tilt-right' };

  const autoBalance = () => {
    const f = Math.max(10, Math.min(200, Math.round((v.w * v.lb) / v.lk / 5) * 5));
    setV((p) => ({ ...p, f }));
    playSfx('ok');
  };

  return (
    <>
      <PageNum p={11} />
      <h2 className="fb-h1 fb-anim-item">🧮 RUMUS &amp; KALKULATOR TUAS</h2>
      <div className="fb-formula-banner fb-anim-item">w × Lb = F × Lk &nbsp;|&nbsp; KM = w / F = Lk / Lb</div>
      <div className="fb-soft-note">Keterangan: w = Berat Beban (N), Lb = Lengan Beban (m), F = Gaya Kuasa (N), Lk = Lengan Kuasa (m), KM = Keuntungan Mekanis.</div>
      <div className="fb-calc-box fb-anim-item">
        <div className="fb-calc-sim-stage">
          <div style={{ textAlign: 'center' }}><span className={`fb-calc-status-badge ${badge.cls}`}>{badge.text}</span></div>
          <svg width="100%" height="68" viewBox="0 0 300 68">
            <g transform={`rotate(${angle.toFixed(1)} 150 48)`}>
              <rect x="35" y="42" width="230" height="8" rx="4" fill="#F2A900" stroke="#2c3e50" strokeWidth="2" />
              <rect x="46" y="20" width="26" height="22" rx="4" fill="#e74c3c" stroke="#2c3e50" strokeWidth="2" />
              <text x="59" y="35" textAnchor="middle" fontSize="10" fontWeight="900" fill="#fff">w</text>
              <rect x="228" y="20" width="26" height="22" rx="4" fill="#16A085" stroke="#2c3e50" strokeWidth="2" />
              <text x="241" y="35" textAnchor="middle" fontSize="10" fontWeight="900" fill="#fff">F</text>
            </g>
            <polygon points="150,48 136,66 164,66" fill="#1A6FA8" stroke="#2c3e50" strokeWidth="2" />
          </svg>
          <div className="fb-calc-torque-bar">
            <span>w×Lb = {tl.toFixed(1)} N·m</span><span>F×Lk = {tr.toFixed(1)} N·m</span><span>KM = {km.toFixed(2)}</span>
          </div>
        </div>
        <div className="fb-slider-row"><span>Beban (w): <b>{v.w}</b> N</span><input type="range" min="20" max="200" step="10" value={v.w} onChange={set('w')} /></div>
        <div className="fb-slider-row"><span>Lengan Beban (Lb): <b>{v.lb.toFixed(1)}</b> m</span><input type="range" min="0.5" max="3" step="0.5" value={v.lb} onChange={set('lb')} /></div>
        <div className="fb-slider-row"><span>Gaya Kuasa (F): <b>{v.f}</b> N</span><input type="range" min="10" max="200" step="5" value={v.f} onChange={set('f')} /></div>
        <div className="fb-slider-row"><span>Lengan Kuasa (Lk): <b>{v.lk.toFixed(1)}</b> m</span><input type="range" min="0.5" max="4" step="0.5" value={v.lk} onChange={set('lk')} /></div>
        <div className="fb-calc-actions">
          <button className="fb-calc-act-btn" onClick={autoBalance}>⚖️ Seimbangkan Otomatis</button>
          <button className="fb-calc-act-btn reset-btn" onClick={() => { setV(CALC_DEFAULT); playSfx('click'); }}>🔄 Reset</button>
        </div>
      </div>
    </>
  );
}

/* ---------- Halaman 12: Rangkuman ---------- */
function Accordion({ title, children }) {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className={`fb-acc-item fb-anim-item ${collapsed ? 'collapsed' : ''}`}>
      <button className="fb-acc-head" onClick={() => { setCollapsed((c) => !c); playSfx('click'); }}><span>{title}</span><span>▾</span></button>
      <div className="fb-acc-body">{children}</div>
    </div>
  );
}
const Summary = ({ onComplete }) => (
  <>
    <PageNum p={12} />
    <h2 className="fb-h1 teal fb-anim-item">🏆 RANGKUMAN &amp; PENUTUP</h2>
    <Accordion title="1. Kunci Mengingat 3 Jenis Tuas">
      Cukup hafal posisi <b>tengahnya (T-B-K)</b>: Jenis I = <b>Tumpu</b> di tengah, Jenis II = <b>Beban</b> di tengah, Jenis III = <b>Kuasa</b> di tengah.
    </Accordion>
    <Accordion title="2. Kunci Rumus Kesetimbangan">
      <b>w × Lb = F × Lk</b>. Semakin panjang lengan kuasa (Lk), gaya kuasa (F) yang dibutuhkan semakin kecil dan keuntungan mekanis (KM) semakin besar.
    </Accordion>
    <div style={{ textAlign: 'center', marginTop: 16 }} className="fb-anim-item">
      <p style={{ fontWeight: 800, color: '#1A6FA8', marginBottom: 12 }}>Hebat! Kamu sudah membaca sampai halaman terakhir modul ini!</p>
      <button className="btn-start btn-anim" style={{ fontSize: 16, padding: '12px 28px' }} onClick={onComplete}>✅ TANDAI MATERI TEKS TUNTAS</button>
    </div>
  </>
);

/* ---------- Router halaman ---------- */
export default function FlipbookPage({ page, goTo, onComplete }) {
  switch (page) {
    case 1: return <Cover />;
    case 2: return <Toc goTo={goTo} />;
    case 3: return <Goals />;
    case 4: return <WhatIs />;
    case 5: return <Benefits />;
    case 6: return <PartsOfLever />;
    case 7: return <Type1 />;
    case 8: return <Type2 />;
    case 9: return <Type3 />;
    case 10: return <Body />;
    case 11: return <Calculator />;
    default: return <Summary onComplete={onComplete} />;
  }
}
