/* Kijani Cafe Manager
   Data lives in the browser (localStorage) for now.
   When the backend is ready, replace API.load / API.save with fetch() calls. */
const KEY = 'kijani_cafe_v2';
const API = {
  load() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } },
  save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
};

const seed = () => ({
  next: 1,
  day: { open: false, openedAt: null, cash: 0 },
  waiters: ['Amina', 'Brian', 'Cate'],
  cooks: ['Chef Juma', 'Wanjiru'],
  stock: [
    { id: 'pot', name: 'Potatoes', unit: 'kg', qty: 40, min: 10 },
    { id: 'oil', name: 'Cooking oil', unit: 'L', qty: 20, min: 5 },
    { id: 'flour', name: 'Wheat flour', unit: 'kg', qty: 25, min: 8 },
    { id: 'soda', name: 'Soda bottles', unit: 'pcs', qty: 120, min: 50 },
    { id: 'milk', name: 'Milk', unit: 'L', qty: 15, min: 5 },
    { id: 'sugar', name: 'Sugar', unit: 'kg', qty: 10, min: 3 },
    { id: 'icecream', name: 'Ice cream', unit: 'pcs', qty: 30, min: 10 },
    { id: 'pop5', name: 'Ice pops (5)', unit: 'pcs', qty: 50, min: 20 },
    { id: 'pop10', name: 'Ice pops (10)', unit: 'pcs', qty: 50, min: 20 },
    { id: 'pop20', name: 'Ice pops (20)', unit: 'pcs', qty: 50, min: 20 },
    { id: 'kernels', name: 'Popcorn kernels', unit: 'kg', qty: 5, min: 1 },
    { id: 'sausage', name: 'Sausages', unit: 'pcs', qty: 40, min: 15 },
    { id: 'smokie', name: 'Smokies', unit: 'pcs', qty: 40, min: 15 },
    { id: 'chicken', name: 'Chicken portions', unit: 'pcs', qty: 20, min: 6 },
    { id: 'milkp', name: 'Milk packets', unit: 'pcs', qty: 30, min: 10 },
    { id: 'cup', name: 'Cups', unit: 'pcs', qty: 50, min: 15 },
    { id: 'yog40', name: 'Yogurt (40)', unit: 'pcs', qty: 30, min: 10 },
    { id: 'yog50', name: 'Yogurt (50)', unit: 'pcs', qty: 30, min: 10 },
    { id: 'yog100', name: 'Yogurt (100)', unit: 'pcs', qty: 30, min: 10 }
  ],
  // recipe = bill of quantities: what one serving uses from the store
  menu: [
    { id: 'chips', name: 'Chips', price: 150, recipe: { pot: 0.3, oil: 0.05 } },
    { id: 'chapati', name: 'Chapati', price: 30, recipe: { flour: 0.1, oil: 0.02 } },
    { id: 'tea', name: 'Tea', price: 50, recipe: { milk: 0.2, sugar: 0.02 } },
    { id: 'soda', name: 'Soda', price: 70, recipe: { soda: 1 } },
    { id: 'icecream', name: 'Ice cream', price: 40, recipe: { icecream: 1 } },
    { id: 'pop5', name: 'Ice pop', price: 5, recipe: { pop5: 1 } },
    { id: 'pop10', name: 'Ice pop', price: 10, recipe: { pop10: 1 } },
    { id: 'pop20', name: 'Ice pop', price: 20, recipe: { pop20: 1 } },
    { id: 'popcorn', name: 'Popcorn', price: 60, recipe: { kernels: 0.05, oil: 0.01 } },
    { id: 'sausage', name: 'Sausage', price: 30, recipe: { sausage: 1 } },
    { id: 'smokie', name: 'Smokie', price: 40, recipe: { smokie: 1 } },
    { id: 'chicken', name: 'Chicken', price: 200, recipe: { chicken: 1, oil: 0.05 } },
    { id: 'milkp', name: 'Milk', price: 80, recipe: { milkp: 1 } },
    { id: 'cup', name: 'Cup', price: 60, recipe: { cup: 1 } },
    { id: 'yog40', name: 'Yogurt', price: 40, recipe: { yog40: 1 } },
    { id: 'yog50', name: 'Yogurt', price: 50, recipe: { yog50: 1 } },
    { id: 'yog100', name: 'Yogurt', price: 100, recipe: { yog100: 1 } }
  ],
  orders: [], expenses: [], records: []
});

