(() => {
  const sb = window.prxClient;
  const panel = document.querySelector('#cuentaBox .panel');
  if (!sb || !panel) return;
  panel.insertAdjacentHTML('beforeend', `
    <form id="publicCard">
      <h2>Mi ficha en «Dónde estamos»</h2>
      <p>Indica los datos profesionales que quieres compartir. Tu cuenta privada se mantiene separada.</p>
      <fieldset disabled class="jform">
        <label class="full">Nombre comercial<input name="nombre" maxlength="90" required></label>
        <label>Localidad<input name="ciudad" maxlength="80" required></label>
        <label>Provincia<input name="provincia" list="provList" maxlength="80" required></label>
        <label class="full">Dirección del taller (opcional)<input name="direccion" maxlength="150"></label>
        <label>Teléfono público<input name="telefono" type="tel" maxlength="30"></label>
        <label>Correo público<input name="email" type="email" maxlength="120"></label>
        <label class="full consent"><input name="activo" type="checkbox"> Publicar todos los datos de esta ficha en «Dónde estamos»</label>
        <div class="full"><button class="btn">Guardar ficha</button> <button type="button" class="dl" id="withdraw" hidden>Retirar de la web</button></div>
      </fieldset>
      <p role="status"></p>
    </form>`);
  const form = document.getElementById('publicCard');
  const fields = form.querySelector('fieldset'), msg = form.querySelector('[role=status]');
  const withdraw = document.getElementById('withdraw');
  const names = ['nombre','ciudad','provincia','direccion','telefono','email'];
  let owner = null, version = 0;
  async function load() {
    const current = ++version;
    owner = null;
    form.reset();
    fields.disabled = true;
    withdraw.hidden = true;
    msg.textContent = '';
    const {data:{session}} = await sb.auth.getSession();
    if (!session || current !== version) return;
    const id = session.user.id;
    const {data,error} = await sb.from('prx_locales').select('*').eq('propietario',id).maybeSingle();
    if (current !== version) return;
    if (error) {msg.textContent='Error al cargar la ficha. Recarga la página.';return;}
    owner=id;
    for(const key of names) form.elements[key].value=data?.[key] || '';
    form.elements.activo.checked=!!data?.activo;
    withdraw.hidden=!data?.activo;
    msg.textContent=data?.activo?'Ficha publicada.':'Ficha privada. Añade al menos un teléfono o correo.';
    fields.disabled=false;
  }
  document.addEventListener('prx-profile',load);
  async function save(remove) {
    if (!owner || fields.disabled) return;
    const row={propietario:owner,activo:form.elements.activo.checked};
    for (const key of names) row[key]=form.elements[key].value.trim();
    if (!remove && (!row.nombre || !row.ciudad || !row.provincia || (!row.telefono && !row.email))) {
      msg.textContent='Completa nombre, localidad, provincia y al menos un teléfono o correo.';return;
    }
    const current=version;
    fields.disabled=true;
    msg.textContent='Guardando…';
    const table=sb.from('prx_locales');
    const query=remove ? table.update({activo:false}).eq('propietario',owner) : table.upsert(row,{onConflict:'propietario'});
    const {error,data}=await query.select('activo').single();
    if(current!==version)return;
    fields.disabled=false;
    if(error){msg.textContent='No se ha podido guardar. Comprueba los datos y vuelve a intentarlo.';return;}
    form.elements.activo.checked=data.activo;
    withdraw.hidden=!data.activo;
    msg.textContent=data.activo?'Tu ficha ya está publicada.':'Ficha guardada en privado.';
    document.dispatchEvent(new Event('prx-directory'));
  }
  form.onsubmit=e=>{e.preventDefault();save(false);};
  withdraw.onclick=()=>save(true);
})();
