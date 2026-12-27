(() => {
  const byId = id => document.getElementById(id);
  const nav = byId('mainNav');
  const login = byId('navLogin');
  login.classList.remove('btn');
  login.before(Object.assign(document.createElement('a'), {href:'#fotos',textContent:'Galería'}));
  nav.after(login);
  const more = document.createElement('details');
  more.innerHTML = '<summary>Más</summary><div></div>';
  nav.insertBefore(more, nav.querySelector('[href="#contacto"]'));
  for (const id of ['disciplinas','faq','colabora']) {
    const link = nav.querySelector('[href="#'+id+'"]');
    if (link) more.lastElementChild.append(link);
  }
  more.lastElementChild.prepend(Object.assign(document.createElement('a'), {href:'#trabajo',textContent:'Cómo trabajamos'}));
  document.addEventListener('click', e => {
    if (!more.contains(e.target) || e.target.closest('a')) more.open = false;
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') more.open = false;
  });
  const input = byId('quick'), matches = byId('matches');
  const total = document.createElement('span');
  total.className='catalogTotal';
  input.parentElement.before(total);
  const fuels={G:'Gasolina',B:'Gasolina',N:'Gasolina',D:'Diésel',C:'Híbrido gasolina',F:'Híbrido diésel',GyE:'Híbrido gasolina',DyE:'Híbrido diésel',Elc:'Eléctrico',PHEV:'Híbrido enchufable',S:'Gasolina GLP',M:'Bioetanol',H:'Hidrógeno',SyE:'Híbrido GLP'};
  window.prxFuel=code=>fuels[code]||code;
  const norm = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
  const brand = byId('vehicleBrand');
  brand.onchange = () => {
    if(window.prxChosen) input.value='';
    input.oninput();
  };
  let index=[], makes=new Map();
  function label(r){
    if(r.length===7) return r[0]+' '+r[1]+' · '+r[4]+' CV · '+window.prxFuel(r[6])+' · '+r[2]+(r[3]?'–'+r[3]:' en adelante');
    return r.slice(0,4).join(' · ');
  }
  function refresh(){
    const seen=new Set(), brands=new Map();
    const rows=[...window.PRX_CARS,...(window.prxSpain||[]),...(window.PRX_REFERENCES||[])];
    index=[];
    for(const row of rows){
      const key=norm(label(row));
      if(seen.has(key))continue;
      seen.add(key);
      const make=norm(row[0]);
      brands.set(make,row[0]);
      const fields=[make,norm(row[1]),norm(window.prxFuel(row[6])),row[4]+'cv'];
      if(row.length!==7) fields.push(norm(row[2]),norm(row[3]));
      if(row[7]) fields.push(norm(row[7]));
      if(row.length===7 || row.length===11) fields.push(String(row.length===7?row[5]:row[10]));
      index.push({row,make,fields});
    }
    makes=brands;
    const selected=brand.value;
    brand.replaceChildren(new Option('Todas las marcas',''));
    for(const [id,name] of [...brands].sort((a,b)=>a[1].localeCompare(b[1],'es')))
      brand.add(new Option(name,id));
    if(brands.has(selected)) brand.value=selected;
    total.textContent=index.length.toLocaleString('es-ES')+' fichas · '+brands.size+' marcas';
    if (!matches.hidden) input.oninput();
  }
  document.addEventListener('prx-catalog',refresh);

  input.oninput = () => {
    window.prxChoose(null);
    const words=input.value.toLowerCase().replace(/(\d+)\s*(cv|hp)\b/g,'$1cv')
      .split(/[\s,;]+/).map(norm).filter(Boolean).map(w=>w==='vw'?'volkswagen':w);
    const year=words.find((w,i)=>/^(19[7-9]\d|20[012]\d)$/.test(w) &&
      !(w==='2008' && (i===0 || words[i-1]==='peugeot')));
    const terms=words.filter(w=>w!==year);
    const peugeotModel=terms.find(w=>['2008','208','308','3008','5008'].includes(w) && (terms[0]==='peugeot'||terms[0]===w));
    matches.replaceChildren();
    matches.hidden=!words.length && !brand.value;
    if(matches.hidden)return;
    const found=index.filter(({row,make,fields})=>{
      if(brand.value && brand.value!==make) return false;
      if(peugeotModel && (row[0]!=='Peugeot' || !norm(row[1]).replace(/^e/,'').startsWith(peugeotModel))) return false;
      if(year){
        if(row.length===11){ if(+row[8]!==+year)return false; } else {
        const dates=row.length===7?[row[2],row[3]]:row[2].match(/(?:19|20)\d{2}/g);
        if(!dates || +year<+dates[0] || +year>+(dates[1]||new Date().getFullYear()))return false;
        }
      }
      return terms.every(w=>{
        if(makes.has(w)) return make===w;
        if(/^\d+cv$/.test(w)) return w===row[4]+'cv';
        return fields.some(field=>field.includes(w));
      });
    }).map(entry=>entry.row);
    if(found.length) {
      const summary=document.createElement('div');
      summary.className='matchCount';
      summary.textContent=found.length.toLocaleString('es-ES')+(found.length===1?' coincidencia':' coincidencias');
      matches.append(summary);
    }
    if (!found.length) matches.textContent = 'Sin coincidencias. Prueba solo con la marca y el modelo.';
    let limit = 0;
    function nextPage() {
      const start = limit;
      limit += 20;
      for (const row of found.slice(start,limit)) {
      const button = document.createElement('button');
      button.textContent = label(row);
      button.onclick = () => {
        matches.hidden = true;
        input.value = label(row);
        window.prxChoose(row);
        byId('result').scrollIntoView({block:'nearest'});
      };
      matches.append(button);
      }
      if (found.length > limit) {
        const more = document.createElement('button');
        more.textContent = 'Ver más resultados (' + (found.length-limit) + ' restantes)';
        more.onclick = () => { more.remove(); nextPage(); matches.children[limit-19]?.focus(); };
        matches.append(more);
      }
    }
    nextPage();
  };
  refresh();
  window.addEventListener('prx-spain-ready',refresh);
  input.onfocus = () => {if(window.prxChosen) input.select(); else input.oninput();};
  input.onkeydown = e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); matches.querySelector("button")?.focus(); }
    if (e.key === 'Enter' && !matches.hidden) matches.querySelector("button")?.click();
  };
  matches.onkeydown = e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      (e.key === 'ArrowDown' ? e.target.nextElementSibling : e.target.previousElementSibling?.matches('button') ? e.target.previousElementSibling : input)?.focus();
    }
  };
  document.addEventListener('keydown',e => { if(e.key==='Escape') matches.hidden=true; });
  document.addEventListener('click',e => {if(!e.target.closest('.quickSearch') && e.target!==matches && e.target.isConnected) matches.hidden=true;});
  // Safari puede desenfocar el campo antes de enviar el clic al resultado táctil.
  document.addEventListener('focusin',e=>{
    if(!e.target.closest('.quickSearch')) matches.hidden=true;
  });
  const menu = document.querySelector('#panelOk .shortcuts');
  menu.replaceChildren();
  const sections = {agenda:'Agenda',archivo:'Archivo',toolsPanel:'Herramientas',cuentaBox:'Mi cuenta',miembrosBox:'Miembros',adminBox:'Consultas',catAdmin:'Catálogo',distAdmin:'Distribuidores',colabAdmin:'Talleres',newsAdmin:'Noticias',webAdmin:'Web'};
  const controls = [];
  function openSection(id,scroll=true) {
    for (const button of controls) {
      const active = button.dataset.section === id;
      byId(button.dataset.section).classList.toggle('inactiveSection',!active);
      button.setAttribute('aria-pressed',active);
    }
    if (scroll) menu.scrollIntoView({block:'start'});
  }
  for (const [id,label] of Object.entries(sections)) {
    const section = byId(id);
    if (!section) continue;
    const button = document.createElement('button');
    button.dataset.section = id;
    button.textContent = label;
    button.setAttribute('aria-controls',id);
    button.onclick = () => openSection(id);
    if(id==='miembrosBox') button.id='teamLink';
    const sync = () => {button.hidden=section.hidden;};
    new MutationObserver(sync).observe(section,{attributes:true,attributeFilter:['hidden']});
    sync();
    controls.push(button);
    menu.append(button);
  }
  openSection('agenda',false);
  document.addEventListener('prx-profile',()=>openSection('agenda',false));
})();
