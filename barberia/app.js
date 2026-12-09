// ---------- DATOS ----------
const SERVICES = [
    { id: 'corte', name: 'Corte', desc: 'Tijera o máquina, lavado y peinado', min: 30, price: 9000 },
    { id: 'corte-barba', name: 'Corte + barba', desc: 'Corte completo y perfilado con navaja', min: 60, price: 14000 },
    { id: 'barba', name: 'Barba', desc: 'Perfilado, toalla caliente y aceite', min: 30, price: 7000 },
    { id: 'degradado', name: 'Degradado', desc: 'Fade a medida con terminación a navaja', min: 30, price: 10000 },
    { id: 'nino', name: 'Corte niño', desc: 'Hasta 12 años', min: 30, price: 7000 },
];

const BARBERS = [
    { id: 'nico', name: 'Nico', role: 'Degradados y diseños', color: '#c8a15a' },
    { id: 'lucho', name: 'Lucho', role: 'Clásicos y barba', color: '#7fa38a' },
    { id: 'tomi', name: 'Tomi', role: 'Cortes modernos', color: '#b7745a' },
];

const OPEN = 10 * 60, CLOSE = 20 * 60, STEP = 30;
const DAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const DAYS_LONG = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const NAMES = ['Facundo R.', 'Joaquín M.', 'Bruno S.', 'Mateo G.', 'Tomás V.', 'Agustín P.', 'Lautaro D.', 'Franco A.', 'Gonzalo T.', 'Ramiro C.', 'Emiliano F.', 'Ignacio L.'];

const money = n => '$' + n.toLocaleString('es-AR');
const pad = n => String(n).padStart(2, '0');
const hhmm = m => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
const dkey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const svc = id => SERVICES.find(s => s.id === id);
const barber = id => BARBERS.find(b => b.id === id);
const cleanTel = t => t.replace(/\D/g, '');

