// PRX Tune · lógica de la web (buscador público + área de miembros con Supabase)
{
const $ = i => document.getElementById(i);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast = t => { const e = $('toast'); e.textContent = t; e.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => e.style.display = 'none', 3500); };
const ymd = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const hhmm = t => String(t || '').slice(0, 5);

/* =================== BUSCADOR PÚBLICO =================== */
const CARS = window.prxSearchCars = [...window.PRX_CARS,...(window.PRX_REFERENCES || [])];
// factores [cv, Nm] por combustible: D diésel, G gasolina turbo, N atmosférico. null = consultar
const F = {D:[[1,1],[1.24,1.25],[1.30,1.32],[1.45,1.42],null], G:[[1,1],[1.20,1.22],[1.27,1.30],[1.40,1.40],null], N:[[1,1],[1.05,1.05],[1.08,1.08],null,null]};
const STAGES = [['Serie','Original de fábrica'],['Stage 1','Coche de serie'],['Stage 1+','Escape y admisión mejorados'],['Stage 2','Turbo mejorado'],['Stage 3','Preparación a medida: consúltanos']];
const OPTS = ['Multimapa','Launch control','Rolling anti-lag','Hardcut a elegir'];
let stageSel=1, car=null;
window.prxChoose = row => { car=row; stageSel=1; render(); };
function render() {
  const r = $('result');
  window.prxChosen = car ? car.slice(0,4).join(' ') : '';
  if (!car) {r.replaceChildren();return;}
  if (car.length===7) {
    const [brand,version,from,to,cv,cc,fuel]=car;
    const period=to ? from+'–'+to : 'Desde '+from+' (fin sin indicar)';
    window.prxChosen=brand+' '+version+' '+cv+' CV · '+period;
    r.innerHTML=`<div class="rhead"><b>${esc(brand+' '+version)}</b></div>
      <p>${esc(period)} · ${esc(window.prxFuel(fuel))}${cc?' · '+cc+' cm³':''}</p>
      <div class="factory"><div>Potencia de ficha<b>${cv} CV</b></div></div>
      <p class="note">España · BOE, anexo I de la Orden HAC/1501/2025. El periodo corresponde a la comercialización. Confirma la versión y la compatibilidad con PRX.</p>`;
    return;
  }
  if (car.length === 11) {
    const [brand,model,type,motor,cv,nm,fuel,ref,year,kw,cc] = car;
    r.innerHTML = `<div class="rhead"><b>${esc(brand+' '+model)}</b><span>${esc(type)}</span></div>
      <p>${esc(motor)} · ${window.prxFuel(fuel)} · ${cc} cm³</p>
      <div class="factory"><div>Potencia de serie<b>${cv} CV</b>${kw} kW</div><div>Par de serie<b>${nm} Nm</b></div></div>
      <p class="note">Homologación suiza ASTRA ${esc(ref)} (${year}). ${['C','F'].includes(fuel)?'Valores del motor térmico. La potencia combinada puede ser distinta.':'Potencia convertida a CV y redondeada.'} La versión española puede variar.</p>
      <p>Consulta con PRX qué Stage admite tu motor y la ganancia prevista.</p>`;
    return;
  }
  const [, , , motor, cv, nm, fuel, ecu] = car; const s = STAGES[stageSel]; const ov = car[8] && car[8][stageSel]; const f = ov ? [ov[0] / cv, ov[1] / nm] : (F[fuel] || F.D)[stageSel];
  const hp = f ? Math.round(cv * f[0]) : 0, tq = f ? Math.round(nm * f[1]) : 0, maxH = cv * 1.5, maxT = nm * 1.5;
  const bar = (l, v, u, max, up, g) => `<div class="bar"><div class="lbl"><span>${l}${g ? ` <span class="gain">+${g} ${u}</span>` : ''}</span><b>${v} ${u}</b></div><div class="track"><div class="fill${up ? ' up' : ''}" style="width:${v / max * 100}%"></div></div></div>`;
  r.innerHTML = `<div class="rhead"><b>${esc(car[0] + ' ' + car[1])}</b><span>${esc(motor)}${ecu ? ' · ' + esc(ecu) : ''}</span></div>
  ${f && !ov ? '<p class="note">Estimación genérica por combustible. Confirma los valores de este motor con PRX antes de reservar.</p>' : ''}
  <div class="tabs">${STAGES.slice(1).map((x, i) => `<button data-s="${i + 1}" aria-pressed="${i + 1 === stageSel}">${x[0]}</button>`).join('')}</div>
  ${f ? `<div class="bars">${bar('Potencia serie', cv, 'cv', maxH)}${bar('Potencia ' + s[0], hp, 'cv', maxH, 1, hp - cv)}${bar('Par serie', nm, 'Nm', maxT)}${bar('Par ' + s[0], tq, 'Nm', maxT, 1, tq - nm)}</div>`
      : `<div class="consult"><b>${s[0]}: consultar</b><p>Serie: ${cv} cv · ${nm} Nm. Este nivel se hace a medida según la preparación del coche.</p><a class="btn" href="#contacto">Pedir presupuesto</a></div>`}
  <p class="note" style="margin:10px 0 0">${s[0]}: ${s[1]}.</p>
  <div class="opts">${OPTS.map(o => `<span>${o}</span>`).join('')}</div>`;
  r.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { stageSel = +b.dataset.s; render(); });
}
render();

