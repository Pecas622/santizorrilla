import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// ---------------------------------------------------------------------------
// OPCIONES
// ---------------------------------------------------------------------------
const OPTIONS = {
    forma: {
        label: 'Forma', items: [
            { id: 'camionero', name: 'Camionero', desc: 'Panzón y de boca ancha', price: 28000 },
            { id: 'torpedo', name: 'Torpedo', desc: 'Alto y estilizado', price: 24000 },
            { id: 'galleta', name: 'Galleta', desc: 'Bajito y redondo', price: 22000 },
        ],
    },
    tono: {
        label: 'Tono de la calabaza', items: [
            { id: 'natural', name: 'Natural', color: '#8a5530', price: 0 },
            { id: 'clara', name: 'Clara', color: '#a8743f', price: 0 },
            { id: 'oscura', name: 'Oscura', color: '#4a2a17', price: 0 },
        ],
    },
    virola: {
        label: 'Virola', items: [
            { id: 'ninguna', name: 'Sin virola', price: 0 },
            { id: 'alpaca', name: 'Alpaca', color: '#d6d9db', price: 9000 },
            { id: 'bronce', name: 'Bronce', color: '#b4834a', price: 7000 },
        ],
    },
    cuero: {
        label: 'Forro de cuero', items: [
            { id: 'ninguno', name: 'Sin forro', price: 0 },
            { id: 'suela', name: 'Suela', color: '#6a3a1c', price: 6000 },
            { id: 'negro', name: 'Negro', color: '#1d1a18', price: 6000 },
            { id: 'crudo', name: 'Crudo', color: '#c9ab84', price: 6000 },
        ],
    },
    bombilla: {
        label: 'Bombilla', items: [
            { id: 'acero', name: 'Acero', color: '#a9adb1', price: 4500 },
            { id: 'alpaca', name: 'Alpaca', color: '#d9dcde', price: 8000 },
            { id: 'bronce', name: 'Bronce', color: '#b4834a', price: 7000 },
            { id: 'oro', name: 'Alpaca con pico de oro', color: '#d9dcde', tip: '#d4a63c', price: 12000 },
        ],
    },
    base: {
        label: 'Base', items: [
            { id: 'sin', name: 'Sin base', price: 0 },
            { id: 'pie', name: 'Pie de alpaca', color: '#d6d9db', price: 6000 },
        ],
    },
};
const ENGRAVE_PRICE = 3500;
const DEFAULT = { forma: 'camionero', tono: 'natural', virola: 'alpaca', cuero: 'suela', bombilla: 'alpaca', base: 'sin', texto: '', estilo: 'pirograbado' };

const opt = (k, id) => OPTIONS[k].items.find(i => i.id === id) || OPTIONS[k].items[0];
const money = n => '$' + n.toLocaleString('es-AR');

// Estado inicial: lo que venga en el link compartido, si es válido
function readHash() {
    try {
        const p = new URLSearchParams(location.hash.slice(1));
        const c = { ...DEFAULT };
        for (const k of Object.keys(OPTIONS)) if (p.get(k) && OPTIONS[k].items.some(i => i.id === p.get(k))) c[k] = p.get(k);
        if (p.get('texto')) c.texto = p.get('texto').slice(0, 14);
        if (['pirograbado', 'dorado'].includes(p.get('estilo'))) c.estilo = p.get('estilo');
        return c;
    } catch { return { ...DEFAULT }; }
}
const cfg = readHash();

// ---------------------------------------------------------------------------
// ESCENA
// ---------------------------------------------------------------------------
const TEST = new URLSearchParams(location.search).has('test');
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
camera.position.set(0.5, 1.15, 3.9);

const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 0.55, 0);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 1.7;
controls.maxDistance = 5;
controls.minPolarAngle = 0.2;
controls.maxPolarAngle = 1.62;
controls.autoRotate = !TEST && !matchMedia('(prefers-reduced-motion: reduce)').matches;
controls.autoRotateSpeed = 1.2;

const key = new THREE.DirectionalLight(0xfff1dc, 1.6);
key.position.set(2.5, 4, 3);
scene.add(key);
const rim = new THREE.DirectionalLight(0xc8dcff, 0.7);
rim.position.set(-3, 2, -2.5);
scene.add(rim);