let S = API.load() || seed(), page = 'dash', cart = [], openRec = null, filt = { on: '', from: '', to: '', q: '' };
const isoDay = d => { const x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
const longDate = iso => new Date(iso + 'T00:00').toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
const $ = s => document.querySelector(s);
const save = () => API.save(S);
const money = n => 'KSh ' + Math.round(n).toLocaleString();
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => Number(v) || 0;
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2400); };
const low = () => S.stock.filter(x => x.qty <= x.min);
const sales = () => S.orders.reduce((a, o) => a + o.total, 0);
const spent = () => S.expenses.reduce((a, e) => a + e.amt, 0);
const stockOf = id => S.stock.find(x => x.id === id);
const locked = () => `<div class="card empty">The day is not open yet.<br><br><button class="btn" onclick="go('day')">Open the day</button></div>`;

const titles = { dash: 'Dashboard', day: 'Open / close day', orders: 'New order', kitchen: 'Kitchen', stock: 'Store & restock', expenses: 'Expenses', records: 'Records' };

const pages = {
  dash() {
    const lows = low();
    const byW = {}, byC = {};
    S.orders.forEach(o => { byW[o.waiter] = (byW[o.waiter] || 0) + o.total; if (o.cook) byC[o.cook] = (byC[o.cook] || 0) + 1; });
    const rank = (obj, fmt) => Object.entries(obj).sort((a, b) => b[1] - a[1]).map(([k, v], i) => `<tr><td>${i + 1}. ${esc(k)}</td><td>${fmt(v)}</td></tr>`).join('') || '<tr><td class="empty" colspan="2">No activity yet</td></tr>';
    return `<div class="stats">
      <div class="stat"><span>Sales today</span><b>${money(sales())}</b></div>
      <div class="stat"><span>Expenses today</span><b>${money(spent())}</b></div>
      <div class="stat ${sales() - spent() < 0 ? 'bad' : ''}"><span>Profit so far</span><b>${money(sales() - spent())}</b></div>
      <div class="stat ${lows.length ? 'warn' : ''}"><span>Low stock items</span><b>${lows.length}</b></div></div>
      <div class="cols">
      <div class="card"><h3>Stock alerts</h3>${lows.length ? `<table>${lows.map(x => `<tr><td>${esc(x.name)}</td><td>${x.qty} ${x.unit} left</td><td><span class="tag ${x.qty <= 0 ? 'out' : 'low'}">${x.qty <= 0 ? 'Finished' : 'Restock'}</span></td></tr>`).join('')}</table>` : '<p class="empty">All stock is above its alert level.</p>'}</div>
      <div class="card"><h3>Waiters by sales</h3><table>${rank(byW, money)}</table></div>
      <div class="card"><h3>Cooks by orders prepared</h3><table>${rank(byC, v => v + ' orders')}</table></div></div>`;
  },

  day() {
    if (!S.day.open) return `<div class="card" style="max-width:420px"><h3>Start of day</h3><p>Count the cash in the till and enter it to begin.</p>
      <label>Opening cash (KSh)</label><input id="cash" type="number" min="0" value="0"><button class="btn" onclick="openDay()">Open the day</button></div>`;
    const exp = S.day.cash + sales() - spent();
    return `<div class="stats"><div class="stat"><span>Opened</span><b style="font-size:18px">${new Date(S.day.openedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</b></div>
      <div class="stat"><span>Opening cash</span><b>${money(S.day.cash)}</b></div>
      <div class="stat"><span>Sales</span><b>${money(sales())}</b></div>
      <div class="stat"><span>Expenses</span><b>${money(spent())}</b></div></div>
      <div class="card" style="max-width:460px"><h3>End of day</h3>
      <p>Cash that should be in the till: <b>${money(exp)}</b></p>
      <label>Cash actually counted (KSh)</label><input id="counted" type="number" inputmode="decimal" min="0">
      <div id="err" class="err"></div>
      <button class="btn red" onclick="closeDay()">Close the day</button></div>`;
  },

  orders() {
    if (!S.day.open) return locked();
    const total = cart.reduce((a, c) => a + c.price * c.qty, 0);
    return `<div class="grid2"><div class="menu">${S.menu.map(m => `<button class="tile" onclick="add('${m.id}')"><b>${m.name}</b><span>${money(m.price)}</span></button>`).join('')}</div>
      <div class="card"><h3>Current order</h3>
      ${cart.length ? cart.map(c => `<div class="row"><span>${c.qty} × ${c.name}</span><span><button class="btn alt sm" onclick="chg('${c.id}',-1)">−</button> <button class="btn alt sm" onclick="chg('${c.id}',1)">+</button></span></div>`).join('') : '<p class="empty">Tap an item to add it.</p>'}
      <p class="row"><b>Total</b><b>${money(total)}</b></p>
      <label>Waiter</label><select id="waiter">${S.waiters.map(w => `<option>${esc(w)}</option>`).join('')}</select>
      <button class="btn" onclick="sendOrder()">Send to kitchen</button></div></div>`;
  },

  kitchen() {
    if (!S.day.open) return locked();
    const col = (st, title, btn) => {
      const list = S.orders.filter(o => o.status === st);
      return `<div><h3>${title} (${list.length})</h3>${list.map(o => `<div class="ticket"><div class="row"><h3>Order #${o.id}</h3><small>${o.waiter}</small></div>
        ${o.lines.map(l => `<div>${l.qty} × ${l.name}</div>`).join('')}
        ${o.ticket ? `<small>Taken from store: ${o.ticket.map(t => `${t.qty} ${t.unit} ${t.name}`).join(', ')}. Cook: ${esc(o.cook)}</small><br>` : ''}
        ${st === 'pending' ? `<label>Assign cook</label><select id="cook${o.id}">${S.cooks.map(c => `<option>${esc(c)}</option>`).join('')}</select>` : ''}
        ${btn ? `<button class="btn" onclick="${btn[1]}(${o.id})">${btn[0]}</button>` : ''}</div>`).join('') || '<p class="empty">Nothing here.</p>'}</div>`;
    };
    return `<div class="cols">${col('pending', 'Pending', ['Start and issue ticket', 'startOrder'])}${col('preparing', 'Preparing', ['Mark served', 'serveOrder'])}${col('served', 'Served today')}</div>`;
  },

  stock() {
    return `<div class="grid2"><div class="card wrap"><table><tr><th>Item</th><th>In store</th><th>Alert at</th><th></th></tr>
      ${S.stock.map(x => `<tr><td>${esc(x.name)}</td><td>${+x.qty.toFixed(2)} ${x.unit}</td><td>${x.min} ${x.unit}</td><td><span class="tag ${x.qty <= 0 ? 'out' : x.qty <= x.min ? 'low' : ''}">${x.qty <= 0 ? 'Finished' : x.qty <= x.min ? 'Low' : 'OK'}</span></td></tr>`).join('')}</table></div>
      <div class="card"><h3>Restock</h3><label>Item</label><select id="rs">${S.stock.map(x => `<option value="${x.id}">${esc(x.name)} (${x.unit})</option>`).join('')}</select>
      <label>Quantity bought</label><input id="rq" type="number" min="0" step="any">
      <label>Total cost (KSh)</label><input id="rc" type="number" min="0">
      <button class="btn" onclick="restock()">Add to store</button></div></div>`;
  },

  expenses() {
    return `<div class="grid2"><div class="card wrap"><table><tr><th>Time</th><th>What for</th><th>Amount</th></tr>
      ${S.expenses.map(e => `<tr><td>${e.time}</td><td>${esc(e.what)}</td><td>${money(e.amt)}</td></tr>`).join('') || '<tr><td colspan="3" class="empty">No expenses recorded today.</td></tr>'}</table></div>
      <div class="card"><h3>Add expense</h3><label>What was it for?</label><input id="ew" placeholder="e.g. Charcoal, transport">
      <label>Amount (KSh)</label><input id="ea" type="number" min="0"><button class="btn" onclick="addExpense()">Save expense</button></div></div>`;
  },

  records() {
    if (openRec !== null) return recDetail(S.records[openRec]);
    return `<div class="card"><h3>Find a day</h3>
      <div class="cols" style="gap:12px"><div><label>Go to a date</label><input type="date" id="ro" value="${filt.on}" onchange="recFilter()"></div>
      <div><label>From</label><input type="date" id="rf" value="${filt.from}" onchange="recFilter()"></div>
      <div><label>To</label><input type="date" id="rt" value="${filt.to}" onchange="recFilter()"></div>
      <div><label>Search a waiter, cook, item or expense</label><input id="rs2" value="${esc(filt.q)}" oninput="recFilter()" placeholder="e.g. Amina, chips, charcoal"></div></div>
      <div class="qbtns"><button class="btn alt sm" onclick="setRange('7')">Last 7 days</button><button class="btn alt sm" onclick="setRange('month')">This month</button><button class="btn alt sm" onclick="setRange('year')">This year</button><button class="btn alt sm" onclick="setRange('all')">Show all</button></div></div>
      <div id="recres">${recList()}</div>
      <p><button class="btn alt sm" onclick="loadSample()">Load sample history</button> <button class="btn alt sm" onclick="resetAll()">Reset demo data</button></p>`;
  }
};