// ---------- ALMACENAMIENTO ----------
const store = {
    get(k, def) { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
let bookings = store.get('navaja-bookings', []);
let blocks = store.get('navaja-blocks', []);
const save = () => { store.set('navaja-bookings', bookings); store.set('navaja-blocks', blocks); };

// Turnos de ejemplo para que la agenda se vea viva (deterministas por día)
function seeded(seed) { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
function demoBookings(key) {
    const d = parseKey(key);
    if (d.getDay() === 0) return [];
    const rnd = seeded(Number(key.replace(/-/g, '')));
    const out = [];
    BARBERS.forEach(b => {
        let t = OPEN;
        while (t < CLOSE) {
            const s = SERVICES[Math.floor(rnd() * SERVICES.length)];
            if (rnd() < 0.45 && t + s.min <= CLOSE) {
                out.push({ id: `demo-${key}-${b.id}-${t}`, demo: true, date: key, start: t, service: s.id, barber: b.id, name: NAMES[Math.floor(rnd() * NAMES.length)], tel: '', status: 'ok' });
                t += s.min;
            } else t += STEP;
        }
    });
    return out;
}
const statusOverrides = () => store.get('navaja-demo-status', {});
function dayBookings(key) {
    const ov = statusOverrides();
    const demo = demoBookings(key).map(b => ({ ...b, status: ov[b.id] || b.status })).filter(b => b.status !== 'cancelado');
    return [...demo, ...bookings.filter(b => b.date === key && b.status !== 'cancelado')];
}
function isFree(key, barberId, start, min) {
    const end = start + min;
    const busy = dayBookings(key).filter(b => b.barber === barberId);
    if (busy.some(b => start < b.start + svc(b.service).min && end > b.start)) return false;
    if (blocks.some(x => x.date === key && x.barber === barberId && start < x.start + STEP && end > x.start)) return false;
    const now = new Date();
    if (key === dkey(now) && start <= now.getHours() * 60 + now.getMinutes()) return false;
    return end <= CLOSE;
}

// ---------- NAVEGACIÓN ----------
const views = ['home', 'mis-turnos', 'panel'];
function go(v) {
    views.forEach(x => document.getElementById('view-' + x).hidden = x !== v);
    if (v === 'panel') renderPanel();
    window.scrollTo({ top: 0 });
    history.replaceState(null, '', v === 'home' ? location.pathname : '#' + v);
}
document.addEventListener('click', e => {
    const a = e.target.closest('[data-go]');
    if (a) { e.preventDefault(); go(a.dataset.go); }
});

// ---------- RESERVA ----------
const sel = { service: null, barber: null, date: null, start: null };
let step = 1;

function showStep(n) {
    step = n;
    document.querySelectorAll('.step').forEach(s => s.hidden = Number(s.dataset.step) !== n);
    document.querySelectorAll('#stepper li').forEach((li, i) => {
        li.classList.toggle('active', i + 1 === n);
        li.classList.toggle('done', i + 1 < n);
    });
    document.getElementById('stepper').hidden = n === 5;
    if (n > 1) document.getElementById('reservar').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
document.querySelectorAll('[data-back]').forEach(b => b.addEventListener('click', () => showStep(step - 1)));

function renderServices() {
    document.getElementById('services').innerHTML = SERVICES.map(s => `
        <button class="card-opt" data-svc="${s.id}">
            <span class="opt-title">${s.name}</span>
            <span class="opt-desc">${s.desc}</span>
            <span class="opt-meta"><b>${money(s.price)}</b> · ${s.min} min</span>
        </button>`).join('');
    document.getElementById('price-list').innerHTML = SERVICES.map(s => `<li><span>${s.name}</span><span>${money(s.price)}</span></li>`).join('');
}
document.getElementById('services').addEventListener('click', e => {
    const b = e.target.closest('[data-svc]'); if (!b) return;
    sel.service = b.dataset.svc; renderBarbers(); showStep(2);
});

function renderBarbers() {
    document.getElementById('barbers').innerHTML = [{ id: 'any', name: 'El primero libre', role: 'Más horarios disponibles', color: '#f3ead8' }, ...BARBERS].map(b => `
        <button class="card-opt barber" data-barber="${b.id}">
            <span class="avatar" style="--c:${b.color}">${b.id === 'any' ? '★' : b.name[0]}</span>
            <span class="opt-title">${b.name}</span>
            <span class="opt-desc">${b.role}</span>
        </button>`).join('');
}
document.getElementById('barbers').addEventListener('click', e => {
    const b = e.target.closest('[data-barber]'); if (!b) return;
    sel.barber = b.dataset.barber;
    const first = nextDays().find(d => d.getDay() !== 0);
    sel.date = dkey(first);
    renderDays(); renderSlots(); showStep(3);
});

function nextDays() { const out = []; const d = new Date(); for (let i = 0; i < 10; i++) { const x = new Date(d); x.setDate(d.getDate() + i); out.push(x); } return out; }
function renderDays() {
    document.getElementById('days').innerHTML = nextDays().map(d => {
        const k = dkey(d), closed = d.getDay() === 0;
        return `<button class="day ${k === sel.date ? 'on' : ''}" data-day="${k}" ${closed ? 'disabled' : ''}>
            <span>${DAYS[d.getDay()]}</span><b>${d.getDate()}</b>${closed ? '<small>Cerrado</small>' : ''}</button>`;
    }).join('');
}
document.getElementById('days').addEventListener('click', e => {
    const b = e.target.closest('[data-day]'); if (!b) return;
    sel.date = b.dataset.day; renderDays(); renderSlots();
});

function freeBarberFor(key, start, min) {
    const list = sel.barber === 'any' ? BARBERS : [barber(sel.barber)];
    return list.find(b => isFree(key, b.id, start, min));
}
function renderSlots() {
    const min = svc(sel.service).min;
    let html = '', count = 0;
    for (let t = OPEN; t + min <= CLOSE; t += STEP) {
        const b = freeBarberFor(sel.date, t, min);
        if (b) count++;
        html += `<button class="slot" data-start="${t}" ${b ? '' : 'disabled'}>${hhmm(t)}</button>`;
    }
    document.getElementById('slots').innerHTML = count ? html : '<p class="muted">No quedan horarios este día. Probá con otro.</p>';
}
document.getElementById('slots').addEventListener('click', e => {
    const b = e.target.closest('[data-start]'); if (!b) return;
    sel.start = Number(b.dataset.start);
    document.getElementById('summary').innerHTML = summaryHTML({ ...sel, barber: freeBarberFor(sel.date, sel.start, svc(sel.service).min).id });
    showStep(4);
    document.querySelector('#form-datos input').focus({ preventScroll: true });
});

function fmtDate(key) { const d = parseKey(key); return `${DAYS_LONG[d.getDay()]} ${d.getDate()} de ${MONTHS[d.getMonth()]}`; }
function summaryHTML(b) {
    const s = svc(b.service);
    return `<div><span>Servicio</span><b>${s.name}</b></div>
        <div><span>Barbero</span><b>${barber(b.barber).name}</b></div>
        <div><span>Cuándo</span><b>${fmtDate(b.date)}, ${hhmm(b.start)} h</b></div>
        <div><span>Precio</span><b>${money(s.price)}</b></div>`;
}

document.getElementById('form-datos').addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const min = svc(sel.service).min;
    const b = freeBarberFor(sel.date, sel.start, min);
    if (!b) { alertModal('Ese horario se acaba de ocupar. Elegí otro.'); renderSlots(); showStep(3); return; }
    const code = 'NV-' + Math.random().toString(36).slice(2, 6).toUpperCase();
    const booking = { id: code, date: sel.date, start: sel.start, service: sel.service, barber: b.id, name: f.get('nombre').trim(), tel: cleanTel(f.get('tel')), status: 'ok', created: Date.now() };
    bookings.push(booking); save();
    lastBooking = booking;
    document.getElementById('confirm-summary').innerHTML = summaryHTML(booking);
    document.getElementById('confirm-code').textContent = code;
    document.getElementById('wa-preview').innerHTML = reminderText(booking).replace(/\n/g, '<br>');
    e.target.reset();
    showStep(5);
});

function reminderText(b) {
    return `Hola ${b.name.split(' ')[0]} 👋 Te recordamos tu turno en *Navaja* mañana a las *${hhmm(b.start)} h* con ${barber(b.barber).name} (${svc(b.service).name}).\n\nSi no podés venir, cancelalo desde la web así le damos el lugar a otro. ¡Te esperamos!`;
}

let lastBooking = null;
document.getElementById('btn-new').addEventListener('click', () => { Object.keys(sel).forEach(k => sel[k] = null); showStep(1); });
document.getElementById('btn-ics').addEventListener('click', () => {
    const b = lastBooking; if (!b) return;
    const d = parseKey(b.date);
    const st = new Date(d); st.setMinutes(b.start);
    const en = new Date(st); en.setMinutes(st.getMinutes() + svc(b.service).min);
    const f = x => `${x.getFullYear()}${pad(x.getMonth() + 1)}${pad(x.getDate())}T${pad(x.getHours())}${pad(x.getMinutes())}00`;
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Navaja//Turnos//ES', 'BEGIN:VEVENT', `UID:${b.id}@navaja`, `DTSTART:${f(st)}`, `DTEND:${f(en)}`, `SUMMARY:${svc(b.service).name} en Navaja`, `DESCRIPTION:Turno con ${barber(b.barber).name}. Código ${b.id}`, 'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:Turno en Navaja', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = `turno-navaja-${b.date}.ics`; a.click();
});

// ---------- MIS TURNOS ----------
document.getElementById('form-buscar').addEventListener('submit', e => {
    e.preventDefault();
    renderMine(cleanTel(new FormData(e.target).get('tel')));
});
function renderMine(tel) {
    const today = dkey(new Date());
    const mine = bookings.filter(b => b.tel === tel && b.date >= today && b.status !== 'cancelado').sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));
    const box = document.getElementById('mis-turnos-list');
    box.dataset.tel = tel;
    box.innerHTML = mine.length ? mine.map(b => `
        <div class="mine">
            <div><b>${svc(b.service).name} con ${barber(b.barber).name}</b><span>${fmtDate(b.date)} · ${hhmm(b.start)} h · ${b.id}</span></div>
            <button class="btn btn-line sm" data-cancel="${b.id}">Cancelar</button>
        </div>`).join('') : '<p class="muted">No encontramos turnos próximos con ese número.</p>';
}
document.getElementById('mis-turnos-list').addEventListener('click', e => {
    const b = e.target.closest('[data-cancel]'); if (!b) return;
    const bk = bookings.find(x => x.id === b.dataset.cancel);
    bk.status = 'cancelado'; save();
    renderMine(document.getElementById('mis-turnos-list').dataset.tel);
});

