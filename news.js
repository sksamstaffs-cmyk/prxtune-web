(() => {
  const $ = id=>document.getElementById(id);
  const sb=window.prxClient;
  if (!sb) { $('newsFeed').textContent='Noticias no disponibles en este momento.'; return; }
  $('panelOk').insertAdjacentHTML('beforeend', `
  <div class="arch" id="newsAdmin" hidden><div class="panel">
    <div class="bar2"><h2>Noticias</h2><button class="dl" id="newStory">+ Nueva noticia</button></div>
    <div id="newsList"></div>
    <form class="jform" id="newsForm">
      <label class="full">Título<input name="titulo" required maxlength="130"></label>
      <label>Categoría<input name="categoria" required maxlength="45" value="Novedades"></label>
      <label>Fecha visible<input name="fecha" type="date" required></label>
      <label class="full">Texto<textarea name="contenido" required rows="7" maxlength="6000"></textarea></label>
      <div class="full"><button type="submit" class="dl" value="draft" id="draftButton">Guardar borrador</button>
        <button type="submit" class="btn" value="publish" id="publishButton">Publicar</button>
        <button type="button" class="dl" id="previewButton">Vista previa</button>
      </div>
    </form>
    <p role="status" id="newsStatus"></p><div id="newsPreview"></div>
  </div></div>`);
  const form=$('newsForm'), status=$('newsStatus');
  let admin=false, editing=null, version=0;
  const text=(tag,value)=>Object.assign(document.createElement(tag),{textContent:value});
  const date=d=>d.split('-').reverse().join('/');
  function article(item) {
    const card=document.createElement('article');
    const body=text('p',item.contenido);
    card.append(text('small',item.categoria+'  /  '+date(item.fecha)),text('h3',item.titulo),body);
    if(item.contenido.length>420){
      const toggle=text('button','Leer más');
      toggle.className='dl';
      const short=item.contenido.slice(0,400)+'…';
      body.textContent=short;
      toggle.onclick=()=>{
        const expand=body.textContent===short;
        body.textContent=expand?item.contenido:short;
        toggle.textContent=expand?'Leer menos':'Leer más';
      };
      card.append(toggle);
    }
    const link=text('a',item.categoria==='Red PRX'?'Ver distribuidores →':'Consultar con PRX →');
    link.href=item.categoria==='Red PRX'?'#distribuidores':'#contacto';
    if (/EDC16/i.test(item.titulo) && /multimapa/i.test(item.titulo)) {
      card.className='ecuFeature';
      const title=card.querySelector('h3');
      const parts=item.titulo.split(/(EDC16(?: VAG)?)/i);
      title.replaceChildren(parts[0],text('span',parts[1]),parts[2]);
      link.textContent='Consultar compatibilidad ↗';
      link.className='btn';
      link.onclick=e=>{
        if(card.closest('#newsPreview')) {e.preventDefault();return;}
        if(!$('cMsj').value.trim()) $('cMsj').value='Quiero saber si mi coche admite multimapa EDC16 VAG. Referencia de la centralita: ';
        setTimeout(()=>$('cCoche').focus({preventScroll:true}),80);
      };
      card.prepend(Object.assign(document.createElement('img'),{src:'edc16.jpg',alt:'Ilustración de una centralita de motor',loading:'lazy'}));
    }
    card.append(link);
    return card;
  }
  function edit(item) {
    editing=item;
    form.reset();
    status.textContent='';
    $('newsPreview').replaceChildren();
    const now=new Date();
    form.elements.fecha.value=new Date(now-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
    if(item) for(const key of ['titulo','categoria','fecha','contenido']) form.elements[key].value=item[key];
    $('draftButton').textContent=item?.publicada?'Retirar y guardar borrador':'Guardar borrador';
    $('publishButton').textContent=item?.publicada?'Actualizar publicación':'Publicar';
  }
  async function load(){
    const token=++version;
    let query=sb.from('prx_noticias').select('*').order('fecha',{ascending:false}).order('id');
    if(!admin)query=query.eq('publicada',true);
    const {data,error}=await query;
    if(token!==version)return;
    const feed=$('newsFeed'), list=$('newsList');
    list.replaceChildren();
    if(error){feed.textContent='No se han podido cargar las noticias.';return;}
    const published=data.filter(n=>n.publicada);
    if(!published.some(n=>/EDC16/i.test(n.titulo)&&/multimapa/i.test(n.titulo))){
      published.push({titulo:'Multimapa para EDC16 VAG',categoria:'Desarrollo',fecha:'2026-12-20',
        contenido:'Una centralita, varias formas de entregar la potencia. El multimapa permite elegir entre distintas calibraciones en un mismo coche.\n\nLa compatibilidad depende de la referencia y el software de tu EDC16. Envíanos el modelo, año y código de motor para revisar tu caso.'});
      published.sort((a,b)=>b.fecha.localeCompare(a.fecha));
    }
    feed.replaceChildren(...published.map(article));
    if(!feed.childElementCount) feed.textContent='Aún no hay noticias publicadas.';
    if(!admin)return;
    for(const n of data){
      const button=text('button',(n.publicada?'Publicada':'Borrador')+' · '+date(n.fecha)+' · '+n.titulo);
      button.className='dl';
      button.onclick=()=>{edit(n);form.elements.titulo.focus();};
      list.append(button);
    }
  }
  $('newStory').onclick=()=>{edit(null);form.elements.titulo.focus();};
  function values(){
    return Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));
  }
  $('previewButton').onclick=()=>{
    if(form.reportValidity()) $('newsPreview').replaceChildren(article(values()));
  };
  form.onsubmit=async e=>{
    e.preventDefault();
    if(!admin)return;
    const row=values();
    if(!row.titulo||!row.contenido||!row.categoria){status.textContent='Completa los campos antes de guardar.';return;}
    row.publicada=e.submitter?.value==='publish';
    const current=editing;
    const controls=document.querySelectorAll('#newsAdmin button');
    controls.forEach(b=>b.disabled=true);
    try{
      const table=sb.from('prx_noticias');
      const {data,error}=await (current?table.update(row).eq('id',current.id):table.insert(row)).select().single();
      if(error)throw error;
      if(!admin)return;
      edit(data);
      status.textContent=row.publicada?'Noticia publicada.':'Borrador guardado. Solo tú puedes verlo.';
      await load();
    }catch{status.textContent='No se pudo guardar. Conservamos el texto para que vuelvas a intentarlo.';}
    finally{controls.forEach(b=>b.disabled=false);}
  };
  document.addEventListener('prx-profile',e=>{
    admin=!!e.detail;
    $('newsAdmin').hidden=!admin;
    $('newsList').replaceChildren();
    edit(null);
    load();
  });
  edit(null);
  load();
})();
