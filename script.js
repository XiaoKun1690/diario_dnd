/* =========================================================
   TEMA CLARO / OSCURO
   ========================================================= */
const KEY_TEMA = 'dnd_tema';
function aplicarTema(tema){
  const sol = document.getElementById('icon-sun'); const luna = document.getElementById('icon-moon');
  if(tema === 'light'){ document.body.classList.add('light'); sol.style.display='none'; luna.style.display='block'; }
  else { document.body.classList.remove('light'); luna.style.display='none'; sol.style.display='block'; }
}
function toggleTema(){
  const esClaro = document.body.classList.contains('light'); const nuevo = esClaro ? 'dark' : 'light';
  aplicarTema(nuevo); localStorage.setItem(KEY_TEMA, nuevo);
}

/* =========================================================
   ALMACENAMIENTO Y UTILIDADES
   ========================================================= */
const KEY_PERSONAJES = 'dnd_personajes';
function getPersonajes(){ try { return JSON.parse(localStorage.getItem(KEY_PERSONAJES)) || []; } catch(e){ return []; } }
function setPersonajes(arr){ localStorage.setItem(KEY_PERSONAJES, JSON.stringify(arr)); }
function esc(str){ if(str === undefined || str === null) return ''; return String(str).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function flash(msg, elId){
  const el = document.getElementById(elId || 'saved'); if(!el) return;
  el.textContent = msg; setTimeout(()=> el.textContent = '', 1800);
}
function totalEnOro(p){ return (Number(p.platino)||0)*10 + (Number(p.oro)||0) + (Number(p.plata)||0)/10; }
function formatOro(valor){ return valor.toLocaleString('es-ES', {minimumFractionDigits:0, maximumFractionDigits:2}) + ' mo'; }

/* =========================================================
   CÁLCULO DE MODIFICADORES Y BONIFICADORES
   ========================================================= */
function calcularModificadores(){
  const attrs = ['str', 'dex', 'con', 'int', 'wis', 'cha'];
  const mods = {};

  attrs.forEach(attr => {
    const val = parseInt(document.getElementById('det-' + attr).value) || 10;
    const mod = Math.floor((val - 10) / 2);
    mods[attr] = mod;
    document.getElementById('mod-' + attr).textContent = (mod >= 0 ? '+' : '') + mod;
  });

  const prof = parseInt(document.getElementById('det-prof').value) || 0;

  // Salvaciones
  attrs.forEach(attr => {
    const isProf = document.getElementById('prof-sav-' + attr).checked;
    const total = mods[attr] + (isProf ? prof : 0);
    document.getElementById('det-sav-' + attr).value = (total >= 0 ? '+' : '') + total;
  });

  // Habilidades
  const skills = {
    acro: 'dex', anim: 'wis', arc: 'int', ath: 'str', dec: 'cha', his: 'int',
    ins: 'wis', inti: 'cha', inv: 'int', med: 'wis', nat: 'int', per: 'wis',
    act: 'cha', pers: 'cha', rel: 'int', sle: 'dex', ste: 'dex', sur: 'wis'
  };

  for (let skill in skills) {
    const attr = skills[skill];
    const isProf = document.getElementById('prof-skill-' + skill).checked;
    const total = mods[attr] + (isProf ? prof : 0);
    document.getElementById('det-skill-' + skill).value = (total >= 0 ? '+' : '') + total;
  }
}

/* =========================================================
   PESTAÑAS
   ========================================================= */
function cambiarTab(tab){
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelector(`.tab[data-tab="${tab}"]`).classList.add('active');
  ['personajes','estadisticas','dados','datos'].forEach(t => document.getElementById('tab-' + t).classList.add('hidden'));
  document.getElementById('tab-' + tab).classList.remove('hidden');
  if(tab === 'personajes') renderListaPersonajes();
  if(tab === 'estadisticas') renderEstadisticas();
}

/* =========================================================
   PERSONAJES - LISTA Y DETALLE
   ========================================================= */
let personajeActualId = null;

function renderListaPersonajes(){
  const cont = document.getElementById('lista-personajes'); const ps = getPersonajes();
  if(ps.length === 0){ cont.innerHTML = '<div class="empty" style="grid-column:1/-1">No hay personajes aún.</div>'; return; }
  cont.innerHTML = ps.map(p => {
    const claseNivel = [p.clase, p.nivel ? 'Nv. ' + p.nivel : ''].filter(Boolean).join(' · ');
    return `<div class="char-card" onclick="abrirPersonaje(${p.id})">
      <button class="del btn-red btn-sm" onclick="event.stopPropagation(); eliminarPersonaje(${p.id})">✕</button>
      <h3>${esc(p.nombre) || 'Sin nombre'}</h3>
      <div class="cls">${esc(claseNivel) || 'Sin clase'}${p.raza ? ' · ' + esc(p.raza) : ''}</div>
      <div><span class="coin">${p.platino||0} mpl</span><span class="coin">${p.oro||0} mo</span><span class="coin">${p.plata||0} mp</span></div>
      <div class="hp">HP ${esc(p.hp) || '—'} · CA ${esc(p.ca) || '—'}</div>
    </div>`;
  }).join('');
}

function nuevoPersonaje(){
  const p = {
    id: Date.now(), nombre:'', clase:'', nivel:'', raza:'', hp:'', ca:'', notas:'',
    alineamiento:'', iniciativa:'', prof:'', genero:'', edad:'', altura:'', peso:'', ojos:'', piel:'', pelo:'', retrato:'',
    str:'', dex:'', con:'', int:'', wis:'', cha:'',
    profSav:{ str:false, dex:false, con:false, int:false, wis:false, cha:false },
    profSkills:{ acro:false, anim:false, arc:false, ath:false, dec:false, his:false, ins:false, inti:false, inv:false, med:false, nat:false, per:false, act:false, pers:false, rel:false, sle:false, ste:false, sur:false },
    speed:'', fly:'', climb:'', swim:'', vision:'', condiciones:'', percepcion:'', inspiracion:'', agotamiento:'', sentidos:'',
    rasgos:'', competencias:'', personalidad:'', ideal:'', vinculo:'', defecto:'', rasgoTrasfondo:'', baratija:'', historia:'',
    aliados:'', grupos:'', spellAbil:'', spellAtk:'', spellDc:'', spellSlots:'',
    danoHecho:0, danoRecibido:0, log:[], platino:0, oro:0, plata:0,
    inventario:[], armas:[], hechizos:[], marcas:[]
  };
  const ps = getPersonajes(); ps.unshift(p); setPersonajes(ps); abrirPersonaje(p.id);
}

function cargarEjemplo(){
  const p = {
    id: Date.now(), nombre:'Kaelen Tormenta', clase:'Pícaro Arcano', nivel:3, raza:'Semielfo',
    hp:'24/24', ca:'15', iniciativa:'+3', prof:'+2', genero:'Masculino', edad:'25', altura:'1.80m', peso:'75kg', ojos:'Verdes', piel:'Clara', pelo:'Negro', retrato:'',
    notas:'Criminal buscando redención.', alineamiento:'Neutral',
    str:10, dex:16, con:12, int:14, wis:10, cha:14,
    profSav:{ str:false, dex:true, con:false, int:false, wis:false, cha:false },
    profSkills:{ acro:true, anim:false, arc:true, ath:false, dec:true, his:true, ins:true, inti:false, inv:true, med:false, nat:false, per:true, act:false, pers:true, rel:false, sle:true, ste:true, sur:false },
    speed:'30 ft.', fly:'', climb:'15 ft.', swim:'15 ft.', vision:'Visión en la oscuridad 60 ft.', condiciones:'', percepcion:'12', inspiracion:'No', agotamiento:'0', sentidos:'',
    rasgos:'Ataque Furtivo (2d6), Acción Astuta, Mano de Mago Legendaria, Visión en la Oscuridad, Ascendencia Feérica.',
    competencias:'Armaduras ligeras, Armas simples, Ballesta de mano, Espada larga, Estoque, Espada corta. Herramientas de ladrón. Idiomas: Común, Élfico, Jerga de Ladrones.',
    personalidad:'Soy frío y calculador.', ideal:'Libertad.', vinculo:'Mi gremio es mi familia.', defecto:'No puedo resistirme a una buena joya.', rasgoTrasfondo:'Criminal: Contacto criminal', baratija:'Una moneda antigua de un reino olvidado', historia:'Crecí en las calles de la ciudad...',
    aliados:'Lady Seraphine, El Gremio de Ladrones.', grupos:'Los Arcanos, La Guardia.',
    spellAbil:'Inteligencia', spellAtk:'+4', spellDc:'12', spellSlots:'2/2',
    danoHecho:18, danoRecibido:5,
    log:[
      { tipo:'hecho', cantidad:12, nota:'Ataque furtivo con espada corta', fecha:'10:30' },
      { tipo:'recibido', cantidad:5, nota:'Golpe de goblin', fecha:'10:35' },
      { tipo:'hecho', cantidad:6, nota:'Tajo de Viento', fecha:'10:40' }
    ],
    platino:0, oro:15, plata:30,
    inventario:[ { nombre:'Cuerda (15 m)', cant:1, peso:5, desc:'Cáñamo' }, { nombre:'Raciones (5 días)', cant:5, peso:0.5, desc:'Comida seca' }, { nombre:'Herramientas de ladrón', cant:1, peso:0.5, desc:'Ganzúas' } ],
    armas:[ { nombre:'Espada corta', dano:'1d6+3', rango:'Cuerpo', tipoDano:'Cortante', bonif:'+5', desc:'Finesse' }, { nombre:'Ballesta de mano', dano:'1d6+3', rango:'30/120', tipoDano:'Perforante', bonif:'+5', desc:'Recarga' } ],
    hechizos:[
      { nombre:'Mano de Mago', nivel:0, escuela:'Conjuración', tiempo:'1 acción', alcance:'30 pies', duracion:'1 minuto', componentes:'V, S', fuente:'Manual del Jugador', desc:'Mano espectral.' },
      { nombre:'Golpe Verdadero', nivel:0, escuela:'Adivinación', tiempo:'1 acción', alcance:'30 pies', duracion:'Concentración, 1 asalto', componentes:'S', fuente:'Manual del Jugador', desc:'Ventaja en el siguiente ataque.' },
      { nombre:'Tajo de Viento', nivel:0, escuela:'Conjuración', tiempo:'1 acción', alcance:'15 pies', duracion:'Instantáneo', componentes:'V, S', fuente:'Grimoire\'s Grimoire', desc:'1d8 cortante.' },
      { nombre:'Armadura de Mago', nivel:1, escuela:'Abjuración', tiempo:'1 acción', alcance:'Toque', duracion:'8 horas', componentes:'V, S, M', fuente:'Manual del Jugador', desc:'CA base 13 + Des.' },
      { nombre:'Asalto del Loto Negro', nivel:1, escuela:'Ilusión', tiempo:'Especial', alcance:'Personal', duracion:'1 minuto', componentes:'V, S, M', fuente:'Compendium', desc:'3 golpes con efectos.' },
      { nombre:'Velo de Sombra', nivel:1, escuela:'Ilusión', tiempo:'1 acción', alcance:'Personal', duracion:'Concentración, 1 hora', componentes:'V, S', fuente:'Mirt\'s Guide', desc:'Ventaja en Sigilo.' }
    ],
    marcas:[ { icono:'🎭', nombre:'Tatuaje del Gremio', desc:'Símbolo del Gremio en el antebrazo.' } ]
  };
  const ps = getPersonajes(); ps.unshift(p); setPersonajes(ps); abrirPersonaje(p.id); flash('Personaje de ejemplo cargado');
}

function abrirPersonaje(id){
  personajeActualId = id; const p = getPersonajes().find(x => x.id === id); if(!p) return;
  document.getElementById('vista-lista').classList.add('hidden'); document.getElementById('vista-detalle').classList.remove('hidden');
  
  const campos = ['nombre-input','clase','nivel','raza','hp','ca','iniciativa','prof','genero','edad','altura','peso','ojos','piel','pelo','alineamiento','notas','retrato',
                  'str','dex','con','int','wis','cha',
                  'speed','fly','climb','swim','vision','percepcion','inspiracion','agotamiento','condiciones','sentidos',
                  'rasgos','competencias','personalidad','ideal','vinculo','defecto','rasgo-trasfondo','baratija','historia',
                  'aliados','grupos','spell-abil','spell-atk','spell-dc','spell-slots','dano-hecho','dano-recibido','platino','oro','plata'];
  
  campos.forEach(campo => {
    const el = document.getElementById('det-' + campo);
    if(el) {
      let key = campo.replace('-input', '').replace(/-/g, '');
      if(campo === 'rasgo-trasfondo') key = 'rasgoTrasfondo';
      if(campo === 'spell-abil') key = 'spellAbil';
      if(campo === 'spell-atk') key = 'spellAtk';
      if(campo === 'spell-dc') key = 'spellDc';
      if(campo === 'spell-slots') key = 'spellSlots';
      if(campo === 'dano-hecho') key = 'danoHecho';
      if(campo === 'dano-recibido') key = 'danoRecibido';
      el.value = p[key] !== undefined ? p[key] : '';
    }
  });
  document.getElementById('det-nombre').textContent = p.nombre || '';

  if(p.profSav){
    for(let key in p.profSav){
      const el = document.getElementById('prof-sav-' + key);
      if(el) el.checked = p.profSav[key];
    }
  }

  if(p.profSkills){
    for(let key in p.profSkills){
      const el = document.getElementById('prof-skill-' + key);
      if(el) el.checked = p.profSkills[key];
    }
  }

  calcularModificadores();
  renderItems('inventario'); renderItems('armas'); renderItems('hechizos'); renderItems('marcas'); renderLog();
}

function volverLista(){ personajeActualId = null; document.getElementById('vista-detalle').classList.add('hidden'); document.getElementById('vista-lista').classList.remove('hidden'); renderListaPersonajes(); }
function borrarPersonajeActual(){ if(personajeActualId == null) return; if(!confirm('¿Eliminar este personaje?')) return; setPersonajes(getPersonajes().filter(p => p.id !== personajeActualId)); volverLista(); }
function eliminarPersonaje(id){ if(!confirm('¿Eliminar este personaje?')) return; setPersonajes(getPersonajes().filter(p => p.id !== id)); renderListaPersonajes(); }

function actualizarPersonaje(){
  if(personajeActualId == null) return; const ps = getPersonajes(); const idx = ps.findIndex(p => p.id === personajeActualId); if(idx === -1) return;
  const p = ps[idx];
  
  const campos = ['nombre-input','clase','nivel','raza','hp','ca','iniciativa','prof','genero','edad','altura','peso','ojos','piel','pelo','alineamiento','notas','retrato',
                  'str','dex','con','int','wis','cha',
                  'speed','fly','climb','swim','vision','percepcion','inspiracion','agotamiento','condiciones','sentidos',
                  'rasgos','competencias','personalidad','ideal','vinculo','defecto','rasgo-trasfondo','baratija','historia',
                  'aliados','grupos','spell-abil','spell-atk','spell-dc','spell-slots','platino','oro','plata'];

  campos.forEach(campo => {
    const el = document.getElementById('det-' + campo);
    if(el) {
      let key = campo.replace('-input', '').replace(/-/g, '');
      if(campo === 'rasgo-trasfondo') key = 'rasgoTrasfondo';
      if(campo === 'spell-abil') key = 'spellAbil';
      if(campo === 'spell-atk') key = 'spellAtk';
      if(campo === 'spell-dc') key = 'spellDc';
      if(campo === 'spell-slots') key = 'spellSlots';
      if(campo === 'nivel') p[key] = parseInt(el.value) || '';
      else if(campo === 'platino' || campo === 'oro' || campo === 'plata') p[key] = parseInt(el.value) || 0;
      else p[key] = el.value;
    }
  });

  if(!p.profSav) p.profSav = {};
  ['str','dex','con','int','wis','cha'].forEach(attr => {
    p.profSav[attr] = document.getElementById('prof-sav-' + attr).checked;
  });

  if(!p.profSkills) p.profSkills = {};
  ['acro','anim','arc','ath','dec','his','ins','inti','inv','med','nat','per','act','pers','rel','sle','ste','sur'].forEach(skill => {
    p.profSkills[skill] = document.getElementById('prof-skill-' + skill).checked;
  });

  ps[idx] = p; setPersonajes(ps); document.getElementById('det-nombre').textContent = p.nombre || ''; flash('Guardado');
}

/* =========================================================
   LOG DE DAÑO
   ========================================================= */
function agregarLog(){
  if(personajeActualId == null) return; const ps = getPersonajes(); const idx = ps.findIndex(p => p.id === personajeActualId); if(idx === -1) return;
  const tipo = document.getElementById('log-tipo').value; const cantidad = parseInt(document.getElementById('log-cantidad').value); const nota = document.getElementById('log-nota').value.trim();
  if(!cantidad || cantidad <= 0) return;
  const p = ps[idx]; if(!p.log) p.log = [];
  p.log.unshift({ tipo, cantidad, nota, fecha: new Date().toLocaleTimeString('es-ES', {hour: '2-digit', minute:'2-digit'}) });
  if(tipo === 'hecho') p.danoHecho = (p.danoHecho || 0) + cantidad;
  if(tipo === 'recibido') p.danoRecibido = (p.danoRecibido || 0) + cantidad;
  ps[idx] = p; setPersonajes(ps);
  document.getElementById('log-cantidad').value = ''; document.getElementById('log-nota').value = '';
  document.getElementById('det-dano-hecho').value = p.danoHecho || 0; document.getElementById('det-dano-recibido').value = p.danoRecibido || 0;
  renderLog(); flash('Registrado');
}

function eliminarEntradaLog(index){
  if(personajeActualId == null) return; const ps = getPersonajes(); const idx = ps.findIndex(p => p.id === personajeActualId); if(idx === -1) return;
  const p = ps[idx]; const entrada = p.log[index];
  if(entrada){
    if(entrada.tipo === 'hecho') p.danoHecho = Math.max(0, (p.danoHecho || 0) - entrada.cantidad);
    if(entrada.tipo === 'recibido') p.danoRecibido = Math.max(0, (p.danoRecibido || 0) - entrada.cantidad);
  }
  p.log.splice(index, 1); ps[idx] = p; setPersonajes(ps);
  document.getElementById('det-dano-hecho').value = p.danoHecho || 0; document.getElementById('det-dano-recibido').value = p.danoRecibido || 0;
  renderLog(); flash('Entrada eliminada');
}

function renderLog(){
  const cont = document.getElementById('lista-log'); const p = getPersonajes().find(x => x.id === personajeActualId);
  if(!p || !p.log || p.log.length === 0){ cont.innerHTML = '<li style="justify-content:center;color:var(--muted);font-style:italic;padding:10px">Sin registros recientes</li>'; return; }
  cont.innerHTML = p.log.map((l, i) => {
    let prefix = ''; let cls = '';
    if(l.tipo === 'hecho') { prefix = '⚔️ Realizado'; cls = 'log-dmg'; }
    if(l.tipo === 'recibido') { prefix = '🛡️ Recibido'; cls = 'log-dmg'; }
    if(l.tipo === 'curado') { prefix = '💚 Curación'; cls = 'log-heal'; }
    return `<li><span><small style="color:var(--muted)">${l.fecha}</small> ${prefix} ${l.nota ? '- ' + esc(l.nota) : ''}</span><div style="display:flex; align-items:center; gap:8px;"><span class="${cls}">${l.tipo === 'curado' ? '+' : '-'}${l.cantidad}</span><button class="btn-del-log" onclick="eliminarEntradaLog(${i})" title="Eliminar entrada">✕</button></div></li>`;
  }).join('');
}

/* =========================================================
   ITEMS
   ========================================================= */
function getItemLista(tipo){ const p = getPersonajes().find(x => x.id === personajeActualId); if(!p) return []; return p[tipo] || []; }
function setItemLista(tipo, arr){ const ps = getPersonajes(); const idx = ps.findIndex(p => p.id === personajeActualId); if(idx === -1) return; ps[idx][tipo] = arr; setPersonajes(ps); }
function calcularPesoTotal(){ const items = getItemLista('inventario'); return items.reduce((sum, it) => { const cant = Number(it.cant) || 1; const peso = Number(it.peso) || 0; return sum + cant * peso; }, 0); }

function renderItems(tipo){
  const cont = document.getElementById('lista-' + tipo); const items = getItemLista(tipo);
  if(!items || items.length === 0){ cont.innerHTML = '<li style="justify-content:center;color:var(--muted);font-style:italic">Vacío</li>'; }
  else {
    cont.innerHTML = items.map((it, i) => {
      let meta = '';
      if(tipo === 'inventario'){ const partes = []; if(it.cant) partes.push(`×${esc(it.cant)}`); if(it.peso) { const lb = (it.peso * 2.20462).toFixed(1); partes.push(`${esc(it.peso)} kg / ${lb} lb por ud`); } if(partes.length) meta = `<span class="item-meta">${partes.join(' · ')}</span>`; }
      if(tipo === 'armas'){ const partes = []; if(it.dano) partes.push(`Daño: ${esc(it.dano)}`); if(it.rango) partes.push(`Rango: ${esc(it.rango)}`); if(it.tipoDano) partes.push(`Tipo: ${esc(it.tipoDano)}`); if(it.bonif) partes.push(`Ataque: ${esc(it.bonif)}`); if(partes.length) meta = `<span class="item-meta">${partes.join(' · ')}</span>`; }
      if(tipo === 'hechizos'){ const partes = []; if(it.nivel) partes.push(it.nivel == 0 ? 'Truco' : `Nivel ${esc(it.nivel)}`); if(it.escuela) partes.push(esc(it.escuela)); if(it.tiempo) partes.push(`Tiempo: ${esc(it.tiempo)}`); if(it.alcance) partes.push(`Alcance: ${esc(it.alcance)}`); if(it.duracion) partes.push(`Duración: ${esc(it.duracion)}`); if(it.componentes) partes.push(`Comp: ${esc(it.componentes)}`); if(it.fuente) partes.push(`Fuente: ${esc(it.fuente)}`); if(partes.length) meta = `<span class="item-meta">${partes.join(' · ')}</span>`; }
      if(tipo === 'marcas'){ meta = `<span class="item-meta">${esc(it.desc)}</span>`; }

      const desc = (it.desc && tipo !== 'marcas') ? `<span class="item-desc">${esc(it.desc)}</span>` : '';
      let nombreDisplay = esc(it.nombre);
      if(tipo === 'marcas') nombreDisplay = `<span style="font-size:1.2rem; margin-right:5px">${esc(it.icono)}</span> ${esc(it.nombre)}`;
      if(tipo === 'hechizos' && it.nivel == 0) nombreDisplay += ' <span class="badge badge-cantrip">Truco</span>';
      else if(tipo === 'hechizos' && it.nivel == 1) nombreDisplay += ' <span class="badge badge-level1">Nv 1</span>';

      return `<li><div class="item-body"><span class="item-name"><b>${nombreDisplay}</b></span>${meta}${desc}</div><div class="item-actions"><button class="btn-red btn-sm" onclick="eliminarItem('${tipo}', ${i})">✕</button></div></li>`;
    }).join('');
  }
  if(tipo === 'inventario'){ const totalKg = calcularPesoTotal(); const totalLb = totalKg * 2.20462; document.getElementById('total-peso').textContent = 'Peso total: ' + totalKg.toLocaleString('es-ES', {maximumFractionDigits:2}) + ' kg / ' + totalLb.toLocaleString('es-ES', {maximumFractionDigits:2}) + ' lb'; }
}

function agregarItem(tipo){
  if(personajeActualId == null) return; let nombre; const extra = {};
  if(tipo === 'inventario'){ nombre = document.getElementById('inv-nombre').value.trim(); if(!nombre) return; extra.cant = parseInt(document.getElementById('inv-cant').value) || 1; extra.peso = parseFloat(document.getElementById('inv-peso').value) || 0; extra.desc = document.getElementById('inv-desc').value.trim(); ['inv-nombre','inv-desc'].forEach(id => document.getElementById(id).value = ''); document.getElementById('inv-cant').value = 1; document.getElementById('inv-peso').value = ''; }
  else if(tipo === 'armas'){ nombre = document.getElementById('arma-nombre').value.trim(); if(!nombre) return; extra.dano = document.getElementById('arma-dano').value.trim(); extra.rango = document.getElementById('arma-rango').value.trim(); extra.tipoDano = document.getElementById('arma-tipo').value.trim(); extra.bonif = document.getElementById('arma-bonif').value.trim(); extra.desc = document.getElementById('arma-desc').value.trim(); ['arma-nombre','arma-dano','arma-rango','arma-tipo','arma-bonif','arma-desc'].forEach(id => document.getElementById(id).value = ''); }
  else if(tipo === 'hechizos'){ nombre = document.getElementById('hechizo-nombre').value.trim(); if(!nombre) return; extra.nivel = document.getElementById('hechizo-nivel').value.trim(); extra.escuela = document.getElementById('hechizo-escuela').value.trim(); extra.tiempo = document.getElementById('hechizo-tiempo').value.trim(); extra.alcance = document.getElementById('hechizo-alcance').value.trim(); extra.duracion = document.getElementById('hechizo-duracion').value.trim(); extra.componentes = document.getElementById('hechizo-componentes').value.trim(); extra.fuente = document.getElementById('hechizo-fuente').value.trim(); extra.desc = document.getElementById('hechizo-desc').value.trim(); ['hechizo-nombre','hechizo-nivel','hechizo-escuela','hechizo-tiempo','hechizo-alcance','hechizo-duracion','hechizo-componentes','hechizo-fuente','hechizo-desc'].forEach(id => document.getElementById(id).value = ''); }
  else if(tipo === 'marcas'){ const select = document.getElementById('marca-icono'); extra.icono = select.value; nombre = document.getElementById('marca-nombre').value.trim(); if(!nombre) return; extra.desc = document.getElementById('marca-desc').value.trim(); ['marca-nombre','marca-desc'].forEach(id => document.getElementById(id).value = ''); }
  const arr = getItemLista(tipo).slice(); arr.push({ nombre, ...extra }); setItemLista(tipo, arr); renderItems(tipo); flash('Añadido');
}

function eliminarItem(tipo, index){ const arr = getItemLista(tipo).slice(); arr.splice(index, 1); setItemLista(tipo, arr); renderItems(tipo); }

/* =========================================================
   ESTADÍSTICAS
   ========================================================= */
function renderEstadisticas(){
  const cont = document.getElementById('tabla-stats'); const ps = getPersonajes();
  if(ps.length === 0){ cont.innerHTML = '<div class="empty">No hay personajes para comparar todavía.</div>'; return; }
  const filas = ps.map(p => ({ id: p.id, nombre: p.nombre || 'Sin nombre', clase: p.clase || '', nivel: p.nivel || '', dinero: totalEnOro(p), danoHecho: Number(p.danoHecho) || 0, danoRecibido: Number(p.danoRecibido) || 0, armas: (p.armas || []).length, hechizos: (p.hechizos || []).length }));
  function rankear(arr, key){ const ordenados = [...arr].sort((a,b) => b[key]-a[key]); const mapa = {}; ordenados.forEach((f, i) => { mapa[f.id] = i + 1; }); return mapa; }
  const rankDinero = rankear(filas, 'dinero'); const rankHecho = rankear(filas, 'danoHecho'); const rankRecibido = rankear(filas, 'danoRecibido');
  const mediaDinero = filas.reduce((s,f)=>s+f.dinero,0)/filas.length; const mediaHecho = filas.reduce((s,f)=>s+f.danoHecho,0)/filas.length; const mediaRecibido = filas.reduce((s,f)=>s+f.danoRecibido,0)/filas.length;
  function rankBadge(n){ if(n === 1) return '<span class="rank gold">1</span>'; if(n === 2) return '<span class="rank silver">2</span>'; if(n === 3) return '<span class="rank bronze">3</span>'; return `<span class="rank">${n}</span>`; }
  const filasOrdenadas = [...filas].sort((a,b) => b.dinero - a.dinero);
  const filasHTML = filasOrdenadas.map(f => {
    const claseNivel = [f.clase, f.nivel ? 'Nv. ' + f.nivel : ''].filter(Boolean).join(' · ');
    return `<tr><td>${esc(f.nombre)}${claseNivel ? ` <small style="color:var(--muted)">(${esc(claseNivel)})</small>` : ''}</td><td class="num">${rankBadge(rankDinero[f.id])}<span class="total-dinero">${formatOro(f.dinero)}</span></td><td class="num">${rankBadge(rankHecho[f.id])} ${f.danoHecho}</td><td class="num">${rankBadge(rankRecibido[f.id])} ${f.danoRecibido}</td><td class="num">${f.armas}</td><td class="num">${f.hechizos}</td></tr>`;
  }).join('');
  cont.innerHTML = `<div class="stats-scroll"><table class="stats-table"><thead><tr><th>Personaje</th><th style="text-align:right">Dinero total (mo)</th><th style="text-align:right">Daño realizado</th><th style="text-align:right">Daño recibido</th><th style="text-align:right">Armas</th><th style="text-align:right">Hechizos</th></tr></thead><tbody>${filasHTML}</tbody><tfoot><tr style="border-top:2px solid var(--gold)"><td style="font-weight:700;color:var(--gold)">Media del grupo</td><td class="num" style="font-weight:700">${formatOro(mediaDinero)}</td><td class="num" style="font-weight:700">${mediaHecho.toFixed(1)}</td><td class="num" style="font-weight:700">${mediaRecibido.toFixed(1)}</td><td class="num">—</td><td class="num">—</td></tr></tfoot></table></div>`;
}

/* =========================================================
   EXPORTAR / IMPORTAR / BORRAR (CAMPAÑA COMPLETA)
   ========================================================= */
function exportar(){ const data = { personajes: getPersonajes(), exportado: new Date().toISOString() }; const blob = new Blob([JSON.stringify(data, null, 2)], {type:'application/json'}); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'campana_dnd_' + new Date().toISOString().slice(0,10) + '.json'; document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url); }

