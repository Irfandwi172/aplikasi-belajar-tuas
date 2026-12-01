import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { bridge } from '../engine/bridge';

const ModalContext = createContext(null);
export const useModal = () => useContext(ModalContext);

// Pengganti alert() / confirm() bawaan browser.
export function ModalProvider({ children }) {
  const [modal, setModal] = useState(null); // {title, body, onOk, confirm}

  const showAlert = useCallback((title, body, onOk) => setModal({ title, body, onOk, confirm: false }), []);
  const showConfirm = useCallback((title, body, onOk) => setModal({ title, body, onOk, confirm: true }), []);
  const close = () => setModal(null);

  useEffect(() => {
    bridge.alert = showAlert;
    bridge.confirm = showConfirm;
  }, [showAlert, showConfirm]);

  return (
    <ModalContext.Provider value={{ showAlert, showConfirm }}>
      {children}
      <div className={`overlay ${modal ? 'active' : ''}`} id="modal-custom-msg" style={{ zIndex: 3000 }}>
        <div className="popup-card" style={{ maxWidth: 400 }}>
          <h3 style={{ fontSize: 22, fontWeight: 900, color: 'var(--primary-blue)', marginBottom: 10 }}>{modal?.title || 'INFO'}</h3>
          <p
            style={{ fontSize: 15, fontWeight: 700, color: '#555', marginBottom: 20, lineHeight: 1.5 }}
            dangerouslySetInnerHTML={{ __html: modal?.body || '' }}
          />
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
            {modal?.confirm ? (
              <>
                <button className="btn-wide btn-anim" style={{ maxWidth: 130, padding: '10px 16px', fontSize: 14 }} onClick={close}>BATAL</button>
                <button
                  className="btn-start btn-anim"
                  style={{ fontSize: 14, padding: '10px 22px', background: 'linear-gradient(135deg,#e74c3c,#c0392b)', boxShadow: '0 4px 0 #922b21' }}
                  onClick={() => { const cb = modal.onOk; close(); cb && cb(); }}
                >YA, LANJUT</button>
              </>
            ) : (
              <button
                className="btn-start btn-anim"
                style={{ fontSize: 15, padding: '10px 26px' }}
                onClick={() => { const cb = modal?.onOk; close(); cb && cb(); }}
              >OKE</button>
            )}
          </div>
        </div>
      </div>
    </ModalContext.Provider>
  );
}
