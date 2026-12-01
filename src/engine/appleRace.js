import * as THREE from 'three';
import firebase from 'firebase/compat/app';
import 'firebase/compat/database';
import { appState } from '../utils/store';
import { playSfx } from '../utils/audio';
import { setAudioPreference } from '../utils/preferences';
import { fireConfetti } from '../utils/confetti';
import { createChibi3DAvatar } from '../utils/chibi3d';
import { openModalWithAnim, closeModalWithAnim } from '../utils/dom';
import { BANK_SOAL_TUAS } from '../data/soal';
import { FIREBASE_CONFIG, GURU_PIN } from '../config/firebase';
import { bridge } from './bridge';

// Engine Balapan Gerobak Apel (Quiz Kelompok) — Three.js + Firebase Realtime / Mode Demo.
const showCustomConfirm = (...a) => bridge.confirm(...a);

const arState = {
        isFirebase: false,
        db: null,
        roomRef: null,
        muted: false,
        myGroupId: null,
        groups: {},
        selectedColor: '#e53935',
        selectedEmblem: '🍎',
        running: false,
        rafId: null,
        botInterval: null,
        renderer: null,
        scene: null,
        camera: null,
        cartMeshes: {},
        labelEls: {},
        lane: 0,
        targetX: 0,
        posZ: 0,
        posY: 0,
        velY: 0,
        jumping: false,
        driveHeld: false,
        boostTimer: 0,
        flatTire: false,
        camAngle: 0,
        trackLen: 360,
        applesCollected: 0,
        totalApples: 20,
        appleSpacing: 17,
        inQuiz: false,
        quizMode: 'apple', // 'apple' atau 'repair'
        quizTimerId: null,
        turnIdx: 0,
        startTime: 0,
        appleMeshes: [],
        nailMeshes: [],
        hurdleMeshes: [],
        cloudMeshes: [],
        controlsBound: false,
        resizeBound: false
    };

    const AR_BOT_NAMES = [
        { name: 'Tuas Kilat', color: '#1e88e5', emblem: '⚡' },
        { name: 'Gerobak Roket', color: '#43a047', emblem: '🚀' },
        { name: 'Apel Emas', color: '#fb8c00', emblem: '🌟' },
        { name: 'Pengungkit Pro', color: '#8e24aa', emblem: '🔥' },
        { name: 'Bintang IPA', color: '#00acc1', emblem: '🏆' },
        { name: 'Tim Semangat', color: '#d81b60', emblem: '🍀' }
    ];

    function initGame() {
        arSetupConnection();
        arShowScreen('ar-screen-home');
        window.arUpdateRegPreview();
    }

    function stopGame() {
        arState.running = false;
        arState.driveHeld = false;
        if (arState.rafId) cancelAnimationFrame(arState.rafId);
        if (arState.botInterval) clearInterval(arState.botInterval);
        if (arState.quizTimerId) clearInterval(arState.quizTimerId);
    }

    function arSetupConnection() {
        const cfg = FIREBASE_CONFIG;
        const valid = cfg && cfg.apiKey && !cfg.apiKey.includes('ISI_API_KEY') && true;
        const dot = document.getElementById('ar-conn-dot');
        const txt = document.getElementById('ar-conn-text');
        const demoBanner = document.getElementById('ar-demo-banner');

        if (valid) {
            try {
                if (!firebase.apps.length) firebase.initializeApp(cfg);
                arState.db = firebase.database();
                arState.roomRef = arState.db.ref('apple_race_room_v1');
                arState.isFirebase = true;
                dot.classList.add('online');
                txt.textContent = 'Realtime Online';
                demoBanner.style.display = 'none';
                arState.roomRef.on('value', snap => {
                    const data = snap.val() || {};
                    arState.groups = data.groups || {};
                    arOnRoomSync(data);
                });
                return;
            } catch (e) {}
        }
        arState.isFirebase = false;
        dot.classList.remove('online');
        txt.textContent = 'Mode Demo Lokal';
        demoBanner.style.display = 'block';
    }

    function arShowScreen(id) {
        document.querySelectorAll('#view-quiz-kelompok .ar-screen').forEach(s => s.classList.remove('active'));
        const el = document.getElementById(id);
        if (el) el.classList.add('active');
    }

    window.arGoToRegister = function () { playSfx('click'); arShowScreen('ar-screen-lobby'); };
    window.arBackToHome = function () { playSfx('click'); arShowScreen('ar-screen-home'); };

    window.arToggleMute = function () {
        setAudioPreference('groupGameAudioEnabled', !appState.groupGameAudioEnabled);
    };

    window.arRegPickColor = function (color, btn) {
        arState.selectedColor = color;
        document.querySelectorAll('#ar-swatch-list .ar-color-swatch').forEach(b => b.classList.remove('selected'));
        if (btn) btn.classList.add('selected');
        const poly = document.getElementById('ar-preview-cart-body');
        if (poly) poly.setAttribute('fill', color);
        const badge = document.getElementById('ar-reg-cart-badge');
        badge.classList.add('pop');
        setTimeout(() => badge.classList.remove('pop'), 200);
        playSfx('click');
    };

    window.arRegPickEmblem = function (emblem, btn) {
        arState.selectedEmblem = emblem;
        document.querySelectorAll('#ar-emblem-list .ar-emblem-btn').forEach(b => b.classList.remove('selected'));
        if (btn) btn.classList.add('selected');
        document.getElementById('ar-prev-emblem').textContent = emblem;
        playSfx('click');
    };

    window.arRegRandomTeamName = function () {
        const pool = ['Tuas Turbo', 'Gerobak Juara', 'Apel Super', 'Pengungkit Hebat', 'Kilat IPA 8', 'Tim Archimedes'];
        document.getElementById('ar-team-name').value = pool[Math.floor(Math.random() * pool.length)];
        window.arUpdateRegPreview();
        playSfx('click');
    };

    window.arUpdateRegPreview = function () {
        const tName = (document.getElementById('ar-team-name').value || '').trim();
        document.getElementById('ar-prev-name').textContent = tName || 'Nama Kelompokmu';
        let filled = tName ? 1 : 0;
        const members = [];
        for (let i = 1; i <= 5; i++) {
            const val = (document.getElementById('ar-m' + i).value || '').trim();
            const mf = document.getElementById('ar-mf-' + i);
            if (mf) mf.classList.toggle('filled', val.length > 0);
            if (val) { filled++; members.push(val); }
        }
        document.getElementById('ar-prev-crew').textContent = members.length ? '👥 Kru: ' + members.join(', ') : '👥 Kru: Belum ada anggota terisi';
        document.getElementById('ar-reg-prog-txt').textContent = `${filled} / 6`;
        document.getElementById('ar-reg-prog-fill').style.width = ((filled / 6) * 100) + '%';
        document.getElementById('ar-btn-join').classList.toggle('ready-pulse', filled === 6);
    };

    window.arJoinArena = function () {
        const err = document.getElementById('ar-lobby-error');
        const teamName = (document.getElementById('ar-team-name').value || '').trim();
        const members = [];
        for (let i = 1; i <= 5; i++) {
            const v = (document.getElementById('ar-m' + i).value || '').trim();
            if (v) members.push(v);
        }
        if (!teamName || members.length < 5) {
            err.textContent = '⚠️ Nama kelompok dan kelima (5) anggota wajib diisi lengkap!';
            err.style.display = 'block';
            playSfx('no');
            return;
        }
        err.style.display = 'none';
        const gid = 'grp_' + Date.now();
        arState.myGroupId = gid;
        const groupObj = {
            id: gid,
            name: teamName,
            color: arState.selectedColor,
            emblem: arState.selectedEmblem,
            members,
            apples: 0,
            progress: 0,
            finished: false,
            finishTime: null,
            isBot: false
        };

        if (arState.isFirebase) {
            arState.roomRef.child('groups/' + gid).set(groupObj);
        } else {
            arState.groups = {};
            arState.groups[gid] = groupObj;
            arRenderWaitingRoom();
        }
        playSfx('ok');
        arShowScreen('ar-screen-waiting');
        document.getElementById('ar-demo-wait-bar').style.display = arState.isFirebase ? 'none' : 'block';
    };

    function arRenderWaitingRoom() {
        const list = Object.values(arState.groups);
        document.getElementById('ar-wait-counter').textContent = `${list.length}/7 kelompok sudah masuk`;
        const wrap = document.getElementById('ar-wait-list');
        let html = list.map(g => `
            <div class="ar-group-chip ${g.id === arState.myGroupId ? 'mine' : ''}">
                <div style="font-size:28px;">${g.emblem}</div>
                <div>
                    <div style="font-weight:900; color:#1b5e20;"><span class="ar-color-dot" style="background:${g.color};"></span>${g.name}</div>
                    <div style="font-size:11.5px; color:#555;">${g.members.join(', ')}</div>
                </div>
            </div>`).join('');
        for (let i = list.length; i < 7; i++) {
            html += `<div class="ar-group-chip empty">Menunggu Kelompok #${i + 1}...</div>`;
        }
        wrap.innerHTML = html;
        arRenderGuruList();

        if (list.length >= 7 && !arState.running && document.getElementById('ar-screen-waiting').classList.contains('active')) {
            arStartCountdown();
        }
    }

    function arOnRoomSync(data) {
        arRenderWaitingRoom();
        if (arState.running) arRenderBroadcastBar();
    }

    window.arFillDemoBots = function () {
        const existing = Object.keys(arState.groups).length;
        for (let i = existing; i < 7; i++) {
            const b = AR_BOT_NAMES[(i - 1 + AR_BOT_NAMES.length) % AR_BOT_NAMES.length];
            const id = 'bot_' + i + '_' + Date.now();
            const botObj = {
                id,
                name: b.name,
                color: b.color,
                emblem: b.emblem,
                members: ['Siswa A', 'Siswa B', 'Siswa C', 'Siswa D', 'Siswa E'],
                apples: 0,
                progress: 0,
                finished: false,
                finishTime: null,
                isBot: true
            };
            if (arState.isFirebase) arState.roomRef.child('groups/' + id).set(botObj);
            else arState.groups[id] = botObj;
        }
        closeModalWithAnim('modal-ar-guru');
        arRenderWaitingRoom();
    };

    function arStartCountdown() {
        const ov = document.getElementById('ar-countdown-overlay');
        const num = document.getElementById('ar-countdown-num');
        ov.classList.add('active');
        let c = 3;
        num.textContent = c;
        playSfx('click');
        const iv = setInterval(() => {
            c--;
            if (c > 0) {
                num.textContent = c;
                playSfx('click');
            } else if (c === 0) {
                num.textContent = 'GO!';
                playSfx('ok');
            } else {
                clearInterval(iv);
                ov.classList.remove('active');
                arBeginRace();
            }
        }, 850);
    }

    function arInit3DArena() {
        const wrap = document.getElementById('ar-3d-wrap');
        const labelLayer = document.getElementById('ar-labels-layer');
        if (!wrap || typeof THREE === 'undefined') return;
        wrap.innerHTML = '';
        if (labelLayer) labelLayer.innerHTML = '';

        const w = wrap.clientWidth || 960;
        const h = wrap.clientHeight || 455;
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x7cc8ff);
        scene.fog = new THREE.Fog(0xbfe8ff, 42, 165);

        const camera = new THREE.PerspectiveCamera(56, w / h, 0.1, 240);
        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(w, h);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        wrap.appendChild(renderer.domElement);

        // Pencahayaan cerah suasana kebun pagi
        scene.add(new THREE.AmbientLight(0xffffff, 0.72));
        const hemi = new THREE.HemisphereLight(0xdff6ff, 0x558b2f, 0.45);
        scene.add(hemi);
        const sun = new THREE.DirectionalLight(0xfff9c4, 0.85);
        sun.position.set(22, 38, 20);
        scene.add(sun);

        // Hamparan rumput kebun apel yang luas
        const ground = new THREE.Mesh(
            new THREE.PlaneGeometry(160, arState.trackLen + 110),
            new THREE.MeshLambertMaterial({ color: 0x66bb6a })
        );
        ground.rotation.x = -Math.PI / 2;
        ground.position.set(0, 0, -arState.trackLen / 2);
        scene.add(ground);

        // Lintasan tanah balapan dengan 3 jalur jelas (Kiri: -2.6, Tengah: 0, Kanan: +2.6)
        const trackWidth = 10.6;
        const track = new THREE.Mesh(
            new THREE.PlaneGeometry(trackWidth, arState.trackLen + 44),
            new THREE.MeshLambertMaterial({ color: 0xd9a86c })
        );
        track.rotation.x = -Math.PI / 2;
        track.position.set(0, 0.02, -arState.trackLen / 2);
        scene.add(track);

        // Garis tepi lintasan & garis pemisah 3 jalur balapan (putih-krem ala sirkuit)
        const laneStripMat = new THREE.MeshLambertMaterial({ color: 0xf7e3c0 });
        [-1.35, 1.35].forEach(lx => {
            for (let z = 6; z > -arState.trackLen - 8; z -= 6.5) {
                const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 3.2), laneStripMat);
                dash.rotation.x = -Math.PI / 2;
                dash.position.set(lx, 0.035, z);
                scene.add(dash);
            }
        });
        const edgeMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
        [-5.1, 5.1].forEach(ex => {
            const edge = new THREE.Mesh(new THREE.PlaneGeometry(0.24, arState.trackLen + 40), edgeMat);
            edge.rotation.x = -Math.PI / 2;
            edge.position.set(ex, 0.035, -arState.trackLen / 2);
            scene.add(edge);
        });

        // Pagar kayu putih kebun di kanan & kiri sepanjang lintasan (seperti video referensi)
        const fenceMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
        const railGeo = new THREE.BoxGeometry(0.14, 0.14, arState.trackLen + 36);
        [-5.9, 5.9].forEach(fx => {
            const railTop = new THREE.Mesh(railGeo, fenceMat);
            railTop.position.set(fx, 1.05, -arState.trackLen / 2);
            const railMid = new THREE.Mesh(railGeo, fenceMat);
            railMid.position.set(fx, 0.55, -arState.trackLen / 2);
            scene.add(railTop, railMid);
            for (let z = 12; z > -arState.trackLen - 16; z -= 6) {
                const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.35, 0.22), fenceMat);
                post.position.set(fx, 0.67, z);
                scene.add(post);
            }
        });

        // Garis START kotak-kotak & Garis FINISH + Gapura Megah
        const createCheckeredLine = (zPos) => {
            const grp = new THREE.Group();
            const cols = 10;
            const sqW = trackWidth / cols;
            for (let r = 0; r < 2; r++) {
                for (let c = 0; c < cols; c++) {
                    const isWhite = (r + c) % 2 === 0;
                    const sq = new THREE.Mesh(
                        new THREE.PlaneGeometry(sqW, 0.85),
                        new THREE.MeshLambertMaterial({ color: isWhite ? 0xffffff : 0x1e293b })
                    );
                    sq.rotation.x = -Math.PI / 2;
                    sq.position.set(-trackWidth / 2 + sqW * (c + 0.5), 0.04, zPos + (r === 0 ? -0.45 : 0.45));
                    grp.add(sq);
                }
            }
            scene.add(grp);
        };
        createCheckeredLine(-1.2);
        createCheckeredLine(-arState.trackLen);

        // Gapura FINISH Kebun Apel (biru & kuning emas)
        const finishGate = new THREE.Group();
        const pillarMat = new THREE.MeshLambertMaterial({ color: 0x1565c0 });
        const bannerMat = new THREE.MeshLambertMaterial({ color: 0xfbc02d });
        const fL = new THREE.Mesh(new THREE.BoxGeometry(0.65, 5.4, 0.65), pillarMat);
        fL.position.set(-5.6, 2.7, 0);
        const fR = fL.clone();
        fR.position.x = 5.6;
        const fTop = new THREE.Mesh(new THREE.BoxGeometry(12.2, 1.25, 0.85), pillarMat);
        fTop.position.set(0, 5.2, 0);
        const fTrim = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.28, 0.92), bannerMat);
        fTrim.position.set(0, 5.85, 0);
        finishGate.add(fL, fR, fTop, fTrim);
        finishGate.position.set(0, 0, -arState.trackLen);
        scene.add(finishGate);

        // Dekorasi Suasana Kebun Apel: Pohon Apel Low-Poly, Semak, Bunga, Batu & Keranjang Apel
        const trunkMat = new THREE.MeshLambertMaterial({ color: 0x6d4c41 });
        const crownMats = [
            new THREE.MeshLambertMaterial({ color: 0x2e7d32 }),
            new THREE.MeshLambertMaterial({ color: 0x388e3c }),
            new THREE.MeshLambertMaterial({ color: 0x43a047 })
        ];
        const treeAppleMat = new THREE.MeshLambertMaterial({ color: 0xe53935 });
        const rockMat = new THREE.MeshLambertMaterial({ color: 0x90a4ae });
        const crateMat = new THREE.MeshLambertMaterial({ color: 0xa1887f });
        const flowerColors = [0xffeb3b, 0xff7043, 0xf06292, 0xffffff];

        for (let z = 14; z > -arState.trackLen - 20; z -= 8.5) {
            [-1, 1].forEach(side => {
                // Pohon apel baris depan & belakang
                [8.5 + (Math.abs(z) % 3) * 1.1, 15.5 + (Math.abs(z) % 4)].forEach((distX, tier) => {
                    const tr = new THREE.Group();
                    const scale = tier === 0 ? 1.0 : 1.25;
                    const tk = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * scale, 0.46 * scale, 2.5 * scale, 6), trunkMat);
                    tk.position.y = 1.25 * scale;
                    const cr1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.85 * scale, 0), crownMats[(Math.abs(Math.round(z)) + tier) % 3]);
                    cr1.position.y = 3.4 * scale;
                    const cr2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.25 * scale, 0), crownMats[(Math.abs(Math.round(z)) + 1) % 3]);
                    cr2.position.set(0.9 * scale, 2.9 * scale, 0.5 * scale);
                    tr.add(tk, cr1, cr2);

                    // Buah-buah apel merah di tajuk pohon
                    for (let a = 0; a < 4; a++) {
                        const ang = (a / 4) * Math.PI * 2 + z;
                        const ap = new THREE.Mesh(new THREE.SphereGeometry(0.24 * scale, 7, 7), treeAppleMat);
                        ap.position.set(Math.cos(ang) * 1.35 * scale, (3.1 + (a % 2) * 0.55) * scale, Math.sin(ang) * 1.35 * scale);
                        tr.add(ap);
                    }
                    tr.position.set(side * distX, 0, z + (tier * 3.5));
                    scene.add(tr);
                });

                // Batu kebun / keranjang apel / bunga di tepi pagar
                if (Math.abs(Math.round(z)) % 2 === 0) {
                    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 0.95), crateMat);
                    crate.position.set(side * 7.0, 0.32, z - 2.5);
                    scene.add(crate);
                    const pile = new THREE.Mesh(new THREE.SphereGeometry(0.38, 7, 7), treeAppleMat);
                    pile.position.set(side * 7.0, 0.72, z - 2.5);
                    scene.add(pile);
                } else {
                    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65, 0), rockMat);
                    rock.position.set(side * 7.2, 0.35, z - 2.2);
                    scene.add(rock);
                }

                const fl = new THREE.Mesh(
                    new THREE.SphereGeometry(0.22, 6, 6),
                    new THREE.MeshLambertMaterial({ color: flowerColors[Math.abs(Math.round(z)) % flowerColors.length] })
                );
                fl.position.set(side * 6.5, 0.22, z + 1.5);
                scene.add(fl);
            });
        }

        // Awan 3D lembut di langit kebun
        arState.cloudMeshes = [];
        const cloudMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
        for (let i = 0; i < 16; i++) {
            const cl = new THREE.Group();
            const c1 = new THREE.Mesh(new THREE.SphereGeometry(2.2, 8, 8), cloudMat);
            const c2 = new THREE.Mesh(new THREE.SphereGeometry(1.7, 8, 8), cloudMat);
            c2.position.set(1.8, -0.2, 0.3);
            const c3 = new THREE.Mesh(new THREE.SphereGeometry(1.5, 8, 8), cloudMat);
            c3.position.set(-1.7, -0.3, -0.2);
            cl.add(c1, c2, c3);
            cl.position.set((Math.random() - 0.5) * 65, 18 + Math.random() * 8, -i * 24);
            scene.add(cl);
            arState.cloudMeshes.push(cl);
        }

        // 20 APEL TARGET 3D BERKILAU, RANJAU PAKU 3D, DAN RINTANGAN KAYU LOMPAT
        arState.appleMeshes = [];
        arState.nailMeshes = [];
        arState.hurdleMeshes = [];

        const appleBodyMat = new THREE.MeshLambertMaterial({ color: 0xff1744, emissive: 0x3b0000 });
        const appleLeafMat = new THREE.MeshLambertMaterial({ color: 0x4caf50 });
        const ringMat = new THREE.MeshBasicMaterial({ color: 0xffeb3b, side: THREE.DoubleSide });
        const plankMat = new THREE.MeshLambertMaterial({ color: 0x5d4037 });
        const spikeMat = new THREE.MeshLambertMaterial({ color: 0xcfd8dc });
        const warnMat = new THREE.MeshLambertMaterial({ color: 0xe53935 });
        const logMat = new THREE.MeshLambertMaterial({ color: 0x795548 });

        const lanes = [-2.6, 0, 2.6];
        for (let i = 0; i < arState.totalApples; i++) {
            const az = -(i + 1) * arState.appleSpacing;
            const laneIdx = (i * 2 + (i % 2)) % 3 - 1; // pola acak teratur (-1, 0, 1)

            // Grup Apel 3D + daun + cincin emas pemandu
            const aGrp = new THREE.Group();
            const aBody = new THREE.Mesh(new THREE.SphereGeometry(0.62, 14, 14), appleBodyMat);
            aBody.position.y = 0.95;
            const aStem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.32, 6), trunkMat);
            aStem.position.y = 1.62;
            const aLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.2), appleLeafMat);
            aLeaf.position.set(0.2, 1.68, 0);
            aLeaf.rotation.z = 0.4;
            const aRing = new THREE.Mesh(new THREE.RingGeometry(0.75, 1.02, 20), ringMat);
            aRing.rotation.x = -Math.PI / 2;
            aRing.position.y = 0.06;
            aGrp.add(aBody, aStem, aLeaf, aRing);
            aGrp.position.set(laneIdx * 2.6, 0, az);
            aGrp.userData = { idx: i, laneIdx, taken: false, body: aBody, ring: aRing };
            scene.add(aGrp);
            arState.appleMeshes.push(aGrp);

            // Ranjau Paku 3D (papan kayu dengan 5 paku logam tajam + tanda merah)
            const otherLanes = [-1, 0, 1].filter(l => l !== laneIdx);
            const nailLane = otherLanes[i % otherLanes.length];
            const nGrp = new THREE.Group();
            const plank = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 0.65), plankMat);
            plank.position.y = 0.09;
            nGrp.add(plank);
            for (let s = -2; s <= 2; s++) {
                const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.46, 6), spikeMat);
                spike.position.set(s * 0.38, 0.38, 0);
                nGrp.add(spike);
            }
            const warnBar = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.06, 0.14), warnMat);
            warnBar.position.set(0, 0.17, 0.3);
            nGrp.add(warnBar);
            nGrp.position.set(nailLane * 2.6, 0, az + 7.5);
            nGrp.userData = { hit: false };
            scene.add(nGrp);
            arState.nailMeshes.push(nGrp);

            // Tambahan rintangan paku kedua di jalur apel pada beberapa titik agar pemain bisa melompat!
            if (i % 3 === 1) {
                const nGrp2 = nGrp.clone();
                nGrp2.position.set(laneIdx * 2.6, 0, az + 5.2);
                nGrp2.userData = { hit: false };
                scene.add(nGrp2);
                arState.nailMeshes.push(nGrp2);
            }

            // Rintangan Batang Kayu Kebun untuk dilompati (tantangan jalur)
            if (i % 2 === 0) {
                const hLane = otherLanes[(i + 1) % otherLanes.length];
                const hurdle = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 2.0, 8), logMat);
                hurdle.rotation.z = Math.PI / 2;
                hurdle.position.set(hLane * 2.6, 0.28, az + 11.5);
                hurdle.userData = { hit: false };
                scene.add(hurdle);
                arState.hurdleMeshes.push(hurdle);
            }
        }

        // Buat 7 GEROBAK APEL 3D + AVATAR PENDORONG + LABEL NAMA MENGAMBANG 3D
        arState.cartMeshes = {};
        arState.labelEls = {};
        const groups = Object.values(arState.groups);
        groups.forEach((g, idx) => {
            const cart = new THREE.Group();
            const col = new THREE.Color(g.color || '#e53935');

            // Bak Gerobak
            const box = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.62, 1.48), new THREE.MeshLambertMaterial({ color: col }));
            box.position.set(0, 0.74, -0.1);
            // Pegangan gerobak (tuas jenis kedua!)
            const handleMat = new THREE.MeshLambertMaterial({ color: 0x5d4037 });
            const hL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 1.35), handleMat);
            hL.position.set(-0.48, 0.78, 0.65);
            const hR = hL.clone();
            hR.position.x = 0.48;

            // Roda depan berputar
            const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.22, 12), new THREE.MeshLambertMaterial({ color: 0x263238 }));
            wheel.rotation.z = Math.PI / 2;
            wheel.position.set(0, 0.36, -0.92);
            const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.24, 8), new THREE.MeshLambertMaterial({ color: 0xecf0f1 }));
            rim.rotation.z = Math.PI / 2;
            rim.position.set(0, 0.36, -0.92);

            // Tumpukan apel di dalam gerobak (tampil bertahap sesuai apel yang didapat)
            const cargoGroup = new THREE.Group();
            for (let a = 0; a < 9; a++) {
                const ca = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), appleBodyMat);
                ca.position.set(((a % 3) - 1) * 0.32, 1.12 + Math.floor(a / 6) * 0.22, -0.42 + (Math.floor(a / 3) % 3) * 0.34);
                ca.visible = false;
                cargoGroup.add(ca);
            }

            // Avatar pendorong gerobak 3D (sesuai karakter perempuan & laki-laki)
            const racerGender = g.id === arState.myGroupId ? appState.gender : (idx % 2 === 0 ? 'girl' : 'boy');
            const pusher = createChibi3DAvatar(racerGender, true);
            pusher.scale.set(0.92, 0.92, 0.92);
            pusher.position.set(0, 0, 1.18);

            cart.add(box, hL, hR, wheel, rim, cargoGroup, pusher);

            // Posisi awal berjajar rapi di garis START
            const startSlotX = g.id === arState.myGroupId ? 0 : (-3.6 + (idx % 7) * 1.2);
            cart.position.set(startSlotX, 0, 1.5);
            cart.userData = { wheel, legL: pusher.userData.legL, legR: pusher.userData.legR, cargoGroup, botLaneX: startSlotX, hopPhase: idx * 1.1 };
            scene.add(cart);
            arState.cartMeshes[g.id] = cart;

            // Buat tag label mengambang 3D (seperti video referensi)
            if (labelLayer) {
                const tag = document.createElement('div');
                tag.className = 'ar-racer-tag' + (g.id === arState.myGroupId ? ' mine' : '');
                tag.style.background = g.color || '#2e7d32';
                tag.innerHTML = `<span>${g.emblem} ${g.name}</span><span>🍎 0</span>`;
                labelLayer.appendChild(tag);
                arState.labelEls[g.id] = tag;
            }
        });

        arState.scene = scene;
        arState.camera = camera;
        arState.renderer = renderer;

        if (!arState.resizeBound) {
            arState.resizeBound = true;
            window.addEventListener('resize', () => {
                if (!arState.renderer || !arState.camera) return;
                const el = document.getElementById('ar-3d-wrap');
                if (!el || !el.clientWidth) return;
                arState.camera.aspect = el.clientWidth / (el.clientHeight || 455);
                arState.camera.updateProjectionMatrix();
                arState.renderer.setSize(el.clientWidth, el.clientHeight || 455);
            });
        }
    }

    function arBeginRace() {
        arShowScreen('ar-screen-race');
        const myG = arState.groups[arState.myGroupId];
        document.getElementById('ar-hud-team').textContent = `${myG.emblem} ${myG.name}`;
        document.getElementById('ar-hud-apples').textContent = `🍎 0 / ${arState.totalApples} Apel`;

        arState.lane = 0;
        arState.targetX = 0;
        arState.posZ = 1.5;
        arState.posY = 0;
        arState.velY = 0;
        arState.jumping = false;
        arState.driveHeld = false;
        arState.boostTimer = 0;
        arState.flatTire = false;
        arState.applesCollected = 0;
        arState.inQuiz = false;
        arState.turnIdx = 0;
        arState.startTime = Date.now();
        document.getElementById('ar-btn-drive').classList.add('ar-pulse-hint');
        document.getElementById('ar-quiz-overlay').classList.remove('active');
        document.getElementById('ar-3d-viewport').classList.remove('ar-shake-hit', 'ar-flat-tint');
        document.getElementById('ar-tire-badge').textContent = '🛞 Ban: Aman (Hindari Paku!)';
        document.getElementById('ar-tire-badge').className = 'ar-canvas-badge tire-ok';

        arInit3DArena();
        arBindRaceControls();
        arState.running = true;
        arRenderBroadcastBar();

        // Simulasi gerak dinamis 6 kelompok lawan (saling salip & pindah jalur)
        if (arState.botInterval) clearInterval(arState.botInterval);
        arState.botInterval = setInterval(() => {
            if (!arState.running) return;
            Object.values(arState.groups).forEach((g, idx) => {
                if (!g.isBot || g.finished) return;
                const burst = Math.random() < 0.25 ? 2.1 : 0.95;
                g.progress = Math.min(100, g.progress + (0.65 + Math.random() * 1.1) * burst);
                g.apples = Math.min(20, Math.floor((g.progress / 100) * (16 + (idx % 5))));
                const c = arState.cartMeshes[g.id];
                if (c && Math.random() < 0.32) {
                    c.userData.botLaneX = [-3.2, -1.6, 0, 1.6, 3.2][Math.floor(Math.random() * 5)];
                }
                if (g.progress >= 100) {
                    g.finished = true;
                    g.finishTime = ((Date.now() - arState.startTime) / 1000).toFixed(1);
                }
            });
            arRenderBroadcastBar();
            arCheckAllFinished();
        }, 850);

        if (arState.rafId) cancelAnimationFrame(arState.rafId);
        arRaceLoop();
    }

    function arBindRaceControls() {
        if (arState.controlsBound) return;
        arState.controlsBound = true;
        const bind = (id, down, up) => {
            const btn = document.getElementById(id);
            if (!btn) return;
            const s = e => { e.preventDefault(); btn.classList.add('pressed'); down(); };
            const u = e => { e.preventDefault(); btn.classList.remove('pressed'); if (up) up(); };
            btn.addEventListener('pointerdown', s);
            btn.addEventListener('pointerup', u);
            btn.addEventListener('pointerleave', u);
            btn.addEventListener('pointercancel', u);
        };
        bind('ar-btn-left', () => {
            if (!arState.inQuiz && !arState.flatTire) {
                arState.lane = Math.max(-1, arState.lane - 1);
                arState.targetX = arState.lane * 2.6;
                playSfx('click');
            }
        });
        bind('ar-btn-right', () => {
            if (!arState.inQuiz && !arState.flatTire) {
                arState.lane = Math.min(1, arState.lane + 1);
                arState.targetX = arState.lane * 2.6;
                playSfx('click');
            }
        });
        bind('ar-btn-jump', () => {
            if (!arState.inQuiz && !arState.flatTire && !arState.jumping) {
                arState.jumping = true;
                arState.velY = 0.31;
                playSfx('jump');
            }
        });
        bind('ar-btn-drive', () => {
            if (!arState.flatTire) {
                arState.driveHeld = true;
                document.getElementById('ar-btn-drive').classList.remove('ar-pulse-hint');
            }
        }, () => { arState.driveHeld = false; });

        // Dukungan Keyboard (Panah / WASD + Spasi untuk lompat)
        window.addEventListener('keydown', e => {
            if (!arState.running || arState.inQuiz || arState.flatTire) return;
            if (!document.getElementById('ar-screen-race').classList.contains('active')) return;
            if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
                arState.lane = Math.max(-1, arState.lane - 1);
                arState.targetX = arState.lane * 2.6;
            } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
                arState.lane = Math.min(1, arState.lane + 1);
                arState.targetX = arState.lane * 2.6;
            } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
                e.preventDefault();
                arState.driveHeld = true;
                document.getElementById('ar-btn-drive').classList.remove('ar-pulse-hint');
            } else if (e.key === ' ') {
                e.preventDefault();
                if (!arState.jumping) {
                    arState.jumping = true;
                    arState.velY = 0.31;
                    playSfx('jump');
                }
            }
        });
        window.addEventListener('keyup', e => {
            if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') arState.driveHeld = false;
        });
    }

    window.arSetAngle = function (idx) {
        arState.camAngle = idx;
        for (let i = 0; i < 6; i++) {
            const b = document.getElementById('ar-ang-' + i);
            if (b) b.classList.toggle('active', i === idx);
        }
        const names = [
            'CAM 1 • BELAKANG',
            'CAM 2 • SAMPING',
            'CAM 3 • DEPAN',
            'CAM 4 • DRONE',
            'CAM 5 • HELI ORBIT',
            'CAM 6 • AUTO TV'
        ];
        document.getElementById('ar-tv-cam-chip').textContent = names[idx] || names[0];
        playSfx('click');
    };

    function arShowToast(msg, type = 'info') {
        const el = document.getElementById('ar-status-toast');
        if (!el) return;
        el.textContent = msg;
        el.className = `ar-status-toast show ${type}`;
        setTimeout(() => el.classList.remove('show'), 2200);
    }

    function arUpdate3DLabels() {
        const wrap = document.getElementById('ar-3d-wrap');
        if (!wrap || !arState.camera) return;
        const w = wrap.clientWidth || 960;
        const h = wrap.clientHeight || 455;
        const v = new THREE.Vector3();

        Object.values(arState.groups).forEach(g => {
            const cart = arState.cartMeshes[g.id];
            const tag = arState.labelEls[g.id];
            if (!cart || !tag) return;
            v.set(cart.position.x, cart.position.y + 2.55, cart.position.z);
            v.project(arState.camera);
            if (v.z > 1 || v.z < -1) {
                tag.style.display = 'none';
            } else {
                const sx = (v.x * 0.5 + 0.5) * w;
                const sy = (-v.y * 0.5 + 0.5) * h;
                tag.style.display = 'flex';
                tag.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) translate(-50%, -100%)`;
                tag.innerHTML = `<span>${g.emblem} ${g.name}</span><span>🍎 ${g.apples}</span>`;
            }
        });
    }

    
        // Sinkronisasi posisi gerobak & apel secara berkala ke Firebase Realtime Database
        let _arLastSyncTime = 0;
        function arSyncMyGroupRealtime(force = false) {
            if (!arState.isFirebase || !arState.roomRef || !arState.myGroupId) return;
            const g = arState.groups[arState.myGroupId];
            if (!g) return;
            const nowMs = Date.now();
            if (!force && nowMs - _arLastSyncTime < 180) return;
            _arLastSyncTime = nowMs;
            arState.roomRef.child('groups/' + g.id).update({
                apples: g.apples,
                progress: g.progress,
                finished: !!g.finished,
                finishTime: g.finishTime || null,
                laneX: +(arState.targetX || 0).toFixed(2),
                posZ: +Math.min(0, arState.posZ || 0).toFixed(2),
                updatedAt: nowMs
            }).catch(() => {});
        }

    function arRaceLoop() {
        if (!arState.running) return;
        arState.rafId = requestAnimationFrame(arRaceLoop);
        if (!arState.renderer || !arState.scene) return;

        const myCart = arState.cartMeshes[arState.myGroupId];
        const myG = arState.groups[arState.myGroupId];
        if (!myCart || !myG) return;

        const now = performance.now() * 0.008;

        // Animasi awan & apel target berputar
        arState.cloudMeshes.forEach((cl, i) => {
            cl.position.x += Math.sin(now * 0.06 + i) * 0.015;
        });
        arState.appleMeshes.forEach((a, i) => {
            if (!a.visible) return;
            a.userData.body.position.y = 0.98 + Math.sin(now * 0.7 + i) * 0.14;
            a.userData.body.rotation.y += 0.04;
            a.userData.ring.rotation.z += 0.05;
        });

        // Kontrol manual kelompok kita (TIDAK melaju otomatis!)
        if (!arState.inQuiz && !arState.flatTire && !myG.finished) {
            if (arState.boostTimer > 0) arState.boostTimer--;
            const baseSpeed = arState.driveHeld ? 0.37 : 0;
            const speed = baseSpeed > 0 ? baseSpeed + (arState.boostTimer > 0 ? 0.14 : 0) : 0;
            arState.posZ -= speed;
            myCart.position.x += (arState.targetX - myCart.position.x) * 0.2;
            myCart.position.z = arState.posZ;
            myCart.rotation.z += ((arState.targetX - myCart.position.x) * -0.08 - myCart.rotation.z) * 0.2;

            if (arState.jumping) {
                arState.posY += arState.velY;
                arState.velY -= 0.017;
                if (arState.posY <= 0) {
                    arState.posY = 0;
                    arState.jumping = false;
                    arState.velY = 0;
                }
            }
            myCart.position.y = arState.posY;

            // Animasi roda & kaki pendorong saat melaju
            if (speed > 0) {
                myCart.userData.wheel.rotation.x -= speed * 1.4;
                myCart.userData.legL.rotation.x = Math.sin(now * 2.2) * 0.75;
                myCart.userData.legR.rotation.x = -Math.sin(now * 2.2) * 0.75;
            } else {
                myCart.userData.legL.rotation.x *= 0.8;
                myCart.userData.legR.rotation.x *= 0.8;
            }

            // Tampilkan tumpukan apel 3D di dalam gerobak sesuai jumlah apel
            const visibleCargo = Math.min(9, Math.ceil(myG.apples / 2));
            myCart.userData.cargoGroup.children.forEach((ap, idx) => {
                ap.visible = idx < visibleCargo;
            });

            const pct = Math.min(100, Math.max(0, Math.round((Math.abs(Math.min(0, arState.posZ)) / arState.trackLen) * 100)));
            myG.progress = pct;
            document.getElementById('ar-dist-badge').textContent = `🏁 Jarak ke Finish: ${Math.max(0, Math.round(arState.trackLen + arState.posZ))} m`;
            arSyncMyGroupRealtime(false);

            // Radar & Deteksi Menangkap Apel (memunculkan soal!)
            const nextApple = arState.appleMeshes.find(a => !a.userData.taken && a.position.z <= myCart.position.z + 2.5);
            if (nextApple) {
                const laneText = nextApple.userData.laneIdx === -1 ? 'KIRI' : (nextApple.userData.laneIdx === 1 ? 'KANAN' : 'TENGAH');
                document.getElementById('ar-apple-radar').textContent = `🍎 Arahkan ke Apel #${nextApple.userData.idx + 1} di jalur ${laneText}!`;
            }
            arState.appleMeshes.forEach(ap => {
                if (ap.userData.taken) return;
                if (Math.abs(ap.position.z - myCart.position.z) < 1.35 && Math.abs(ap.position.x - myCart.position.x) < 1.25) {
                    ap.userData.taken = true;
                    ap.visible = false;
                    arOpenQuizOverlay('apple', ap.userData.idx);
                }
            });

            // Deteksi Ranjau Paku (ban bocor jika tidak melompat / menghindar!)
            arState.nailMeshes.forEach(n => {
                if (n.userData.hit) return;
                if (Math.abs(n.position.z - myCart.position.z) < 1.05 && Math.abs(n.position.x - myCart.position.x) < 1.15 && myCart.position.y < 0.62) {
                    n.userData.hit = true;
                    n.visible = false;
                    arState.flatTire = true;
                    myCart.rotation.z = 0.28; // gerobak miring karena ban bocor
                    document.getElementById('ar-3d-viewport').classList.add('ar-shake-hit', 'ar-flat-tint');
                    document.getElementById('ar-tire-badge').textContent = '⚠️ BAN BOCOR! Jawab soal untuk menambal!';
                    document.getElementById('ar-tire-badge').className = 'ar-canvas-badge tire-flat';
                    playSfx('no');
                    arOpenQuizOverlay('repair', Math.floor(Math.random() * BANK_SOAL_TUAS.length));
                }
            });

            // Deteksi Rintangan Batang Kayu (melambat jika tidak dilompati)
            arState.hurdleMeshes.forEach(hd => {
                if (hd.userData.hit) return;
                if (Math.abs(hd.position.z - myCart.position.z) < 0.95 && Math.abs(hd.position.x - myCart.position.x) < 1.1 && myCart.position.y < 0.55) {
                    hd.userData.hit = true;
                    arState.posZ += 2.2; // terpental mundur sedikit
                    document.getElementById('ar-3d-viewport').classList.add('ar-shake-hit');
                    setTimeout(() => document.getElementById('ar-3d-viewport').classList.remove('ar-shake-hit'), 450);
                    arShowToast('🪵 Tersandung kayu! Gunakan tombol LOMPAT!', 'info');
                    playSfx('no');
                }
            });

            // Cek garis finish
            if (Math.abs(Math.min(0, arState.posZ)) >= arState.trackLen) {
                myG.finished = true;
                myG.progress = 100;
                myG.finishTime = ((Date.now() - arState.startTime) / 1000).toFixed(1);
                if (arState.isFirebase) arState.roomRef.child('groups/' + myG.id).set(myG);
                arSyncMyGroupRealtime(true);
                playSfx('ok');
                document.getElementById('ar-finish-summary').textContent = `Kelompok ${myG.name} mengumpulkan ${myG.apples} / 20 Apel dalam ${myG.finishTime} detik!`;
                arShowScreen('ar-screen-finish-wait');
                arCheckAllFinished();
            }
        }

        // Update animasi gerobak 6 kelompok lawan di lintasan
        Object.values(arState.groups).forEach(g => {
            if (g.id === arState.myGroupId) return;
            const c = arState.cartMeshes[g.id];
            if (!c) return;
            const targetZ = (typeof g.posZ === 'number' && !g.isBot) ? g.posZ : -(g.progress / 100) * arState.trackLen;
            const targetBotX = (typeof g.laneX === 'number' && !g.isBot) ? g.laneX : (c.userData.botLaneX || 0);
            const prevZ = c.position.z;
            c.position.z += (targetZ - c.position.z) * 0.08;
            c.position.x += (targetBotX - c.position.x) * 0.14;
            const moved = Math.abs(prevZ - c.position.z);
            if (moved > 0.005) {
                c.userData.wheel.rotation.x -= moved * 1.4;
                c.userData.legL.rotation.x = Math.sin(now * 2.1 + c.userData.hopPhase) * 0.7;
                c.userData.legR.rotation.x = -Math.sin(now * 2.1 + c.userData.hopPhase) * 0.7;
            }
            const visCargo = Math.min(9, Math.ceil(g.apples / 2));
            c.userData.cargoGroup.children.forEach((ap, idx) => { ap.visible = idx < visCargo; });
        });

        // Update berbagai sudut kamera 3D (Live Broadcast)
        const cam = arState.camera;
        const activeCamIdx = arState.camAngle === 5 ? Math.floor(Date.now() / 4200) % 5 : arState.camAngle;
        if (arState.camAngle === 5) {
            const autoLabels = ['AUTO • BELAKANG', 'AUTO • SAMPING', 'AUTO • DEPAN', 'AUTO • DRONE', 'AUTO • ORBIT'];
            document.getElementById('ar-tv-cam-chip').textContent = autoLabels[activeCamIdx];
        }
        const orbitX = myCart.position.x + Math.sin(now * 0.14) * 8.2;
        const orbitZ = myCart.position.z + Math.cos(now * 0.14) * 8.2;
        const views = [
            [myCart.position.x * 0.45, 4.8, myCart.position.z + 8.4],      // 0: Belakang
            [myCart.position.x + 8.8, 3.8, myCart.position.z + 1.5],       // 1: Samping
            [myCart.position.x * 0.6, 3.4, myCart.position.z - 9.2],       // 2: Depan
            [0, 15.8, myCart.position.z + 7.5],                            // 3: Drone Atas
            [orbitX, 5.2, orbitZ]                                          // 4: Heli Orbit
        ];
        const tp = views[activeCamIdx] || views[0];
        cam.position.x += (tp[0] - cam.position.x) * 0.11;
        cam.position.y += (tp[1] - cam.position.y) * 0.11;
        cam.position.z += (tp[2] - cam.position.z) * 0.11;
        cam.lookAt(myCart.position.x * 0.65, 1.25, myCart.position.z - (activeCamIdx === 2 ? -1.5 : 4.5));

        arState.renderer.render(arState.scene, cam);
        arUpdate3DLabels();
    }

    function arOpenQuizOverlay(mode, qIdx) {
        arState.inQuiz = true;
        arState.driveHeld = false;
        arState.quizMode = mode;
        const myG = arState.groups[arState.myGroupId];
        const memberName = myG.members[arState.turnIdx % myG.members.length];
        arState.turnIdx++;

        const item = BANK_SOAL_TUAS[qIdx % BANK_SOAL_TUAS.length];
        const ov = document.getElementById('ar-quiz-overlay');
        const dock = document.getElementById('ar-question-dock');
        const banner = document.getElementById('ar-mode-banner');
        dock.className = 'ar-question-dock ' + (mode === 'repair' ? 'repair-mode' : '');
        banner.className = 'ar-mode-banner ' + (mode === 'repair' ? 'repair-mode' : 'apple-mode');
        banner.textContent = mode === 'repair'
            ? '🔧 BAN BOCOR KENA PAKU! Jawab BENAR untuk memperbaiki ban agar bisa melaju lagi!'
            : '🍎 TANGKAP APEL! Jawab BENAR agar apel masuk ke gerobakmu!';

        document.getElementById('ar-q-num').textContent = mode === 'repair' ? '🔧 Tambal Ban Bocor' : `📝 Apel #${qIdx + 1}/20`;
        document.getElementById('ar-q-turn').textContent = `🙋 Giliran: ${memberName}`;
        document.getElementById('ar-q-apples').textContent = `🍎 Apel: ${myG.apples}`;
        document.getElementById('ar-q-text').textContent = item.q;

        const fb = document.getElementById('ar-feedback-banner');
        fb.className = 'ar-feedback-banner';
        fb.textContent = '';

        const letters = ['A', 'B', 'C', 'D'];
        document.getElementById('ar-opts-grid').innerHTML = item.opts.map((opt, idx) => `
            <button type="button" class="ar-opt-btn" onclick="arSubmitGroupAns(${idx}, ${item.ans}, '${item.exp.replace(/'/g, "\\'")}')">
                <span class="ar-opt-letter">${letters[idx] || idx + 1}</span>
                <span>${opt}</span>
            </button>
        `).join('');

        let sec = 30;
        document.getElementById('ar-q-timer').textContent = `⏱️ ${sec} detik`;
        document.getElementById('ar-timer-fill').style.width = '100%';
        if (arState.quizTimerId) clearInterval(arState.quizTimerId);
        arState.quizTimerId = setInterval(() => {
            sec--;
            document.getElementById('ar-q-timer').textContent = `⏱️ ${sec} detik`;
            document.getElementById('ar-timer-fill').style.width = ((sec / 30) * 100) + '%';
            if (sec <= 0) {
                clearInterval(arState.quizTimerId);
                window.arSubmitGroupAns(-1, item.ans, item.exp);
            }
        }, 1000);

        ov.classList.add('active');
    }

    window.arSubmitGroupAns = function (picked, ans, exp) {
        if (arState.quizTimerId) clearInterval(arState.quizTimerId);
        const isOk = picked === ans;
        const btns = document.querySelectorAll('#ar-opts-grid .ar-opt-btn');
        btns.forEach((b, i) => {
            b.disabled = true;
            if (i === ans) b.classList.add('correct');
            else if (i === picked && !isOk) b.classList.add('wrong');
        });

        const dock = document.getElementById('ar-question-dock');
        const fb = document.getElementById('ar-feedback-banner');
        const myG = arState.groups[arState.myGroupId];
        dock.classList.add(isOk ? 'cheer-cart' : 'shake-cart');
        fb.className = 'ar-feedback-banner ' + (isOk ? 'ok' : 'no');
        fb.textContent = (isOk ? '✅ BENAR! ' : '❌ SALAH! ') + exp;

        if (isOk) {
            playSfx('ok');
            if (arState.quizMode === 'apple') {
                myG.apples++;
                arState.boostTimer = 55; // dorongan kecepatan singkat saat menjawab benar
                document.getElementById('ar-hud-apples').textContent = `🍎 ${myG.apples} / 20 Apel`;
                arShowToast('🍎 +1 Apel masuk ke gerobak! Gas pol!', 'ok');
            } else {
                arState.flatTire = false;
                const myCart = arState.cartMeshes[arState.myGroupId];
                if (myCart) myCart.rotation.z = 0;
                arShowToast('🔧 Ban berhasil ditambal! Ayo melaju lagi!', 'ok');
            }
        } else {
            playSfx('no');
            if (arState.quizMode === 'repair') {
                fb.textContent = '❌ Ban masih bocor! Jawab soal berikutnya untuk menambal ban.';
                arShowToast('⚠️ Ban masih bocor! Coba soal tambal ban lagi!', 'warn');
            } else {
                arShowToast('🍎 Apel terlepas! Tangkap apel berikutnya!', 'warn');
            }
        }

        if (arState.isFirebase) arState.roomRef.child('groups/' + myG.id).set(myG);
        arRenderBroadcastBar();

        setTimeout(() => {
            if (arState.quizMode === 'repair' && !isOk) {
                // Wajib jawab benar agar ban benar-benar tertambal
                arOpenQuizOverlay('repair', Math.floor(Math.random() * BANK_SOAL_TUAS.length));
                return;
            }
            document.getElementById('ar-quiz-overlay').classList.remove('active');
            document.getElementById('ar-3d-viewport').classList.remove('ar-shake-hit', 'ar-flat-tint');
            document.getElementById('ar-tire-badge').textContent = '🛞 Ban: Aman (Hindari Paku!)';
            document.getElementById('ar-tire-badge').className = 'ar-canvas-badge tire-ok';
            arState.inQuiz = false;
        }, 1600);
    };

    function arRenderBroadcastBar() {
        const sorted = Object.values(arState.groups).sort((a, b) => (b.apples - a.apples) || (b.progress - a.progress));
        const finCount = sorted.filter(g => g.finished).length;
        const finEl = document.getElementById('ar-finish-indicator');
        if (finEl) finEl.textContent = `${finCount}/${sorted.length} Finish`;

        const myRank = sorted.findIndex(g => g.id === arState.myGroupId) + 1;
        const rk = document.getElementById('ar-rank-badge');
        const bcRk = document.getElementById('ar-bc-my-rank');
        if (rk && myRank > 0) rk.textContent = `🏅 Posisi: #${myRank}`;
        if (bcRk && myRank > 0) bcRk.textContent = `Peringkat Kita: #${myRank}`;

        const grid = document.getElementById('ar-broadcast-grid');
        if (grid) {
            grid.innerHTML = sorted.map((g, i) => `
                <div class="ar-bc-card ${g.id === arState.myGroupId ? 'mine' : ''}" style="border-left-color:${g.color};">
                    <div class="ar-bc-top">
                        <span>#${i + 1} ${g.emblem} ${g.name}</span>
                        <span>🍎${g.apples}</span>
                    </div>
                    <div class="ar-bc-prog"><div class="ar-bc-prog-fill" style="width:${g.progress}%; background:${g.color};"></div></div>
                </div>`).join('');
        }
    }

    function arCheckAllFinished() {
        const list = Object.values(arState.groups);
        if (list.length > 0 && list.every(g => g.finished)) {
            arShowPodium();
        }
    }

    window.arForceFinishDemo = function () {
        Object.values(arState.groups).forEach(g => {
            if (!g.finished) {
                g.finished = true;
                g.finishTime = ((Date.now() - arState.startTime) / 1000 + Math.random() * 6).toFixed(1);
            }
        });
        arShowPodium();
    };

    function arShowPodium() {
        stopGame();
        const sorted = Object.values(arState.groups).sort((a, b) => (b.apples - a.apples) || ((+a.finishTime || 999) - (+b.finishTime || 999)));
        const top3 = sorted.slice(0, 3);
        const medals = ['🥇 JUARA 1', '🥈 JUARA 2', '🥉 JUARA 3'];
        const cls = ['ar-podium-1', 'ar-podium-2', 'ar-podium-3'];

        document.getElementById('ar-podium-wrap').innerHTML = top3.map((g, i) => `
            <div class="ar-podium-step ${cls[i]}">
                <div style="font-size:14px; font-weight:900; margin-bottom:4px;">${medals[i]}</div>
                <div style="font-size:40px; margin-bottom:4px;">${g.emblem}</div>
                <div style="font-size:18px; font-weight:900;">${g.name}</div>
                <div style="font-size:15px; font-weight:900; color:#b71c1c; margin:4px 0;">🍎 ${g.apples} Apel • ⏱️ ${g.finishTime || '-'} dtk</div>
                <div class="ar-podium-members">${g.members.join(', ')}</div>
            </div>`).join('');

        document.getElementById('ar-podium-tbody').innerHTML = sorted.map((g, i) => `
            <tr style="${g.id === arState.myGroupId ? 'background:#fffde7;' : ''}">
                <td>#${i + 1}</td>
                <td><span class="ar-color-dot" style="background:${g.color};"></span>${g.emblem} ${g.name}</td>
                <td>🍎 ${g.apples}</td>
                <td>${g.finishTime || '-'} dtk</td>
                <td>${g.members.join(', ')}</td>
            </tr>`).join('');

        arShowScreen('ar-screen-podium');
        fireConfetti('ar-confetti-canvas');
        playSfx('ok');
    }

    window.arPlayAgain = function () {
        arState.groups = {};
        arShowScreen('ar-screen-home');
    };

    // Panel Guru
    window.arOpenGuruModal = function () {
        document.getElementById('ar-guru-pin').value = '';
        document.getElementById('ar-guru-msg').style.display = 'none';
        document.getElementById('ar-guru-auth-box').style.display = 'block';
        document.getElementById('ar-guru-controls').style.display = 'none';
        openModalWithAnim('modal-ar-guru');
    };

    window.arUnlockGuru = function () {
        const pin = document.getElementById('ar-guru-pin').value.trim();
        if (pin === GURU_PIN) {
            document.getElementById('ar-guru-auth-box').style.display = 'none';
            document.getElementById('ar-guru-controls').style.display = 'block';
            arRenderGuruList();
            playSfx('ok');
        } else {
            const m = document.getElementById('ar-guru-msg');
            m.textContent = '❌ PIN Guru salah! (Default: 1234)';
            m.style.display = 'block';
            playSfx('no');
        }
    };

    function arRenderGuruList() {
        const list = Object.values(arState.groups);
        const cnt = document.getElementById('ar-guru-count');
        const box = document.getElementById('ar-guru-group-list');
        if (cnt) cnt.textContent = list.length;
        if (!box) return;
        box.innerHTML = list.length ? list.map(g => `
            <div class="ar-guru-row">
                <span>${g.emblem} ${g.name} (🍎${g.apples})</span>
                <button type="button" class="ar-guru-del" onclick="window.arGuruDeleteGroup('${g.id}')">Hapus</button>
            </div>`).join('') : '<div style="font-size:12.5px; color:#777;">Belum ada kelompok terdaftar.</div>';
    }

    window.arGuruDeleteGroup = function (id) {
        if (arState.isFirebase) arState.roomRef.child('groups/' + id).remove();
        else { delete arState.groups[id]; arRenderWaitingRoom(); }
    };

    window.arGuruResetRoom = function () {
        showCustomConfirm('Reset Ruangan?', 'Semua kelompok di ruangan balapan akan dihapus. Lanjutkan?', () => {
            stopGame();
            if (arState.isFirebase) arState.roomRef.remove();
            arState.groups = {};
            arRenderWaitingRoom();
            closeModalWithAnim('modal-ar-guru');
            arShowScreen('ar-screen-home');
        });
    };

