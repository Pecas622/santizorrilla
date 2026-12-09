// ---------- CATÁLOGO ----------
const PRODUCTS = [
    { id: 'huila', cat: 'cafe', name: 'Colombia Huila', note: 'Panela, naranja, cacao', detail: 'Lavado · Tueste medio · 250 g', price: 18500, stock: 14, color: '#b5532f', grind: true },
    { id: 'yirga', cat: 'cafe', name: 'Etiopía Yirgacheffe', note: 'Jazmín, durazno, té negro', detail: 'Lavado · Tueste claro · 250 g', price: 22000, stock: 4, color: '#c9933a', grind: true },
    { id: 'cerrado', cat: 'cafe', name: 'Brasil Cerrado', note: 'Maní, chocolate con leche', detail: 'Natural · Tueste medio · 250 g', price: 15500, stock: 22, color: '#6b4a32', grind: true },
    { id: 'blend', cat: 'cafe', name: 'Blend de la casa', note: 'Caramelo, nuez, cuerpo alto', detail: 'Para espresso y moka · 500 g', price: 26000, stock: 9, color: '#233d2f', grind: true },
    { id: 'prensa', cat: 'cafetera', name: 'Prensa francesa', note: 'Vidrio y acero, 600 ml', detail: 'Para 3 tazas', price: 32000, stock: 6, color: '#8a8f88', shape: 'prensa' },
    { id: 'moka', cat: 'cafetera', name: 'Cafetera moka', note: 'Aluminio, 6 tazas', detail: 'Apta gas y vitrocerámica', price: 38000, stock: 3, color: '#a7a9a5', shape: 'moka' },
    { id: 'molinillo', cat: 'accesorio', name: 'Molinillo manual', note: 'Muelas cerámicas regulables', detail: 'De espresso a prensa francesa', price: 45000, stock: 5, color: '#5d4636', shape: 'molinillo' },
    { id: 'taza', cat: 'accesorio', name: 'Taza de cerámica', note: 'Hecha a mano en Mendoza', detail: '250 ml', price: 9500, stock: 18, color: '#d9cbb3', shape: 'taza' },
];
const CATS = [['todo', 'Todo'], ['cafe', 'Café'], ['cafetera', 'Cafeteras'], ['accesorio', 'Accesorios']];
const GRINDS = ['En grano', 'Molido para espresso', 'Molido para moka', 'Molido para filtro', 'Molido para prensa'];
const SHIP = [
    { id: 'retiro', name: 'Retiro en el tostadero', desc: 'Listo en 24 h hábiles', price: 0 },
    { id: 'gran-mza', name: 'Envío en Gran Mendoza', desc: 'Llega en 24 a 48 h', price: 3500, free: 60000 },
    { id: 'provincia', name: 'Envío al resto de la provincia', desc: 'Llega en 3 a 5 días', price: 7900 },
];
const STATUS = ['pagado', 'preparando', 'enviado', 'entregado'];
const STATUS_LABEL = { pagado: 'Pagado', preparando: 'Preparando', enviado: 'En camino', entregado: 'Entregado' };

const money = n => '$' + n.toLocaleString('es-AR');
const prod = id => PRODUCTS.find(p => p.id === id);

// ---------- ESTADO ----------
const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
function seedOrders() {
    const now = Date.now(), h = 3600e3;
    return [
        { id: 'M-1042', name: 'Carla Funes', tel: '2615550101', ship: 'gran-mza', items: [{ id: 'huila', qty: 2, grind: 'Molido para moka' }, { id: 'taza', qty: 2 }], status: 'pagado', at: now - 2 * h },
        { id: 'M-1041', name: 'Diego Saravia', tel: '2615550102', ship: 'retiro', items: [{ id: 'blend', qty: 1, grind: 'En grano' }], status: 'preparando', at: now - 5 * h },
        { id: 'M-1040', name: 'Lucía Ortega', tel: '2615550103', ship: 'provincia', items: [{ id: 'molinillo', qty: 1 }, { id: 'yirga', qty: 1, grind: 'En grano' }], status: 'enviado', at: now - 26 * h },
        { id: 'M-1039', name: 'Pablo Gil', tel: '2615550104', ship: 'gran-mza', items: [{ id: 'cerrado', qty: 3, grind: 'Molido para filtro' }], status: 'entregado', at: now - 50 * h },
        { id: 'M-1038', name: 'Sofía Quiroga', tel: '2615550105', ship: 'gran-mza', items: [{ id: 'moka', qty: 1 }, { id: 'blend', qty: 1, grind: 'Molido para moka' }], status: 'entregado', at: now - 74 * h },
    ].map(o => ({ ...o, total: orderTotal(o.items, o.ship) }));
}
let stock = store.get('molienda-stock', Object.fromEntries(PRODUCTS.map(p => [p.id, p.stock])));
let orders = store.get('molienda-orders', null) || seedOrders();
let cart = store.get('molienda-cart', []);
const save = () => { store.set('molienda-stock', stock); store.set('molienda-orders', orders); store.set('molienda-cart', cart); };