/* =================== SUPABASE =================== */
const CFG = window.PRX_CONFIG || {};
const configured = CFG.url && !/PEGAR/.test(CFG.url) && CFG.anonKey && !/PEGAR/.test(CFG.anonKey);
if (!configured) $('cfgWarn').style.display = 'block';
let authFlow = (/type=(invite|recovery|signup)/.exec(location.hash) || [])[1];
// El SDK gestiona la sesión y su renovación. Nunca almacenamos el campo de contraseña.
let remembered = true;
try { remembered = sessionStorage.getItem('prx-tab') !== '1' && localStorage.getItem('prx-remember') !== 'no'; } catch { remembered = false; }
$('keepLogin').checked = remembered;
const temporary = new Map();
const authStorage = {
  getItem(key) {
    try { return (remembered ? localStorage : sessionStorage).getItem(key); }
    catch { return temporary.get(key) || null; }
  },
  setItem(key,value) {
    try { (remembered ? localStorage : sessionStorage).setItem(key,value); }
    catch { temporary.set(key,value); }
  },
  removeItem(key) {
    temporary.delete(key);
    try { (remembered ? localStorage : sessionStorage).removeItem(key); } catch {}
  }
};
const sb = window.prxClient = configured ? supabase.createClient(CFG.url, CFG.anonKey, {
  auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storage:authStorage}
}) : null;

// Formulario de contacto → tabla solicitudes
$('fContacto').onsubmit = async e => {
  e.preventDefault();
  const m = $('cMsg'); m.hidden = false;
  if (!sb) { m.textContent = 'El formulario aún no está conectado.'; return; }
  if (!$('cNombre').value.trim()) {m.textContent='Escribe tu nombre.';return;}
  $('cBtn').disabled = true;
  m.textContent='Guardando tu solicitud…';
  try {
    const payload = { nombre: $('cNombre').value.trim(), email: $('cEmail').value.trim(), telefono: $('cTel').value.trim() || null, coche: $('cCoche').value.trim() || null, mensaje: $('cMsj').value.trim() || null };
    const response=location.protocol==='file:'?null:await fetch('/api/contacto',{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)
    });
    if(!response || [404,405].includes(response.status)){
      const {error}=await sb.from('solicitudes').insert(payload);
      if(error) throw error;
    }else if(!response.ok || !(await response.json()).saved) throw Error('Solicitud sin confirmar');
    $('fContacto').reset();
    m.textContent='Solicitud guardada en PRX Tune. Te responderemos al correo o teléfono indicado.';
  } catch {
    m.textContent='No hemos podido confirmar la solicitud. Puedes escribirnos a info@prxtune.com.';
  } finally { $('cBtn').disabled = false; }
};

/* =================== ÁREA DE MIEMBROS =================== */
const TURNOS = [['Mañana · 9:00 a 14:00', ['09:00','10:00','11:00','12:00','13:00']], ['Tarde · 16:00 a 19:00', ['16:00','17:00','18:00']]];
const HORAS = TURNOS.flatMap(t => t[1]);
const fin = h => String(+h.slice(0, 2) + 1).padStart(2, '0') + ':00';
const now = new Date();
let me = null, jobs = [], perfiles = {}, ocupados = [], view = new Date(now.getFullYear(), now.getMonth(), 1), selDay = ymd(now);