function importar(ev){ 
  const file = ev.target.files[0]; 
  if(!file){ return; } 
  
  const reader = new FileReader(); 
  reader.onload = e => { 
    try { 
      const data = JSON.parse(e.target.result); 
      
      if (!data || !Array.isArray(data.personajes)) {
        throw new Error('El archivo no es una campaña válida. Asegúrate de que sea un archivo exportado desde el botón "Exportar Campaña" (debe contener una lista de personajes).');
      }
      
      const persImport = data.personajes;
      
      if (persImport.length === 0) {
        throw new Error('El archivo de campaña está vacío.');
      }

      const reemplazar = confirm(
        '¿Cómo quieres importar esta campaña?\n\n' +
        'Aceptar = Reemplazar todos los personajes actuales.\n' +
        'Cancelar = Cancelar la importación (no se hará nada).'
      );

      if (!reemplazar) {
        ev.target.value = '';
        return; 
      }

      setPersonajes(persImport); 
      renderListaPersonajes(); 
      alert('Campaña importada correctamente. Se han cargado ' + persImport.length + ' personaje/s.'); 
      
    } catch(err){ 
      alert('Error al importar: ' + err.message); 
    } 
    
    ev.target.value = ''; 
  }; 
  reader.readAsText(file); 
}

function borrarTodo(){ if(!confirm('¿Borrar TODOS los personajes? Esta acción no se puede deshacer.')) return; localStorage.removeItem(KEY_PERSONAJES); volverLista(); renderEstadisticas(); }