function subtotal(items) { return items.reduce((s, i) => s + prod(i.id).price * i.qty, 0); }
function shipCost(shipId, sub) { const s = SHIP.find(x => x.id === shipId); return s.free && sub >= s.free ? 0 : s.price; }
function orderTotal(items, shipId) { const sub = subtotal(items); return sub + shipCost(shipId, sub); }

// ---------- ILUSTRACIONES ----------
function art(p, big) {
    const c = p.color;
    if (p.cat === 'cafe') return `
        <svg viewBox="0 0 200 220" class="art">
            <path d="M52 40h96l14 160a10 10 0 0 1-10 11H48a10 10 0 0 1-10-11Z" fill="${c}"/>
            <path d="M52 40h96l-4-18H56Z" fill="${c}" opacity=".75"/>
            <rect x="60" y="92" width="80" height="78" rx="6" fill="#f4efe6"/>
            <text x="100" y="118" text-anchor="middle" font-family="Instrument Serif, serif" font-size="17" fill="#1f1a15">${p.name.split(' ')[0]}</text>
            <text x="100" y="136" text-anchor="middle" font-family="Manrope, sans-serif" font-size="8.5" fill="#6a6157" letter-spacing="1.2">${(p.name.split(' ')[1] || 'CASA').toUpperCase()}</text>
            <ellipse cx="100" cy="153" rx="7" ry="10" fill="${c}" transform="rotate(30 100 153)"/>
            <path d="M96 146c5 4 3 10 8 14" stroke="#f4efe6" stroke-width="1.6" fill="none"/>
            <path d="M52 40h96" stroke="#000" stroke-opacity=".15" stroke-width="3"/>
        </svg>`;
    const shapes = {
        prensa: `<rect x="70" y="60" width="60" height="120" rx="8" fill="#dfe7ea" opacity=".7" stroke="${c}" stroke-width="4"/><rect x="66" y="50" width="68" height="12" rx="4" fill="${c}"/><rect x="97" y="26" width="6" height="26" fill="${c}"/><circle cx="100" cy="24" r="7" fill="#1f1a15"/><rect x="74" y="120" width="52" height="56" rx="4" fill="#6b4a32"/><path d="M130 80h14a6 6 0 0 1 6 6v54a6 6 0 0 1-6 6h-14" stroke="${c}" stroke-width="6" fill="none"/><rect x="66" y="178" width="68" height="8" rx="3" fill="${c}"/>`,
        moka: `<path d="M64 196h72l-10-64H74Z" fill="${c}"/><path d="M72 128h56l8-60H64Z" fill="${c}" opacity=".85"/><rect x="62" y="124" width="76" height="10" fill="#7f817d"/><path d="M84 68l-6-16h44l-6 16" fill="#7f817d"/><circle cx="100" cy="48" r="6" fill="#1f1a15"/><path d="M136 80h10l6 30-10 6" stroke="#1f1a15" stroke-width="7" fill="none" stroke-linejoin="round"/><path d="M64 70l-12-8" stroke="${c}" stroke-width="6"/>`,
        molinillo: `<rect x="72" y="86" width="56" height="108" rx="8" fill="${c}"/><rect x="72" y="104" width="56" height="8" fill="#3c2c21"/><rect x="72" y="166" width="56" height="8" fill="#3c2c21"/><rect x="80" y="70" width="40" height="18" rx="4" fill="#8a8f88"/><path d="M100 70V50h44" stroke="#8a8f88" stroke-width="6" fill="none"/><circle cx="148" cy="50" r="10" fill="#1f1a15"/>`,
        taza: `<path d="M56 96h88l-8 80a12 12 0 0 1-12 10H76a12 12 0 0 1-12-10Z" fill="${c}"/><path d="M142 110h10a14 14 0 0 1 0 28h-14" stroke="${c}" stroke-width="9" fill="none"/><ellipse cx="100" cy="96" rx="44" ry="8" fill="#6b4a32"/><path d="M84 80c-6-10 6-14 0-26M104 82c-6-10 6-14 0-26" stroke="#b9ab95" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="100" cy="196" rx="60" ry="6" fill="#000" opacity=".08"/>`,
    };
    return `<svg viewBox="0 0 200 220" class="art">${shapes[p.shape]}</svg>`;
}