// Los campos de alta y recuperación solo existen mientras se usan.
function hideCredentialDialog(id) {
  $(id).classList.remove('on');
  $(id).querySelectorAll('input').forEach(field => field.remove());
}
function showCredentialDialog(id) {
  if ($(id).classList.contains('on')) return;
  hideCredentialDialog(id === 'registro' ? 'newpass' : 'registro');
  $('login').classList.remove('on');
  loginForm.reset();
  loginForm.remove();
  const template = $(id).querySelector('template');
  template.after(template.content.cloneNode(true));
  $(id).classList.add('on');
}
const loginForm = $('fLogin');
function restoreLogin() {
  if (!loginForm.isConnected) {
    loginForm.reset();
    $('login').querySelector('.loginCard').prepend(loginForm);
    $('keepLogin').checked = remembered;
  }
}
const openLogin = () => { hideCredentialDialog('registro'); hideCredentialDialog('newpass'); restoreLogin(); $('login').classList.add('on'); $('lErr').hidden = true; $('lEmail').focus(); };
$('navLogin').onclick = () => me ? showPriv() : openLogin();
$('lCancel').onclick = () => $('login').classList.remove('on');
$('fLogin').onsubmit = async e => {
  e.preventDefault();
  if (!sb) { $('lErr').textContent = 'El acceso aún no está configurado.'; $('lErr').hidden = false; return; }
  remembered = $('keepLogin').checked;
  try {
    localStorage.setItem('prx-remember', remembered ? 'yes' : 'no');
    if (remembered) sessionStorage.removeItem('prx-tab');
    else sessionStorage.setItem('prx-tab','1');
  } catch {}
  $('lErr').classList.remove('sent');
  $('lBtn').disabled = true;
  $('lErr').hidden = true;
  let response;
  try {
    response = await sb.auth.signInWithPassword({ email: $('lEmail').value.trim(), password: $('lPass').value });
  } catch {
    response = { error: { status: 0 } };
  } finally {
    $('lBtn').disabled = false;
  }
  const { error, data } = response;
  if (error) { $('lPass').value = ''; $('lErr').textContent = error.status === 400 ? 'Email o contraseña incorrectos o correo sin confirmar.' : 'No se ha podido iniciar sesión. Inténtalo de nuevo.'; $('lErr').hidden = false; return; }
  // Retirar el formulario completo antes de limpiar los campos permite detectar el acceso sin recargar.
  loginForm.remove();
  setTimeout(() => { if (!loginForm.isConnected) loginForm.reset(); }, 0);
  $('login').classList.remove('on');
  history.replaceState(null, '', location.pathname + location.search + '#panel');
  await entrar(data.user, true);
};
$('lForgot').onclick = async () => {
  const email = $('lEmail').value.trim();
  $('lErr').classList.remove('sent');
  if (!email || !$('lEmail').checkValidity()) { $('lErr').textContent = 'Escribe tu email y vuelve a pulsar.'; $('lErr').hidden = false; return; }
  $('lForgot').disabled = true;
  try {
    const {error} = await sb.auth.resetPasswordForEmail(email, {redirectTo:location.origin+'/'});
    if (error) throw error;
    $('lErr').textContent = 'Si existe una cuenta con ese correo, recibirás un enlace. Revisa también la carpeta de spam.';
    $('lErr').classList.add('sent');
  } catch {
    $('lErr').textContent = 'No se pudo enviar el enlace. Espera un minuto y vuelve a intentarlo.';
  } finally { $('lForgot').disabled=false; $('lErr').hidden=false; }
};
document.addEventListener('click',e=>{
  if(e.target.id!=='changePassword' || !me) return;
  $('npErr').hidden=true;
  showCredentialDialog('newpass');
  $('npPass').focus();
});
$('npCancel').onclick = async () => {
  $('fNewPass').reset();
  hideCredentialDialog('newpass');
  if (authFlow==='recovery'||authFlow==='invite') {
    authFlow=null;
    await sb.auth.signOut({scope:'local'});
  }
};
$('fNewPass').onsubmit = async e => {
  e.preventDefault();
  if ($('npPass').value !== $('npPass2').value) { $('npErr').textContent = 'Las contraseñas no coinciden.'; $('npErr').hidden = false; return; }
  const { data: updated, error } = await sb.auth.updateUser({ password: $('npPass').value });
  if (!$('npPass')) return;
  $('npPass').value = $('npPass2').value = '';
  if (error) { $('npErr').textContent = 'No se ha podido guardar: ' + error.message; $('npErr').hidden = false; return; }
  authFlow=null;
  hideCredentialDialog('newpass');
  history.replaceState(null, '', location.pathname);
  toast('Contraseña guardada');
  if (!me) await entrar(updated.user,true);
  else if (!$('privado').classList.contains('on')) await showPriv();
};
$('logout').onclick = $('logout2').onclick = async () => { const {error}=await sb.auth.signOut({scope:'local'}); if(error) toast('No se pudo cerrar la sesión. Inténtalo de nuevo.'); };
$('lToReg').onclick = () => { showCredentialDialog('registro'); $('rErr').hidden = true; $('rNombre').focus(); };
$('rCancel').onclick = () => hideCredentialDialog('registro');
$('fReg').onsubmit = async e => {
  e.preventDefault();
  const err = t => { $('rErr').textContent = t; $('rErr').hidden = false; };
  if (!sb) return err('El registro aún no está configurado.');
  $('rBtn').disabled = true;
  const { data, error } = await sb.auth.signUp({ email: $('rEmail').value.trim(), password: $('rPass').value,
    options: { data: { nombre: $('rNombre').value.trim(), telefono: $('rTel').value.trim() }, emailRedirectTo: location.origin } });
  $('rBtn').disabled = false; if (!$('rPass')) return; $('rPass').value = '';
  if (error) return err(/registered/i.test(error.message) ? 'Ese email ya tiene cuenta. Entra o recupera la contraseña.' : 'No se ha podido registrar: ' + error.message);
  e.target.reset();
  if (!data.session) { $('rErr').textContent = 'Revisa tu correo y pulsa el enlace para confirmar tu email.'; $('rErr').hidden = false; $('rErr').style.color = 'var(--fl)'; }
  else hideCredentialDialog('registro');
};

