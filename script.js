/* =========================================================
   TEMA CLARO / OSCURO
   ========================================================= */
const KEY_TEMA = 'dnd_tema';

function aplicarTema(tema){
  const sol  = document.getElementById('icon-sun');
  const luna = document.getElementById('icon-moon');
  if(tema === 'light'){
    document.body.classList.add('light');
    sol.style.display  = 'none';
    luna.style.display = 'block';
  } else {
    document.body.classList.remove('light');
    luna.style.display = 'none';
    sol.style.display  = 'block';
  }
}

function toggleTema(){
  const esClaro = document.body.classList.contains('light');
  const nuevo = esClaro ? 'dark' : 'light';
  aplicarTema(nuevo);
  localStorage.setItem(KEY_TEMA, nuevo);
}

/* =========================================================
   ALMACENAMIENTO
   ========================================================= */
const KEY_PERSONAJES = 'dnd_personajes';

function getPersonajes(){
  try { return JSON.parse(localStorage.getItem(KEY_PERSONAJES)) || []; }
  catch(e){ return []; }
}
function setPersonajes(arr){ localStorage.setItem(KEY_PERSONAJES, JSON.stringify(arr)); }

function esc(str){
  if(str === undefined || str === null) return '';
  return String(str).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function flash(msg, elId){
  const el = document.getElementById(elId || 'saved');
  if(!el) return;
  el.textContent = msg;
  setTimeout(()=> el.textContent = '', 1800);
}

/* =========================================================
   MONEDAS
   ========================================================= */
function totalEnOro(p){
  const mpl = Number(p.platino) || 0;
  const mo  = Number(p.oro)     || 0;
  const mp  = Number(p.plata)   || 0;
  return mpl * 10 + mo + mp / 10;
}
function formatOro(valor){
  return valor.toLocaleString('es-ES', {minimumFractionDigits:0, maximumFractionDigits:2}) + ' mo';
}

/* =========================================================
   PESTAÑAS
   ========================================================= */
function cambiarTab(tab){
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelector(`.tab[data-tab="${tab}"]`).classList.add('active');
  ['personajes','estadisticas','datos'].forEach(t => {
    document.getElementById('tab-' + t).classList.add('hidden');
  });
  document.getElementById('tab-' + tab).classList.remove('hidden');
  if(tab === 'personajes') renderListaPersonajes();
  if(tab === 'estadisticas') renderEstadisticas();
}

/* =========================================================
   PERSONAJES - LISTA
   ========================================================= */
let personajeActualId = null;

function renderListaPersonajes(){
  const cont = document.getElementById('lista-personajes');
  const ps = getPersonajes();
  if(ps.length === 0){
    cont.innerHTML = '<div class="empty" style="grid-column:1/-1">No hay personajes aún. Pulsa "+ Nuevo personaje" para empezar tu leyenda.</div>';
    return;
  }
  cont.innerHTML = ps.map(p => {
    const claseNivel = [p.clase, p.nivel ? 'Nv. ' + p.nivel : ''].filter(Boolean).join(' · ');
    return `
    <div class="char-card" onclick="abrirPersonaje(${p.id})">
      <button class="del btn-red btn-sm" onclick="event.stopPropagation(); eliminarPersonaje(${p.id})">✕</button>
      <h3>${esc(p.nombre) || 'Sin nombre'}</h3>
      <div class="cls">${esc(claseNivel) || 'Sin clase'}${p.raza ? ' · ' + esc(p.raza) : ''}</div>
      <div>
        <span class="coin">${p.platino||0} mpl</span>
        <span class="coin">${p.oro||0} mo</span>
        <span class="coin">${p.plata||0} mp</span>
      </div>
      <div class="hp">HP ${esc(p.hp) || '—'} · CA ${esc(p.ca) || '—'}</div>
    </div>
  `;
  }).join('');
}

function nuevoPersonaje(){
  const p = {
    id: Date.now(),
    nombre: '', clase: '', nivel: '', raza: '', hp: '', ca: '', notas: '',
    alineamiento: '', iniciativa: '', prof: '',
    str: '', dex: '', con: '', int: '', wis: '', cha: '',
    savStr: '', savDex: '', savCon: '', savInt: '', savWis: '', savCha: '',
    skills: { acro:'', anim:'', arc:'', ath:'', dec:'', his:'', ins:'', inti:'', inv:'', med:'', nat:'', per:'', act:'', pers:'', rel:'', sle:'', ste:'', sur:'' },
    speed: '', fly: '', climb: '', swim: '',
    vision: '', condiciones: '', percepcion: '', inspiracion: '', agotamiento: '', sentidos: '',
    rasgos: '', competencias: '',
    aliados: '', grupos: '',
    spellAbil: '', spellAtk: '', spellDc: '', spellSlots: '',
    danoHecho: 0, danoRecibido: 0,
    log: [],
    platino: 0, oro: 0, plata: 0,
    inventario: [], armas: [], hechizos: [], marcas: []
  };
  const ps = getPersonajes();
  ps.unshift(p);
  setPersonajes(ps);
  abrirPersonaje(p.id);
}

function cargarEjemplo(){
  const p = {
    id: Date.now(),
    nombre: 'Kaelen Tormenta', clase: 'Pícaro Arcano', nivel: 3, raza: 'Semielfo',
    hp: '24/24', ca: '15', iniciativa: '+3', prof: '+2',
    notas: 'Criminal buscando redención. Antiguo miembro de un gremio de ladrones.', alineamiento: 'Neutral',
    str: 10, dex: 16, con: 12, int: 14, wis: 10, cha: 14,
    savStr: '+0', savDex: '+5', savCon: '+1', savInt: '+4', savWis: '+0', savCha: '+2',
    skills: { acro:'+5', anim:'+0', arc:'+4', ath:'+0', dec:'+4', his:'+4', ins:'+2', inti:'+2', inv:'+4', med:'+0', nat:'+4', per:'+2', act:'+2', pers:'+4', rel:'+4', sle:'+7', ste:'+7', sur:'+0' },
    speed: '30 ft.', fly: '', climb: '15 ft.', swim: '15 ft.',
    vision: 'Visión en la oscuridad 60 ft.', condiciones: '', percepcion: '12', inspiracion: 'No', agotamiento: '0', sentidos: '',
    rasgos: 'Ataque Furtivo (2d6), Acción Astuta, Mano de Mago Legendaria, Visión en la Oscuridad, Jerga de Ladrones, Competencia con Herramientas de Ladrón (Expertise).',
    competencias: 'Armaduras ligeras, Armas simples, Ballesta de mano, Espada larga, Estoque, Espada corta. Herramientas de ladrón. Idiomas: Común, Élfico, Jerga de Ladrones.',
    aliados: 'Lady Seraphine (contacto en el hampa), El Gremio de Ladrones.', grupos: 'Los Arcanos (contacto), La Guardia (buscado).',
    spellAbil: 'Inteligencia', spellAtk: '+4', spellDc: '12', spellSlots: '2/2',
    danoHecho: 18, danoRecibido: 5,
    log: [
      { tipo: 'hecho', cantidad: 12, nota: 'Ataque furtivo con espada corta', fecha: '10:30' },
      { tipo: 'recibido', cantidad: 5, nota: 'Golpe de goblin', fecha: '10:35' },
      { tipo: 'hecho', cantidad: 6, nota: 'Tajo de Viento', fecha: '10:40' }
    ],
    platino: 0, oro: 15, plata: 30,
    inventario: [
      { nombre: 'Cuerda (15 m)', cant: 1, peso: 5, desc: 'Cáñamo' },
      { nombre: 'Raciones (5 días)', cant: 5, peso: 0.5, desc: 'Comida seca' },
      { nombre: 'Herramientas de ladrón', cant: 1, peso: 0.5, desc: 'Ganzúas y herramientas' }
    ],
    armas: [
      { nombre: 'Espada corta', dano: '1d6+3', rango: 'Cuerpo', tipoDano: 'Cortante', bonif: '+5', desc: 'Arma finesse' },
      { nombre: 'Ballesta de mano', dano: '1d6+3', rango: '30/120', tipoDano: 'Perforante', bonif: '+5', desc: 'Recarga' }
    ],
    hechizos: [
      { nombre: 'Mano de Mago', nivel: 0, escuela: 'Conjuración', tiempo: '1 acción', alcance: '30 pies', duracion: '1 minuto', componentes: 'V, S', desc: 'Mano espectral. Con Mano de Mago Legendaria es invisible y puede realizar tareas de ladrón.' },
      { nombre: 'Golpe Verdadero', nivel: 0, escuela: 'Adivinación', tiempo: '1 acción', alcance: '30 pies', duracion: 'Concentración, 1 asalto', componentes: 'S', desc: 'Ventaja en el siguiente ataque.' },
      { nombre: 'Tajo de Viento', nivel: 0, escuela: 'Conjuración', tiempo: '1 acción', alcance: '15 pies', duracion: 'Instantáneo', componentes: 'V, S', desc: '1d8 cortante, +1d8 a niveles 5, 11, 17.' },
      { nombre: 'Armadura de Mago', nivel: 1, escuela: 'Abjuración', tiempo: '1 acción', alcance: 'Toque', duracion: '8 horas', componentes: 'V, S, M', desc: 'CA base 13 + Destreza.' },
      { nombre: 'Asalto del Loto Negro', nivel: 1, escuela: 'Ilusión', tiempo: 'Especial', alcance: 'Personal', duracion: '1 minuto', componentes: 'V, S, M', desc: '3 golpes con efectos: 1) velocidad a la mitad, 2) 1d6 psíquico sin reacciones, 3) 2d6 psíquico sin acciones adicionales.' },
      { nombre: 'Velo de Sombra', nivel: 1, escuela: 'Ilusión', tiempo: '1 acción', alcance: 'Personal', duracion: 'Concentración, 1 hora', componentes: 'V, S', desc: 'Ventaja en Sigilo. Si no te mueves en luz tenue/oscuridad, te vuelves invisible.' }
    ],
    marcas: [
      { icono: '🎭', nombre: 'Tatuaje del Gremio', desc: 'Símbolo del Gremio de Ladrones en el antebrazo.' }
    ]
  };
  const ps = getPersonajes();
  ps.unshift(p);
  setPersonajes(ps);
  abrirPersonaje(p.id);
  flash('Personaje de ejemplo cargado');
}

function abrirPersonaje(id){
  personajeActualId = id;
  const p = getPersonajes().find(x => x.id === id);
  if(!p) return;

  document.getElementById('vista-lista').classList.add('hidden');
  document.getElementById('vista-detalle').classList.remove('hidden');

  document.getElementById('det-nombre').textContent = p.nombre || '';
  document.getElementById('det-nombre-input').value = p.nombre || '';
  document.getElementById('det-clase').value = p.clase || '';
  document.getElementById('det-nivel').value = p.nivel || '';
  document.getElementById('det-raza').value = p.raza || '';
  document.getElementById('det-hp').value = p.hp || '';
  document.getElementById('det-ca').value = p.ca || '';
  document.getElementById('det-iniciativa').value = p.iniciativa || '';
  document.getElementById('det-prof').value = p.prof || '';
  document.getElementById('det-notas').value = p.notas || '';
  document.getElementById('det-alineamiento').value = p.alineamiento || '';
  
  document.getElementById('det-str').value = p.str || '';
  document.getElementById('det-dex').value = p.dex || '';
  document.getElementById('det-con').value = p.con || '';
  document.getElementById('det-int').value = p.int || '';
  document.getElementById('det-wis').value = p.wis || '';
  document.getElementById('det-cha').value = p.cha || '';
  
  document.getElementById('det-sav-str').value = p.savStr || '';
  document.getElementById('det-sav-dex').value = p.savDex || '';
  document.getElementById('det-sav-con').value = p.savCon || '';
  document.getElementById('det-sav-int').value = p.savInt || '';
  document.getElementById('det-sav-wis').value = p.savWis || '';
  document.getElementById('det-sav-cha').value = p.savCha || '';

  if(p.skills){
    for(let key in p.skills){
      const el = document.getElementById('det-skill-' + key);
      if(el) el.value = p.skills[key] || '';
    }
  }

  document.getElementById('det-speed').value = p.speed || '';
  document.getElementById('det-fly').value = p.fly || '';
  document.getElementById('det-climb').value = p.climb || '';
  document.getElementById('det-swim').value = p.swim || '';
  document.getElementById('det-vision').value = p.vision || '';
  document.getElementById('det-percepcion').value = p.percepcion || '';
  document.getElementById('det-inspiracion').value = p.inspiracion || '';
  document.getElementById('det-agotamiento').value = p.agotamiento || '';
  document.getElementById('det-condiciones').value = p.condiciones || '';
  document.getElementById('det-sentidos').value = p.sentidos || '';

  document.getElementById('det-rasgos').value = p.rasgos || '';
  document.getElementById('det-competencias').value = p.competencias || '';

  document.getElementById('det-aliados').value = p.aliados || '';
  document.getElementById('det-grupos').value = p.grupos || '';

  document.getElementById('det-spell-abil').value = p.spellAbil || '';
  document.getElementById('det-spell-atk').value = p.spellAtk || '';
  document.getElementById('det-spell-dc').value = p.spellDc || '';
  document.getElementById('det-spell-slots').value = p.spellSlots || '';

  document.getElementById('det-dano-hecho').value = p.danoHecho || 0;
  document.getElementById('det-dano-recibido').value = p.danoRecibido || 0;
  document.getElementById('det-platino').value = p.platino || '';
  document.getElementById('det-oro').value = p.oro || '';
  document.getElementById('det-plata').value = p.plata || '';

  renderItems('inventario');
  renderItems('armas');
  renderItems('hechizos');
  renderItems('marcas');
  renderLog();
}

function volverLista(){
  personajeActualId = null;
  document.getElementById('vista-detalle').classList.add('hidden');
  document.getElementById('vista-lista').classList.remove('hidden');
  renderListaPersonajes();
}

function borrarPersonajeActual(){
  if(personajeActualId == null) return;
  if(!confirm('¿Eliminar este personaje y todo su equipo?')) return;
  setPersonajes(getPersonajes().filter(p => p.id !== personajeActualId));
  volverLista();
}

function eliminarPersonaje(id){
  if(!confirm('¿Eliminar este personaje?')) return;
  setPersonajes(getPersonajes().filter(p => p.id !== id));
  renderListaPersonajes();
}

function actualizarPersonaje(){
  if(personajeActualId == null) return;
  const ps = getPersonajes();
  const idx = ps.findIndex(p => p.id === personajeActualId);
  if(idx === -1) return;

  const p = ps[idx];
  p.nombre        = document.getElementById('det-nombre-input').value;
  p.clase         = document.getElementById('det-clase').value;
  p.nivel         = parseInt(document.getElementById('det-nivel').value) || '';
  p.raza          = document.getElementById('det-raza').value;
  p.hp            = document.getElementById('det-hp').value;
  p.ca            = document.getElementById('det-ca').value;
  p.iniciativa    = document.getElementById('det-iniciativa').value;
  p.prof          = document.getElementById('det-prof').value;
  p.notas         = document.getElementById('det-notas').value;
  p.alineamiento  = document.getElementById('det-alineamiento').value;

  p.str           = document.getElementById('det-str').value;
  p.dex           = document.getElementById('det-dex').value;
  p.con           = document.getElementById('det-con').value;
  p.int           = document.getElementById('det-int').value;
  p.wis           = document.getElementById('det-wis').value;
  p.cha           = document.getElementById('det-cha').value;

  p.savStr        = document.getElementById('det-sav-str').value;
  p.savDex        = document.getElementById('det-sav-dex').value;
  p.savCon        = document.getElementById('det-sav-con').value;
  p.savInt        = document.getElementById('det-sav-int').value;
  p.savWis        = document.getElementById('det-sav-wis').value;
  p.savCha        = document.getElementById('det-sav-cha').value;

  if(!p.skills) p.skills = {};
  p.skills.acro = document.getElementById('det-skill-acro').value;
  p.skills.anim = document.getElementById('det-skill-anim').value;
  p.skills.arc  = document.getElementById('det-skill-arc').value;
  p.skills.ath  = document.getElementById('det-skill-ath').value;
  p.skills.dec  = document.getElementById('det-skill-dec').value;
  p.skills.his  = document.getElementById('det-skill-his').value;
  p.skills.ins  = document.getElementById('det-skill-ins').value;
  p.skills.inti = document.getElementById('det-skill-inti').value;
  p.skills.inv  = document.getElementById('det-skill-inv').value;
  p.skills.med  = document.getElementById('det-skill-med').value;
  p.skills.nat  = document.getElementById('det-skill-nat').value;
  p.skills.per  = document.getElementById('det-skill-per').value;
  p.skills.act  = document.getElementById('det-skill-act').value;
  p.skills.pers = document.getElementById('det-skill-pers').value;
  p.skills.rel  = document.getElementById('det-skill-rel').value;
  p.skills.sle  = document.getElementById('det-skill-sle').value;
  p.skills.ste  = document.getElementById('det-skill-ste').value;
  p.skills.sur  = document.getElementById('det-skill-sur').value;

  p.speed         = document.getElementById('det-speed').value;
  p.fly           = document.getElementById('det-fly').value;
  p.climb         = document.getElementById('det-climb').value;
  p.swim          = document.getElementById('det-swim').value;
  p.vision        = document.getElementById('det-vision').value;
  p.percepcion    = document.getElementById('det-percepcion').value;
  p.inspiracion   = document.getElementById('det-inspiracion').value;
  p.agotamiento   = document.getElementById('det-agotamiento').value;
  p.condiciones   = document.getElementById('det-condiciones').value;
  p.sentidos      = document.getElementById('det-sentidos').value;

  p.rasgos        = document.getElementById('det-rasgos').value;
  p.competencias  = document.getElementById('det-competencias').value;

  p.aliados       = document.getElementById('det-aliados').value;
  p.grupos        = document.getElementById('det-grupos').value;

  p.spellAbil     = document.getElementById('det-spell-abil').value;
  p.spellAtk      = document.getElementById('det-spell-atk').value;
  p.spellDc       = document.getElementById('det-spell-dc').value;
  p.spellSlots    = document.getElementById('det-spell-slots').value;

  p.platino       = parseInt(document.getElementById('det-platino').value) || 0;
  p.oro           = parseInt(document.getElementById('det-oro').value) || 0;
  p.plata         = parseInt(document.getElementById('det-plata').value) || 0;

  ps[idx] = p;
  setPersonajes(ps);
  document.getElementById('det-nombre').textContent = p.nombre || '';
  flash('Guardado');
}

/* =========================================================
   LOG DE DAÑO (CON ELIMINACIÓN INDIVIDUAL)
   ========================================================= */
function agregarLog(){
  if(personajeActualId == null) return;
  const ps = getPersonajes();
  const idx = ps.findIndex(p => p.id === personajeActualId);
  if(idx === -1) return;

  const tipo = document.getElementById('log-tipo').value;
  const cantidad = parseInt(document.getElementById('log-cantidad').value);
  const nota = document.getElementById('log-nota').value.trim();

  if(!cantidad || cantidad <= 0) return;

  const p = ps[idx];
  if(!p.log) p.log = [];

  p.log.unshift({
    tipo,
    cantidad,
    nota,
    fecha: new Date().toLocaleTimeString('es-ES', {hour: '2-digit', minute:'2-digit'})
  });

  if(tipo === 'hecho') p.danoHecho = (p.danoHecho || 0) + cantidad;
  if(tipo === 'recibido') p.danoRecibido = (p.danoRecibido || 0) + cantidad;

  ps[idx] = p;
  setPersonajes(ps);
  
  document.getElementById('log-cantidad').value = '';
  document.getElementById('log-nota').value = '';
  
  document.getElementById('det-dano-hecho').value = p.danoHecho || 0;
  document.getElementById('det-dano-recibido').value = p.danoRecibido || 0;
  
  renderLog();
  flash('Registrado');
}

function eliminarEntradaLog(index){
  if(personajeActualId == null) return;
  const ps = getPersonajes();
  const idx = ps.findIndex(p => p.id === personajeActualId);
  if(idx === -1) return;

  const p = ps[idx];
  const entrada = p.log[index];

  if(entrada){
    if(entrada.tipo === 'hecho') p.danoHecho = Math.max(0, (p.danoHecho || 0) - entrada.cantidad);
    if(entrada.tipo === 'recibido') p.danoRecibido = Math.max(0, (p.danoRecibido || 0) - entrada.cantidad);
  }

  p.log.splice(index, 1);
  ps[idx] = p;
  setPersonajes(ps);

  document.getElementById('det-dano-hecho').value = p.danoHecho || 0;
  document.getElementById('det-dano-recibido').value = p.danoRecibido || 0;
  renderLog();
  flash('Entrada eliminada');
}

function renderLog(){
  const cont = document.getElementById('lista-log');
  const p = getPersonajes().find(x => x.id === personajeActualId);
  if(!p || !p.log || p.log.length === 0){
    cont.innerHTML = '<li style="justify-content:center;color:var(--muted);font-style:italic;padding:10px">Sin registros recientes</li>';
    return;
  }
  cont.innerHTML = p.log.map((l, i) => {
    let prefix = '';
    let cls = '';
    if(l.tipo === 'hecho') { prefix = '⚔️ Realizado'; cls = 'log-dmg'; }
    if(l.tipo === 'recibido') { prefix = '🛡️ Recibido'; cls = 'log-dmg'; }
    if(l.tipo === 'curado') { prefix = '💚 Curación'; cls = 'log-heal'; }
    
    return `<li>
      <span><small style="color:var(--muted)">${l.fecha}</small> ${prefix} ${l.nota ? '- ' + esc(l.nota) : ''}</span>
      <div style="display:flex; align-items:center; gap:8px;">
        <span class="${cls}">${l.tipo === 'curado' ? '+' : '-'}${l.cantidad}</span>
        <button class="btn-del-log" onclick="eliminarEntradaLog(${i})" title="Eliminar entrada">✕</button>
      </div>
    </li>`;
  }).join('');
}

/* =========================================================
   ITEMS
   ========================================================= */
function getItemLista(tipo){
  const p = getPersonajes().find(x => x.id === personajeActualId);
  if(!p) return [];
  return p[tipo] || [];
}
function setItemLista(tipo, arr){
  const ps = getPersonajes();
  const idx = ps.findIndex(p => p.id === personajeActualId);
  if(idx === -1) return;
  ps[idx][tipo] = arr;
  setPersonajes(ps);
}

function calcularPesoTotal(){
  const items = getItemLista('inventario');
  return items.reduce((sum, it) => {
    const cant = Number(it.cant) || 1;
    const peso = Number(it.peso) || 0;
    return sum + cant * peso;
  }, 0);
}

function renderItems(tipo){
  const cont = document.getElementById('lista-' + tipo);
  const items = getItemLista(tipo);
  if(!items || items.length === 0){
    cont.innerHTML = '<li style="justify-content:center;color:var(--muted);font-style:italic">Vacío</li>';
  } else {
    cont.innerHTML = items.map((it, i) => {
      let meta = '';
      if(tipo === 'inventario'){
        const partes = [];
        if(it.cant) partes.push(`×${esc(it.cant)}`);
        if(it.peso) {
          const lb = (it.peso * 2.20462).toFixed(1);
          partes.push(`${esc(it.peso)} kg / ${lb} lb por ud`);
        }
        if(partes.length) meta = `<span class="item-meta">${partes.join(' · ')}</span>`;
      }
      if(tipo === 'armas'){
        const partes = [];
        if(it.dano)     partes.push(`Daño: ${esc(it.dano)}`);
        if(it.rango)    partes.push(`Rango: ${esc(it.rango)}`);
        if(it.tipoDano) partes.push(`Tipo: ${esc(it.tipoDano)}`);
        if(it.bonif)    partes.push(`Ataque: ${esc(it.bonif)}`);
        if(partes.length) meta = `<span class="item-meta">${partes.join(' · ')}</span>`;
      }
      if(tipo === 'hechizos'){
        const partes = [];
        if(it.nivel) partes.push(it.nivel == 0 ? 'Truco' : `Nivel ${esc(it.nivel)}`);
        if(it.escuela) partes.push(esc(it.escuela));
        if(it.tiempo) partes.push(`Tiempo: ${esc(it.tiempo)}`);
        if(it.alcance) partes.push(`Alcance: ${esc(it.alcance)}`);
        if(it.duracion) partes.push(`Duración: ${esc(it.duracion)}`);
        if(it.componentes) partes.push(`Comp: ${esc(it.componentes)}`);
        if(partes.length) meta = `<span class="item-meta">${partes.join(' · ')}</span>`;
      }
      if(tipo === 'marcas'){
        meta = `<span class="item-meta">${esc(it.desc)}</span>`;
      }

      const desc = (it.desc && tipo !== 'marcas') ? `<span class="item-desc">${esc(it.desc)}</span>` : '';
      let nombreDisplay = esc(it.nombre);
      if(tipo === 'marcas') {
        nombreDisplay = `<span style="font-size:1.2rem; margin-right:5px">${esc(it.icono)}</span> ${esc(it.nombre)}`;
      }
      if(tipo === 'hechizos' && it.nivel == 0) {
        nombreDisplay += ' <span class="badge badge-cantrip">Truco</span>';
      } else if(tipo === 'hechizos' && it.nivel == 1) {
        nombreDisplay += ' <span class="badge badge-level1">Nv 1</span>';
      }

      return `<li>
        <div class="item-body">
          <span class="item-name"><b>${nombreDisplay}</b></span>
          ${meta}
          ${desc}
        </div>
        <div class="item-actions">
          <button class="btn-red btn-sm" onclick="eliminarItem('${tipo}', ${i})">✕</button>
        </div>
      </li>`;
    }).join('');
  }

  if(tipo === 'inventario'){
    const totalKg = calcularPesoTotal();
    const totalLb = totalKg * 2.20462;
    document.getElementById('total-peso').textContent =
      'Peso total: ' + totalKg.toLocaleString('es-ES', {maximumFractionDigits:2}) + ' kg / ' + totalLb.toLocaleString('es-ES', {maximumFractionDigits:2}) + ' lb';
  }
}

function agregarItem(tipo){
  if(personajeActualId == null) return;
  let nombre;
  const extra = {};

  if(tipo === 'inventario'){
    nombre = document.getElementById('inv-nombre').value.trim();
    if(!nombre) return;
    extra.cant = parseInt(document.getElementById('inv-cant').value) || 1;
    extra.peso = parseFloat(document.getElementById('inv-peso').value) || 0;
    extra.desc = document.getElementById('inv-desc').value.trim();
    ['inv-nombre','inv-desc'].forEach(id => document.getElementById(id).value = '');
    document.getElementById('inv-cant').value = 1;
    document.getElementById('inv-peso').value = '';
  } else if(tipo === 'armas'){
    nombre = document.getElementById('arma-nombre').value.trim();
    if(!nombre) return;
    extra.dano     = document.getElementById('arma-dano').value.trim();
    extra.rango    = document.getElementById('arma-rango').value.trim();
    extra.tipoDano = document.getElementById('arma-tipo').value.trim();
    extra.bonif    = document.getElementById('arma-bonif').value.trim();
    extra.desc     = document.getElementById('arma-desc').value.trim();
    ['arma-nombre','arma-dano','arma-rango','arma-tipo','arma-bonif','arma-desc'].forEach(id => document.getElementById(id).value = '');
  } else if(tipo === 'hechizos'){
    nombre = document.getElementById('hechizo-nombre').value.trim();
    if(!nombre) return;
    extra.nivel      = document.getElementById('hechizo-nivel').value.trim();
    extra.escuela    = document.getElementById('hechizo-escuela').value.trim();
    extra.tiempo     = document.getElementById('hechizo-tiempo').value.trim();
    extra.alcance    = document.getElementById('hechizo-alcance').value.trim();
    extra.duracion   = document.getElementById('hechizo-duracion').value.trim();
    extra.componentes= document.getElementById('hechizo-componentes').value.trim();
    extra.desc       = document.getElementById('hechizo-desc').value.trim();
    ['hechizo-nombre','hechizo-nivel','hechizo-escuela','hechizo-tiempo','hechizo-alcance','hechizo-duracion','hechizo-componentes','hechizo-desc'].forEach(id => document.getElementById(id).value = '');
  } else if(tipo === 'marcas'){
    const select = document.getElementById('marca-icono');
    extra.icono = select.value;
    nombre = document.getElementById('marca-nombre').value.trim();
    if(!nombre) return;
    extra.desc = document.getElementById('marca-desc').value.trim();
    ['marca-nombre','marca-desc'].forEach(id => document.getElementById(id).value = '');
  }

  const arr = getItemLista(tipo).slice();
  arr.push({ nombre, ...extra });
  setItemLista(tipo, arr);
  renderItems(tipo);
  flash('Añadido');
}

function eliminarItem(tipo, index){
  const arr = getItemLista(tipo).slice();
  arr.splice(index, 1);
  setItemLista(tipo, arr);
  renderItems(tipo);
}

/* =========================================================
   ESTADÍSTICAS
   ========================================================= */
function renderEstadisticas(){
  const cont = document.getElementById('tabla-stats');
  const ps = getPersonajes();
  if(ps.length === 0){
    cont.innerHTML = '<div class="empty">No hay personajes para comparar todavía.</div>';
    return;
  }

  const filas = ps.map(p => ({
    id: p.id,
    nombre: p.nombre || 'Sin nombre',
    clase: p.clase || '',
    nivel: p.nivel || '',
    dinero: totalEnOro(p),
    danoHecho: Number(p.danoHecho) || 0,
    danoRecibido: Number(p.danoRecibido) || 0,
    armas: (p.armas || []).length,
    hechizos: (p.hechizos || []).length
  }));

  function rankear(arr, key){
    const ordenados = [...arr].sort((a,b) => b[key]-a[key]);
    const mapa = {};
    ordenados.forEach((f, i) => { mapa[f.id] = i + 1; });
    return mapa;
  }
  const rankDinero   = rankear(filas, 'dinero');
  const rankHecho    = rankear(filas, 'danoHecho');
  const rankRecibido = rankear(filas, 'danoRecibido');

  const mediaDinero   = filas.reduce((s,f)=>s+f.dinero,0)/filas.length;
  const mediaHecho    = filas.reduce((s,f)=>s+f.danoHecho,0)/filas.length;
  const mediaRecibido = filas.reduce((s,f)=>s+f.danoRecibido,0)/filas.length;

  function rankBadge(n){
    if(n === 1) return '<span class="rank gold">1</span>';
    if(n === 2) return '<span class="rank silver">2</span>';
    if(n === 3) return '<span class="rank bronze">3</span>';
    return `<span class="rank">${n}</span>`;
  }

  const filasOrdenadas = [...filas].sort((a,b) => b.dinero - a.dinero);

  const filasHTML = filasOrdenadas.map(f => {
    const claseNivel = [f.clase, f.nivel ? 'Nv. ' + f.nivel : ''].filter(Boolean).join(' · ');
    return `
    <tr>
      <td>${esc(f.nombre)}${claseNivel ? ` <small style="color:var(--muted)">(${esc(claseNivel)})</small>` : ''}</td>
      <td class="num">
        ${rankBadge(rankDinero[f.id])}
        <span class="total-dinero">${formatOro(f.dinero)}</span>
      </td>
      <td class="num">${rankBadge(rankHecho[f.id])} ${f.danoHecho}</td>
      <td class="num">${rankBadge(rankRecibido[f.id])} ${f.danoRecibido}</td>
      <td class="num">${f.armas}</td>
      <td class="num">${f.hechizos}</td>
    </tr>
  `;
  }).join('');

  cont.innerHTML = `
    <div class="stats-scroll">
      <table class="stats-table">
        <thead>
          <tr>
            <th>Personaje</th>
            <th style="text-align:right">Dinero total (mo)</th>
            <th style="text-align:right">Daño realizado</th>
            <th style="text-align:right">Daño recibido</th>
            <th style="text-align:right">Armas</th>
            <th style="text-align:right">Hechizos</th>
          </tr>
        </thead>
        <tbody>${filasHTML}</tbody>
        <tfoot>
          <tr style="border-top:2px solid var(--gold)">
            <td style="font-weight:700;color:var(--gold)">Media del grupo</td>
            <td class="num" style="font-weight:700">${formatOro(mediaDinero)}</td>
            <td class="num" style="font-weight:700">${mediaHecho.toFixed(1)}</td>
            <td class="num" style="font-weight:700">${mediaRecibido.toFixed(1)}</td>
            <td class="num">—</td>
            <td class="num">—</td>
          </tr>
        </tfoot>
      </table>
    </div>
  `;
}

/* =========================================================
   EXPORTAR / IMPORTAR / BORRAR
   ========================================================= */
function exportar(){
  const data = {
    personajes: getPersonajes(),
    exportado: new Date().toISOString()
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'campana_dnd_' + new Date().toISOString().slice(0,10) + '.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function importar(ev){
  const file = ev.target.files[0];
  if(!file){ return; }
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      let persImport = null;
      if(Array.isArray(data)) persImport = data;
      else if(data && Array.isArray(data.personajes)) persImport = data.personajes;
      else if(data && data.id && data.nombre !== undefined) persImport = [data];

      if(!persImport){ throw new Error('El archivo no tiene un formato válido de personajes.'); }

      const reemplazar = confirm(
        '¿Reemplazar los datos actuales?\n\n' +
        'Aceptar = Reemplazar todo\n' +
        'Cancelar = Añadir a lo existente'
      );

      if(reemplazar){
        setPersonajes(persImport);
      } else {
        const idsPers = new Set(getPersonajes().map(p => p.id));
        const nuevosPers = persImport.map(p => {
          if(idsPers.has(p.id)) p.id = Date.now() + Math.floor(Math.random()*100000);
          return p;
        });
        setPersonajes([...nuevosPers, ...getPersonajes()]);
      }

      renderListaPersonajes();
      alert('Datos importados correctamente (' + persImport.length + ' personaje/s).');
    } catch(err){
      alert('Error al importar: ' + err.message);
    }
  };
  reader.readAsText(file);
  ev.target.value = '';
}

function borrarTodo(){
  if(!confirm('¿Borrar TODOS los personajes? Esta acción no se puede deshacer.')) return;
  localStorage.removeItem(KEY_PERSONAJES);
  volverLista();
  renderEstadisticas();
}

/* =========================================================
   INICIALIZAR
   ========================================================= */
(function initTema(){
  const temaGuardado = localStorage.getItem(KEY_TEMA);
  aplicarTema(temaGuardado === 'light' ? 'light' : 'dark');
})();

renderListaPersonajes();