// ---------- PANEL ----------
let panelDate = dkey(new Date());
function setStatus(id, status) {
    const real = bookings.find(b => b.id === id);
    if (real) real.status = status;
    else { const ov = statusOverrides(); ov[id] = status; store.set('navaja-demo-status', ov); }
    save();
}

function renderPanel() {
    const d = parseKey(panelDate);
    document.getElementById('panel-date').textContent = fmtDate(panelDate);
    const list = dayBookings(panelDate);
    const done = list.filter(b => b.status === 'vino');
    const noShow = list.filter(b => b.status === 'no-vino');
    const revenue = list.filter(b => b.status !== 'no-vino').reduce((s, b) => s + svc(b.service).price, 0);

    // semana (lun-sáb) de la fecha mostrada
    const monday = new Date(d); monday.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    let weekCount = 0, weekRevenue = 0;
    for (let i = 0; i < 6; i++) { const x = new Date(monday); x.setDate(monday.getDate() + i); dayBookings(dkey(x)).filter(b => b.status !== 'no-vino').forEach(b => { weekCount++; weekRevenue += svc(b.service).price; }); }
    const capacity = BARBERS.length * (CLOSE - OPEN);
    const used = list.reduce((s, b) => s + svc(b.service).min, 0);

    document.getElementById('kpis').innerHTML = `
        <div class="kpi"><span>Turnos del día</span><b>${list.length}</b><small>${done.length} atendidos · ${noShow.length} no vinieron</small></div>
        <div class="kpi"><span>Facturación estimada</span><b>${money(revenue)}</b><small>del día</small></div>
        <div class="kpi"><span>Ocupación</span><b>${d.getDay() === 0 ? '—' : Math.round(used / capacity * 100) + '%'}</b><small>de las horas disponibles</small></div>
        <div class="kpi"><span>Semana</span><b>${money(weekRevenue)}</b><small>${weekCount} turnos</small></div>`;

    const ag = document.getElementById('agenda');
    if (d.getDay() === 0) { ag.innerHTML = '<p class="closed">Domingo: cerrado.</p>'; return; }
    ag.style.setProperty('--cols', BARBERS.length);
    let html = '<div class="ag-time"></div>' + BARBERS.map(b => `<div class="ag-head"><span class="avatar sm" style="--c:${b.color}">${b.name[0]}</span>${b.name}</div>`).join('');
    const rows = (CLOSE - OPEN) / STEP;
    html += `<div class="ag-body" style="--rows:${rows}">`;
    for (let i = 0; i < rows; i++) html += `<div class="ag-hour" style="grid-row:${i + 1}">${(OPEN + i * STEP) % 60 === 0 ? hhmm(OPEN + i * STEP) : ''}</div>`;
    BARBERS.forEach((b, ci) => {
        for (let i = 0; i < rows; i++) {
            const t = OPEN + i * STEP;
            const blocked = blocks.some(x => x.date === panelDate && x.barber === b.id && x.start === t);
            html += `<button class="ag-cell ${blocked ? 'blocked' : ''}" style="grid-row:${i + 1};grid-column:${ci + 2}" data-cell="${b.id}|${t}" aria-label="${b.name} ${hhmm(t)}">${blocked ? 'Bloqueado' : ''}</button>`;
        }
        list.filter(x => x.barber === b.id).forEach(x => {
            const s = svc(x.service), r = (x.start - OPEN) / STEP + 1, span = s.min / STEP;
            html += `<button class="ag-bk st-${x.status}" style="grid-row:${r} / span ${span};grid-column:${ci + 2};--c:${b.color}" data-bk="${x.id}">
                <b>${x.name}</b><span>${hhmm(x.start)} · ${s.name}</span>${x.status === 'vino' ? '<i>✓ Vino</i>' : x.status === 'no-vino' ? '<i>No vino</i>' : ''}${x.demo ? '' : '<em>Online</em>'}</button>`;
        });
    });
    html += '</div>';
    ag.innerHTML = html;
}