if (sb) {
  sb.auth.onAuthStateChange((ev, session) => {
    if (ev === 'PASSWORD_RECOVERY') { authFlow='recovery'; showCredentialDialog('newpass'); return; }
    if (session?.user && (!me || me.id !== session.user.id)) setTimeout(() => entrar(session.user), 0);
    if (!session && (ev === 'SIGNED_OUT' || ev === 'INITIAL_SESSION')) salir();
  });
}

let profileTask, profileUser;
async function entrar(user, explicit = false) {
  if (me?.id === user.id) {
    if (explicit && !$('privado').classList.contains('on')) await showPriv();
    return;
  }
  if (profileTask && profileUser === user.id) return profileTask;
  profileUser = user.id;
  const task = loadProfile(user,explicit);
  profileTask = task;
  try { await task; } finally { if (profileTask === task) profileTask = null; }
}
async function loadProfile(user,explicit) {
  const { data: p, error } = await sb.from('profiles').select('*').eq('id', user.id).single();
  if (profileUser !== user.id) return;
  if (error || !p) {
    openLogin();
    $('lErr').hidden = false;
    $('lErr').textContent = 'No se ha podido cargar tu perfil. Vuelve a intentarlo.';
    return;
  }
  me = { id: user.id, email: user.email, nombre: p?.nombre || user.email, admin: !!p?.is_admin, ok: !!(p?.aprobado || p?.is_admin) };
  $('navLogin').textContent = 'Mi panel';
  document.dispatchEvent(new CustomEvent('prx-profile', {detail:me.admin}));
  if (authFlow === 'invite' || authFlow === 'recovery') { showCredentialDialog('newpass'); return; }
  if (!$('privado').classList.contains('on') && (explicit || !location.hash || location.hash === '#panel' || location.hash === '#inicio' || authFlow)) await showPriv();
}
function salir() {
  profileUser = profileTask = null;
  document.dispatchEvent(new CustomEvent('prx-profile', {detail:false}));
  if (location.hash === '#panel') history.replaceState(null,'',location.pathname + location.search);
  loginForm.reset(); loginForm.querySelector('#keepLogin').checked=remembered;
  me = null; jobs = []; $('privado').classList.remove('on'); $('publico').style.display = ''; $('navLogin').textContent = 'Miembros';
}
async function showPriv() {
  if (!me) return openLogin();
  history.replaceState(null,'',location.pathname + location.search + '#panel');
  $('publico').style.display = 'none'; $('privado').classList.add('on');
  $('pendiente').hidden = me.ok; $('panelOk').hidden = !me.ok;
  scrollTo(0, 0);
  if (!me.ok) return;
  $('who').textContent = (me.admin ? 'Admin · ' : '') + me.nombre;
  $('teamLink').hidden = !me.admin;
  $('miembrosBox').hidden = !me.admin;
  $('jClienteBox').style.display = me.admin ? '' : 'none';
  $('adminBox').hidden = !me.admin;
  $('jHora').innerHTML = HORAS.map(h => `<option value="${h}">${h} – ${fin(h)}</option>`).join('');
  $('jFecha').value = selDay;
  scrollTo(0, 0);
  await cargar();
}

