import * as THREE from 'three';

// Karakter 3D chibi untuk game Petualangan & Balapan
export function createChibi3DAvatar(gender, isPushing = false) {
        const isGirl = gender === 'girl';
        const grp = new THREE.Group();

        const skinMat = new THREE.MeshLambertMaterial({ color: 0xfde6d8 });
        const blushMat = new THREE.MeshLambertMaterial({ color: 0xef8c7a });
        const eyeWhiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
        const eyeDarkMat = new THREE.MeshLambertMaterial({ color: 0x1e1410 });
        const armAngleX = isPushing ? -1.15 : 0;

        // KEPALA CHIBI (menghadap ke -Z / depan)
        const headGrp = new THREE.Group();
        headGrp.position.y = 1.72;
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 16), skinMat);
        headGrp.add(head);

        // Telinga kiri & kanan
        const earGeo = new THREE.SphereGeometry(0.1, 8, 8);
        const earL = new THREE.Mesh(earGeo, skinMat);
        earL.position.set(-0.4, -0.02, 0.02);
        const earR = new THREE.Mesh(earGeo, skinMat);
        earR.position.set(0.4, -0.02, 0.02);
        headGrp.add(earL, earR);

        // Mata & pipi merona (sisi depan -Z)
        [-0.14, 0.14].forEach(ex => {
            if (isGirl) {
                const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), eyeWhiteMat);
                sclera.position.set(ex, -0.02, -0.35);
                headGrp.add(sclera);
            }
            const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), eyeDarkMat);
            pupil.position.set(ex, -0.02, -0.38);
            const blush = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), blushMat);
            blush.scale.set(1.2, 0.7, 0.4);
            blush.position.set(ex * 1.45, -0.14, -0.35);
            headGrp.add(pupil, blush);
        });

        if (isGirl) {
            const hairMat = new THREE.MeshLambertMaterial({ color: 0x633a24 });
            const ribbonMat = new THREE.MeshLambertMaterial({ color: 0xe68b96 });
            const topMat = new THREE.MeshLambertMaterial({ color: 0x75849c });
            const skirtMat = new THREE.MeshLambertMaterial({ color: 0x3d4554 });
            const sockMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
            const shoeMat = new THREE.MeshLambertMaterial({ color: 0x75787d });

            // Rambut cokelat + poni + rambut panjang belakang + kuncir dua & pita pink
            const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.445, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
            hairCap.position.y = 0.04;
            const backHair = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.72, 0.24), hairMat);
            backHair.position.set(0, -0.22, 0.26);
            headGrp.add(hairCap, backHair);

            [-1, 1].forEach(side => {
                const pigtail = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), hairMat);
                pigtail.scale.set(0.95, 1.25, 0.9);
                pigtail.position.set(side * 0.48, 0.2, 0.08);
                const bow = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.08), ribbonMat);
                bow.position.set(side * 0.36, 0.26, 0.04);
                bow.rotation.z = side * -0.4;
                headGrp.add(pigtail, bow);
            });

            // Baju biru keabu-abuan + kerah putih + rok gelap
            const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.48, 0.36), topMat);
            torso.position.y = 1.1;
            const collar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.38), sockMat);
            collar.position.set(0, 1.31, -0.02);
            const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.46, 0.44, 12), skirtMat);
            skirt.position.y = 0.72;
            grp.add(torso, collar, skirt);

            // Lengan
            const armL = new THREE.Group();
            armL.position.set(-0.36, 1.24, 0);
            const aLMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.16), skinMat);
            aLMesh.position.y = -0.18;
            const sL = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), topMat);
            armL.add(sL, aLMesh);
            armL.rotation.x = armAngleX;

            const armR = armL.clone();
            armR.position.x = 0.36;
            grp.add(armL, armR);

            // Kaki + kaus kaki putih + sepatu abu-abu
            const makeGirlLeg = (x) => {
                const lg = new THREE.Group();
                lg.position.set(x, 0.52, 0);
                const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.26, 0.16), skinMat);
                thigh.position.y = -0.13;
                const sock = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.14, 0.17), sockMat);
                sock.position.y = -0.32;
                const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.12, 0.26), shoeMat);
                shoe.position.set(0, -0.44, -0.04);
                lg.add(thigh, sock, shoe);
                return lg;
            };
            const legL = makeGirlLeg(-0.15);
            const legR = makeGirlLeg(0.15);
            grp.add(headGrp, legL, legR);
            grp.userData = { legL, legR, armL, armR };
            return grp;
        }

        // LAKI-LAKI: Rambut hitam pendek, alat bantu dengar krem di telinga kanan, jas biru langit, kemeja putih, dasi navy, celana pendek gelap
        const blackHairMat = new THREE.MeshLambertMaterial({ color: 0x181818 });
        const aidMat = new THREE.MeshLambertMaterial({ color: 0xdfd2a5 });
        const blazerMat = new THREE.MeshLambertMaterial({ color: 0x82b8dc });
        const whiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
        const tieMat = new THREE.MeshLambertMaterial({ color: 0x223f63 });
        const shortsMat = new THREE.MeshLambertMaterial({ color: 0x38516b });
        const beltMat = new THREE.MeshLambertMaterial({ color: 0x1a1f24 });

        const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.445, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), blackHairMat);
        hairCap.position.y = 0.05;
        const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.34, 0.24), blackHairMat);
        hairBack.position.set(0, 0.0, 0.28);
        headGrp.add(hairCap, hairBack);

        // Alat bantu dengar krem di telinga kanan karakter
        const hearingAid = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.1), aidMat);
        hearingAid.position.set(0.45, -0.02, 0.05);
        headGrp.add(hearingAid);

        // Jas biru langit + kemeja putih + dasi biru tua + sabuk hitam
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.58, 0.38), blazerMat);
        torso.position.y = 1.04;
        const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.04), whiteMat);
        shirt.position.set(0, 1.2, -0.19);
        const tie = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.22, 0.05), tieMat);
        tie.position.set(0, 1.18, -0.2);
        const belt = new THREE.Mesh(new THREE.BoxGeometry(0.63, 0.06, 0.39), beltMat);
        belt.position.y = 0.74;
        const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.2, 0.36), shortsMat);
        pelvis.position.y = 0.62;
        grp.add(torso, shirt, tie, belt, pelvis);

        // Lengan jas biru langit + tangan
        const makeBoyArm = (x) => {
            const ag = new THREE.Group();
            ag.position.set(x, 1.24, 0);
            const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.36, 0.18), blazerMat);
            sleeve.position.y = -0.16;
            const hand = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), skinMat);
            hand.position.y = -0.38;
            ag.add(sleeve, hand);
            ag.rotation.x = armAngleX;
            return ag;
        };
        const armL = makeBoyArm(-0.39);
        const armR = makeBoyArm(0.39);
        grp.add(armL, armR);

        // Celana pendek biru gelap + kaki
        const makeBoyLeg = (x) => {
            const lg = new THREE.Group();
            lg.position.set(x, 0.54, 0);
            const shortLeg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.24), shortsMat);
            shortLeg.position.y = -0.11;
            const calf = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.26, 0.16), skinMat);
            calf.position.y = -0.36;
            lg.add(shortLeg, calf);
            return lg;
        };
        const legL = makeBoyLeg(-0.16);
        const legR = makeBoyLeg(0.16);
        grp.add(headGrp, legL, legR);
        grp.userData = { legL, legR, armL, armR };
        return grp;
    }