/* =========================================================
   EXPORTAR / IMPORTAR (PERSONAJE INDIVIDUAL)
   ========================================================= */
function exportarPersonajeIndividual() {
  if (personajeActualId == null) return;
  const p = getPersonajes().find(x => x.id === personajeActualId);
  if (!p) return;
  
  const blob = new Blob([JSON.stringify(p, null, 2)], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'pj_' + (p.nombre ? p.nombre.replace(/\s+/g, '_') : 'sin_nombre') + '.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  flash('PJ exportado');
}

function importarPersonajeIndividual(ev) {
  const file = ev.target.files[0];
  if (!file) return;
  
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const p = JSON.parse(e.target.result);
      
      if (!p || p.id === undefined || p.nombre === undefined || p.personajes !== undefined) {
        throw new Error('El archivo no parece ser un personaje válido. Asegúrate de que sea un archivo exportado con "Exportar este PJ".');
      }
      
      const nuevoP = { ...p, id: Date.now() };
      
      const ps = getPersonajes();
      ps.unshift(nuevoP);
      setPersonajes(ps);
      
      alert('Personaje importado correctamente.');
      volverLista();
    } catch(err) {
      alert('Error al importar el personaje: ' + err.message);
    }
  };
  reader.readAsText(file);
  ev.target.value = '';
}