async function cargar() {
  const [{ data: j, error }, { data: pf }] = await Promise.all([
    sb.from('trabajos').select('*').order('fecha', { ascending: false }).order('hora', { ascending: false }).limit(2000),
    sb.from('profiles').select('*').order('created_at', { ascending: false })
  ]);
  if (error) { toast('Error cargando trabajos'); return; }
  jobs = j || []; perfiles = Object.fromEntries((pf || []).map(p => [p.id, p]));
  if (me.admin) drawMiembros(pf || []);
  $('jCliente').innerHTML = (pf || []).filter(p => p.aprobado || p.is_admin).map(p => `<option value="${p.id}">${esc(p.nombre)}${p.is_admin ? ' (admin)' : ''}</option>`).join('');
  await cargarOcupados();
  drawAll();
  if (me.admin) cargarSolicitudes();
}
let calendarRequest = 0, availabilityReady = false;
async function cargarOcupados() {
  const a = new Date(view); a.setDate(a.getDate() - 7); const b = new Date(view.getFullYear(), view.getMonth() + 1, 7);
  availabilityReady = false;
  const request = ++calendarRequest;
  const { data, error } = await sb.rpc('ocupados', { desde: ymd(a), hasta: ymd(b) });
  if (request !== calendarRequest) return;
  availabilityReady = !error;
  ocupados = (data || []).map(o => o.fecha + ' ' + hhmm(o.hora));
}
const mio = (f, h) => jobs.find(j => j.fecha === f && hhmm(j.hora) === h);
const ocupada = (f, h) => ocupados.includes(f + ' ' + h) || !!mio(f, h);

function drawAll() { drawStats(); drawCal(); drawSlots(); drawRows(); }
function drawStats() {
  const mes = ymd(now).slice(0, 7);
  const s = [[jobs.length, 'Trabajos en archivo'], [jobs.filter(j => j.estado === 'pendiente').length, 'Pendientes'], [jobs.filter(j => j.fecha.startsWith(mes)).length, 'Este mes'], [jobs.filter(j => j.archivo_mod).length, 'Archivos listos']];
  $('stats').innerHTML = s.map(([n, t],i) => `<button data-filter="${i}"><b>${n}</b><span>${t}</span></button>`).join('');
}
function drawCal() {
  $('mes').textContent = view.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  const first = (view.getDay() + 6) % 7, start = new Date(view); start.setDate(1 - first);
  let h = ['L','M','X','J','V','S','D'].map(d => `<div class="dn">${d}</div>`).join('');
  for (let i = 0; i < 42; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i); const k = ymd(d);
    const js = jobs.filter(j => j.fecha === k);
    const otros = HORAS.filter(x => ocupados.includes(k + ' ' + x) && !mio(k, x)).length;
    h += `<button data-d="${k}" class="${d.getMonth() !== view.getMonth() ? 'out ' : ''}${k === ymd(now) ? 'today ' : ''}${k === selDay ? 'sel' : ''}"><span>${d.getDate()}</span>${js.slice(0, 2).map(j => `<i>${esc(j.matricula)}</i>`).join('')}${js.length > 2 ? `<i>+${js.length - 2}</i>` : ''}${otros ? `<i class="otro">${otros} ocup.</i>` : ''}</button>`;
  }
  $('cal').innerHTML = h;
  $('cal').querySelectorAll('button').forEach(b => {
    b.setAttribute('aria-pressed', b.dataset.d === selDay);
    b.onclick = () => selectDay(b.dataset.d);
  });
}
async function selectDay(day) {
  if (!day) return;
  selDay = day;
  $('jFecha').value = day;
  view = new Date(day.slice(0,7) + '-01T00:00');
  $('jHora').disabled = true;
  $('slots').textContent = 'Consultando horarios…';
  drawCal();
  await cargarOcupados();
  if (day !== selDay) return;
  $('jHora').disabled = false;
  drawAll();
}
$('todayBtn').onclick = () => selectDay(ymd(new Date()));
$('jFecha').onchange = e => selectDay(e.target.value);
$('prev').onclick = () => selectDay(ymd(new Date(view.getFullYear(),view.getMonth()-1,1)));
$('next').onclick = () => selectDay(ymd(new Date(view.getFullYear(),view.getMonth()+1,1)));
function drawSlots() {
  const el = $('slots'); if (!selDay) { el.innerHTML = ''; return; }
  const hours = $('jHora');
  hours.disabled = !availabilityReady;
  if (!availabilityReady) {
    el.innerHTML = '<p>Horario sin confirmar. <button class="dl">Reintentar</button></p>';
    el.querySelector('button').onclick = () => selectDay(selDay);
    return;
  }
  hours.querySelector('option[value=""]')?.remove();
  for (const option of hours.options) option.disabled = ocupada(selDay, option.value);
  if (!hours.value || ocupada(selDay, hours.value)) hours.value = HORAS.find(h => !ocupada(selDay,h)) || '';
  if (!hours.value) hours.add(new Option('Sin huecos', '', true, true));
  const d = new Date(selDay + 'T12:00');
  el.innerHTML = `<h3>${esc(d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }))}</h3>` + TURNOS.map(([t, hs]) => `<div class="turno">${t}</div>` + hs.map(h => {
    const j = mio(selDay, h);
    if (j) return `<div class="slot busy ${j.estado}"><b>${h} – ${fin(h)}</b><span><span class="mat">${esc(j.matricula)}</span> ${esc(j.coche)} · ${esc(j.tipo)}${me.admin ? ' · ' + esc(perfiles[j.user_id]?.nombre) : ''}</span></div>`;
    if (ocupados.includes(selDay + ' ' + h)) return `<div class="slot otro"><b>${h} – ${fin(h)}</b><span class="note">Ocupado</span></div>`;
    return `<div class="slot"><b>${h} – ${fin(h)}</b><button data-h="${h}">Libre · agendar aquí</button></div>`;
  }).join('')).join('');
  el.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { $('jFecha').value = selDay; $('jHora').value = b.dataset.h; $('jMat').focus(); $('jMat').scrollIntoView({ block: 'center' }); });
}

