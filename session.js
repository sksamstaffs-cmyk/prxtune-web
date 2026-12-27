const CFG = window.PRX_CONFIG || {};
const configured = CFG.url && !/PEGAR/.test(CFG.url) && CFG.anonKey && !/PEGAR/.test(CFG.anonKey);

let authFlow = (/type=(invite|recovery|signup)/.exec(location.hash) || [])[1];
// El SDK gestiona la sesión y su renovación. Nunca almacenamos el campo de contraseña.
let remembered = true;
try { remembered = sessionStorage.getItem('prx-tab') !== '1' && localStorage.getItem('prx-remember') !== 'no'; } catch { remembered = false; }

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
const sb = window.prxClient = configured && window.supabase ? window.supabase.createClient(CFG.url, CFG.anonKey, {
  auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storage:authStorage}
}) : null;