// ---------- NAVEGACIÓN ----------
const VIEWS = ['shop', 'checkout', 'ok', 'panel'];
function go(v) {
    VIEWS.forEach(x => document.getElementById('view-' + x).hidden = x !== v);
    closeCart();
    if (v === 'checkout') renderCheckout();
    if (v === 'panel') renderPanel();
    window.scrollTo({ top: 0 });
    history.replaceState(null, '', v === 'panel' ? '#panel' : location.pathname);
}
document.addEventListener('click', e => {
    const a = e.target.closest('[data-go]');
    if (a) { e.preventDefault(); go(a.dataset.go); }
});

// ---------- TIENDA ----------
let filter = 'todo';
function renderFilters() {
    document.getElementById('filters').innerHTML = CATS.map(([k, l]) => `<button class="${k === filter ? 'on' : ''}" data-f="${k}">${l}</button>`).join('');
}
document.getElementById('filters').addEventListener('click', e => {
    const b = e.target.closest('[data-f]'); if (!b) return;
    filter = b.dataset.f; renderFilters(); renderGrid();
});
function renderGrid() {
    document.getElementById('grid').innerHTML = PRODUCTS.filter(p => filter === 'todo' || p.cat === filter).map(p => {
        const s = stock[p.id];
        return `<article class="product">
            <button class="p-img" data-open="${p.id}" style="--bg:${p.color}1f" aria-label="Ver ${p.name}">${art(p)}
                ${s === 0 ? '<span class="tag out">Sin stock</span>' : s <= 5 ? `<span class="tag">Quedan ${s}</span>` : ''}</button>
            <div class="p-info">
                <h3>${p.name}</h3>
                <p>${p.note}</p>
                <div class="p-row"><b>${money(p.price)}</b>
                <button class="btn btn-dark sm" data-open="${p.id}" ${s === 0 ? 'disabled' : ''}>${s === 0 ? 'Agotado' : 'Agregar'}</button></div>
            </div>
        </article>`;
    }).join('');
}
document.getElementById('grid').addEventListener('click', e => {
    const b = e.target.closest('[data-open]'); if (b) openProduct(b.dataset.open);
});

function openProduct(id) {
    const p = prod(id), s = stock[id];
    openModal(`
        <div class="pd">
            <div class="pd-img" style="--bg:${p.color}22">${art(p)}</div>
            <div class="pd-info">
                <p class="eyebrow">${CATS.find(c => c[0] === p.cat)[1]}</p>
                <h3>${p.name}</h3>
                <p class="muted">${p.note}</p>
                <p class="muted small">${p.detail}</p>
                <p class="pd-price">${money(p.price)}</p>
                ${p.grind ? `<label class="field">Molienda<select id="pd-grind">${GRINDS.map(g => `<option>${g}</option>`).join('')}</select></label>` : ''}
                <div class="qty-row">
                    <div class="qty"><button data-q="-1">−</button><span id="pd-qty">1</span><button data-q="1">+</button></div>
                    <button class="btn btn-dark" id="pd-add" ${s === 0 ? 'disabled' : ''}>Agregar al carrito</button>
                </div>
                <p class="muted small">${s === 0 ? 'Sin stock por ahora.' : `${s} disponibles`}</p>
            </div>
        </div>`);
    let q = 1;
    const mb = document.getElementById('modal-body');
    mb.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { q = Math.max(1, Math.min(s - inCart(id), q + Number(b.dataset.q))); document.getElementById('pd-qty').textContent = q; });
    document.getElementById('pd-add').onclick = () => {
        if (inCart(id) + q > s) { toast('No hay más stock de este producto'); return; }
        const grind = p.grind ? document.getElementById('pd-grind').value : undefined;
        const ex = cart.find(i => i.id === id && i.grind === grind);
        ex ? ex.qty += q : cart.push({ id, qty: q, grind });
        save(); renderCart(); modal.close(); openCart();
    };
}
const inCart = id => cart.filter(i => i.id === id).reduce((s, i) => s + i.qty, 0);

