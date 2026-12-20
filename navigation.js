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
  for (const id of ['disciplinas','faq','distribuidores','colabora']) {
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
  const norm = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
  const selects = ['sMarca','sModelo','sGen','sMotor'].map(byId);
  input.oninput = () => {
    const words = input.value.split(/\s+/).map(norm).filter(Boolean);
    matches.replaceChildren();
    matches.hidden = !words.length;
    if (!words.length) return;
    const found = window.PRX_CARS.filter(row => {
      const key = norm(row.slice(0,4).join(' '));
      return words.every(w => key.includes(w));
    });
    if (!found.length) matches.textContent = 'Sin coincidencias. Prueba solo con la marca y el modelo.';
    for (const row of found.slice(0,12)) {
      const button = document.createElement('button');
      button.textContent = row.slice(0,4).join(' · ');
      button.onclick = () => {
        matches.hidden = true;
        input.value = '';
        selects.forEach((select,i) => {
          select.value = row[i];
          select.dispatchEvent(new Event('change',{bubbles:true}));
        });
        byId('result').scrollIntoView({block:'nearest'});
      };
      matches.append(button);
    }
  };
  input.onfocus = input.oninput;
  input.onkeydown = e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); matches.firstElementChild?.focus(); }
    if (e.key === 'Enter' && !matches.hidden) matches.firstElementChild?.click();
  };
  matches.onkeydown = e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      (e.key === 'ArrowDown' ? e.target.nextElementSibling : e.target.previousElementSibling || input)?.focus();
    }
  };
  document.addEventListener('keydown',e => { if(e.key==='Escape') matches.hidden=true; });
  document.addEventListener('click',e => {if(!e.target.closest('.quickSearch')) matches.hidden=true;});
  document.querySelector('.quickSearch').addEventListener('focusout',e=>{
    if(!e.currentTarget.contains(e.relatedTarget)) matches.hidden=true;
  });
  const menu = document.querySelector('#panelOk .shortcuts');
  menu.replaceChildren();
  const sections = {agenda:'Agenda',archivo:'Archivo',toolsPanel:'Herramientas',cuentaBox:'Mi cuenta',miembrosBox:'Miembros',adminBox:'Consultas',catAdmin:'Catálogo',distAdmin:'Distribuidores',colabAdmin:'Talleres',webAdmin:'Web'};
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
