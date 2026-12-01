import React, { useCallback, useEffect, useState } from 'react';
import { ModalProvider } from './context/ModalContext';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import View from './components/View';
import LoginModal from './components/LoginModal';
import StartOptionsModal from './components/StartOptionsModal';
import HomePage from './pages/HomePage';
import MateriPage from './pages/MateriPage';
import MateriTeksPage from './pages/MateriTeksPage';
import MateriVideoPage from './pages/MateriVideoPage';
import SimulasiPage from './pages/SimulasiPage';
import QuizOptionsPage from './pages/QuizOptionsPage';
import QuizIndividuPage from './pages/QuizIndividuPage';
import QuizKelompokPage from './pages/QuizKelompokPage';
import PengaturanPage from './pages/PengaturanPage';
import PengembangPage from './pages/PengembangPage';
import { audioContext, playSfx } from './utils/audio';
import { setMusicScene, unlockMusic } from './utils/music';
import { sceneForView } from './config/music';
import { useAppState } from './hooks/useAppState';
import TapToStart from './components/TapToStart';
import MuteButton from './components/MuteButton';
import { bridge } from './engine/bridge';
import { loadAppState, appState } from './utils/store';

loadAppState(); // muat progres & profil dari localStorage sebelum render pertama

function Shell() {
  const [view, setView] = useState('view-home');
  const [loginOpen, setLoginOpen] = useState(() => !appState.loggedIn);
  const [startOpen, setStartOpen] = useState(false);
  const [started, setStarted] = useState(false);
  const muted = useAppState().musicMuted;

  const showView = useCallback((id) => {
    playSfx('click');
    audioContext.currentView = id;
    setView(id);
    const main = document.querySelector('.main-content');
    if (main) main.scrollTo({ top: 0, behavior: 'smooth' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Engine game memanggil showView lewat bridge
  useEffect(() => { bridge.showView = showView; }, [showView]);

  // Musik: satu trek per skenario, fade saat pindah halaman; senyap jika di-mute / belum ketuk
  useEffect(() => {
    setMusicScene(muted ? null : sceneForView(view));
  }, [view, muted]);

  const startApp = () => { unlockMusic(); setStarted(true); };

  const is = (id) => view === id;

  return (
    <>
      <div className="bg-decor" style={{ top: '12%', left: '5%', fontSize: 36 }}>⚙️</div>
      <div className="bg-decor" style={{ top: '65%', right: '6%', fontSize: 40, animationDelay: '-5s' }}>⚖️</div>
      <div className="bg-decor" style={{ bottom: '14%', left: '18%', fontSize: 34, animationDelay: '-9s' }}>🍎</div>

      {!started && <TapToStart onStart={startApp} />}
      <MuteButton />

      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
      <StartOptionsModal open={startOpen} onClose={() => setStartOpen(false)} onNavigate={showView} />

      <Header />

      <div className="container">
        <Sidebar view={view} onNavigate={showView} />
        <main className="main-content">
          <View id="view-home" active={is('view-home')}>
            <HomePage onNavigate={showView} onStart={() => setStartOpen(true)} />
          </View>
          <View id="view-materi" active={is('view-materi')} centered>
            <MateriPage onNavigate={showView} />
          </View>
          <View id="view-materi-teks" active={is('view-materi-teks')} style={{ maxWidth: 1060 }}>
            <MateriTeksPage onNavigate={showView} />
          </View>
          <View id="view-materi-video" active={is('view-materi-video')} style={{ maxWidth: 1040 }}>
            <MateriVideoPage onNavigate={showView} />
          </View>
          <View id="view-simulasi" active={is('view-simulasi')} style={{ maxWidth: 980 }}>
            <SimulasiPage onNavigate={showView} active={is('view-simulasi')} />
          </View>
          <View id="view-quiz-options" active={is('view-quiz-options')} centered>
            <QuizOptionsPage onNavigate={showView} />
          </View>
          <View id="view-quiz-individu" active={is('view-quiz-individu')} style={{ maxWidth: 1000, padding: 0 }}>
            <QuizIndividuPage onNavigate={showView} />
          </View>
          <View id="view-quiz-kelompok" active={is('view-quiz-kelompok')} style={{ maxWidth: 1120, padding: 0 }}>
            <QuizKelompokPage onNavigate={showView} />
          </View>
          <View id="view-pengaturan" active={is('view-pengaturan')} style={{ maxWidth: 720 }}>
            <PengaturanPage />
          </View>
          <View id="view-pengembang" active={is('view-pengembang')} style={{ maxWidth: 1040 }}>
            <PengembangPage active={is('view-pengembang')} onNavigate={showView} />
          </View>
        </main>
      </div>
    </>
  );
}

export default function App() {
  return (
    <ModalProvider>
      <Shell />
    </ModalProvider>
  );
}