// ---------- CARRITO ----------
const drawer = document.getElementById('drawer'), scrim = document.getElementById('scrim');
function openCart() { drawer.classList.add('on'); scrim.classList.add('on'); drawer.setAttribute('aria-hidden', 'false'); }
function closeCart() { drawer.classList.remove('on'); scrim.classList.remove('on'); drawer.setAttribute('aria-hidden', 'true'); }
document.getElementById('open-cart').onclick = openCart;
document.getElementById('close-cart').onclick = closeCart;
scrim.onclick = closeCart;

function renderCart() {
    document.getElementById('cart-count').textContent = cart.reduce((s, i) => s + i.qty, 0);
    const box = document.getElementById('cart-items'), foot = document.getElementById('cart-foot');
    if (!cart.length) { box.innerHTML = '<p class="empty">Tu carrito está vacío.</p>'; foot.innerHTML = ''; return; }
    box.innerHTML = cart.map((i, idx) => { const p = prod(i.id); return `
        <div class="ci">
            <div class="ci-img" style="--bg:${p.color}22">${art(p)}</div>
            <div class="ci-info"><b>${p.name}</b>${i.grind ? `<span>${i.grind}</span>` : ''}
                <div class="qty sm"><button data-ci="${idx}" data-d="-1">−</button><span>${i.qty}</span><button data-ci="${idx}" data-d="1">+</button></div></div>
            <div class="ci-price">${money(p.price * i.qty)}<button class="rm" data-rm="${idx}">Quitar</button></div>
        </div>`; }).join('');
    const sub = subtotal(cart);
    const falta = 60000 - sub;
    foot.innerHTML = `
        ${falta > 0 ? `<div class="free-bar"><span>Te faltan <b>${money(falta)}</b> para envío gratis en Gran Mendoza</span><i style="width:${Math.min(100, sub / 600)}%"></i></div>` : '<div class="free-bar ok"><span>Tenés envío gratis en Gran Mendoza</span><i style="width:100%"></i></div>'}
        <div class="sum-row"><span>Subtotal</span><b>${money(sub)}</b></div>
        <button class="btn btn-dark big" data-go="checkout">Ir a pagar</button>`;
}
document.getElementById('cart-items').addEventListener('click', e => {
    const q = e.target.closest('[data-ci]'), r = e.target.closest('[data-rm]');
    if (q) {
        const it = cart[q.dataset.ci], d = Number(q.dataset.d);
        if (d > 0 && inCart(it.id) >= stock[it.id]) { toast('No hay más stock'); return; }
        it.qty += d; if (it.qty <= 0) cart.splice(q.dataset.ci, 1);
    }
    if (r) cart.splice(r.dataset.rm, 1);
    save(); renderCart();
});

// ---------- CHECKOUT ----------
let shipSel = 'gran-mza';
function renderCheckout() {
    if (!cart.length) { go('shop'); return; }
    const sub = subtotal(cart);
    document.getElementById('ship-opts').innerHTML = SHIP.map(s => {
        const cost = shipCost(s.id, sub);
        return `<label class="ship ${s.id === shipSel ? 'on' : ''}"><input type="radio" name="ship" value="${s.id}" ${s.id === shipSel ? 'checked' : ''}>
            <span><b>${s.name}</b><small>${s.desc}</small></span><em>${cost ? money(cost) : 'Gratis'}</em></label>`;
    }).join('');
    document.getElementById('addr-wrap').hidden = shipSel === 'retiro';
    document.querySelector('[name=direccion]').required = shipSel !== 'retiro';
    const ship = shipCost(shipSel, sub);
    document.getElementById('order-box').innerHTML = `
        <h2>Tu pedido</h2>
        ${cart.map(i => { const p = prod(i.id); return `<div class="ob-item"><div class="ci-img" style="--bg:${p.color}22">${art(p)}<i>${i.qty}</i></div><div><b>${p.name}</b>${i.grind ? `<span>${i.grind}</span>` : ''}</div><b>${money(p.price * i.qty)}</b></div>`; }).join('')}
        <div class="sum-row"><span>Subtotal</span><span>${money(sub)}</span></div>
        <div class="sum-row"><span>Envío</span><span>${ship ? money(ship) : 'Gratis'}</span></div>
        <div class="sum-row total"><span>Total</span><b>${money(sub + ship)}</b></div>`;
    document.getElementById('pay-btn').textContent = `Pagar ${money(sub + ship)} con Mercado Pago`;
}
document.getElementById('ship-opts').addEventListener('change', e => { shipSel = e.target.value; renderCheckout(); });

