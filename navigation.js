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
  const model=byId('vehicleModel');
  const collator=new Intl.Collator('es',{numeric:true,sensitivity:'base'});
  // El BOE incluye el motor y el acabado en la misma columna que el modelo.
  function family(row){
    const name=row[1].trim();
    if(row.length!==7 && row.length!==11) return name;
    const clean=name.replace(/^Nvo\.\s+/i,'').replace(/([a-z])(?:ST)?\d[.,]\d.*$/i,'$1');
    const series=clean.match(/^(?:serie|clase|series|grand|land|model|santa|new|alfa|range|cx|mx)\s+[^ ]+/i);
    if(series) return series[0];
    const bmw=norm(row[0])==='bmw' && clean.match(/^M?([1-8])\d\d/i);
    if(bmw) return 'Serie '+bmw[1];
    if(row.length===11) return clean;
    return clean.split(/\s/)[0].replace(/\(.*$/,'') || name;
  }
  function updateModels(selected=''){
    const options=new Map();
    if(brand.value) for(const entry of index){
      if(entry.make===brand.value && !options.has(entry.group))
        options.set(entry.group,entry.family);
    }
    model.disabled=!brand.value;
    model.replaceChildren(new Option(brand.value?'Todos los modelos':'Elige una marca',''));
    for(const [id,title] of [...options].sort((a,b)=>collator.compare(a[1],b[1])))
      model.add(new Option(title,id));
    if(options.has(selected)) model.value=selected;
  }
  brand.onchange=()=>{updateModels();input.value='';input.oninput();};
  model.onchange=()=>{input.value='';input.oninput();};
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
      const title=family(row);
      fields.push(norm(title));
      index.push({row,make,fields,family:title,group:norm(title)});
    }
    makes=brands;
    const selected=brand.value;
    brand.replaceChildren(new Option('Todas las marcas',''));
    for(const [id,name] of [...brands].sort((a,b)=>a[1].localeCompare(b[1],'es')))
      brand.add(new Option(name,id));
    if(brands.has(selected)) brand.value=selected;
    updateModels(model.value);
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
    const found=index.filter(({row,make,fields,group})=>{
      if(model.value && model.value!==group) return false;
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
    });
    const groups=new Map();
    for(const entry of found){
      const id=entry.make+'|'+entry.group;
      if(!groups.has(id)) groups.set(id,{title:entry.row[0]+' '+entry.family,rows:[]});
      groups.get(id).rows.push(entry.row);
    }
    matches.scrollTop=0;
    if(found.length) {
      const summary=document.createElement('div');
      summary.className='matchCount';
      summary.textContent=found.length.toLocaleString('es-ES')+(found.length===1?' coincidencia':' coincidencias');
      matches.append(summary);
    }
    if (!found.length) matches.textContent = 'Sin coincidencias. Prueba solo con la marca y el modelo.';
    function paginate(items,parent,render,pageSize){
      let offset=0;
      function append(){
        const start=offset;
        for(const item of items.slice(start,start+pageSize)){
          render(item);
          offset++;
        }
        if(offset>=items.length)return;
        const more=document.createElement('button');
        more.textContent='Ver más ('+(items.length-offset)+' restantes)';
        more.onclick=()=>{
          const next=parent.childElementCount-1;
          more.remove();
          append();
          const first=parent.children[next];
          (first.querySelector('summary')||first).focus();
        };
        parent.append(more);
      }
      append();
    }
    function renderGroup({title,rows}){
      const section=document.createElement('details');
      const heading=document.createElement('summary');
      heading.textContent=title+' ';
      const count=document.createElement('span');
      count.textContent=rows.length+(rows.length===1?' versión':' versiones');
      heading.append(count);
      section.append(heading);
      matches.append(section);
      function versions(){
        if(section.childElementCount>1)return;
        paginate(rows,section,row=>{
          const button=document.createElement('button');
          const engine=document.createElement('strong');
          const meta=document.createElement('small');
          engine.textContent=row.length===7?row[1]:row[3].replace(/\s+\d+\s*cv\b/i,'').trim() || row[3];
          const period=row.length===7 ? row[2]+(row[3]?'–'+row[3]:' en adelante') :
            row.length===11 ? [row[2],row[8]].filter(Boolean).join(' · ') : row[2];
          meta.textContent=[row[4]+' CV',window.prxFuel(row[6]),period].filter(Boolean).join(' · ');
          button.append(engine,meta);
          button.onclick=()=>{
            matches.hidden=true;
            input.value=label(row);
            window.prxChoose(row);
            byId('result').scrollIntoView({block:'nearest'});
          };
          section.append(button);
        },15);
      }
      heading.onclick=versions;
      section.ontoggle=()=>{if(section.open)versions();};
      if(groups.size===1){section.open=true;versions();}
    }
    paginate([...groups.values()].sort((a,b)=>collator.compare(a.title,b.title)),matches,renderGroup,20);
  };
  refresh();
  window.addEventListener('prx-spain-ready',refresh);
  input.onfocus = () => {if(window.prxChosen) input.select(); else input.oninput();};
  const choices=()=>[...matches.querySelectorAll('summary,button')].filter(el=>el.getClientRects().length);
  input.onkeydown=e=>{
    if(matches.hidden)return;
    const first=choices()[0];
    if(e.key==='ArrowDown'){e.preventDefault();first?.focus();}
    if(e.key==='Enter'){
      e.preventDefault();
      if(first?.parentElement.open) first.nextElementSibling?.click();
      else first?.click();
    }
  };
  matches.onkeydown=e=>{
    if(!['ArrowDown','ArrowUp'].includes(e.key))return;
    e.preventDefault();
    const list=choices();
    const next=list.indexOf(e.target)+(e.key==='ArrowDown'?1:-1);
    (next<0?input:list[next])?.focus();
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