/* ---- records: search and past days ---- */
function recMatch(r) {
  if (filt.on && r.iso !== filt.on) return false;
  if (filt.from && r.iso < filt.from) return false;
  if (filt.to && r.iso > filt.to) return false;
  if (filt.q) {
    const hay = [...(r.orders || []).flatMap(o => [o.waiter, o.cook || '', ...o.lines.map(l => l.name)]), ...(r.expenses || []).map(e => e.what)].join(' ').toLowerCase();
    if (!hay.includes(filt.q.toLowerCase())) return false;
  }
  return true;
}
function recList() {
  const rows = S.records.map((r, i) => [r, i]).filter(([r]) => recMatch(r)).sort((a, b) => (b[0].iso || '') > (a[0].iso || '') ? 1 : -1);
  const ts = rows.reduce((a, [r]) => a + r.sales, 0), te = rows.reduce((a, [r]) => a + r.spent, 0);
  return `<div class="stats"><div class="stat"><span>Days found</span><b>${rows.length}</b></div><div class="stat"><span>Total sales</span><b>${money(ts)}</b></div>
    <div class="stat"><span>Total expenses</span><b>${money(te)}</b></div><div class="stat ${ts - te < 0 ? 'bad' : ''}"><span>Profit</span><b>${money(ts - te)}</b></div></div>
    <div class="card wrap"><table><tr><th>Date</th><th>Orders</th><th>Sales</th><th>Expenses</th><th>Profit</th><th>Cash check</th><th></th></tr>
    ${rows.map(([r, i]) => `<tr><td>${r.iso ? longDate(r.iso) : r.date}</td><td>${r.orders ? r.orders.length : r.ordersCount || '-'}</td><td>${money(r.sales)}</td><td>${money(r.spent)}</td><td>${money(r.sales - r.spent)}</td><td>${r.diff === 0 ? 'Balanced' : (r.diff > 0 ? '+' : '') + money(r.diff)}</td><td><button class="btn sm" onclick="viewRec(${i})">Open</button></td></tr>`).join('') || '<tr><td colspan="7" class="empty">No days match. Close a day to create a record, or change the filters.</td></tr>'}</table></div>`;
}
function recFilter() {
  filt = { on: $('#ro').value, from: $('#rf').value, to: $('#rt').value, q: $('#rs2').value.trim() };
  $('#recres').innerHTML = recList();
}
function setRange(k) {
  const n = new Date(), t = isoDay(n);
  filt = { on: '', from: '', to: '', q: filt.q };
  if (k === '7') { filt.from = isoDay(new Date(n.getTime() - 6 * 864e5)); filt.to = t; }
  if (k === 'month') { filt.from = t.slice(0, 8) + '01'; filt.to = t; }
  if (k === 'year') { filt.from = t.slice(0, 5) + '01-01'; filt.to = t; }
  render();
}
function viewRec(i) { openRec = i; render(); }
function recDetail(r) {
  const items = {}, waiters = {}, cooks = {};
  (r.orders || []).forEach(o => {
    o.lines.forEach(l => { const k = l.name + ' @ ' + money(l.price); items[k] = items[k] || { q: 0, t: 0 }; items[k].q += l.qty; items[k].t += l.qty * l.price; });
    waiters[o.waiter] = (waiters[o.waiter] || 0) + o.total; if (o.cook) cooks[o.cook] = (cooks[o.cook] || 0) + 1;
  });
  const list = (obj, f) => Object.entries(obj).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<tr><td>${esc(k)}</td><td>${f(v)}</td></tr>`).join('') || '<tr><td class="empty">None</td></tr>';
  return `<p><button class="btn alt" onclick="go('records')">Back to all days</button></p>
    <h2 style="margin-bottom:12px">${r.iso ? longDate(r.iso) : r.date}</h2>
    <div class="stats"><div class="stat"><span>Opening cash</span><b>${money(r.cash || 0)}</b></div><div class="stat"><span>Sales</span><b>${money(r.sales)}</b></div>
    <div class="stat"><span>Expenses</span><b>${money(r.spent)}</b></div><div class="stat"><span>Profit</span><b>${money(r.sales - r.spent)}</b></div>
    <div class="stat ${r.diff ? 'warn' : ''}"><span>Counted cash</span><b>${r.counted === undefined ? '-' : money(r.counted)}</b></div></div>
    <div class="cols"><div class="card wrap"><h3>Items sold</h3><table><tr><th>Item</th><th>Qty</th><th>Amount</th></tr>${Object.entries(items).map(([k, v]) => `<tr><td>${esc(k)}</td><td>${v.q}</td><td>${money(v.t)}</td></tr>`).join('') || '<tr><td colspan="3" class="empty">No details saved</td></tr>'}</table></div>
    <div class="card wrap"><h3>Expenses</h3><table>${(r.expenses || []).map(e => `<tr><td>${e.time}</td><td>${esc(e.what)}</td><td>${money(e.amt)}</td></tr>`).join('') || '<tr><td class="empty">None</td></tr>'}</table></div>
    <div class="card wrap"><h3>Waiters by sales</h3><table>${list(waiters, money)}</table></div>
    <div class="card wrap"><h3>Cooks by orders</h3><table>${list(cooks, v => v + ' orders')}</table></div></div>
    <div class="card wrap"><h3>All orders</h3><table><tr><th>#</th><th>Time</th><th>Waiter</th><th>Cook</th><th>Items</th><th>Total</th></tr>
    ${(r.orders || []).map(o => `<tr><td>${o.id}</td><td>${o.time || ''}</td><td>${esc(o.waiter)}</td><td>${esc(o.cook || '-')}</td><td>${o.lines.map(l => l.qty + '× ' + esc(l.name)).join(', ')}</td><td>${money(o.total)}</td></tr>`).join('') || '<tr><td colspan="6" class="empty">No details saved</td></tr>'}</table></div>`;
}
function loadSample() {
  const used = new Set(S.records.map(r => r.iso));
  for (let n = 0, made = 0; made < 40 && n < 600; n++) {
    const d = new Date(Date.now() - (1 + Math.floor(Math.random() * 500)) * 864e5), iso = isoDay(d);
    if (used.has(iso)) continue; used.add(iso); made++;
    const orders = Array.from({ length: 5 + Math.floor(Math.random() * 12) }, (_, k) => {
      const m = S.menu[Math.floor(Math.random() * S.menu.length)], q = 1 + Math.floor(Math.random() * 3);
      return { id: k + 1, time: (8 + Math.floor(k / 2)) + ':' + String(Math.floor(Math.random() * 60)).padStart(2, '0'), waiter: S.waiters[k % S.waiters.length], cook: S.cooks[k % S.cooks.length], status: 'served', lines: [{ id: m.id, name: m.name, price: m.price, qty: q }], total: m.price * q };
    });
    const expenses = [{ time: '09:00', what: 'Charcoal', amt: 100 + Math.floor(Math.random() * 300) }, { time: '12:30', what: 'Transport', amt: 50 + Math.floor(Math.random() * 150) }];
    const sl = orders.reduce((a, o) => a + o.total, 0), sp = expenses.reduce((a, e) => a + e.amt, 0);
    S.records.push({ iso, date: d.toLocaleDateString(), cash: 500, counted: 500 + sl - sp, sales: sl, spent: sp, orders, expenses, diff: 0 });
  }
  save(); toast('Sample days added'); render();
}

function render() {
  $('#title').textContent = titles[page];
  $('#view').innerHTML = pages[page]();
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.p === page));
  const p = $('#daypill'); p.className = 'pill' + (S.day.open ? ' open' : '');
  p.textContent = S.day.open ? 'Day is open' : 'Day is closed';
  const n = low().length; $('#alerts').textContent = n ? n + ' low stock' : '';
  $('#side').classList.remove('open');
}
function go(p) { page = p; openRec = null; render(); }

/* ---- actions ---- */
function openDay() { S.day = { open: true, openedAt: Date.now(), cash: num($('#cash').value) }; save(); toast('Day opened'); go('orders'); }

function closeDay() {
  const c = $('#counted').value;
  if (c === '') { $('#err').textContent = 'Enter the cash you counted before closing the day.'; $('#counted').focus(); return; }
  if (S.orders.some(o => o.status !== 'served') && !confirm('Some orders are not served yet. Close anyway?')) return;
  const exp = S.day.cash + sales() - spent();
  S.records.push({ iso: isoDay(S.day.openedAt), date: new Date(S.day.openedAt).toLocaleDateString(), cash: S.day.cash, counted: num(c), sales: sales(), spent: spent(), orders: S.orders, expenses: S.expenses, diff: num(c) - exp });
  S.day = { open: false, openedAt: null, cash: 0 }; S.orders = []; S.expenses = []; cart = [];
  save(); toast('Day closed and saved to records'); go('records');
}

function add(id) { const m = S.menu.find(x => x.id === id), c = cart.find(x => x.id === id); c ? c.qty++ : cart.push({ id, name: m.name, price: m.price, qty: 1 }); render(); }
function chg(id, d) { const c = cart.find(x => x.id === id); c.qty += d; if (c.qty <= 0) cart = cart.filter(x => x.id !== id); render(); }

function sendOrder() {
  if (!cart.length) return toast('Add at least one item');
  S.orders.push({ id: S.next++, waiter: $('#waiter').value, lines: cart, total: cart.reduce((a, c) => a + c.price * c.qty, 0), status: 'pending', cook: null, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
  cart = []; save(); toast('Order sent to the kitchen'); render();
}

function startOrder(id) {
  const o = S.orders.find(x => x.id === id), need = {};
  o.lines.forEach(l => { const m = S.menu.find(x => x.id === l.id); for (const k in m.recipe) need[k] = (need[k] || 0) + m.recipe[k] * l.qty; });
  const short = Object.keys(need).find(k => stockOf(k).qty < need[k]);
  if (short) return toast('Not enough ' + stockOf(short).name + ' in the store');
  o.ticket = Object.keys(need).map(k => { const s = stockOf(k); s.qty -= need[k]; return { name: s.name, unit: s.unit, qty: +need[k].toFixed(2) }; });
  o.cook = $('#cook' + id).value; o.status = 'preparing';
  save(); toast('Ticket issued. Stock deducted'); render();
}
function serveOrder(id) { S.orders.find(x => x.id === id).status = 'served'; save(); render(); }

function restock() {
  const q = num($('#rq').value), c = num($('#rc').value), s = stockOf($('#rs').value);
  if (q <= 0) return toast('Enter the quantity bought');
  s.qty += q;
  if (c > 0) S.expenses.push({ time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), what: 'Restock: ' + s.name, amt: c });
  save(); toast(s.name + ' restocked'); render();
}

function addExpense() {
  const w = $('#ew').value.trim(), a = num($('#ea').value);
  if (!w || a <= 0) return toast('Enter what it was for and the amount');
  S.expenses.push({ time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), what: w, amt: a });
  save(); toast('Expense saved'); render();
}

function resetAll() { if (confirm('Erase everything and start fresh?')) { S = seed(); cart = []; save(); go('dash'); } }

$('#nav').addEventListener('click', e => { if (e.target.dataset.p) go(e.target.dataset.p); });
$('#menuBtn').addEventListener('click', () => $('#side').classList.toggle('open'));
render();