document.getElementById('form-checkout').addEventListener('submit', e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const total = orderTotal(cart, shipSel);
    openModal(`
        <div class="sim">
            <p class="sim-tag">Simulación de pago · modo demo</p>
            <h3>${money(total)}</h3>
            <p class="muted">En la tienda real, acá se abre el checkout de Mercado Pago y el pedido se confirma solo cuando el pago se acredita. En esta demo elegís el resultado:</p>
            <div class="sim-actions">
                <button class="btn btn-dark" data-sim="ok">Simular pago aprobado</button>
                <button class="btn btn-line" data-sim="fail">Simular pago rechazado</button>
            </div>
        </div>`, res => {
        if (res === 'fail') { toast('Pago rechazado. Probá con otro medio de pago.'); return; }
        const id = 'M-' + (1043 + orders.filter(o => !o.seed).length + Math.floor(Math.random() * 9));
        const order = { id, name: f.nombre.trim(), tel: f.tel.replace(/\D/g, ''), email: f.email, address: f.direccion, ship: shipSel, items: cart.map(i => ({ ...i })), total, status: 'pagado', at: Date.now(), web: true };
        order.items.forEach(i => stock[i.id] = Math.max(0, stock[i.id] - i.qty));
        orders.unshift(order); cart = []; save(); renderCart(); renderGrid();
        showOk(order);
    });
});

function showOk(o) {
    go('ok');
    document.getElementById('ok-name').textContent = o.name.split(' ')[0];
    document.getElementById('ok-id').textContent = o.id;
    document.getElementById('ok-track').innerHTML = STATUS.map((s, i) => `<li class="${i <= STATUS.indexOf(o.status) ? 'done' : ''}">${STATUS_LABEL[s]}</li>`).join('');
    document.getElementById('ok-summary').innerHTML = o.items.map(i => `<div class="sum-row"><span>${i.qty} × ${prod(i.id).name}${i.grind ? ` · ${i.grind}` : ''}</span><span>${money(prod(i.id).price * i.qty)}</span></div>`).join('') + `<div class="sum-row total"><span>Total pagado</span><b>${money(o.total)}</b></div>`;
}