// Sombra de contacto: un degradé radial bajo el mate
function radialTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, 'rgba(40,22,10,.55)'); gr.addColorStop(.45, 'rgba(40,22,10,.22)'); gr.addColorStop(1, 'rgba(40,22,10,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
}
const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ map: radialTexture(), transparent: true, depthWrite: false }));
shadow.rotation.x = -Math.PI / 2;
shadow.position.y = 0.001;
scene.add(shadow);

const mate = new THREE.Group();
scene.add(mate);

// ---------------------------------------------------------------------------
// TEXTURAS PROCEDURALES
// ---------------------------------------------------------------------------
function noiseCanvas(w, h, base, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, w, h); draw(g, w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
    return t;
}
function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function gourdTexture(color) {
    const r = rnd(7);
    return noiseCanvas(1024, 512, color, (g, w, h) => {
        // vetas verticales suaves y manchas propias de la calabaza
        for (let i = 0; i < 110; i++) {
            const x = r() * w, a = r() * 0.05;
            g.strokeStyle = `rgba(${r() < .5 ? '255,230,200' : '30,15,5'},${a})`;
            g.lineWidth = 2 + r() * 10;
            g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 20 - r() * 40, h * .3, x + 20 - r() * 40, h * .7, x + 10 - r() * 20, h); g.stroke();
        }
        for (let i = 0; i < 60; i++) {
            g.fillStyle = `rgba(30,15,5,${r() * .05})`;
            g.beginPath(); g.ellipse(r() * w, r() * h, 6 + r() * 30, 4 + r() * 18, r() * 3, 0, Math.PI * 2); g.fill();
        }
    });
}
function leatherTexture(color) {
    const r = rnd(3);
    return noiseCanvas(512, 512, color, (g, w, h) => {
        const img = g.getImageData(0, 0, w, h);
        for (let i = 0; i < img.data.length; i += 4) {
            const n = (r() - .5) * 26;
            img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n;
        }
        g.putImageData(img, 0, 0);
    });
}
const yerbaTex = noiseCanvas(256, 256, '#6b8a3a', (g, w, h) => {
    const r = rnd(11);
    for (let i = 0; i < 2600; i++) {
        g.fillStyle = r() < .5 ? `rgba(160,190,90,${r() * .7})` : `rgba(40,60,20,${r() * .7})`;
        g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 2);
    }
});

// ---------------------------------------------------------------------------
// GEOMETRÍA DEL MATE
// ---------------------------------------------------------------------------
// Perfiles (radio, altura) de cada forma. Se suavizan con una spline.
const PROFILES = {
    camionero: { h: 0.98, pts: [[0.17, 0], [0.33, 0.07], [0.43, 0.26], [0.43, 0.46], [0.37, 0.68], [0.32, 0.86], [0.33, 0.98]] },
    torpedo: { h: 1.18, pts: [[0.15, 0], [0.29, 0.08], [0.35, 0.28], [0.33, 0.55], [0.27, 0.86], [0.22, 1.08], [0.215, 1.18]] },
    galleta: { h: 0.74, pts: [[0.2, 0], [0.38, 0.06], [0.46, 0.2], [0.45, 0.38], [0.38, 0.6], [0.32, 0.74]] },
};
let profile = [];
function buildProfile(forma) {
    const P = PROFILES[forma];
    const curve = new THREE.SplineCurve(P.pts.map(([r, y]) => new THREE.Vector2(r, y)));
    profile = [new THREE.Vector2(0, 0), ...curve.getSpacedPoints(80)];
    return P.h;
}
function radiusAt(y) {
    for (let i = 1; i < profile.length; i++) {
        const a = profile[i - 1], b = profile[i];
        if ((y >= a.y && y <= b.y) || (y <= a.y && y >= b.y)) {
            const t = b.y === a.y ? 0 : (y - a.y) / (b.y - a.y);
            return a.x + (b.x - a.x) * t;
        }
    }
    return profile[profile.length - 1].x;
}
// Tramo del perfil entre dos alturas, inflado un poco hacia afuera
function band(y0, y1, grow, steps = 40) {
    const pts = [];
    for (let i = 0; i <= steps; i++) { const y = y0 + (y1 - y0) * i / steps; pts.push(new THREE.Vector2(radiusAt(y) + grow, y)); }
    return pts;
}