const safe = n => n.normalize('NFD').replace(/[^\w.\-]+/g, '_').slice(-120);
async function subir(job, file, tipo) {
  const path = `${job.user_id}/${job.id}/${tipo}_${Date.now()}_${safe(file.name)}`;
  const { error } = await sb.storage.from('archivos').upload(path, file, { upsert: false });
  if (error) { toast('Error subiendo el archivo: ' + error.message); return null; }
  const campo = tipo === 'ori' ? { archivo_ori: path } : { archivo_mod: path, estado: 'hecho' };
  const { error: e2 } = await sb.from('trabajos').update(campo).eq('id', job.id);
  if (e2) { toast('Archivo subido pero no se pudo enlazar'); return null; }
  return path;
}
async function bajar(path) {
  const nombre = path.split('/').pop().replace(/^(ori|mod)_\d+_/, '');
  const { data, error } = await sb.storage.from('archivos').createSignedUrl(path, 120, { download: nombre });
  if (error) { toast('No se pudo descargar'); return; }
  location.href = data.signedUrl;
}

function drawRows() {
  const clean = text => text.normalize('NFD').replace(/[\u0300-\u036f\s-]/g,'').toLowerCase();
  const q = clean($('q').value);
  const filter = $('workFilter').selectedIndex;
  const r = jobs.filter(j => {
    if (![true,j.estado === 'pendiente',j.fecha.startsWith(ymd(now).slice(0,7)),j.archivo_mod,j.estado === 'hecho',!j.archivo_ori][filter]) return false;
    return !q || clean([j.matricula,j.coche,j.motor,j.ecu,j.tipo,j.notas,perfiles[j.user_id]?.nombre].join(' ')).includes(q);
  });
  $('workCount').textContent = r.length + ' de ' + jobs.length + ' trabajos';
  $('rows').innerHTML = r.length ? r.map(j => `<tr>
   <td>${esc(j.fecha.split('-').reverse().join('/'))}<br><span class="note">${esc(hhmm(j.hora))}</span></td>
   <td><span class="mat">${esc(j.matricula)}</span></td>
   <td>${esc(j.coche)}<br><span class="note">${esc(j.motor || '')}</span></td>
   <td>${esc(j.ecu || '')}</td><td>${esc(j.tipo)}${j.notas ? `<br><span class="note">${esc(j.notas)}</span>` : ''}</td>
   <td>${esc(perfiles[j.user_id]?.nombre || '')}</td>
   <td>${me.admin ? `<button class="dl" data-t="${j.id}"><span class="st ${j.estado}">${j.estado}</span></button>` : `<span class="st ${j.estado}">${j.estado}</span>`}</td>
   <td>${j.archivo_ori ? `<button class="dl" data-f="${esc(j.archivo_ori)}">Original</button>` : `<label class="dl">Subir original<input type="file" data-u="${j.id}" data-k="ori" hidden></label>`}
       ${j.archivo_mod ? `<button class="dl" data-f="${esc(j.archivo_mod)}">Modificado</button>` : ''}
       ${me.admin ? `<label class="dl">${j.archivo_mod ? 'Cambiar mod' : 'Subir mod'}<input type="file" data-u="${j.id}" data-k="mod" hidden></label><button class="dl warn" data-del="${j.id}">Borrar</button>` : ''}</td></tr>`).join('')
   : `<tr><td colspan="8" class="note">${jobs.length ? 'Sin resultados.' : 'Todavía no hay trabajos.'}</td></tr>`;
  const headings = $('rows').closest('table').querySelectorAll('th');
  for (const row of $('rows').rows) {
    if (row.cells.length > 1) Array.from(row.cells).forEach((cell,i) => cell.dataset.l = headings[i].textContent);
  }
  $('rows').querySelectorAll('[data-f]').forEach(b => b.onclick = () => bajar(b.dataset.f));
  $('rows').querySelectorAll('[data-t]').forEach(b => b.onclick = async () => {
    const j = jobs.find(x => x.id == b.dataset.t);
    const { error } = await sb.from('trabajos').update({ estado: j.estado === 'hecho' ? 'pendiente' : 'hecho' }).eq('id', j.id);
    if (error) toast('No se pudo cambiar'); else cargar();
  });
  $('rows').querySelectorAll('[data-u]').forEach(inp => inp.onchange = async () => {
    const j = jobs.find(x => x.id == inp.dataset.u); const f = inp.files[0]; if (!f) return;
    toast('Subiendo ' + f.name + '…');
    if (await subir(j, f, inp.dataset.k)) { toast('Archivo subido'); cargar(); }
  });
  $('rows').querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
    if (b.dataset.ok !== '1') { b.dataset.ok = '1'; b.textContent = '¿Seguro?'; setTimeout(() => { b.dataset.ok = ''; b.textContent = 'Borrar'; }, 4000); return; }
    const j = jobs.find(x => x.id == b.dataset.del);
    const files = [j.archivo_ori, j.archivo_mod].filter(Boolean);
    if (files.length) await sb.storage.from('archivos').remove(files);
    const { error } = await sb.from('trabajos').delete().eq('id', j.id);
    if (error) toast('No se pudo borrar'); else { toast('Trabajo borrado'); cargar(); }
  });
}
$('q').oninput = drawRows;
$('workFilter').onchange = drawRows;
function filterJobs(index) {
  $('q').value = '';
  $('workFilter').selectedIndex = index;
  drawRows();
}
$('clearWork').onclick = () => filterJobs(0);
$('stats').onclick = e => {
  const button = e.target.closest('[data-filter]');
  if (!button) return;
  filterJobs(+button.dataset.filter);
  document.querySelector('[data-section=archivo]').click();
};

