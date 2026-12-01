import * as THREE from 'three';
import { appState, saveAppState, notify } from '../utils/store';
import { playSfx } from '../utils/audio';
import { fireConfetti } from '../utils/confetti';
import { createChibi3DAvatar } from '../utils/chibi3d';
import { BANK_SOAL_TUAS } from '../data/soal';
import { bridge } from './bridge';

// Engine Petualangan TuasEd (Quiz Individu) — Three.js + kontrol manual.
const showView = (id) => bridge.showView(id);
const updateHomeProgress = () => notify();

const jrState = {
        running: false,
        rafId: null,
        renderer: null,
        scene: null,
        camera: null,
        playerGroup: null,
        lane: 0, // -1, 0, 1
        targetX: 0,
        posZ: 0,
        posY: 0,
        velY: 0,
        jumping: false,
        driveHeld: false,
        camAngle: 0,
        qIndex: 0,
        inQuiz: false,
        coins: 0,
        correctCount: 0,
        history: [],
        nextGateZ: -26,
        gateSpacing: 26,
        totalQ: 15,
        coinsMeshes: [],
        gateMeshes: [],
        obstacles: []
    };

    const JR_CAM_LABELS = ['Belakang', 'Samping Kanan', 'Samping Kiri', 'Atas Drone', 'Sinematik'];

    function openJungleRunLobby() {
        showView('view-quiz-individu');
        document.getElementById('jr-inp-nama').value = appState.name || '';
        jrHandleInput('nama');
        document.getElementById('jr-start-overlay').classList.add('active');
        document.getElementById('jr-end-overlay').classList.remove('active');
        document.getElementById('jr-quiz-dock').classList.remove('active');
        document.getElementById('jr-controls-dock').classList.remove('active');
        document.getElementById('jr-progress-dots').classList.remove('active');
        document.getElementById('jr-coin-pill').classList.remove('active');
        document.getElementById('jr-angle-btn').classList.remove('active');
        document.getElementById('jr-cam-banner').classList.remove('active');
    }

    function jrHandleInput(field) {
        const inp = document.getElementById('jr-inp-' + field);
        const box = document.getElementById('jr-field-' + field);
        if (!inp || !box) return;
        const ok = inp.value.trim().length > 0;
        box.classList.toggle('valid', ok);
        box.classList.remove('invalid');
    }

    function jrInit3DScene() {
        const wrap = document.getElementById('jr-canvas-wrap');
        if (!wrap) return false;
        wrap.innerHTML = '';
        if (typeof THREE === 'undefined') {
            wrap.innerHTML = '<div style="padding:30px; font-weight:900; color:#1b5e20;">Memuat arena 3D...</div>';
            return false;
        }
        const w = wrap.clientWidth || 900;
        const h = wrap.clientHeight || 540;
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x87ceeb);
        scene.fog = new THREE.Fog(0xa8e6cf, 28, 120);

        const camera = new THREE.PerspectiveCamera(60, w / h, 0.1, 200);
        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(w, h);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        wrap.appendChild(renderer.domElement);

        scene.add(new THREE.AmbientLight(0xffffff, 0.72));
        const sun = new THREE.DirectionalLight(0xfff9c4, 0.85);
        sun.position.set(14, 28, 16);
        scene.add(sun);

        // Tanah & Jalur Hutan
        const trackLen = jrState.totalQ * jrState.gateSpacing + 80;
        const grass = new THREE.Mesh(new THREE.PlaneGeometry(80, trackLen), new THREE.MeshLambertMaterial({ color: 0x55b848 }));
        grass.rotation.x = -Math.PI / 2;
        grass.position.set(0, 0, -trackLen / 2 + 20);
        scene.add(grass);

        const road = new THREE.Mesh(new THREE.PlaneGeometry(7.2, trackLen), new THREE.MeshLambertMaterial({ color: 0xd7b377 }));
        road.rotation.x = -Math.PI / 2;
        road.position.set(0, 0.02, -trackLen / 2 + 20);
        scene.add(road);

        // Pohon di sisi kiri & kanan
        const trunkMat = new THREE.MeshLambertMaterial({ color: 0x6d4c41 });
        const leafMat = new THREE.MeshLambertMaterial({ color: 0x2e7d32 });
        for (let z = 10; z > -trackLen + 20; z -= 9) {
            [-6.5, 6.5].forEach(x => {
                const tree = new THREE.Group();
                const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 2.6, 6), trunkMat);
                trunk.position.y = 1.3;
                const crown = new THREE.Mesh(new THREE.ConeGeometry(1.9, 3.8, 7), leafMat);
                crown.position.y = 3.8;
                tree.add(trunk, crown);
                tree.position.set(x + (Math.random() - 0.5) * 1.4, 0, z);
                scene.add(tree);
            });
        }

        // Gerbang Pos Soal (15 pos)
        jrState.gateMeshes = [];
        const pillarMat = new THREE.MeshLambertMaterial({ color: 0xf1c40f });
        const archMat = new THREE.MeshLambertMaterial({ color: 0x27ae60 });
        for (let i = 0; i < jrState.totalQ; i++) {
            const gz = -(i + 1) * jrState.gateSpacing;
            const gate = new THREE.Group();
            const pL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.8, 0.45), pillarMat);
            pL.position.set(-3.4, 1.9, 0);
            const pR = pL.clone();
            pR.position.x = 3.4;
            const top = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.7, 0.6), archMat);
            top.position.set(0, 3.8, 0);
            gate.add(pL, pR, top);
            gate.position.set(0, 0, gz);
            scene.add(gate);
            jrState.gateMeshes.push(gate);
        }

        // Koin Emas & Batu Rintangan
        jrState.coinsMeshes = [];
        jrState.obstacles = [];
        const coinGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.14, 12);
        const coinMat = new THREE.MeshLambertMaterial({ color: 0xffd54f });
        const rockGeo = new THREE.DodecahedronGeometry(0.65, 0);
        const rockMat = new THREE.MeshLambertMaterial({ color: 0x7f8c8d });

        for (let z = -8; z > -jrState.totalQ * jrState.gateSpacing; z -= 6.5) {
            if (Math.abs(z % jrState.gateSpacing) < 3.5) continue;
            const lane = [-2.1, 0, 2.1][Math.floor(Math.random() * 3)];
            const coin = new THREE.Mesh(coinGeo, coinMat);
            coin.rotation.x = Math.PI / 2;
            coin.position.set(lane, 0.9, z);
            scene.add(coin);
            jrState.coinsMeshes.push(coin);

            if (Math.random() < 0.42) {
                const rockLane = [-2.1, 0, 2.1].filter(l => l !== lane)[Math.floor(Math.random() * 2)];
                const rock = new THREE.Mesh(rockGeo, rockMat);
                rock.position.set(rockLane, 0.55, z - 2);
                scene.add(rock);
                jrState.obstacles.push({ mesh: rock, hit: false });
            }
        }

        // Karakter 3D Petualang (sesuai avatar perempuan / laki-laki yang dipilih)
        const player = createChibi3DAvatar(appState.gender, false);
        scene.add(player);

        jrState.scene = scene;
        jrState.camera = camera;
        jrState.renderer = renderer;
        jrState.playerGroup = player;
        return true;
    }

    function startJungleRunGame() {
        const namaInp = document.getElementById('jr-inp-nama');
        const absenInp = document.getElementById('jr-inp-absen');
        const nama = (namaInp.value || '').trim();
        const absen = (absenInp.value || '').trim();
        if (!nama) { document.getElementById('jr-field-nama').classList.add('invalid'); playSfx('no'); return; }
        if (!absen) { document.getElementById('jr-field-absen').classList.add('invalid'); playSfx('no'); return; }

        playSfx('ok');
        document.getElementById('jr-player-tag').textContent = `${nama} (Absen ${absen})`;
        document.getElementById('jr-start-overlay').classList.remove('active');
        document.getElementById('jr-end-overlay').classList.remove('active');
        document.getElementById('jr-quiz-dock').classList.remove('active');
        document.getElementById('jr-controls-dock').classList.add('active');
        document.getElementById('jr-progress-dots').classList.add('active');
        document.getElementById('jr-coin-pill').classList.add('active');
        document.getElementById('jr-angle-btn').classList.add('active');
        document.getElementById('jr-cam-banner').classList.add('active');

        jrState.lane = 0;
        jrState.targetX = 0;
        jrState.posZ = 0;
        jrState.posY = 0;
        jrState.velY = 0;
        jrState.jumping = false;
        jrState.driveHeld = false;
        jrState.qIndex = 0;
        jrState.inQuiz = false;
        jrState.coins = 0;
        jrState.correctCount = 0;
        jrState.history = [];
        jrState.nextGateZ = -jrState.gateSpacing;
        document.getElementById('jr-coin-count').textContent = '0';
        document.getElementById('jr-btn-forward').classList.add('jr-pulse-hint');

        jrRenderDots();
        jrInit3DScene();
        jrBindControls();
        jrState.running = true;
        if (jrState.rafId) cancelAnimationFrame(jrState.rafId);
        jrLoop();
    }

    function stopJungleRun() {
        jrState.running = false;
        jrState.driveHeld = false;
        if (jrState.rafId) cancelAnimationFrame(jrState.rafId);
    }

    function jrRenderDots() {
        const el = document.getElementById('jr-progress-dots');
        if (!el) return;
        let h = '';
        for (let i = 0; i < jrState.totalQ; i++) {
            let cls = 'jr-dot';
            if (i < jrState.history.length) cls += jrState.history[i].ok ? ' done-ok' : ' done-no';
            else if (i === jrState.qIndex) cls += ' current';
            h += `<span class="${cls}"></span>`;
        }
        el.innerHTML = h;
    }

    function jrCycleCameraAngle() {
        jrState.camAngle = (jrState.camAngle + 1) % JR_CAM_LABELS.length;
        document.getElementById('jr-angle-btn').textContent = `🎥 Sudut ${jrState.camAngle + 1}/5`;
        document.getElementById('jr-cam-banner').textContent = `🎥 Sudut ${JR_CAM_LABELS[jrState.camAngle]}`;
        playSfx('click');
    }

    let jrControlsBound = false;
    function jrBindControls() {
        if (jrControlsBound) return;
        jrControlsBound = true;
        const bindPress = (id, onDown, onUp) => {
            const btn = document.getElementById(id);
            if (!btn) return;
            const start = e => { e.preventDefault(); btn.classList.add('pressed'); onDown(); };
            const end = e => { e.preventDefault(); btn.classList.remove('pressed'); if (onUp) onUp(); };
            btn.addEventListener('pointerdown', start);
            btn.addEventListener('pointerup', end);
            btn.addEventListener('pointerleave', end);
            btn.addEventListener('pointercancel', end);
        };
        bindPress('jr-btn-left', () => { if (!jrState.inQuiz) { jrState.lane = Math.max(-1, jrState.lane - 1); jrState.targetX = jrState.lane * 2.1; playSfx('click'); } });
        bindPress('jr-btn-right', () => { if (!jrState.inQuiz) { jrState.lane = Math.min(1, jrState.lane + 1); jrState.targetX = jrState.lane * 2.1; playSfx('click'); } });
        bindPress('jr-btn-jump', () => {
            if (!jrState.inQuiz && !jrState.jumping) {
                jrState.jumping = true; jrState.velY = 0.28; playSfx('jump');
            }
        });
        bindPress('jr-btn-forward', () => {
            jrState.driveHeld = true;
            document.getElementById('jr-btn-forward').classList.remove('jr-pulse-hint');
        }, () => { jrState.driveHeld = false; });

        window.addEventListener('keydown', e => {
            if (!jrState.running || jrState.inQuiz) return;
            if (e.key === 'ArrowLeft' || e.key === 'a') { jrState.lane = Math.max(-1, jrState.lane - 1); jrState.targetX = jrState.lane * 2.1; }
            if (e.key === 'ArrowRight' || e.key === 'd') { jrState.lane = Math.min(1, jrState.lane + 1); jrState.targetX = jrState.lane * 2.1; }
            if (e.key === 'ArrowUp' || e.key === 'w') { jrState.driveHeld = true; document.getElementById('jr-btn-forward').classList.remove('jr-pulse-hint'); }
            if (e.key === ' ') { if (!jrState.jumping) { jrState.jumping = true; jrState.velY = 0.28; playSfx('jump'); } }
        });
        window.addEventListener('keyup', e => {
            if (e.key === 'ArrowUp' || e.key === 'w') jrState.driveHeld = false;
        });
    }

    function jrLoop() {
        if (!jrState.running) return;
        jrState.rafId = requestAnimationFrame(jrLoop);
        if (!jrState.renderer || !jrState.playerGroup) return;

        const p = jrState.playerGroup;
        const t = performance.now() * 0.012;

        if (!jrState.inQuiz) {
            const speed = jrState.driveHeld ? 0.32 : 0;
            jrState.posZ -= speed;
            p.position.x += (jrState.targetX - p.position.x) * 0.2;
            p.position.z = jrState.posZ;

            if (jrState.jumping) {
                jrState.posY += jrState.velY;
                jrState.velY -= 0.016;
                if (jrState.posY <= 0) { jrState.posY = 0; jrState.jumping = false; jrState.velY = 0; }
            }
            p.position.y = jrState.posY;

            // Animasi kaki saat melaju
            if (speed > 0 && !jrState.jumping) {
                p.userData.legL.rotation.x = Math.sin(t) * 0.7;
                p.userData.legR.rotation.x = -Math.sin(t) * 0.7;
            } else {
                p.userData.legL.rotation.x *= 0.8;
                p.userData.legR.rotation.x *= 0.8;
            }

            // Cek koin
            jrState.coinsMeshes.forEach(c => {
                if (!c.visible) return;
                c.rotation.z += 0.06;
                if (Math.abs(c.position.z - p.position.z) < 1.1 && Math.abs(c.position.x - p.position.x) < 1.0 && p.position.y < 1.6) {
                    c.visible = false;
                    jrState.coins++;
                    const pill = document.getElementById('jr-coin-pill');
                    document.getElementById('jr-coin-count').textContent = jrState.coins;
                    pill.classList.add('pop');
                    setTimeout(() => pill.classList.remove('pop'), 180);
                    playSfx('coin');
                }
            });

            // Cek batu rintangan
            jrState.obstacles.forEach(o => {
                if (o.hit) return;
                if (Math.abs(o.mesh.position.z - p.position.z) < 0.9 && Math.abs(o.mesh.position.x - p.position.x) < 0.9 && p.position.y < 0.75) {
                    o.hit = true;
                    const st = document.getElementById('jr-stage');
                    st.classList.add('jr-shake-strong');
                    setTimeout(() => st.classList.remove('jr-shake-strong'), 450);
                    playSfx('no');
                }
            });

            // Cek sampai pos soal
            if (jrState.posZ <= jrState.nextGateZ && jrState.qIndex < jrState.totalQ) {
                jrOpenQuestion();
            }
        }

        // Update posisi kamera sesuai sudut
        const cam = jrState.camera;
        const angles = [
            [p.position.x * 0.5, 4.2, p.position.z + 7.2],
            [p.position.x + 6.5, 3.2, p.position.z + 2.5],
            [p.position.x - 6.5, 3.2, p.position.z + 2.5],
            [0, 11.5, p.position.z + 6.5],
            [Math.sin(t * 0.15) * 4, 4.8, p.position.z + 8.5]
        ];
        const targetPos = angles[jrState.camAngle];
        cam.position.x += (targetPos[0] - cam.position.x) * 0.12;
        cam.position.y += (targetPos[1] - cam.position.y) * 0.12;
        cam.position.z += (targetPos[2] - cam.position.z) * 0.12;
        cam.lookAt(p.position.x, 1.4, p.position.z - 6);

        jrState.renderer.render(jrState.scene, cam);
    }

    function jrOpenQuestion() {
        jrState.inQuiz = true;
        jrState.driveHeld = false;
        const item = BANK_SOAL_TUAS[jrState.qIndex % BANK_SOAL_TUAS.length];
        document.getElementById('jr-controls-dock').classList.remove('active');
        document.getElementById('jr-quiz-dock').classList.add('active');
        document.getElementById('jr-q-text').textContent = `Pos #${jrState.qIndex + 1}/15: ${item.q}`;

        const fb = document.getElementById('jr-q-feedback');
        fb.className = 'jr-q-feedback';
        fb.textContent = '';

        const grid = document.getElementById('jr-q-opts');
        grid.className = 'jr-opts-grid ' + (item.isBS ? 'bs-mode' : '');
        const badges = item.isBS ? ['jr-badge-true', 'jr-badge-false'] : ['jr-badge-a', 'jr-badge-b', 'jr-badge-c', 'jr-badge-d'];
        const letters = item.isBS ? ['✔', '✖'] : ['A', 'B', 'C', 'D'];

        grid.innerHTML = item.opts.map((opt, idx) => `
            <button type="button" class="jr-opt-btn ${item.isBS ? 'bs-btn' : ''}" onclick="jrAnswerQuestion(${idx}, this)">
                <span class="jr-opt-badge ${badges[idx]}">${letters[idx]}</span>
                <span>${opt}</span>
            </button>
        `).join('');
    }

    function jrAnswerQuestion(idx, btn) {
        const item = BANK_SOAL_TUAS[jrState.qIndex % BANK_SOAL_TUAS.length];
        const isOk = idx === item.ans;
        const allBtns = document.querySelectorAll('#jr-q-opts .jr-opt-btn');
        allBtns.forEach((b, i) => {
            b.disabled = true;
            if (i === item.ans) b.classList.add('ok');
            else if (i === idx && !isOk) b.classList.add('no');
        });

        const card = document.getElementById('jr-quiz-card');
        const ava = document.getElementById('jr-dock-ava');
        const fb = document.getElementById('jr-q-feedback');
        card.classList.add(isOk ? 'jr-flash-green' : 'jr-flash-red');
        ava.classList.add(isOk ? 'joy' : 'oops');
        fb.className = 'jr-q-feedback ' + (isOk ? 'ok' : 'no');
        fb.textContent = (isOk ? '✅ Benar! ' : '❌ Kurang tepat. ') + item.exp;

        if (isOk) { jrState.correctCount++; jrState.coins += 2; document.getElementById('jr-coin-count').textContent = jrState.coins; playSfx('ok'); }
        else playSfx('no');

        jrState.history.push({ num: jrState.qIndex + 1, q: item.q, ok: isOk, exp: item.exp, ansText: item.opts[item.ans] });
        jrState.qIndex++;
        jrState.nextGateZ = -(jrState.qIndex + 1) * jrState.gateSpacing;
        jrRenderDots();

        setTimeout(() => {
            card.classList.remove('jr-flash-green', 'jr-flash-red');
            ava.classList.remove('joy', 'oops');
            document.getElementById('jr-quiz-dock').classList.remove('active');
            if (jrState.qIndex >= jrState.totalQ) {
                jrShowEndScreen();
            } else {
                jrState.inQuiz = false;
                document.getElementById('jr-controls-dock').classList.add('active');
            }
        }, 1650);
    }

    function jrShowEndScreen() {
        stopJungleRun();
        const pct = Math.round((jrState.correctCount / jrState.totalQ) * 100);
        if (appState.bestQuizScore === null || pct > appState.bestQuizScore) {
            appState.bestQuizScore = pct;
            saveAppState();
            updateHomeProgress();
        }

        document.getElementById('jr-end-player').textContent = document.getElementById('jr-player-tag').textContent;
        document.getElementById('jr-end-score').textContent = pct;
        document.getElementById('jr-end-pct').textContent = `${jrState.correctCount}/${jrState.totalQ}`;
        document.getElementById('jr-end-correct').textContent = `✅ ${jrState.correctCount} / ${jrState.totalQ} Benar`;
        document.getElementById('jr-end-coins').textContent = `🪙 ${jrState.coins} Koin`;

        const rank = pct >= 85 ? '🏆 Master Tuas' : (pct >= 65 ? '🎖️ Penjelajah Hebat' : '🌱 Penjelajah Semangat');
        document.getElementById('jr-end-rank').textContent = rank;

        const ring = document.getElementById('jr-ring-fill');
        const circ = 276.46;
        ring.style.strokeDashoffset = circ;
        setTimeout(() => { ring.style.strokeDashoffset = circ * (1 - pct / 100); }, 100);

        const stars = pct >= 85 ? 3 : (pct >= 60 ? 2 : (pct >= 30 ? 1 : 0));
        [1, 2, 3].forEach(i => document.getElementById('jr-star-' + i).classList.toggle('lit', i <= stars));

        const grid = document.getElementById('jr-badge-grid');
        grid.innerHTML = jrState.history.map((h, i) => `
            <button type="button" class="jr-ans-badge ${h.ok ? 'ok' : 'no'}" onclick="jrShowBadgeDetail(${i}, this)">${h.num} ${h.ok ? '✔' : '✖'}</button>
        `).join('');

        document.getElementById('jr-end-overlay').classList.add('active');
        if (pct >= 60) fireConfetti('jr-end-confetti');
    }

    function jrShowBadgeDetail(idx, btn) {
        document.querySelectorAll('.jr-ans-badge').forEach(b => b.classList.remove('selected'));
        if (btn) btn.classList.add('selected');
        const h = jrState.history[idx];
        document.getElementById('jr-badge-detail').innerHTML = `<b>Soal #${h.num}:</b> ${h.q}<br><b>Jawaban Benar:</b> ${h.ansText}<br><i>${h.exp}</i>`;
    }

    function jrToggleSummaryDrawer() {
        const d = document.getElementById('jr-summary-drawer');
        const arr = document.getElementById('jr-summary-arrow');
        const open = d.classList.toggle('open');
        arr.textContent = open ? '▲' : '▼';
    }