// ---- Tombol MUNDUR ----
arState.backHeld = false;
function bindBackBtn(btnId, onChange) {
    const btn = document.getElementById(btnId);
    if (!btn || btn.dataset.backBound) return;
    btn.dataset.backBound = '1';
    const setHeld = (val) => { onChange(val); btn.classList.toggle('pressed', val); if (val) playSfx('click'); };
    btn.addEventListener('pointerdown', (e) => { e.preventDefault(); btn.setPointerCapture?.(e.pointerId); setHeld(true); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => btn.addEventListener(ev, (e) => { e.preventDefault(); setHeld(false); }));
}
const origArBind = arBindRaceControls;
arBindRaceControls = function () { origArBind(); bindBackBtn('ar-btn-mundur', (v) => { arState.backHeld = v; }); };
window.addEventListener('keydown', (e) => {
    if ((e.key === 'ArrowDown' || e.key.toLowerCase() === 's') && arState.running && !arState.inQuiz && !arState.flatTire) arState.backHeld = true;
});
window.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') arState.backHeld = false;
});
const origArLoop = arRaceLoop;
arRaceLoop = function () {
    const myG = arState.groups?.[arState.myGroupId];
    if (arState.running && !arState.inQuiz && !arState.flatTire && myG && !myG.finished && arState.backHeld && !arState.driveHeld) {
        arState.posZ = Math.min(1.5, arState.posZ + 0.24);
    }
    origArLoop();
};

export { arState, initGame, stopGame };
