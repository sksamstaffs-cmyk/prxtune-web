const $ = id=>document.getElementById(id);
$('keepLogin').checked = remembered;
if(location.hash==='#perfil'){
  $('lErr').hidden=false;
  $('lErr').textContent='No se ha podido cargar tu perfil. Vuelve a intentarlo.';
}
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
    response = await sb.auth.signInWithPassword({ email: $('username').value.trim(), password: $('current-password').value });
  } catch {
    response = { error: { status: 0 } };
  } finally {
    $('lBtn').disabled = false;
  }
  const { error, data } = response;
  if (error) { $('current-password').value = ''; $('lErr').textContent = error.status === 400 ? 'Email o contraseña incorrectos o correo sin confirmar.' : 'No se ha podido iniciar sesión. Inténtalo de nuevo.'; $('lErr').hidden = false; return; }
  // Indicar el fin del acceso solo después de que Supabase confirme la sesión.
  const notice = document.createElement('p');
  notice.setAttribute('role','status');
  notice.textContent = 'Sesión iniciada. Abriendo tu panel…';
  $('fLogin').closest('section').replaceChildren(notice);
  location.replace(location.protocol==='file:'?'index.html#panel':'/#panel');
};
$('lForgot').onclick = async () => {
  const email = $('username').value.trim();
  $('lErr').classList.remove('sent');
  if (!sb || !email || !$('username').checkValidity()) { $('lErr').textContent = 'Escribe tu email y vuelve a pulsar.'; $('lErr').hidden = false; return; }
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
