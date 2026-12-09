// ---------- EJEMPLOS (resultados escritos de antemano para el modo demo) ----------
const EXAMPLES = [
    {
        id: 'mate',
        svg: `<svg viewBox="0 0 200 200"><rect width="200" height="200" fill="#e9dfcf"/><ellipse cx="100" cy="170" rx="56" ry="9" fill="#000" opacity=".12"/><path d="M58 92c0-10 18-16 42-16s42 6 42 16c4 40-8 74-42 76-34-2-46-36-42-76Z" fill="#7a4b2a"/><path d="M58 92c0-10 18-16 42-16s42 6 42 16" fill="none" stroke="#c9a46a" stroke-width="7"/><ellipse cx="100" cy="88" rx="38" ry="9" fill="#5b7a3a"/><path d="M118 88 150 22" stroke="#bfc3c7" stroke-width="6" stroke-linecap="round"/><circle cx="150" cy="22" r="6" fill="#bfc3c7"/><path d="M70 120c10 6 50 6 60 0" stroke="#c9a46a" stroke-width="4" fill="none"/></svg>`,
        data: {
            titulo: 'Mate de calabaza con virola y bombilla de metal',
            categoria: 'Mates y accesorios',
            descripcion_corta: 'Mate de calabaza clásico con virola en la boca y bombilla incluida, listo para curar y usar todos los días.',
            descripcion: 'Un mate de calabaza de los de siempre, con virola metálica en la boca que le da terminación y lo protege de golpes, y un detalle tallado alrededor del cuerpo.\n\nViene con bombilla de metal. Se cura en pocos días y con el uso toma el sabor de tu yerba. Ideal para el que toma todos los días o para regalar.',
            caracteristicas: ['Calabaza natural', 'Virola metálica en la boca', 'Detalle tallado en el cuerpo', 'Incluye bombilla de metal', 'Boca ancha, fácil de cebar'],
            etiquetas: ['mate', 'mate de calabaza', 'mate con virola', 'mate con bombilla', 'mate tradicional', 'regalo', 'mate artesanal'],
            instagram: 'El mate de todos los días, como tiene que ser 🧉 Calabaza con virola en la boca y bombilla incluida. Escribinos y te lo mandamos 📦\n\n#mate #matero #mateargentino #regalo #hechoamano',
        },
    },
    {
        id: 'vela',
        svg: `<svg viewBox="0 0 200 200"><rect width="200" height="200" fill="#efe9e3"/><ellipse cx="100" cy="172" rx="52" ry="8" fill="#000" opacity=".1"/><rect x="58" y="70" width="84" height="100" rx="12" fill="#e6c7a8" opacity=".55" stroke="#c9a283" stroke-width="3"/><rect x="62" y="96" width="76" height="70" rx="8" fill="#f6efe6"/><rect x="74" y="112" width="52" height="28" rx="4" fill="#fff" stroke="#d8cfc4"/><text x="100" y="125" font-size="9" text-anchor="middle" font-family="Georgia" fill="#5b4a3c">lavanda</text><text x="100" y="135" font-size="5.5" text-anchor="middle" font-family="Arial" fill="#8a7b6d" letter-spacing="1">SOJA · 200 G</text><path d="M100 96v-12" stroke="#333" stroke-width="2"/><path d="M100 84c-6-8 0-16 0-22 0 6 6 14 0 22Z" fill="#f2b33d"/><rect x="58" y="62" width="84" height="12" rx="5" fill="#b9a08a"/></svg>`,
        data: {
            titulo: 'Vela de soja aroma lavanda en frasco de vidrio',
            categoria: 'Deco y aromas',
            descripcion_corta: 'Vela de cera de soja con aroma a lavanda, en frasco de vidrio con tapa. Para relajar cualquier ambiente.',
            descripcion: 'Vela de cera de soja con aroma a lavanda, presentada en un frasco de vidrio con tapa y etiqueta. La cera de soja se consume de forma pareja y el frasco se puede reutilizar cuando termina.\n\nQueda linda en la mesa de luz, el baño o el escritorio, y es un regalo fácil que siempre queda bien.',
            caracteristicas: ['Cera de soja', 'Aroma lavanda', 'Frasco de vidrio con tapa', 'Mecha de algodón', 'Presentación de 200 g'],
            etiquetas: ['vela de soja', 'vela aromática', 'lavanda', 'vela en frasco', 'deco', 'regalo', 'aromas para el hogar', 'velas artesanales'],
            instagram: 'Prendela, apagá la tele y respirá 🕯️ Vela de soja aroma lavanda, en frasco de vidrio reutilizable. Ideal para regalar (o regalarte) 💜\n\n#velasdesoja #velasaromaticas #deco #lavanda #regalos',
        },
    },
    {
        id: 'mochila',
        svg: `<svg viewBox="0 0 200 200"><rect width="200" height="200" fill="#dfe6e2"/><ellipse cx="100" cy="178" rx="56" ry="8" fill="#000" opacity=".12"/><path d="M78 40c0-14 44-14 44 0v8" stroke="#2f3b35" stroke-width="7" fill="none"/><rect x="54" y="46" width="92" height="128" rx="26" fill="#3f6b55"/><path d="M54 92c30 10 62 10 92 0" stroke="#2f5243" stroke-width="3" fill="none"/><rect x="70" y="112" width="60" height="46" rx="12" fill="#355c49" stroke="#2f5243" stroke-width="3"/><path d="M76 120h48" stroke="#c9b27a" stroke-width="3" stroke-dasharray="4 3"/><rect x="94" y="104" width="12" height="16" rx="3" fill="#c9b27a"/><path d="M54 70h92" stroke="#2f5243" stroke-width="3"/></svg>`,
        data: {
            titulo: 'Mochila urbana verde con bolsillo frontal',
            categoria: 'Mochilas y bolsos',
            descripcion_corta: 'Mochila urbana en verde, con bolsillo frontal con cierre y manija superior. Para el día a día.',
            descripcion: 'Mochila de diseño simple en verde, con compartimento principal amplio, bolsillo frontal con cierre para lo que necesitás a mano y manija superior para llevarla en la mano.\n\nSirve para la facu, el trabajo o una escapada de fin de semana. Combina con todo.',
            caracteristicas: ['Compartimento principal amplio', 'Bolsillo frontal con cierre', 'Manija superior reforzada', 'Bordes redondeados', 'Color verde'],
            etiquetas: ['mochila', 'mochila urbana', 'mochila verde', 'mochila para facu', 'mochila trabajo', 'bolso', 'accesorios'],
            instagram: 'La que va a todos lados con vos 🎒 Mochila urbana verde con bolsillo frontal y manija. Simple, cómoda y lista para el día a día ✨\n\n#mochila #mochilaurbana #estilourbano #accesorios #facu',
        },
    },
];