$('fJob').onsubmit = async e => {
  e.preventDefault();
  const fecha = $('jFecha').value, hora = $('jHora').value;
  if (!availabilityReady || $('jHora').disabled || !hora) return toast('Comprueba la disponibilidad');
  if (ocupada(fecha, hora)) { toast('Esa hora ya está ocupada, elige otra'); return; }
  $('jBtn').disabled = true;
  const row = { fecha, hora, matricula: $('jMat').value.trim().toUpperCase(), coche: $('jMarca').value.trim(), motor: $('jMotor').value.trim() || null, ecu: $('jEcu').value.trim() || null, tipo: $('jTipo').value, notas: $('jNotas').value.trim() || null };
  if (me.admin && $('jCliente').value) row.user_id = $('jCliente').value;
  const { data, error } = await sb.from('trabajos').insert(row).select().single();
  if (error) { $('jBtn').disabled = false; toast(error.code === '23505' ? 'Esa hora ya está ocupada, elige otra' : 'Error: ' + error.message); return; }
  const f = $('jFile').files[0];
  const uploaded = !f || await subir(data, f, 'ori');
  $('jBtn').disabled = false;
  ['jMat','jMarca','jMotor','jEcu','jNotas','jFile'].forEach(i => $(i).value = '');
  selDay = fecha; const d = new Date(fecha + 'T12:00'); view = new Date(d.getFullYear(), d.getMonth(), 1);
  toast(uploaded ? 'Trabajo agendado' : 'Cita guardada sin archivo. Sube el original desde el archivo de trabajos.'); cargar();
};