const metal = color => new THREE.MeshStandardMaterial({ color, metalness: 1, roughness: 0.22 });
const disposeGroup = g => g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { m.map?.dispose(); m.dispose(); }); });

function engravingTexture(text, estilo, radius, bandH) {
    const W = 2048, Hc = 256;
    const c = document.createElement('canvas'); c.width = W; c.height = Hc;
    const g = c.getContext('2d');
    // La textura da toda la vuelta: corregimos el estiramiento horizontal
    const circ = 2 * Math.PI * radius;
    const sx = (W / circ) / (Hc / bandH);
    let size = 150;
    g.font = `${estilo === 'dorado' ? 600 : 700} ${size}px "Fraunces", Georgia, serif`;
    const maxW = (radius * 1.25) * (W / circ) / sx;   // que no ocupe más que el frente del mate
    const w = g.measureText(text).width;
    if (w > maxW) { size = Math.floor(size * maxW / w); g.font = `${estilo === 'dorado' ? 600 : 700} ${size}px "Fraunces", Georgia, serif`; }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#fff';
    g.translate(W / 2, Hc / 2); g.scale(sx, 1);
    g.fillText(text, 0, 8);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 8;
    return t;
}

function buildMate() {
    disposeGroup(mate);
    mate.clear();
    const H = buildProfile(cfg.forma);
    const lift = cfg.base === 'pie' ? 0.07 : 0;
    const rm = profile[profile.length - 1].x;
    const tono = opt('tono', cfg.tono).color;

    // Calabaza (doble cara para ver el interior por la boca)
    const body = new THREE.Mesh(new THREE.LatheGeometry(profile, 96), new THREE.MeshStandardMaterial({ map: gourdTexture(tono), roughness: 0.72, side: THREE.DoubleSide }));
    mate.add(body);

    // Forro de cuero con costura
    const cuero = opt('cuero', cfg.cuero);
    const leatherTop = H * 0.62;
    if (cuero.id !== 'ninguno') {
        const lm = new THREE.Mesh(new THREE.LatheGeometry(band(0.012, leatherTop, 0.008), 96), new THREE.MeshStandardMaterial({ map: leatherTexture(cuero.color), roughness: 0.78 }));
        mate.add(lm);
        const bottom = new THREE.Mesh(new THREE.CircleGeometry(radiusAt(0.012) + 0.008, 48), lm.material);
        bottom.rotation.x = Math.PI / 2; bottom.position.y = 0.012;
        mate.add(bottom);
        // costura: puntadas alrededor del borde
        const yS = leatherTop - 0.025, rS = radiusAt(yS) + 0.011, n = 64;
        const stitch = new THREE.InstancedMesh(new THREE.BoxGeometry(0.022, 0.006, 0.004), new THREE.MeshStandardMaterial({ color: cuero.id === 'crudo' ? '#6b4a2b' : '#e8dcc4', roughness: 0.9 }), n);
        const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1);
        for (let i = 0; i < n; i++) {
            const a = i / n * Math.PI * 2;
            q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), a);
            m.compose(new THREE.Vector3(Math.sin(a) * rS, yS, Math.cos(a) * rS), q, s);
            stitch.setMatrixAt(i, m);
        }
        mate.add(stitch);
        // borde superior del cuero
        const lip = new THREE.Mesh(new THREE.TorusGeometry(radiusAt(leatherTop) + 0.008, 0.006, 8, 96), lm.material);
        lip.rotation.x = Math.PI / 2; lip.position.y = leatherTop;
        mate.add(lip);
    }

    // Grabado
    if (cfg.texto.trim()) {
        const y0 = H * 0.30, y1 = H * 0.47;
        const grow = cuero.id !== 'ninguno' ? 0.0105 : 0.002;
        const dorado = cfg.estilo === 'dorado';
        const color = dorado ? '#d6a943' : (cuero.id !== 'ninguno' ? '#24140a' : '#2b1409');
        const mat = new THREE.MeshStandardMaterial({ color, alphaMap: engravingTexture(cfg.texto.trim(), cfg.estilo, radiusAt((y0 + y1) / 2) + grow, y1 - y0), transparent: true, metalness: dorado ? 1 : 0, roughness: dorado ? 0.3 : 0.9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
        const g = new THREE.Mesh(new THREE.LatheGeometry(band(y0, y1, grow, 20), 128), mat);
        g.rotation.y = Math.PI;
        mate.add(g);
    }

    // Yerba, con la "montañita" inclinada
    const yerba = new THREE.Mesh(new THREE.CircleGeometry(radiusAt(H - 0.05) * 0.97, 48), new THREE.MeshStandardMaterial({ map: yerbaTex, roughness: 1 }));
    yerba.rotation.x = -Math.PI / 2 + 0.12;
    yerba.position.y = H - 0.05;
    mate.add(yerba);

    // Virola
    const virola = opt('virola', cfg.virola);
    if (virola.id !== 'ninguna') {
        const v = [
            new THREE.Vector2(rm + 0.004, H - 0.085), new THREE.Vector2(rm + 0.014, H - 0.08), new THREE.Vector2(rm + 0.015, H - 0.012),
            new THREE.Vector2(rm + 0.022, H + 0.002), new THREE.Vector2(rm + 0.012, H + 0.016), new THREE.Vector2(rm - 0.012, H + 0.012),
            new THREE.Vector2(rm - 0.016, H - 0.02),
        ];
        const vm = new THREE.Mesh(new THREE.LatheGeometry(v, 96), metal(virola.color));
        mate.add(vm);
        // cincelado: anillos finos
        for (const dy of [0.03, 0.055]) {
            const ring = new THREE.Mesh(new THREE.TorusGeometry(rm + 0.0155, 0.0022, 6, 96), metal(virola.color));
            ring.rotation.x = Math.PI / 2; ring.position.y = H - dy;
            mate.add(ring);
        }
    }

    // Bombilla
    const b = opt('bombilla', cfg.bombilla);
    const lean = Math.min(rm * 0.55, 0.16);
    const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-lean * 0.3, H - 0.16, -0.04),
        new THREE.Vector3(lean * 0.6, H + 0.2, -0.02),
        new THREE.Vector3(lean + 0.07, H + 0.43, 0),
        new THREE.Vector3(lean + 0.12, H + 0.47, 0),
        new THREE.Vector3(lean + 0.17, H + 0.485, 0),
    ]);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.0115, 16, false), metal(b.color));
    mate.add(tube);
    const end = curve.getPoint(1);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.02, 24, 16), metal(b.tip || b.color));
    tip.scale.set(1.5, 0.75, 1.1); tip.position.copy(end);
    mate.add(tip);
    // abrazadera / anillo decorativo cerca del pico
    const ringPos = curve.getPoint(0.78);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.03, 20), metal(b.tip || b.color));
    collar.position.copy(ringPos);
    collar.lookAt(curve.getPoint(0.85)); collar.rotateX(Math.PI / 2);
    mate.add(collar);

    // Base / pie
    if (cfg.base === 'pie') {
        const rb = radiusAt(0.03);
        const pie = new THREE.Group();
        const ring = new THREE.Mesh(new THREE.TorusGeometry(rb, 0.014, 12, 96), metal('#d6d9db'));
        ring.rotation.x = Math.PI / 2; ring.position.y = 0.035;
        pie.add(ring);
        for (let i = 0; i < 3; i++) {
            const a = i / 3 * Math.PI * 2 + 0.5;
            const leg = new THREE.Mesh(new THREE.SphereGeometry(0.03, 20, 14), metal('#d6d9db'));
            leg.position.set(Math.sin(a) * rb * 0.8, 0.02, Math.cos(a) * rb * 0.8);
            leg.scale.y = 0.8;
            pie.add(leg);
        }
        pie.position.y = -lift;
        mate.add(pie);
    }

    mate.position.y = lift;
    shadow.scale.setScalar(0.9 + rm * 0.6);
    const center = (H + 0.25) / 2 + lift;
    controls.target.y += (center - controls.target.y);
    pop();
}