// ---------- ESTADO ----------
const $ = id => document.getElementById(id);
let current = null;          // { src, base64, mediaType, exampleId }
let demoMode = false;
let catalog = load();

function load() { try { return JSON.parse(localStorage.getItem('ficha-catalog')) || []; } catch { return []; } }
function persist() { try { localStorage.setItem('ficha-catalog', JSON.stringify(catalog)); } catch {} }

// ---------- EJEMPLOS ----------
$('examples').innerHTML = EXAMPLES.map(e => `<button class="ex" data-ex="${e.id}" aria-label="Ejemplo ${e.id}">${e.svg}</button>`).join('');
$('examples').addEventListener('click', e => {
    const b = e.target.closest('[data-ex]'); if (!b) return;
    const ex = EXAMPLES.find(x => x.id === b.dataset.ex);
    const src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(ex.svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
    setImage({ src, exampleId: ex.id });
    document.querySelectorAll('.ex').forEach(x => x.classList.toggle('on', x === b));
});

// ---------- SUBIDA ----------
const drop = $('drop');
$('file').addEventListener('change', e => e.target.files[0] && readFile(e.target.files[0]));
['dragover', 'dragenter'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', e => e.dataTransfer.files[0] && readFile(e.dataTransfer.files[0]));

function readFile(file) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { showError('Subí una foto en JPG, PNG o WebP.'); return; }
    const img = new Image();
    img.onload = () => {
        // Achicamos a 1024 px para que viaje liviana
        const scale = Math.min(1, 1024 / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        const src = c.toDataURL('image/jpeg', 0.85);
        setImage({ src, base64: src.split(',')[1], mediaType: 'image/jpeg' });
        document.querySelectorAll('.ex').forEach(x => x.classList.remove('on'));
        URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(file);
}

function setImage(obj) {
    current = obj;
    $('preview').src = obj.src; $('preview').hidden = false; $('drop-empty').hidden = true;
    $('go').disabled = false;
}

// ---------- GENERAR ----------
$('go').addEventListener('click', generate);
async function generate() {
    if (!current) return;
    $('go').disabled = true;
    $('result').innerHTML = `<div class="loading"><div class="scan"><img src="${current.src}" alt=""><i></i></div><p>Mirando la foto y escribiendo la ficha…</p></div>`;

    let data = null, note = '';
    if (current.exampleId) {
        await wait(1400);
        data = EXAMPLES.find(x => x.id === current.exampleId).data;
        note = 'Resultado de ejemplo';
    } else {
        try {
            const r = await fetch('/api/generar', {
                method: 'POST', headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ image: current.base64, mediaType: current.mediaType, contexto: $('contexto').value.trim() }),
            });
            const json = await r.json().catch(() => ({}));
            if (r.ok) data = json;
            else if (json.demo || r.status === 404) { setDemo(); showError('Esta demo todavía no tiene la IA conectada, así que no puede leer tus fotos. Probá con uno de los ejemplos para ver cómo queda la ficha.'); }
            else showError(json.error || 'No se pudo generar la ficha. Probá de nuevo.');
        } catch {
            setDemo(); showError('No hay conexión con la IA en esta demo. Probá con uno de los ejemplos.');
        }
    }
    $('go').disabled = false;
    if (data) renderResult(data, note);
}
const wait = ms => new Promise(r => setTimeout(r, ms));

function setDemo() {
    demoMode = true;
    $('demo-bar').innerHTML = 'Modo demo · La IA no está conectada: los ejemplos muestran resultados escritos de antemano · Hecha por <a href="https://santizorrilla.vercel.app" target="_blank" rel="noopener">Santiago Zorrilla</a>';
}

function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

function renderResult(d, note) {
    const item = { ...d, img: current.src, at: Date.now() };
    $('result').innerHTML = `
        <div class="res">
            ${note ? `<span class="res-note">${note}</span>` : ''}
            <p class="res-cat">${esc(d.categoria)}</p>
            <h2 class="res-title">${esc(d.titulo)}</h2>
            <p class="res-short">${esc(d.descripcion_corta)}</p>
            ${block('Descripción', `<div class="res-desc">${esc(d.descripcion).replace(/\n\n/g, '</p><p>').replace(/^/, '<p>')}</p></div>`, d.descripcion)}
            ${block('Características', `<ul>${d.caracteristicas.map(c => `<li>${esc(c)}</li>`).join('')}</ul>`, d.caracteristicas.map(c => '• ' + c).join('\n'))}
            ${block('Etiquetas', `<div class="chips">${d.etiquetas.map(t => `<span>${esc(t)}</span>`).join('')}</div>`, d.etiquetas.join(', '))}
            ${block('Posteo para Instagram', `<div class="ig">${esc(d.instagram).replace(/\n/g, '<br>')}</div>`, d.instagram)}
            <div class="res-actions">
                <button class="btn" id="add-cat">Agregar al catálogo</button>
                <button class="btn-line" id="copy-all">Copiar todo</button>
            </div>
        </div>`;
    $('add-cat').onclick = () => {
        catalog.unshift(item); persist(); renderCatalog();
        $('add-cat').textContent = 'Agregado ✓'; $('add-cat').disabled = true;
    };
    $('copy-all').onclick = e => copy(`${d.titulo}\n\n${d.descripcion_corta}\n\n${d.descripcion}\n\nCaracterísticas:\n${d.caracteristicas.map(c => '• ' + c).join('\n')}\n\nEtiquetas: ${d.etiquetas.join(', ')}`, e.target);
}
function block(label, html, raw) {
    const id = 'b' + Math.random().toString(36).slice(2, 8);
    setTimeout(() => { const b = document.getElementById(id); if (b) b.onclick = () => copy(raw, b); });
    return `<div class="blk"><div class="blk-head"><span>${label}</span><button class="copy" id="${id}">Copiar</button></div>${html}</div>`;
}
async function copy(text, btn) {
    try { await navigator.clipboard.writeText(text); } catch {}
    const t = btn.textContent; btn.textContent = 'Copiado ✓'; setTimeout(() => btn.textContent = t, 1400);
}
function showError(msg) { $('result').innerHTML = `<div class="err"><p>${msg}</p></div>`; }

// ---------- CATÁLOGO ----------
function renderCatalog() {
    $('catalog-wrap').hidden = !catalog.length;
    $('cat-count').textContent = catalog.length ? `(${catalog.length})` : '';
    $('catalog').innerHTML = catalog.map((c, i) => `
        <article class="ci">
            <img src="${c.img}" alt="">
            <div><p class="res-cat">${esc(c.categoria)}</p><b>${esc(c.titulo)}</b><p>${esc(c.descripcion_corta)}</p></div>
            <button class="rm" data-rm="${i}" aria-label="Quitar">×</button>
        </article>`).join('');
}
$('catalog').addEventListener('click', e => {
    const b = e.target.closest('[data-rm]'); if (!b) return;
    catalog.splice(Number(b.dataset.rm), 1); persist(); renderCatalog();
});
$('clear').onclick = () => { catalog = []; persist(); renderCatalog(); };
$('export').onclick = () => {
    const q = v => `"${String(v).replace(/"/g, '""')}"`;
    const rows = [['Nombre', 'Categoría', 'Descripción corta', 'Descripción', 'Características', 'Etiquetas']]
        .concat(catalog.map(c => [c.titulo, c.categoria, c.descripcion_corta, c.descripcion, c.caracteristicas.join(' | '), c.etiquetas.join(', ')]));
    const csv = '﻿' + rows.map(r => r.map(q).join(',')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'catalogo.csv'; a.click();
};

renderCatalog();
