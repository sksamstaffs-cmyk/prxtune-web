// PRX Tune · catálogo de vehículos en la base de datos + editor para el admin (añadir, editar, importar/exportar CSV)
(() => {
const $ = i => document.getElementById(i);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CFG = window.PRX_CONFIG || {};
if (!window.supabase || !CFG.url || /PEGAR/.test(CFG.url)) return;
const sb = window.prxClient;
const INICIAL = (window.PRX_CARS || []).map(r => r.slice());   // catálogo provisional de cars.js
const COLS = ['marca','modelo','generacion','motor','combustible','cv','nm','ecu','s1_cv','s1_nm','s1p_cv','s1p_nm','s2_cv','s2_nm','activo'];
const num = v => { const n = parseInt(String(v ?? '').replace(/[^\d]/g, ''), 10); return Number.isFinite(n) && n > 0 ? n : null; };

/* ---------- Buscador: usar el catálogo de la base de datos ---------- */
async function todos(filtroActivo) {
  let out = [], desde = 0;
  for (;;) {
    let q = sb.from('vehiculos').select('*').order('marca').order('modelo').order('generacion').order('motor').range(desde, desde + 999);
    if (filtroActivo) q = q.eq('activo', true);
    const { data, error } = await q;
    if (error || !data) break;
    out = out.concat(data); if (data.length < 1000) break; desde += 1000;
  }
  return out;
}
const aFila = v => {
  const ov = {};
  if (v.s1_cv && v.s1_nm) ov[1] = [v.s1_cv, v.s1_nm];
  if (v.s1p_cv && v.s1p_nm) ov[2] = [v.s1p_cv, v.s1p_nm];
  if (v.s2_cv && v.s2_nm) ov[3] = [v.s2_cv, v.s2_nm];
  return [v.marca, v.modelo, v.generacion || '', v.motor, v.cv, v.nm, v.combustible, v.ecu || '', Object.keys(ov).length ? ov : null];
};
async function usarCatalogoBD() {
  const rows = await todos(true);
  if (!rows.length) return;
  const CARS = window.PRX_CARS;
  CARS.length = 0; rows.filter(v => v.cv && v.nm).forEach(v => CARS.push(aFila(v)));
  window.prxSearchCars.length = 0;
  window.prxSearchCars.push(...CARS,...(window.PRX_REFERENCES || []));
  document.dispatchEvent(new Event('prx-catalog'));
  const sel = $('sMarca'); if (!sel) return;
  const marcas = [...new Set(window.prxSearchCars.map(c => c[0]))].sort((a, b) => a.localeCompare(b, 'es'));
  sel.innerHTML = '<option value="">Elige marca</option>' + marcas.map(m => `<option>${esc(m)}</option>`).join('');
  sel.value = ''; sel.dispatchEvent(new Event('change'));
  const nota = document.querySelector('#proyectos .note');
  if (nota) nota.textContent = `${CARS.length} motores PRX más referencias ASTRA de Suiza. Potencias orientativas: la cifra real depende de la reprogramación hecha para tu coche.`;
}
usarCatalogoBD();

/* ---------- Editor del catálogo (solo admin) ---------- */
const css = document.createElement('style');
css.textContent = `#catAdmin .jform{grid-template-columns:repeat(4,minmax(0,1fr))}
#catAdmin .stg{grid-column:1/-1;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;border-top:1px dashed var(--line);padding-top:8px}
#catAdmin .tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0}
#catAdmin .tools input[type=search]{max-width:280px}
@media(max-width:800px){#catAdmin .jform{grid-template-columns:repeat(2,minmax(0,1fr))}#catAdmin .stg{grid-template-columns:repeat(2,minmax(0,1fr))}}`;
document.head.appendChild(css);
const panel = $('panelOk');
if (!panel) return;
panel.insertAdjacentHTML('beforeend', `
<div class="arch" id="catAdmin" hidden><div class="panel">
  <div class="bar2"><h2>Catálogo de coches</h2><span class="note" id="caCount"></span></div>
  <form id="fCat" class="jform">
    <div><label for="caMarca">Marca</label><input id="caMarca" required maxlength="40" list="caMarcas"></div>
    <div><label for="caModelo">Modelo</label><input id="caModelo" required maxlength="60"></div>
    <div><label for="caGen">Generación</label><input id="caGen" maxlength="60" placeholder="8P (2003-2012)"></div>
    <div><label for="caMotor">Motor</label><input id="caMotor" required maxlength="80" placeholder="2.0 TDI 140 cv BKD"></div>
    <div><label for="caFuel">Combustible</label><select id="caFuel"><option value="D">Diésel</option><option value="G">Gasolina turbo</option><option value="N">Gasolina atmosférico</option></select></div>
    <div><label for="caCv">CV serie</label><input id="caCv" type="number" min="1" max="2000" required></div>
    <div><label for="caNm">Nm serie</label><input id="caNm" type="number" min="1" max="3000" required></div>
    <div><label for="caEcu">Centralita</label><input id="caEcu" maxlength="40" placeholder="EDC16U1"></div>
    <div class="stg">
      <div><label for="caS1cv">Stage 1 CV</label><input id="caS1cv" type="number" placeholder="auto"></div>
      <div><label for="caS1nm">Stage 1 Nm</label><input id="caS1nm" type="number" placeholder="auto"></div>
      <div><label for="caS1pcv">Stage 1+ CV</label><input id="caS1pcv" type="number" placeholder="auto"></div>
      <div><label for="caS1pnm">Stage 1+ Nm</label><input id="caS1pnm" type="number" placeholder="auto"></div>
      <div><label for="caS2cv">Stage 2 CV</label><input id="caS2cv" type="number" placeholder="auto"></div>
      <div><label for="caS2nm">Stage 2 Nm</label><input id="caS2nm" type="number" placeholder="auto"></div>
    </div>
    <div><label for="caActivo">Visible</label><select id="caActivo"><option value="1">Sí</option><option value="0">No</option></select></div>
    <div class="full" style="display:flex;gap:8px;align-items:end"><button class="btn" id="caBtn">Añadir coche</button><button type="button" class="btn ghost" id="caCancel" hidden>Cancelar</button>
      <span class="note">Deja los stages en blanco para usar el cálculo automático por tipo de motor.</span></div>
  </form>
  <datalist id="caMarcas"></datalist>
  <div class="tools">
    <input type="search" id="caQ" placeholder="Buscar marca, modelo, motor, ECU…">
    <button type="button" class="dl" id="caExport">Exportar CSV</button>
    <label class="dl">Importar CSV<input type="file" id="caImport" accept=".csv,.txt" hidden></label>
    <button type="button" class="dl" id="caSeed" hidden>Cargar catálogo inicial</button>
    <span class="note" id="caMsg"></span>
  </div>
  <details><summary class="note" style="cursor:pointer">Formato del CSV</summary>
    <p class="note">Primera fila con estas columnas (separadas por ; o ,): marca;modelo;generacion;motor;combustible;cv;nm;ecu;s1_cv;s1_nm;s1p_cv;s1p_nm;s2_cv;s2_nm. Combustible: D, G o N. Las columnas de stage pueden ir vacías. Si un coche ya existe (misma marca, modelo, generación y motor) se actualiza.</p>
  </details>
  <div class="scroll"><table class="stack"><thead><tr><th>Coche</th><th>Motor</th><th>Serie</th><th>Stage 1</th><th>Stage 2</th><th>ECU</th><th></th></tr></thead><tbody id="caRows"></tbody></table></div>
  <div class="tools"><button type="button" class="dl" id="caMas" hidden>Ver más</button></div>
</div></div>`);

let CAT = [], editId = null, limite = 60;
const F = { caMarca:'marca', caModelo:'modelo', caGen:'generacion', caMotor:'motor', caFuel:'combustible', caCv:'cv', caNm:'nm', caEcu:'ecu', caS1cv:'s1_cv', caS1nm:'s1_nm', caS1pcv:'s1p_cv', caS1pnm:'s1p_nm', caS2cv:'s2_cv', caS2nm:'s2_nm' };
const NUMS = ['cv','nm','s1_cv','s1_nm','s1p_cv','s1p_nm','s2_cv','s2_nm'];
const msg = t => { $('caMsg').textContent = t; };
const clave = v => [v.marca, v.modelo, v.generacion || '', v.motor].map(x => String(x || '').trim().toLowerCase()).join('|');

async function cargaCat() {
  CAT = await todos(false);
  $('caCount').textContent = `${CAT.length} motores`;
  $('caSeed').hidden = CAT.length > 0;
  $('caMarcas').innerHTML = [...new Set(CAT.map(v => v.marca))].map(m => `<option value="${esc(m)}">`).join('');
  pinta();
}
function pinta() {
  const q = $('caQ').value.toLowerCase().trim();
  const L = CAT.filter(v => !q || [v.marca, v.modelo, v.generacion, v.motor, v.ecu].join(' ').toLowerCase().includes(q));
  const st = (a, b) => a && b ? `${a} cv · ${b} Nm` : '<span class="note">auto</span>';
  $('caRows').innerHTML = L.slice(0, limite).map(v => `<tr${v.activo ? '' : ' style="opacity:.5"'}>
    <td><b>${esc(v.marca)} ${esc(v.modelo)}</b><br><span class="note">${esc(v.generacion || '')}</span></td>
    <td>${esc(v.motor)}<br><span class="note">${({D:'Diésel',G:'Gasolina turbo',N:'Atmosférico'})[v.combustible] || ''}</span></td>
    <td>${v.cv || '?'} cv · ${v.nm || '?'} Nm</td><td>${st(v.s1_cv, v.s1_nm)}</td><td>${st(v.s2_cv, v.s2_nm)}</td><td>${esc(v.ecu || '')}</td>
    <td><button class="dl" data-ce="${v.id}">Editar</button><button class="dl warn" data-cd="${v.id}">Borrar</button></td></tr>`).join('')
    || '<tr><td colspan="7" class="note">No hay coches. Pulsa «Cargar catálogo inicial» o importa un CSV.</td></tr>';
  $('caMas').hidden = L.length <= limite;
  $('caRows').querySelectorAll('[data-ce]').forEach(b => b.onclick = () => edita(CAT.find(v => v.id == b.dataset.ce)));
  $('caRows').querySelectorAll('[data-cd]').forEach(b => b.onclick = async () => {
    if (b.dataset.ok !== '1') { b.dataset.ok = '1'; b.textContent = '¿Seguro?'; setTimeout(() => { b.dataset.ok = ''; b.textContent = 'Borrar'; }, 4000); return; }
    const { error } = await sb.from('vehiculos').delete().eq('id', b.dataset.cd);
    if (error) msg('No se pudo borrar'); else { CAT = CAT.filter(v => v.id != b.dataset.cd); pinta(); usarCatalogoBD(); }
  });
}
function edita(v) {
  editId = v.id;
  for (const [id, k] of Object.entries(F)) $(id).value = v[k] ?? '';
  $('caActivo').value = v.activo ? '1' : '0';
  $('caBtn').textContent = 'Guardar cambios'; $('caCancel').hidden = false;
  $('fCat').scrollIntoView({ block: 'center' }); $('caMarca').focus();
}
function limpia() { editId = null; $('fCat').reset(); $('caBtn').textContent = 'Añadir coche'; $('caCancel').hidden = true; }
$('caCancel').onclick = limpia;
$('caQ').oninput = () => { limite = 60; pinta(); };
$('caMas').onclick = () => { limite += 120; pinta(); };
$('fCat').onsubmit = async e => {
  e.preventDefault();
  const row = { activo: $('caActivo').value === '1' };
  for (const [id, k] of Object.entries(F)) { const val = $(id).value.trim(); row[k] = NUMS.includes(k) ? num(val) : (val || (k === 'generacion' ? '' : null)); }
  $('caBtn').disabled = true;
  const { error } = editId ? await sb.from('vehiculos').update(row).eq('id', editId) : await sb.from('vehiculos').insert(row);
  $('caBtn').disabled = false;
  if (error) { msg('No se ha podido guardar: ' + error.message); return; }
  msg(editId ? 'Coche actualizado.' : 'Coche añadido.'); limpia(); await cargaCat(); usarCatalogoBD();
};

async function insertaLotes(rows) {
  // actualiza los que ya existen y crea el resto, por lotes
  const existentes = new Map(CAT.map(v => [clave(v), v.id]));
  const nuevos = [], cambios = [];
  for (const r of rows) { const id = existentes.get(clave(r)); if (id) cambios.push({ id, r }); else nuevos.push(r); }
  let hechos = 0;
  for (let i = 0; i < nuevos.length; i += 500) {
    const { error } = await sb.from('vehiculos').insert(nuevos.slice(i, i + 500));
    if (error) throw new Error(error.message);
    hechos += Math.min(500, nuevos.length - i); msg(`Importando… ${hechos}/${rows.length}`);
  }
  for (const c of cambios) {
    const { error } = await sb.from('vehiculos').update(c.r).eq('id', c.id);
    if (error) throw new Error(error.message);
    hechos++; if (hechos % 25 === 0) msg(`Importando… ${hechos}/${rows.length}`);
  }
  return { nuevos: nuevos.length, actualizados: cambios.length };
}
$('caSeed').onclick = async () => {
  const rows = INICIAL.map(c => ({ marca: c[0], modelo: c[1], generacion: c[2] || '', motor: c[3], cv: c[4], nm: c[5], combustible: c[6] || 'D', ecu: c[7] || null, activo: true }));
  $('caSeed').disabled = true;
  try { const r = await insertaLotes(rows); msg(`Catálogo inicial cargado: ${r.nuevos} motores.`); }
  catch (err) { msg('Error al cargar: ' + err.message); }
  $('caSeed').disabled = false; await cargaCat(); usarCatalogoBD();
};
function parseCSV(txt) {
  const lineas = txt.replace(/^\uFEFF/, '').split(/\r?\n/).filter(l => l.trim());
  if (lineas.length < 2) throw new Error('El CSV está vacío.');
  const sep = (lineas[0].match(/;/g) || []).length >= (lineas[0].match(/,/g) || []).length ? ';' : ',';
  const split = l => { const out = []; let cur = '', q = false; for (const ch of l) { if (ch === '"') q = !q; else if (ch === sep && !q) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out.map(s => s.trim()); };
  const cab = split(lineas[0]).map(h => h.toLowerCase().replace(/\s+/g, '_'));
  for (const c of ['marca','modelo','motor','cv','nm']) if (!cab.includes(c)) throw new Error('Falta la columna «' + c + '».');
  return lineas.slice(1).map(l => {
    const v = split(l), o = {}; cab.forEach((h, i) => o[h] = v[i]);
    const r = { activo: true };
    for (const k of COLS) if (k !== 'activo' && o[k] !== undefined) r[k] = NUMS.includes(k) ? num(o[k]) : (o[k] || null);
    r.generacion = r.generacion || '';
    r.combustible = ['D','G','N'].includes(String(r.combustible || '').toUpperCase()) ? r.combustible.toUpperCase() : 'D';
    return r;
  }).filter(r => r.marca && r.modelo && r.motor && r.cv && r.nm);
}
$('caImport').onchange = async () => {
  const f = $('caImport').files[0]; if (!f) return;
  try {
    const rows = parseCSV(await f.text());
    if (!rows.length) throw new Error('No hay filas válidas.');
    const r = await insertaLotes(rows);
    msg(`Importado: ${r.nuevos} nuevos y ${r.actualizados} actualizados.`);
  } catch (err) { msg('Error al importar: ' + err.message); }
  $('caImport').value = ''; await cargaCat(); usarCatalogoBD();
};
$('caExport').onclick = () => {
  const cab = COLS.slice(0, 14);
  const q = s => { s = String(s ?? ''); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const csv = '\uFEFF' + [cab.join(';')].concat(CAT.map(v => cab.map(k => q(v[k])).join(';'))).join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = 'catalogo-prxtune.csv'; document.body.appendChild(a); a.click(); a.remove();
};

document.addEventListener('prx-profile', event => {
  let admin = event.detail;
  $('catAdmin').hidden = !admin;
  if (admin) cargaCat();
});
})();