// Pequeño rebote al cambiar algo
let popT = 1;
function pop() { popT = 0; }

// ---------------------------------------------------------------------------
// RENDER
// ---------------------------------------------------------------------------
const stage = document.getElementById('stage');
function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage);

let idleTimer;
controls.addEventListener('start', () => { controls.autoRotate = false; clearTimeout(idleTimer); document.getElementById('hint')?.classList.add('gone'); });
controls.addEventListener('end', () => { if (TEST) return; idleTimer = setTimeout(() => controls.autoRotate = true, 6000); });

let camAnim = null;
function flyTo(pos, target) {
    camAnim = { from: camera.position.clone(), to: new THREE.Vector3(...pos), tf: controls.target.clone(), tt: new THREE.Vector3(...target), t: 0 };
    controls.autoRotate = false;
}

function frame() {
    if (popT < 1) {
        popT = Math.min(1, popT + 0.06);
        const s = 1 - 0.035 * Math.sin(popT * Math.PI);
        mate.scale.setScalar(s);
    }
    if (camAnim) {
        camAnim.t = Math.min(1, camAnim.t + 0.03);
        const e = 1 - Math.pow(1 - camAnim.t, 3);
        camera.position.lerpVectors(camAnim.from, camAnim.to, e);
        controls.target.lerpVectors(camAnim.tf, camAnim.tt, e);
        if (camAnim.t === 1) camAnim = null;
    }
    controls.update();
    renderer.render(scene, camera);
}
function loop() { frame(); requestAnimationFrame(loop); }

