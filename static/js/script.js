/* =========================================================
   TEenvío — Script.js
   Lógica del proyecto: login, navegación, historial y recibo
   ========================================================= */

/* ===== LOGIN ===== */
const DEFAULT_USER = "Elio";
const DEFAULT_PASS = "1234567y8";

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('login-form');
  const userInput = document.getElementById('user');
  const passInput = document.getElementById('pass');
  const errorMsg = document.getElementById('error-msg');
  const loginBox = document.querySelector('.login-box');

  if (form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      const user = userInput.value.trim();
      const pass = passInput.value;

      if (user === DEFAULT_USER && pass === DEFAULT_PASS){
        errorMsg.classList.remove('show');
        userInput.classList.remove('error');
        passInput.classList.remove('error');
        showScreen('app');
        goTo('inicio');
      } else {
        errorMsg.classList.add('show');
        userInput.classList.add('error');
        passInput.classList.add('error');
        loginBox.classList.remove('shake');
        void loginBox.offsetWidth; // reinicia la animación
        loginBox.classList.add('shake');
      }
    });

    [userInput, passInput].forEach(el => {
      el.addEventListener('input', () => {
        el.classList.remove('error');
        errorMsg.classList.remove('show');
      });
    });
  }

  const togglePass = document.getElementById('toggle-pass');
  const eyeSlash = document.getElementById('eye-slash');
  if (togglePass){
    togglePass.addEventListener('click', () => {
      const isHidden = passInput.type === 'password';
      passInput.type = isHidden ? 'text' : 'password';
      eyeSlash.style.display = isHidden ? 'none' : 'block';
      togglePass.setAttribute('aria-label', isHidden ? 'Ocultar contraseña' : 'Mostrar contraseña');
    });
  }

  // menú móvil (cajón deslizante)
  const sidebar = document.querySelector('.sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  const menuBtn = document.getElementById('mobile-menu-btn');

  function openDrawer(){ sidebar.classList.add('open'); backdrop.classList.add('show'); }
  function closeDrawer(){ sidebar.classList.remove('open'); backdrop.classList.remove('show'); }

  if (menuBtn) menuBtn.addEventListener('click', openDrawer);
  if (backdrop) backdrop.addEventListener('click', closeDrawer);

  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      goTo(item.dataset.view);
      closeDrawer();
    });
  });

  updatePreview();
  applyFiltersAndSort();
  actualizarFechaHoy();
});

/* ===== NAVEGACIÓN ENTRE PANTALLAS/VISTAS ===== */
function showScreen(name){
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(name === 'login' ? 'login-screen' : 'app-shell').classList.add('active');
}

function goTo(viewName){
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById('view-' + viewName).classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const navBtn = document.querySelector('.nav-item[data-view="' + viewName + '"]');
  if (navBtn) navBtn.classList.add('active');
  window.scrollTo(0,0);
}

