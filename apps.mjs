// Cursor Movement
const dot = document.getElementById('cursor-dot');
const aura = document.getElementById('cursor-aura');
document.addEventListener('mousemove', (e) => {
    dot.style.left = e.clientX + 'px'; dot.style.top = e.clientY + 'px';
    aura.style.left = (e.clientX - 25) + 'px'; aura.style.top = (e.clientY - 25) + 'px';
});

// Theme Toggle
const themeBtn = document.getElementById('theme-btn');
themeBtn.onclick = () => {
    const current = document.body.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.body.setAttribute('data-theme', next);
    if (mesh) mesh.material.color.setHex(next === 'dark' ? 0xbc13fe : 0x2563eb);
};

// 3D Visuals
let scene, camera, renderer, mesh;
function initSpace() {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 1, 1000);
    camera.position.z = 150;
    renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('bg-canvas'), antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    const geo = new THREE.PlaneGeometry(800, 800, 65, 65);
    const mat = new THREE.MeshBasicMaterial({ color: 0xbc13fe, wireframe: true, transparent: true, opacity: 0.15 });
    mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2.5;
    scene.add(mesh);
    animate();
}

function animate() {
    const time = Date.now() * 0.0008;
    const pos = mesh.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        pos.setZ(i, Math.sin(x / 50 + time) * 20 + Math.cos(y / 50 + time) * 20);
    }
    pos.needsUpdate = true;
    mesh.rotation.z += 0.0003;
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
}

// Logic Switch Engine
function calculate(val1, val2, operation) {
    switch (operation) {
        case "multiply": return val1 * val2;
        case "divide": return (val1 / val2).toFixed(2);
        case "add": return val1 + val2;
        case "subtract": return val1 - val2;
        case "power": return Math.pow(val1, val2);
        case "factorial":
            let fact = 1;
            for (let i = 1; i <= val1 + val2; i++) fact *= i;
            return fact;
        case "exp": return Math.exp(val1 / val2).toFixed(4);
        case "and": return val1 & val2;
        case "xor": return val1 ^ val2;
        case "interest": return (val1 * Math.pow(1.05, val2)).toFixed(2);
        default: return 0;
    }
}

const fmt = (n) => {
    let v = Number(n);
    if (isNaN(v) || v === Infinity) return "OVERFLOW";
    return v > 1e9 ? v.toExponential(2) : v.toLocaleString(undefined, { maximumFractionDigits: 3 });
};

const render = () => {
    const [s, e, l, opKey] = [
        parseInt(document.getElementById('input-start').value),
        parseInt(document.getElementById('input-end').value),
        parseInt(document.getElementById('input-limit').value),
        document.getElementById('op-selector').value
    ];

    const grid = document.getElementById('output-grid');
    grid.innerHTML = '';

    for (let i = s; i <= e; i++) {
        const card = document.createElement('div'); card.className = 'card';
        const frame = document.createElement('div'); frame.className = 'selection-frame';

        let rows = '';
        for (let j = 1; j <= l; j++) {
            const result = calculate(i, j, opKey);
            rows += `<tr><td>NUM 1: ${i} | NUM 2: ${j}</td><td class="res">${fmt(result)}</td></tr>`;
        }

        card.innerHTML = `
                    <div class="card-header">
                        <div><span class="pulse-dot"></span><span class="header-id">NODE_${i}</span></div>
                        <span style="color:var(--accent); font-weight:800; font-size:0.65rem">${opKey.toUpperCase()}</span>
                    </div>
                    <div class="card-body">
                        ${frame.outerHTML}
                        <table>${rows}</table>
                    </div>
                `;

        const body = card.querySelector('.card-body');
        const frameEl = body.querySelector('.selection-frame');

        card.querySelectorAll('tr').forEach(tr => {
            tr.onmouseenter = () => {
                const trRect = tr.getBoundingClientRect();
                const bodyRect = body.getBoundingClientRect();
                frameEl.style.opacity = '1';
                frameEl.style.top = (trRect.top - bodyRect.top) + 'px';
                frameEl.style.height = trRect.height + 'px';
                frameEl.style.transform = 'scaleX(1.02)';
            };
        });

        card.onmouseleave = () => {
            frameEl.style.opacity = '0';
            frameEl.style.transform = 'scaleX(0.98)';
        };

        grid.appendChild(card);
    }
};

window.onload = () => { initSpace(); render(); };
document.getElementById('btn-run').onclick = render;
window.onresize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
};