// ---------------------------------------------------------------------------
// INTERFAZ
// ---------------------------------------------------------------------------
const $ = id => document.getElementById(id);

function renderPanel() {
    $('options').innerHTML = Object.entries(OPTIONS).map(([k, o]) => `
        <section class="opt">
            <h3>${o.label}<span>${opt(k, cfg[k]).name}</span></h3>
            <div class="choices ${o.items[0].color || o.items[1]?.color ? 'swatches' : ''}">
                ${o.items.map(i => `
                    <button class="choice ${cfg[k] === i.id ? 'on' : ''}" data-k="${k}" data-v="${i.id}" title="${i.name}">
                        ${i.color ? `<i style="--c:${i.color}${i.tip ? `;--t:${i.tip}` : ''}" class="${i.tip ? 'tip' : ''}"></i>` : (k === 'forma' ? '' : '<i class="none"></i>')}
                        <b>${i.name}</b>
                        ${i.desc ? `<small>${i.desc}</small>` : ''}
                        <em>${i.price ? (k === 'forma' ? money(i.price) : '+' + money(i.price)) : (k === 'forma' ? '' : 'Incluido')}</em>
                    </button>`).join('')}
            </div>
        </section>`).join('') + `
        <section class="opt">
            <h3>Grabado<span>${cfg.texto ? '+' + money(ENGRAVE_PRICE) : 'Opcional'}</span></h3>
            <input id="texto" maxlength="14" placeholder="Tu nombre o una frase corta" value="${cfg.texto.replace(/"/g, '&quot;')}" autocomplete="off">
            <div class="seg">
                <button data-estilo="pirograbado" class="${cfg.estilo === 'pirograbado' ? 'on' : ''}">Pirograbado</button>
                <button data-estilo="dorado" class="${cfg.estilo === 'dorado' ? 'on' : ''}">Dorado</button>
            </div>
        </section>`;
    $('texto').addEventListener('input', e => { cfg.texto = e.target.value.slice(0, 14); clearTimeout(textTimer); textTimer = setTimeout(update, 220); });
}
let textTimer;