/* =========================================================
   SONIDO DE DADOS (Web Audio API)
   ========================================================= */
function reproducirSonidoDado() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    // Sonido tipo "clac" de madera/plástico
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.1);
    
    gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
    
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.1);
  } catch(e) {
    console.log('Audio no soportado');
  }
}

/* =========================================================
   LANZADOR DE DADOS
   ========================================================= */
let dadoActual = 20;
let historialDados = [];

function seleccionarDado(caras) {
  dadoActual = caras;
  document.querySelectorAll('.btn-dice').forEach(btn => {
    btn.classList.remove('active');
    if(parseInt(btn.dataset.caras) === caras) {
      btn.classList.add('active');
    }
  });
}

function tirarDado() {
  const cant = parseInt(document.getElementById('dice-cant').value) || 1;
  const mod = parseInt(document.getElementById('dice-mod').value) || 0;
  
  const resNum = document.getElementById('dice-num');
  const resDetail = document.getElementById('dice-detail');
  const resBox = document.getElementById('dice-resultado');
  const btnTirar = document.getElementById('btn-tirar');
  
  btnTirar.disabled = true;
  resBox.classList.add('rolling');
  resBox.classList.remove('natural-20', 'natural-1');
  
  setTimeout(() => {
    let total = 0;
    let tiradas = [];
    
    for(let i=0; i<cant; i++) {
      const t = Math.floor(Math.random() * dadoActual) + 1;
      tiradas.push(t);
      total += t;
    }
    
    const totalFinal = total + mod;
    
    resBox.classList.remove('rolling');
    resNum.textContent = totalFinal;
    
    let detalleTexto = `${cant}d${dadoActual} [${tiradas.join(', ')}]`;
    if (mod !== 0) detalleTexto += ` ${mod >= 0 ? '+' : '-'} ${Math.abs(mod)}`;
    
    if (dadoActual === 20 && cant === 1) {
      if (tiradas[0] === 20) {
        resBox.classList.add('natural-20');
        detalleTexto += ' ¡CRÍTICO!';
      } else if (tiradas[0] === 1) {
        resBox.classList.add('natural-1');
        detalleTexto += ' ¡PIFIA!';
      }
    }
    
    resDetail.textContent = detalleTexto;
    
    // Reproducir sonido justo al terminar
    reproducirSonidoDado();

    historialDados.unshift({
      texto: `${cant}d${dadoActual} ${mod !== 0 ? (mod >= 0 ? '+' : '-') + Math.abs(mod) : ''} = ${totalFinal} (${tiradas.join(', ')})`,
      fecha: new Date().toLocaleTimeString('es-ES', {hour: '2-digit', minute:'2-digit', second:'2-digit'})
    });
    
    if (historialDados.length > 30) historialDados.pop();
    
    renderHistorialDados();
    btnTirar.disabled = false;
  }, 600);
}

function renderHistorialDados() {
  const cont = document.getElementById('lista-dados');
  if (historialDados.length === 0) {
    cont.innerHTML = '<li style="justify-content:center;color:var(--muted);font-style:italic">Sin tiradas todavía</li>';
    return;
  }
  cont.innerHTML = historialDados.map(h => `
    <li>
      <span><small style="color:var(--muted)">${h.fecha}</small> ${h.texto}</span>
    </li>
  `).join('');
}

function borrarHistorialDados() {
  if(!confirm('¿Borrar todo el historial de tiradas?')) return;
  historialDados = [];
  renderHistorialDados();
}

/* =========================================================
   INICIALIZAR
   ========================================================= */
(function initTema(){ const temaGuardado = localStorage.getItem(KEY_TEMA); aplicarTema(temaGuardado === 'light' ? 'light' : 'dark'); })();
renderListaPersonajes();
renderHistorialDados();