// ---------- PANEL ----------
let tab = 'activos';
function renderPanel() {
    const today = new Date().toDateString();
    const todays = orders.filter(o => new Date(o.at).toDateString() === today);
    const pending = orders.filter(o => o.status === 'pagado' || o.status === 'preparando');
    const week = orders.filter(o => Date.now() - o.at < 7 * 864e5);
    const low = PRODUCTS.filter(p => stock[p.id] <= 5);
    document.getElementById('kpis').innerHTML = `
        <div class="kpi"><span>Ventas de hoy</span><b>${money(todays.reduce((s, o) => s + o.total, 0))}</b><small>${todays.length} pedidos</small></div>
        <div class="kpi"><span>Para preparar</span><b>${pending.length}</b><small>pedidos pagados sin enviar</small></div>
        <div class="kpi"><span>Últimos 7 días</span><b>${money(week.reduce((s, o) => s + o.total, 0))}</b><small>ticket promedio ${money(Math.round(week.reduce((s, o) => s + o.total, 0) / Math.max(1, week.length)))}</small></div>
        <div class="kpi ${low.length ? 'warn' : ''}"><span>Stock bajo</span><b>${low.length}</b><small>${low.length ? low.map(p => p.name.split(' ')[0]).join(', ') : 'todo en orden'}</small></div>`;

    document.getElementById('order-tabs').innerHTML = [['activos', 'Activos'], ['todos', 'Todos']].map(([k, l]) => `<button class="${k === tab ? 'on' : ''}" data-tab="${k}">${l}</button>`).join('');
    const list = tab === 'activos' ? orders.filter(o => o.status !== 'entregado') : orders;
    document.getElementById('orders').innerHTML = list.map(o => {
        const next = STATUS[STATUS.indexOf(o.status) + 1];
        const ship = SHIP.find(s => s.id === o.ship);
        return `<div class="ord">
            <div class="ord-top"><b>${o.id}</b>${o.web ? '<em>Nuevo</em>' : ''}<span class="st st-${o.status}">${STATUS_LABEL[o.status]}</span></div>
            <p>${o.name} · ${ship.name}${o.address ? ` · ${o.address}` : ''}</p>
            <p class="muted small">${o.items.map(i => `${i.qty}× ${prod(i.id).name}${i.grind ? ` (${i.grind.replace('Molido para ', '')})` : ''}`).join(' · ')}</p>
            <div class="ord-bot"><b>${money(o.total)}</b><span class="muted small">${ago(o.at)}</span>
                ${next ? `<button class="btn btn-dark sm" data-adv="${o.id}">${next === 'preparando' ? 'Empezar a preparar' : next === 'enviado' ? (o.ship === 'retiro' ? 'Listo para retirar' : 'Marcar enviado') : 'Marcar entregado'}</button>` : ''}
                ${o.tel ? `<a class="btn btn-line sm" target="_blank" rel="noopener" href="https://wa.me/549${o.tel}?text=${encodeURIComponent(`Hola ${o.name.split(' ')[0]}! Tu pedido ${o.id} de Molienda está: ${STATUS_LABEL[o.status].toLowerCase()}.`)}">Avisar</a>` : ''}
            </div></div>`;
    }).join('') || '<p class="muted">No hay pedidos activos.</p>';

    document.getElementById('stock').innerHTML = PRODUCTS.map(p => {
        const s = stock[p.id], pct = Math.min(100, s / 25 * 100);
        return `<div class="stk ${s <= 5 ? 'low' : ''}">
            <div class="ci-img" style="--bg:${p.color}22">${art(p)}</div>
            <div class="stk-info"><b>${p.name}</b><div class="bar"><i style="width:${pct}%"></i></div></div>
            <div class="stk-n"><b>${s}</b><button class="btn btn-line sm" data-restock="${p.id}">+10</button></div>
        </div>`;
    }).join('');
}
function ago(t) { const m = Math.round((Date.now() - t) / 6e4); return m < 60 ? `hace ${Math.max(1, m)} min` : m < 1440 ? `hace ${Math.round(m / 60)} h` : `hace ${Math.round(m / 1440)} d`; }
document.getElementById('view-panel').addEventListener('click', e => {
    const t = e.target.closest('[data-tab]'), a = e.target.closest('[data-adv]'), r = e.target.closest('[data-restock]');
    if (t) tab = t.dataset.tab;
    if (a) { const o = orders.find(x => x.id === a.dataset.adv); o.status = STATUS[STATUS.indexOf(o.status) + 1]; }
    if (r) { stock[r.dataset.restock] += 10; renderGrid(); }
    if (t || a || r) { save(); renderPanel(); }
});
document.getElementById('reset-demo').onclick = () => {
    ['molienda-stock', 'molienda-orders', 'molienda-cart'].forEach(k => { try { localStorage.removeItem(k); } catch {} });
    stock = Object.fromEntries(PRODUCTS.map(p => [p.id, p.stock])); orders = seedOrders(); cart = [];
    renderGrid(); renderCart(); renderPanel(); toast('Demo reiniciada');
};

// ---------- MODAL / TOAST ----------
const modal = document.getElementById('modal');
function openModal(html, onAction) {
    document.getElementById('modal-body').innerHTML = `<button class="x" aria-label="Cerrar">×</button>${html}`;
    modal.showModal();
    modal.onclick = e => {
        if (e.target === modal || e.target.closest('.x')) { modal.close(); return; }
        const s = e.target.closest('[data-sim]');
        if (s && onAction) { modal.close(); onAction(s.dataset.sim); }
    };
}
function toast(msg) {
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.classList.add('on'), 10);
    setTimeout(() => { t.classList.remove('on'); setTimeout(() => t.remove(), 300); }, 2600);
}

// ---------- INICIO ----------
document.getElementById('hero-art').innerHTML = ['huila', 'yirga', 'blend'].map(id => `<div style="--bg:${prod(id).color}22">${art(prod(id))}</div>`).join('');
renderFilters(); renderGrid(); renderCart();
go(location.hash === '#panel' ? 'panel' : 'shop');
