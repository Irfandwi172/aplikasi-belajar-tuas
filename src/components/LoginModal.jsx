import React, { useState } from "react";
import GenderPicker from "./GenderPicker";
import { useModal } from "../context/ModalContext";
import { playSfx } from "../utils/audio";
import { updateAppState, appState } from "../utils/store";

const BOY_HINTS = [
  "ahmad",
  "muhammad",
  "budi",
  "andi",
  "rizky",
  "fajar",
  "dimas",
  "bagas",
  "rafi",
  "kevin",
  "farhan",
  "ilham",
  "reza",
  "aditya",
];
const GIRL_HINTS = [
  "siti",
  "putri",
  "ayu",
  "aisyah",
  "nabila",
  "zahra",
  "nadia",
  "aulia",
  "intan",
  "dewi",
  "izum",
  "rina",
  "fitri",
  "clara",
];
export const isValidClass = (v) => /^[0-9]+[A-Za-z]+$/.test((v || "").trim());

export default function LoginModal({ open, onClose }) {
  const { showAlert } = useModal();
  const [nama, setNama] = useState(() =>
    appState.loggedIn ? appState.name : "",
  );
  const [kelas, setKelas] = useState(() =>
    appState.loggedIn ? appState.kelas : "",
  );
  const [gender, setGender] = useState(() => appState.gender || "girl");
  const [kelasTouched, setKelasTouched] = useState(false);

  const onNama = (v) => {
    setNama(v);
    const val = v.trim().toLowerCase();
    if (!val) return;
    if (BOY_HINTS.some((h) => val.includes(h))) setGender("boy");
    else if (GIRL_HINTS.some((h) => val.includes(h))) setGender("girl");
  };

  const doLogin = () => {
    if (!nama.trim())
      return showAlert(
        "Nama Belum Diisi",
        "Yuk isi namamu dulu agar kami bisa menyapamu dengan ramah!",
      );
    if (!isValidClass(kelas)) {
      setKelasTouched(true);
      return showAlert(
        "Format Kelas Tidak Valid",
        "Isi kelas dengan angka terlebih dahulu, lalu huruf. Contoh: 8A.",
      );
    }
    updateAppState({
      name: nama.trim(),
      kelas: kelas.trim(),
      gender,
      loggedIn: true,
    });
    playSfx("ok");
    onClose();
  };
  const onEnter = (e) => e.key === "Enter" && doLogin();

  return (
    <div className={`overlay ${open ? "active" : ""}`} id="modal-login">
      <div className="popup-card" style={{ maxWidth: 450 }}>
        <h2
          style={{
            fontFamily: "var(--font-heading)",
            color: "var(--primary-blue)",
            marginBottom: 16,
          }}
        >
          HALO! SIAPA NAMAMU?
        </h2>
        <div className="input-group">
          <label htmlFor="inp-nama">NAMA</label>
          <input
            type="text"
            id="inp-nama"
            placeholder="Contoh: Izum"
            value={nama}
            onChange={(e) => onNama(e.target.value)}
            onKeyDown={onEnter}
          />
        </div>
        <div className="input-group">
          <label htmlFor="inp-kelas">KELAS</label>
          <input
            type="text"
            id="inp-kelas"
            placeholder="Contoh: 8B"
            inputMode="text"
            value={kelas}
            onChange={(e) => {
              setKelas(e.target.value);
              setKelasTouched(true);
            }}
            onKeyDown={onEnter}
          />
          <small
            style={{
              display:
                kelasTouched && kelas.trim() && !isValidClass(kelas)
                  ? "block"
                  : "none",
              color: "#c0392b",
              fontWeight: 700,
              marginTop: 6,
            }}
          >
            Isi kelas dengan angka terlebih dahulu, lalu huruf. Contoh: 8A.
          </small>
        </div>
        <div className="input-group">
          <label>PILIH KARAKTERMU</label>
          <div
            style={{
              display: "flex",
              gap: 15,
              justifyContent: "center",
              marginTop: 10,
            }}
          >
            <GenderPicker
              value={gender}
              onChange={(g) => {
                playSfx("click");
                setGender(g);
              }}
            />
          </div>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
            alignItems: "center",
          }}
        >
          <button
            className="btn-start btn-anim"
            style={{ width: "100%", justifyContent: "center" }}
            onClick={doLogin}
          >
            LANJUT <span style={{ fontSize: 22 }}>&rarr;</span>
          </button>
        </div>
      </div>
    </div>
  );
}