function total() {
    return Object.keys(OPTIONS).reduce((s, k) => s + opt(k, cfg[k]).price, 0) + (cfg.texto.trim() ? ENGRAVE_PRICE : 0);
}
function summary() {
    const parts = [`Mate ${opt('forma', cfg.forma).name.toLowerCase()}, calabaza ${opt('tono', cfg.tono).name.toLowerCase()}`];
    if (cfg.virola !== 'ninguna') parts.push(`virola de ${opt('virola', cfg.virola).name.toLowerCase()}`);
    if (cfg.cuero !== 'ninguno') parts.push(`forro de cuero ${opt('cuero', cfg.cuero).name.toLowerCase()}`);
    parts.push(`bombilla de ${opt('bombilla', cfg.bombilla).name.toLowerCase()}`);
    if (cfg.base === 'pie') parts.push('pie de alpaca');
    if (cfg.texto.trim()) parts.push(`grabado ${cfg.estilo === 'dorado' ? 'dorado' : 'pirograbado'} "${cfg.texto.trim()}"`);
    return parts.join(', ');
}
function writeHash() {
    const p = new URLSearchParams();
    for (const k of Object.keys(OPTIONS)) p.set(k, cfg[k]);
    if (cfg.texto.trim()) { p.set('texto', cfg.texto.trim()); p.set('estilo', cfg.estilo); }
    history.replaceState(null, '', '#' + p.toString());
}
function update() {
    buildMate();
    $('price').textContent = money(total());
    $('summary').textContent = summary() + '.';
    writeHash();
    if (TEST) frame();
}

document.addEventListener('click', e => {
    const c = e.target.closest('[data-k]');
    if (c) { cfg[c.dataset.k] = c.dataset.v; renderPanel(); update(); return; }
    const s = e.target.closest('[data-estilo]');
    if (s) { cfg.estilo = s.dataset.estilo; renderPanel(); update(); return; }
    const v = e.target.closest('[data-view]');
    if (v) {
        const H = PROFILES[cfg.forma].h, y = mate.position.y;
        const views = {
            frente: [[0, H * 0.6 + y, 3.8], [0, H * 0.55 + y, 0]],
            arriba: [[0.2, H + 2.2 + y, 1.2], [0, H * 0.7 + y, 0]],
            detalle: [[0.35, H * 0.95 + y, 2.5], [0, H * 0.72 + y, 0]],
        };
        flyTo(...views[v.dataset.view]);
        document.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('on', b === v));
    }
});

$('random').onclick = () => {
    for (const k of Object.keys(OPTIONS)) { const it = OPTIONS[k].items; cfg[k] = it[Math.floor(Math.random() * it.length)].id; }
    renderPanel(); update();
};

$('download').onclick = () => {
    frame();
    const src = renderer.domElement, w = src.width, h = src.height;
    const c = document.createElement('canvas'); c.width = w; c.height = h + Math.round(h * 0.14);
    const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, c.height); gr.addColorStop(0, '#f6ecdc'); gr.addColorStop(1, '#e8d6bd');
    g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(src, 0, 0);
    g.fillStyle = '#2a1a10'; g.font = `600 ${Math.round(h * 0.035)}px Georgia, serif`; g.textAlign = 'center';
    g.fillText('Mi mate · Ceibo', w / 2, h + h * 0.06);
    g.font = `${Math.round(h * 0.022)}px Arial, sans-serif`; g.fillStyle = '#6b5a4a';
    g.fillText(money(total()), w / 2, h + h * 0.105);
    const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = 'mi-mate.png'; a.click();
};

$('share').onclick = async () => {
    writeHash();
    try { await navigator.clipboard.writeText(location.href); $('share').textContent = 'Link copiado ✓'; }
    catch { $('share').textContent = 'Copiá el link de arriba'; }
    setTimeout(() => $('share').textContent = 'Compartir diseño', 1800);
};

const dlg = $('modal');
$('buy').onclick = () => {
    $('modal-sum').textContent = summary() + '.';
    $('modal-price').textContent = money(total());
    const msg = `Hola Santiago, vi el configurador 3D de mates y quiero algo así para mi tienda.`;
    $('modal-wa').href = `https://wa.me/542616298065?text=${encodeURIComponent(msg)}`;
    dlg.showModal();
};
dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('.x')) dlg.close(); });

// ---------------------------------------------------------------------------
renderPanel();
resize();
update();
if (TEST) { window.__frame = frame; frame(); } else loop();
document.fonts?.ready.then(() => { if (cfg.texto) update(); });
