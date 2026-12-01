// Efek konfeti universal (canvas)
export function fireConfetti(canvasId) {
        const cvs = document.getElementById(canvasId);
        if (!cvs) return;
        cvs.style.display = 'block';
        cvs.width = cvs.offsetWidth || window.innerWidth;
        cvs.height = cvs.offsetHeight || window.innerHeight;
        const ctx = cvs.getContext('2d');
        const colors = ['#f1c40f', '#2ecc71', '#3498db', '#e74c3c', '#9b59b6', '#ff9ff3'];
        const pieces = Array.from({ length: 90 }, () => ({
            x: Math.random() * cvs.width,
            y: -20 - Math.random() * 200,
            w: 7 + Math.random() * 6,
            h: 10 + Math.random() * 6,
            vx: (Math.random() - 0.5) * 4,
            vy: 3 + Math.random() * 4,
            rot: Math.random() * 360,
            vr: (Math.random() - 0.5) * 10,
            c: colors[Math.floor(Math.random() * colors.length)]
        }));

        let frames = 0;
        function step() {
            ctx.clearRect(0, 0, cvs.width, cvs.height);
            pieces.forEach(p => {
                p.x += p.vx; p.y += p.vy; p.rot += p.vr;
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot * Math.PI / 180);
                ctx.fillStyle = p.c;
                ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
                ctx.restore();
            });
            frames++;
            if (frames < 150) requestAnimationFrame(step);
            else { ctx.clearRect(0, 0, cvs.width, cvs.height); cvs.style.display = 'none'; }
        }
        step();
    }
