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
    let name=row[1].trim().replace(/^(?:nuevo|nueva|n\.)\s+/i,'');
    if(norm(row[0])==='mazda') name=name.replace(/^mazda\s*(?=\d|cx|mx)/i,'');
    if(norm(row[0])==='alfaromeo') name=name.replace(/^alfa\s+(?=\d)/i,'');
    if(norm(row[0])==='volkswagen' && /^new beetle\b/i.test(name)) return 'Beetle';
    if(row.length!==7 && row.length!==11) return name;
    if(norm(row[0])==='ds') name=name.replace(/^ds\s+(\d)/i,'DS$1');
    if(norm(row[0])==='mercedesbenz') name=name.replace(/^(?:mercedes-)?amg\s+(?=[a-z])/i,'');
    if(norm(row[0])==='hyundai') name=name.replace(/^(i\d\d)(GD|FD|PD)\b/i,'$1');
    const clean=name.replace(/^Nvo\.\s+/i,'').replace(/([a-z])(?:ST)?\d[.,]\d.*$/i,'$1');
    const mercedes=norm(row[0])==='mercedesbenz' && clean.match(/^(?:clase\s+)?([ABCEGSV])(?:\s|(?=\d{3}))/i);
    if(mercedes) return 'Clase '+mercedes[1].toUpperCase();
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
  const generation=byId('vehicleGeneration'), yearSelect=byId('vehicleYear'), motor=byId('vehicleEngine');
  const unknown='Otras versiones por año';
  const currentYear=new Date().getFullYear();
  function years(row){
    if(row.length===11) return [+row[8],+row[8]];
    const dates=row.length===7?[row[2],row[3]]:row[2].match(/(?:19|20)\d{2}/g);
    if(!dates) return [0,0];
    return [+dates[0],+(dates[1]||currentYear)];
  }
  const chronology=window.prxGenerations || {};
  const formatGen=([name,start,end])=>name+' ('+(end?start+'–'+end:'desde '+start)+')';
  const originalGen=row=>row[2].trim().replace(/^\((.*)\)$/,'$1').replace(/(\d{4})-\b(\d{4})/g,'$1–$2').replace(/(\d{4})-(?=\)|$)/,'desde $1');
  const types={
    'volkswagen:golf':{'1H':'III','1J':'IV','5K':'VI','AU':'VII','CD':'VIII'},
    'bmw:serie3':{'346':'E46','390':'E90','3L':'F30'},
    'audi:a3':{'8L':'8L','8P':'8P','8V':'8V','8Y':'8Y'},
    'seat:leon':{'1M':'1M','1P':'1P','5F':'5F','KL':'KL'},
    'seat:ibiza':{'6K':'6K','6L':'6L','6J':'6J','KJ':'6F'}
  };
  function motorConflict(row){
    if(row.length!==7)return false;
    const diesel=/\b(?:TDI|HDI|DCI|CDI|CDTI|CRDI|TDCI)\b/i.test(row[1]);
    const petrol=/\b(?:TSI|TFSI|FSI)\b/i.test(row[1]);
    const liters=row[1].match(/\b([0-6])[.,](\d)\s*(?:TDI|TSI|TFSI|FSI|HDI|DCI|CDI|CDTI|CRDI|TDCI)\b/i);
    return (petrol && row[6]==='D') || (diesel && row[6]==='G') ||
      !!(liters && row[5]>0 && Math.abs(+liters[1]*1000+liters[2]*100-row[5])>180);
  }
  function generationFor(row,make,group){
    const imported=row.length===7 || row.length===11;
    const stated=imported?'':originalGen(row);
    const [start,end]=years(row);
    const base=make+':'+group;
    let key=base;
    if(make==='volkswagen' && /^t[456]$/.test(group)) return {gen:group.toUpperCase()};
    if(base==='nissan:qashqai' && /\+\s*2/.test(row[1]))key='nissan:qashqai2';
    if(imported){
      const name=row[1].replace(/^Nvo\.\s+/i,'').trim();
      // Utilizar el modelo más específico, p. ej. C4 Picasso antes que C4.
      const parts=name.split(/\s+/).slice(0,4);
      while(parts.length>1){
        const full=make+':'+norm(parts.join(' '));
        if(chronology[full] && !['volkswagen:golfgti','seat:leonst','seat:ibizast'].includes(full)){
          key=full;
          break;
        }
        parts.pop();
      }
      if(make==='bmw' && /^serie\d$/.test(group)){
        const variant=norm(name).match(/activetourer|grantourer|grancoupe|touring|compact|coupe|cabrio|granturismo/);
        const suffix=variant?.[0]==='granturismo'?'gt':variant?.[0];
        if(suffix && chronology[key+suffix])key+=suffix;
      }
    }
    const ranges=chronology[key]||[];
    function describe(range){
      const parent=chronology[base]?.find(([code,first,last])=>
        code.split('/').includes(range[0]) && range[1]>=first && (!last || range[1]<=last));
      return formatGen(parent || range);
    }
    if(!imported && stated && !/^\d{4}/.test(stated)){
      const code=norm(stated.split(' (')[0]);
      const direct=ranges.find(([label,first])=>Math.abs(first-start)<=2 &&
        label.split(/[ /()]+/).some(part=>norm(part)===code));
      return {gen:direct?formatGen(direct):stated};
    }
    if(!start || !ranges.length)return {gen:stated||unknown};
    const text=row.length===11?row[2].split(' Motor:')[0]:row[1];
    const codes=new Set(text.toUpperCase().split(/[^A-Z0-9]+/));
    if(make==='mercedesbenz'){
      const chassis=text.toUpperCase().match(/\b[WSCAXRV]?(\d{3})\b(?=\)|\/)/);
      if(chassis){
        const match=ranges.find(([label])=>label==='W'+chassis[1]);
        if(match && /\([WSCAXRV]?\d{3}\)|Tipo \d{3}\//i.test(text))
          return {gen:describe(match)};
      }
    }
    if(row.length===11){
      const type=text.match(/Tipo\s+([A-Z0-9]+)/i)?.[1]?.toUpperCase();
      const prefix=Object.keys(types[base]||{}).find(id=>type?.startsWith(id));
      const match=prefix && ranges.find(([code,first,last])=>code.split('/').includes(types[base][prefix]) &&
        start>=first-1 && (!last || start<=last+1));
      if(match)return {gen:describe(match),estimated:true};
    }
    const explicit=ranges.filter(([label,first,last])=>start>=first-1 && (!last||start<=last+1) &&
      label.split(/[ /()]+/).some(c=>/^(?:[A-Z]{1,2}\d{1,3}[A-Z]?|\d[A-Z]|I{2,3}|IV|VI{0,3})$/.test(c) && codes.has(c)));
    if(explicit.length===1)return {gen:describe(explicit[0])};
    // Un año de matriculación aislado no distingue generaciones solapadas.
    const lastYear=end;
    const started=ranges.filter(([,first,last])=>start>=first && (!last||start<=last));
    const fits=started.filter(([,first,last])=>!last || lastYear<=last);
    // Algunos periodos comerciales se prolongan hasta el cierre del listado.
    const continuing=started.filter(([,first,last])=>!last || last>start);
    const possible=fits.length?fits:row.length!==7?[]:
      lastYear>start && continuing.length===1 ? continuing : started;
    if(possible.length!==1)return {gen:stated||unknown};
    return {gen:describe(possible[0]),estimated:true};
  }
  function version(entry){
    const {row,gen}=entry;
    const [from,to]=years(row);
    const cc=row.length===7?row[5]:row[10];
    const engine=entry.review?'Motor por confirmar':row.length===7 || row.length===11 ?
      [cc>0?cc+' cm³':'',window.prxFuel(row[6]),row[4]+' CV'].filter(Boolean).join(' · ') :
      row[3].trim()+' · '+window.prxFuel(row[6]);
    return {gen,from,to,engine};
  }
  function fill(select,all,values,selected){
    select.replaceChildren(new Option(all,''));
    for(const value of values) select.add(new Option(value,value));
    if(selected && values.includes(selected)) select.value=selected;
  }
  let candidates=[];
  function compareGenerations(a,b){
    const first=label=>Number(label.match(/(?:19|20)\d{2}/)?.[0]||9999);
    return (a===unknown)-(b===unknown)||first(a)-first(b)||collator.compare(a,b);
  }
  function updateVersions(keep=0){
    byId('versionFilters').hidden=!model.value;
    if(!model.value){candidates=[];return;}
    const entries=index.filter(e=>e.make===brand.value && e.group===model.value);
    for(const e of entries) e.spec ??= version(e);
    const gens=[...new Set(entries.map(e=>e.spec.gen))].sort(compareGenerations);
    fill(generation,'Todas las generaciones',gens,keep>=1 && generation.value);
    generation.disabled=gens.length===1 && gens[0]===unknown;
    if(generation.disabled)generation.replaceChildren(new Option('Filtra por año o motor',''));
    const byGen=entries.filter(e=>!generation.value || e.spec.gen===generation.value);
    const yearsAvailable=new Set();
    for(const {spec} of byGen){
      for(let y=spec.from;y>=1886 && y<=spec.to && y<=currentYear;y++) yearsAvailable.add(String(y));
    }
    fill(yearSelect,'Todos los años',[...yearsAvailable].sort().reverse(),keep>=2 && yearSelect.value);
    const byYear=byGen.filter(({spec})=>!yearSelect.value ||
      (spec.from<=+yearSelect.value && spec.to>=+yearSelect.value));
    const engines=[...new Set(byYear.map(e=>e.spec.engine))].sort(collator.compare);
    fill(motor,'Todos los motores',engines,keep>=3 && motor.value);
    candidates=byYear.filter(e=>!motor.value || e.spec.engine===motor.value);
  }
  function changeFilters(keep){
    if(window.prxChosen || !keep) input.value='';
    updateVersions(keep);
    input.oninput();
  }
  brand.onchange=()=>{updateModels();changeFilters(0);};
  model.onchange=()=>changeFilters(0);
  generation.onchange=()=>changeFilters(1);
  yearSelect.onchange=()=>changeFilters(2);
  motor.onchange=()=>changeFilters(3);
  let index=[], makes=new Map();
  function label(r,review=motorConflict(r)){
    if(r.length===7) return r[0]+' '+r[1]+' · '+r[4]+' CV · '+(review?'Motor por confirmar':window.prxFuel(r[6]))+' · '+r[2]+(r[3]?'–'+r[3]:' en adelante');
    return r.slice(0,4).join(' · ')+(r.length===11 && r[8]?' · '+r[8]:'');
  }
  const generationCache=new WeakMap();
  function refresh(){
    const seen=new Set(), brands=new Map();
    const rows=[...window.PRX_CARS,...(window.prxSpain||[]),...(window.PRX_REFERENCES||[])];
    index=[];
    for(const original of rows){
      const key=norm(label(original));
      if(seen.has(key))continue;
      seen.add(key);
      const fix=window.prxCatalogCorrections?.[JSON.stringify(original)];
      const row=fix ? original.slice() : original;
      if(fix?.brand)row[0]=fix.brand;
      if(fix?.engine)[row[1],row[5],row[6]]=fix.engine;
      const make=norm(row[0]);
      brands.set(make,row[0]);
      const review=!fix?.engine && motorConflict(row);
      const fields=[make,norm(row[1]),review?'':norm(window.prxFuel(row[6])),row[4]+'cv'];
      if(row.length!==7) fields.push(norm(row[2]),norm(row[3]));
      if(row[7]) fields.push(norm(row[7]));
      if(!review && (row.length===7 || row.length===11)) fields.push(String(row.length===7?row[5]:row[10]));
      const title=fix?.model || family(row);
      fields.push(norm(title));
      const group=norm(title);
      if(!generationCache.has(row))generationCache.set(row,fix?.gen ? {gen:fix.gen,estimated:true} : generationFor(row,make,group));
      const {gen,estimated}=generationCache.get(row);
      if(gen!==unknown)fields.push(norm(gen.split(' (')[0]));
      // Ajustar el intervalo comercial a la generación sin modificar el catálogo.
      const end=row.length===7 && gen.match(/–(\d{4})\)$/);
      const display=end && +end[1]>=+row[2] && (!row[3] || +row[3]>+end[1]) ? row.slice() : row;
      if(display!==row)display[3]=end[1];
      index.push({row:display,engineEstimate:!!fix?.engine,review,make,fields,family:title,group,gen,estimated});
    }
    makes=brands;
    const selected=brand.value;
    brand.replaceChildren(new Option('Todas las marcas',''));
    for(const [id,name] of [...brands].sort((a,b)=>a[1].localeCompare(b[1],'es')))
      brand.add(new Option(name,id));
    if(brands.has(selected)) brand.value=selected;
    updateModels(model.value);
    updateVersions(3);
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
    const found=(model.value?candidates:index).filter(({row,make,fields})=>{
      if(brand.value && brand.value!==make) return false;
      if(peugeotModel && (row[0]!=='Peugeot' || !norm(row[1]).replace(/^e/,'').startsWith(peugeotModel))) return false;
      if(year){
        const [from,to]=years(row);
        if(!from || +year<from || +year>to)return false;
      }
      return terms.every(w=>{
        if(makes.has(w)) return make===w;
        if(/^\d+cv$/.test(w)) return w===row[4]+'cv';
        return fields.some(field=>field.includes(w));
      });
    });
    const groups=new Map();
    const byEngine=model.value && !motor.value && (generation.value || yearSelect.value ||
      found.every(e=>e.spec.gen===unknown));
    for(const entry of found){
      const detail=!model.value?'':byEngine?entry.spec.engine:
        entry.gen===unknown && entry.spec.from?'Año de referencia · '+entry.spec.from:entry.gen;
      const id=entry.make+'|'+entry.group+'|'+detail;
      const title=detail || entry.row[0]+' '+entry.family;
      if(!groups.has(id)) groups.set(id,{title,rows:[]});
      groups.get(id).rows.push(entry);
    }
    matches.scrollTop=0;
    if(found.length) {
      const summary=document.createElement('div');
      summary.className='matchCount';
      summary.textContent=found.length.toLocaleString('es-ES')+(found.length===1?' coincidencia':' coincidencias');
      matches.append(summary);
    }
    if (!found.length) matches.textContent = 'Sin coincidencias. Prueba a quitar un filtro o acortar la búsqueda.';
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
        paginate(rows,section,({row,gen,estimated,review,engineEstimate})=>{
          const button=document.createElement('button');
          const engine=document.createElement('strong');
          const meta=document.createElement('small');
          engine.textContent=row.length===7?row[1]:row[3].replace(/\s+\d+\s*cv\b/i,'').trim() || row[3];
          const period=row.length===7 ? row[2]+(row[3]?'–'+row[3]:' en adelante') :
            row.length===11 ? [row[2],row[8]].filter(Boolean).join(' · ') : row[2];
          const generationText=gen===unknown || (row.length!==7 && row.length!==11)?'':gen.split(' (')[0]+(estimated?' (estimada)':'');
          meta.textContent=[generationText,row[4]+' CV',review?'Motor por confirmar':window.prxFuel(row[6]),engineEstimate?"Motor orientativo":"",period].filter(Boolean).join(' · ');
          button.append(engine,meta);
          button.onclick=()=>{
            matches.hidden=true;
            input.value=label(row,review);
            window.prxChoose(row,review,engineEstimate);
            if(generationText){
              window.prxSummary+=' · Generación '+generationText;
              const info=document.createElement('p');
              info.className='note';
              info.textContent='Generación '+generationText;
              byId('result').querySelector('.rhead')?.after(info);
            }
            byId('result').scrollIntoView({block:'nearest'});
          };
          section.append(button);
        },15);
      }
      heading.onclick=versions;
      section.ontoggle=()=>{if(section.open)versions();};
      if(groups.size===1){section.open=true;versions();}
    }
    paginate([...groups.values()].sort((a,b)=>model.value && !byEngine?compareGenerations(a.title,b.title):collator.compare(a.title,b.title)),matches,renderGroup,20);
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