document.getElementById('agenda').addEventListener('click', e => {
    const bk = e.target.closest('[data-bk]');
    if (bk) {
        const x = dayBookings(panelDate).find(b => b.id === bk.dataset.bk);
        openModal(`
            <h3>${x.name}</h3>
            <p class="muted">${svc(x.service).name} · ${hhmm(x.start)} h · ${barber(x.barber).name} · ${money(svc(x.service).price)}</p>
            ${x.tel ? `<p class="muted">WhatsApp: ${x.tel}</p>` : ''}
            <div class="modal-actions">
                <button class="btn btn-gold" data-set="vino">Vino</button>
                <button class="btn btn-line" data-set="no-vino">No vino</button>
                <button class="btn btn-line" data-set="cancelado">Cancelar turno</button>
                ${x.status !== 'ok' ? '<button class="btn btn-line" data-set="ok">Deshacer</button>' : ''}
            </div>`, act => { setStatus(x.id, act); renderPanel(); });
        return;
    }
    const cell = e.target.closest('[data-cell]');
    if (cell) {
        const [bid, t] = cell.dataset.cell.split('|'); const start = Number(t);
        const i = blocks.findIndex(x => x.date === panelDate && x.barber === bid && x.start === start);
        if (i >= 0) blocks.splice(i, 1); else blocks.push({ date: panelDate, barber: bid, start });
        save(); renderPanel();
    }
});