/* ===== FECHA ACTUAL EN EL ENCABEZADO DE INICIO ===== */
function actualizarFechaHoy(){
  const el = document.getElementById('fecha-hoy');
  if (!el) return;
  const dias = ["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
  const meses = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
  const hoy = new Date();
  el.textContent = `hoy, ${dias[hoy.getDay()]} ${hoy.getDate()} ${meses[hoy.getMonth()]} ${hoy.getFullYear()}`;
}

/* ===== TIPO DE RECARGA (Normal / Bono) ===== */
let currentTipo = 'normal';

function setTipo(tipo){
  currentTipo = tipo;
  document.querySelectorAll('.type-opt').forEach(o => o.classList.remove('active'));
  document.querySelector('.type-opt.' + tipo).classList.add('active');
  document.querySelectorAll('input[name="tipo"]').forEach(r => r.checked = false);
  document.querySelector('.type-opt.' + tipo + ' input').checked = true;
  document.getElementById('bono-panel').classList.toggle('show', tipo === 'bono');
  updatePreview();
}

/* ===== HISTORIAL: datos, filtrado y orden ===== */
const recargas = [
  {cliente:"Maria Elena Suárez", tel:"+53 5 412 8890", tipo:"bono",   monto:450,  fecha:"2026-07-24T15:41:00", ref:"TE-2026-000123"},
  {cliente:"Jorge Luis Peña",     tel:"+53 5 298 1147", tipo:"normal", monto:800,  fecha:"2026-07-24T13:12:00", ref:"TE-2026-000122"},
  {cliente:"Yaneisy Ramos",       tel:"+53 5 673 0022", tipo:"normal", monto:300,  fecha:"2026-07-23T18:05:00", ref:"TE-2026-000121"},
  {cliente:"Carlos Manuel Díaz",  tel:"+53 5 811 4456", tipo:"bono",   monto:1200, fecha:"2026-07-23T11:30:00", ref:"TE-2026-000120"},
  {cliente:"Ana Iris Companioni", tel:"+53 5 220 9931", tipo:"normal", monto:500,  fecha:"2026-07-22T16:50:00", ref:"TE-2026-000119"},
  {cliente:"Reinier Gómez",       tel:"+53 5 340 7712", tipo:"bono",   monto:950,  fecha:"2026-07-21T09:20:00", ref:"TE-2026-000118"},
  {cliente:"Dayana Fonseca",      tel:"+53 5 902 1183", tipo:"normal", monto:250,  fecha:"2026-07-20T14:02:00", ref:"TE-2026-000117"},
  {cliente:"Osmani Herrera",      tel:"+53 5 155 6689", tipo:"normal", monto:600,  fecha:"2026-07-19T10:44:00", ref:"TE-2026-000116"},
  {cliente:"Liudmila Castro",     tel:"+53 5 477 3320", tipo:"bono",   monto:1500, fecha:"2026-07-18T17:15:00", ref:"TE-2026-000115"},
  {cliente:"Alexander Rojas",     tel:"+53 5 690 2214", tipo:"normal", monto:400,  fecha:"2026-07-17T12:38:00", ref:"TE-2026-000114"},
];

let sortField = "cliente";
let sortDir = "asc";

const fmtFecha = iso => {
  const d = new Date(iso);
  const dias = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
  let h = d.getHours(), m = d.getMinutes().toString().padStart(2,"0");
  const ampm = h >= 12 ? "pm" : "am";
  h = h % 12 || 12;
  return `${d.getDate()} ${dias[d.getMonth()]} ${d.getFullYear()}, ${h}:${m} ${ampm}`;
};
const fmtMonto = n => n.toLocaleString("es-CU") + " CUP";

function applyFiltersAndSort(){
  const searchEl = document.getElementById('f-search');
  if (!searchEl) return;

  const search = searchEl.value.trim().toLowerCase();
  const tipo = document.getElementById('f-tipo').value;
  const desde = document.getElementById('f-desde').value;
  const hasta = document.getElementById('f-hasta').value;
  const min = document.getElementById('f-min').value;
  const max = document.getElementById('f-max').value;

  let rows = recargas.filter(r => {
    if (search && !(r.cliente.toLowerCase().includes(search) || r.tel.toLowerCase().includes(search))) return false;
    if (tipo && r.tipo !== tipo) return false;
    const fechaSolo = r.fecha.slice(0,10);
    if (desde && fechaSolo < desde) return false;
    if (hasta && fechaSolo > hasta) return false;
    if (min && r.monto < Number(min)) return false;
    if (max && r.monto > Number(max)) return false;
    return true;
  });

  rows.sort((a,b) => {
    let va = a[sortField], vb = b[sortField];
    if (sortField === "fecha"){ va = new Date(a.fecha); vb = new Date(b.fecha); }
    if (typeof va === "string" && sortField !== "fecha"){ va = va.toLowerCase(); vb = vb.toLowerCase(); }
    if (va < vb) return sortDir === "asc" ? -1 : 1;
    if (va > vb) return sortDir === "asc" ? 1 : -1;
    return 0;
  });

  renderRows(rows);
  renderChips({search, tipo, desde, hasta, min, max});
}

function renderRows(rows){
  const tbody = document.getElementById('tbody-historial');
  if (!tbody) return;

  if (rows.length === 0){
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:40px; color:var(--slate);">Ninguna recarga coincide con estos filtros.</td></tr>`;
  } else {
    tbody.innerHTML = rows.map(r => `
      <tr>
        <td><div class="cli-name">${r.cliente}</div><div class="cli-tel">${r.tel}</div></td>
        <td><span class="badge ${r.tipo}">${r.tipo === 'bono' ? '🎁 Bono' : '📶 Normal'}</span></td>
        <td class="amount-cell">${fmtMonto(r.monto)}</td>
        <td class="date-cell">${fmtFecha(r.fecha)}</td>
        <td class="ref-cell">${r.ref}</td>
        <td><div class="row-actions"><div class="icon-btn" onclick="viewReceipt('${r.ref}')" title="Ver recibo">👁</div><div class="icon-btn" onclick="downloadReceipt('${r.ref}')" title="Descargar PDF">⤓</div></div></td>
      </tr>
    `).join("");
  }
  document.getElementById('foot-count').textContent = `Mostrando ${rows.length} de ${recargas.length} recargas`;
  document.getElementById('foot-page').textContent = rows.length ? "Página 1 de 1" : "—";
}

function renderChips(f){
  const chips = [];
  if (f.search) chips.push({label:`Buscar: "${f.search}"`, clear:()=>document.getElementById('f-search').value=""});
  if (f.tipo) chips.push({label:`Tipo: ${f.tipo === 'bono' ? 'Bono' : 'Normal'}`, clear:()=>document.getElementById('f-tipo').value=""});
  if (f.desde || f.hasta) chips.push({label:`Fecha: ${f.desde || '…'} a ${f.hasta || '…'}`, clear:()=>{document.getElementById('f-desde').value="";document.getElementById('f-hasta').value="";}});
  if (f.min || f.max) chips.push({label:`Monto: ${f.min || '0'} – ${f.max || '∞'}`, clear:()=>{document.getElementById('f-min').value="";document.getElementById('f-max').value="";}});

  const container = document.getElementById('chips');
  if (!container) return;
  container.innerHTML = chips.map((c,i) => `<div class="chip">${c.label} <button data-chip="${i}">×</button></div>`).join("");
  container.querySelectorAll('button').forEach((btn,i) => {
    btn.addEventListener('click', () => { chips[i].clear(); applyFiltersAndSort(); });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  ['f-search','f-tipo','f-desde','f-hasta','f-min','f-max'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', applyFiltersAndSort);
  });

  const clearBtn = document.getElementById('btn-clear');
  if (clearBtn){
    clearBtn.addEventListener('click', () => {
      ['f-search','f-desde','f-hasta','f-min','f-max'].forEach(id => document.getElementById(id).value = "");
      document.getElementById('f-tipo').value = "";
      applyFiltersAndSort();
    });
  }

  document.querySelectorAll('thead th[data-sort]').forEach(th => {
    th.addEventListener('click', () => {
      const field = th.dataset.sort;
      if (sortField === field){ sortDir = sortDir === "asc" ? "desc" : "asc"; }
      else { sortField = field; sortDir = "asc"; }
      document.querySelectorAll('thead th').forEach(t => t.classList.remove('active'));
      th.classList.add('active');
      th.querySelector('.arrow').textContent = sortDir === "asc" ? "▾" : "▴";
      applyFiltersAndSort();
    });
  });
});

/* ===== RECIBO: construcción visual, vivo, modal y PDF ===== */
let refCounter = 123;
let currentModalData = null;

function buildTicketHTML(data, opts = {}){
  const compact = opts.compact;
  const pending = opts.status === 'pending';
  const montoFmt = (data.monto || 0).toLocaleString('es-CU');
  const fechaFmt = data.fecha ? fmtFecha(data.fecha) : '—';
  const refText = data.ref || 'se asigna al guardar';
  const bonoBlock = (data.tipo === 'bono') ? `
    <div class="ticket-bono">
      <strong>${data.bonoNombre || 'Bono ETECSA'}</strong>
      <span>${data.bonoHorario || 'Todo el día'} · vigencia ${data.bonoVigencia || '30 días'}</span>
    </div>` : '';
  return `
    <div class="ticket-wrap ${compact ? 'compact' : ''}">
      <div class="ticket-card ${compact ? 'compact' : ''}">
        <div class="ticket-brand-row">
          <div class="ticket-brand"><span class="te">TE</span><span class="envio">envío</span></div>
          <div class="ticket-bars"><span></span><span></span><span></span><span></span></div>
        </div>
        <div class="ticket-status ${pending ? 'pending' : ''}"><span class="dot"></span> ${pending ? 'Vista previa · sin guardar' : 'Recarga completada'}</div>
        <div class="ticket-amount-label">Monto recargado</div>
        <div class="ticket-amount">${montoFmt}<span>CUP</span></div>
        <hr class="ticket-divider">
        <div class="ticket-rows">
          <div class="ticket-row"><span class="l">Cliente</span><span class="v">${data.cliente || '—'}</span></div>
          <div class="ticket-row"><span class="l">Teléfono</span><span class="v mono">${data.tel || '—'}</span></div>
          <div class="ticket-row"><span class="l">Tipo</span><span class="v">${data.tipo === 'bono' ? '🎁 Bono' : '📶 Normal'}</span></div>
          <div class="ticket-row"><span class="l">Fecha y hora</span><span class="v mono">${fechaFmt}</span></div>
        </div>
        ${bonoBlock}
        <div class="ticket-foot">Este comprobante certifica una recarga procesada directamente por <b>TEenvío</b>. Conserve el número de referencia para cualquier consulta.</div>
      </div>
      <div class="ticket-perf"></div>
      <div class="ticket-ref-strip">REF · ${refText}</div>
    </div>
  `;
}

function getFormData(){
  return {
    cliente: document.getElementById('in-nombre').value.trim(),
    tel: document.getElementById('in-tel').value.trim(),
    tipo: currentTipo,
    monto: Number(document.getElementById('in-monto').value) || 0,
    bonoNombre: document.getElementById('in-bono-nombre').value.trim(),
    bonoHorario: document.getElementById('in-bono-horario').value,
    bonoVigencia: document.getElementById('in-bono-vigencia').value,
    fecha: new Date().toISOString(),
    ref: null
  };
}

function updatePreview(){
  const holder = document.getElementById('preview-ticket-holder');
  if (!holder) return;
  const data = getFormData();
  holder.innerHTML = buildTicketHTML(data, {compact:true, status:'pending'});
}

document.addEventListener('DOMContentLoaded', () => {
  ['in-nombre','in-tel','in-monto','in-bono-nombre'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', updatePreview);
  });
  ['in-bono-horario','in-bono-vigencia'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', updatePreview);
  });

  const modal = document.getElementById('receipt-modal');
  if (modal){
    modal.addEventListener('click', e => {
      if (e.target.id === 'receipt-modal') closeReceiptModal();
    });
  }
});