function drawMiembros(pf) {
  const pend = pf.filter(p => !p.aprobado && !p.is_admin).length;
  $('pendCount').textContent = pend ? `${pend} pendiente${pend > 1 ? 's' : ''} de validar` : '';
  $('memRows').innerHTML = pf.map(p => `<tr><td>${esc(new Date(p.created_at).toLocaleDateString('es-ES'))}</td><td>${esc(p.nombre)}</td>
    <td><a href="mailto:${esc(p.email)}">${esc(p.email)}</a>${p.telefono ? `<br><a href="tel:${esc(p.telefono)}">${esc(p.telefono)}</a>` : ''}</td>
    <td>${p.is_admin ? '<span class="st hecho">admin</span>' : p.aprobado ? '<span class="st hecho">validado</span>' : '<span class="st pendiente">pendiente</span>'}</td>
    <td>${p.is_admin ? '' : `<button class="dl${p.aprobado ? ' warn' : ''}" data-ap="${p.id}" data-v="${p.aprobado ? 0 : 1}">${p.aprobado ? 'Bloquear' : 'Validar'}</button>`}</td></tr>`).join('');
  $('memRows').querySelectorAll('[data-ap]').forEach(b => b.onclick = async () => {
    const { error } = await sb.from('profiles').update({ aprobado: b.dataset.v === '1' }).eq('id', b.dataset.ap);
    if (error) toast('No se pudo cambiar'); else { toast(b.dataset.v === '1' ? 'Miembro validado' : 'Miembro bloqueado'); cargar(); }
  });
}
/* ---------- Quitar DTC EDC15P ---------- */
let dBuf = null, dName = '';
$('dFile').onchange = async () => {
  const f = $('dFile').files[0]; dBuf = null; $('dOut').textContent = ''; $('dList').innerHTML = '';
  if (!f) return;
  dName = f.name; dBuf = new Uint8Array(await f.arrayBuffer());
  const L = window.EDC15 && EDC15.edc15DtcList(dBuf);
  if (!L) { $('dOut').textContent = 'Este archivo no parece una lectura EDC15P de 512 KB.'; dBuf = null; return; }
  $('dOut').textContent = `EDC15P detectada: ${L.list.length} DTC en la tabla.`;
  $('dList').innerHTML = L.list.filter(x => x.sae !== 'P0000').map(x => `<span${x.disabled ? ' style="opacity:.45;text-decoration:line-through"' : ''}>${esc(x.sae)}${x.vag.length ? ' · ' + esc(x.vag.join('/')) : ''}</span>`).join('');
};
$('dBtn').onclick = () => {
  const out = $('dOut');
  if (!dBuf) { out.textContent = 'Primero elige una lectura EDC15P.'; return; }
  const codes = $('dCodes').value.split(/[\s,;]+/).filter(Boolean);
  if (!codes.length) { out.textContent = 'Escribe al menos un código.'; return; }
  try {
    const r = EDC15.edc15DtcOff(dBuf, codes);
    const base = dName.replace(/\.[^.]+$/, '');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([r.data], { type: 'application/octet-stream' }));
    a.download = `${base}_DTCoff_${r.done.map(x => x.split(' ')[0]).join('-')}.bin`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    out.innerHTML = r.log.map(esc).join('<br>') + `<br><b style="color:var(--fl)">Archivo descargado.</b>`;
  } catch (e) { out.textContent = e.message; }
};

async function cargarSolicitudes() {
  const { data } = await sb.from('solicitudes').select('*').order('created_at', { ascending: false }).limit(200);
  const r = data || [];
  $('solRows').innerHTML = r.length ? r.map(s => `<tr><td>${esc(new Date(s.created_at).toLocaleDateString('es-ES'))}</td><td>${esc(s.nombre)}</td>
    <td><a href="mailto:${esc(s.email)}">${esc(s.email)}</a>${s.telefono ? `<br><a href="tel:${esc(s.telefono)}">${esc(s.telefono)}</a>` : ''}</td>
    <td>${esc(s.coche || '')}</td><td>${esc(s.mensaje || '')}</td><td><button class="dl warn" data-sd="${s.id}">Borrar</button></td></tr>`).join('')
    : '<tr><td colspan="6" class="note">No hay solicitudes.</td></tr>';
  $('solRows').querySelectorAll('[data-sd]').forEach(b => b.onclick = async () => {
    if (b.dataset.ok !== '1') { b.dataset.ok = '1'; b.textContent = '¿Seguro?'; return; }
    await sb.from('solicitudes').delete().eq('id', b.dataset.sd); cargarSolicitudes();
  });
}
}
