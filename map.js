(() => {
  const regions=window.prxProvinces;
  const normalize=s=>String(s||'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const names=new Map(regions.map(([name])=>[normalize(name),name]));
  const aliases={'A Coruña':['La Coruña','Coruña'],'Álava':['Araba'],'Alicante':['Alacant'],'Castellón':['Castelló'],'Gipuzkoa':['Guipúzcoa'],'Bizkaia':['Vizcaya','Bilbao'],'Illes Balears':['Baleares','Islas Baleares','Mallorca','Ibiza','Menorca','Palma'],'Santa Cruz de Tenerife':['Tenerife','La Palma','La Gomera','El Hierro'],'Las Palmas':['Gran Canaria','Lanzarote','Fuerteventura','Las Palmas de Gran Canaria'],'Madrid':['Comunidad de Madrid'],'Asturias':['Oviedo','Gijón'],'Cantabria':['Santander'],'Navarra':['Pamplona'],'La Rioja':['Logroño'],'Lleida':['Lérida'],'Girona':['Gerona'],'Ourense':['Orense'],'Murcia':['Región de Murcia']};
  for(const [name,list] of Object.entries(aliases)) for(const alias of list) names.set(normalize(alias),name);
  const province=d=>{
    const value=(d.provincia||d.ciudad||'').trim();
    return names.get(normalize(value))||value;
  };
  const id=k=>document.getElementById(k);
  let counts=new Map();
  function mount(){
    const map=id('spainMap');
    map.innerHTML=`<svg viewBox="0 0 680 575" role="group" aria-label="Provincias y ciudades autónomas de España">
      <rect x="4" y="470" width="270" height="100" rx="8" class="inset"/>
      <text x="64" y="489" class="legendText">CANARIAS</text>
      ${regions.map(([name,code,path,x,y])=>`<g role="button" tabindex="0" data-code="${code}" aria-pressed="false">
      <title>${name}</title><path d="${path}" fill-rule="evenodd"/>
      ${['CE','ML'].includes(code)?`<rect x="${x-39}" y="505" width="78" height="42" rx="6"/>`:''}
      <text x="${x}" y="${y+4}">${['CE','ML'].includes(code)?name:code}</text></g>`).join('')}
    </svg>`;
    function choose(name){
      id('dSearch').value='';
      id('dProv').value=name;
      id('dProv').dispatchEvent(new Event('change'));
      if(matchMedia('(max-width:850px)').matches) id('zoneResults').scrollIntoView({block:'start'});
    }
    id('allZones').onclick=()=>choose('');
    for(const [name,code] of regions){
      const g=map.querySelector('[data-code="'+code+'"]');
      g.onclick=()=>choose(name);
      g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(name);}};
      g.onmouseenter=g.onfocus=()=>{id('mapHint').textContent=name+' · '+(counts.get(name)||0)+' fichas';};
      g.onmouseleave=g.onblur=()=>{id('mapHint').textContent=id('dProv').value||'Selecciona una provincia';};
    }
  }
  function update(rows,chosen,total){
    counts=new Map();
    for(const d of rows.filter(d=>d.activo)){
      const name=province(d);
      counts.set(name,(counts.get(name)||0)+1);
    }
    for(const [name,code] of regions){
      const g=id('spainMap').querySelector('[data-code="'+code+'"]');
      const count=counts.get(name)||0;
      g.classList.toggle('covered',count>0);
      g.setAttribute('aria-pressed',String(name===chosen));
      g.setAttribute('aria-label',name+' · '+count+' fichas');
    }
    id('mapHint').textContent=chosen||'Selecciona una provincia';
    id('zoneTitle').textContent=(chosen||'Todas las zonas')+' · '+total;
  }
  window.prxMap={mount,province,update,all:regions.map(r=>r[0])};
})();