function openPreviewModal(){
  openReceiptModal(getFormData(), 'pending');
}

function openReceiptModal(data, status){
  currentModalData = data;
  document.getElementById('modal-ticket-holder').innerHTML = buildTicketHTML(data, {compact:false, status});
  document.getElementById('receipt-modal').classList.add('show');
}
function closeReceiptModal(){
  document.getElementById('receipt-modal').classList.remove('show');
}

function downloadCurrentTicket(){
  const el = document.querySelector('#modal-ticket-holder .ticket-wrap');
  if (!el || !window.html2canvas) return;
  html2canvas(el, {scale:2, backgroundColor:null}).then(canvas => {
    const imgData = canvas.toDataURL('image/png');
    const { jsPDF } = window.jspdf;
    const w = canvas.width / 2, h = canvas.height / 2;
    const pdf = new jsPDF({orientation:'portrait', unit:'pt', format:[w, h]});
    pdf.addImage(imgData, 'PNG', 0, 0, w, h);
    const ref = (currentModalData && currentModalData.ref) ? currentModalData.ref : 'recibo-teenvio';
    pdf.save(`${ref}.pdf`);
  });
}

function toTicketData(r){
  return {
    cliente:r.cliente, tel:r.tel, tipo:r.tipo, monto:r.monto,
    bonoNombre:r.bonoNombre, bonoHorario:r.bonoHorario, bonoVigencia:r.bonoVigencia,
    fecha:r.fecha, ref:r.ref
  };
}
function findRecarga(ref){ return recargas.find(r => r.ref === ref); }

function viewReceipt(ref){
  const r = findRecarga(ref);
  if (r) openReceiptModal(toTicketData(r), 'completed');
}
function downloadReceipt(ref){
  const r = findRecarga(ref);
  if (!r) return;
  openReceiptModal(toTicketData(r), 'completed');
  setTimeout(downloadCurrentTicket, 150);
}

function generarRecibo(){
  const data = getFormData();
  if (!data.cliente){
    alert('Ingresa al menos el nombre del cliente antes de generar el recibo.');
    return;
  }
  refCounter++;
  const ref = `TE-2026-${String(refCounter).padStart(6,'0')}`;
  const nueva = {
    cliente:data.cliente, tel:data.tel || '—', tipo:data.tipo, monto:data.monto,
    bonoNombre:data.bonoNombre, bonoHorario:data.bonoHorario, bonoVigencia:data.bonoVigencia,
    fecha:new Date().toISOString(), ref
  };
  recargas.unshift(nueva);
  applyFiltersAndSort();
  openReceiptModal(toTicketData(nueva), 'completed');
}