// ---- Tombol MUNDUR ----
jrState.backHeld = false;
function bindBackBtn(btnId, onChange) {
    const btn = document.getElementById(btnId);
    if (!btn || btn.dataset.backBound) return;
    btn.dataset.backBound = '1';
    const setHeld = (val) => { onChange(val); btn.classList.toggle('pressed', val); if (val) playSfx('click'); };
    btn.addEventListener('pointerdown', (e) => { e.preventDefault(); btn.setPointerCapture?.(e.pointerId); setHeld(true); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => btn.addEventListener(ev, (e) => { e.preventDefault(); setHeld(false); }));
}
const origJrBind = jrBindControls;
jrBindControls = function () { origJrBind(); bindBackBtn('jr-btn-mundur', (v) => { jrState.backHeld = v; }); };
window.addEventListener('keydown', (e) => {
    if ((e.key === 'ArrowDown' || e.key.toLowerCase() === 's') && jrState.running && !jrState.inQuiz) jrState.backHeld = true;
});
window.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') jrState.backHeld = false;
});
const origJrLoop = jrLoop;
jrLoop = function () {
    if (jrState.running && !jrState.inQuiz && jrState.backHeld && !jrState.driveHeld) {
        jrState.posZ = Math.min(1.5, jrState.posZ + 0.22);
    }
    origJrLoop();
};

// Fungsi yang dipanggil dari HTML string (onclick inline)
Object.assign(window, { jrAnswerQuestion, jrShowBadgeDetail });

export {
    jrState, openJungleRunLobby, jrHandleInput, startJungleRunGame, stopJungleRun,
    jrCycleCameraAngle, jrToggleSummaryDrawer, jrAnswerQuestion, jrShowBadgeDetail,
};