function shiftDay(n) { const d = parseKey(panelDate); d.setDate(d.getDate() + n); panelDate = dkey(d); renderPanel(); }
document.getElementById('prev-day').onclick = () => shiftDay(-1);
document.getElementById('next-day').onclick = () => shiftDay(1);
document.getElementById('today').onclick = () => { panelDate = dkey(new Date()); renderPanel(); };

document.getElementById('btn-reminders').onclick = () => {
    const t = new Date(); t.setDate(t.getDate() + 1);
    const list = dayBookings(dkey(t)).sort((a, b) => a.start - b.start);
    openModal(`
        <h3>Recordatorios para mañana</h3>
        <p class="muted">${list.length} turnos. Cada botón abre WhatsApp con el mensaje listo.</p>
        <div class="rem-list">${list.map(b => `
            <div class="rem"><div><b>${hhmm(b.start)} · ${b.name}</b><span>${svc(b.service).name} con ${barber(b.barber).name}</span></div>
            ${b.tel ? `<a class="btn btn-gold sm" target="_blank" rel="noopener" href="https://wa.me/549${b.tel.replace(/^0|^549|^54/, '')}?text=${encodeURIComponent(reminderText(b))}">Enviar</a>` : '<span class="muted small">Cliente de mostrador</span>'}</div>`).join('') || '<p class="muted">No hay turnos mañana.</p>'}
        </div>`);
};

// ---------- MODAL ----------
const modal = document.getElementById('modal');
function openModal(html, onAction) {
    document.getElementById('modal-body').innerHTML = `<button class="x" aria-label="Cerrar">×</button>${html}`;
    modal.showModal();
    modal.onclick = e => {
        if (e.target === modal || e.target.closest('.x')) { modal.close(); return; }
        const a = e.target.closest('[data-set]');
        if (a && onAction) { onAction(a.dataset.set); modal.close(); }
    };
}
function alertModal(msg) { openModal(`<p>${msg}</p>`); }

// ---------- INICIO ----------
renderServices();
const initial = location.hash.slice(1);
go(views.includes(initial) ? initial : 'home');
