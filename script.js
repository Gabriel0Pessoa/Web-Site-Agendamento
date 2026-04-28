// ─── BOOKING STATE ────────────────────────────────────
const state = {
  service: null,
  serviceDur: null,
  expert: null,
  date: null,
  time: null,
};

let currentStep = 1;

// ─── STEP NAVIGATION ─────────────────────────────────
function goStep(n) {
  document.querySelectorAll('.step-panel').forEach(p => p.classList.remove('active'));
  document.getElementById('step-' + n).classList.add('active');

  // Update dots
  for(let i = 1; i <= 4; i++) {
    const dot = document.getElementById('sdot-' + i);
    dot.className = 'step-dot ' + (i < n ? 'done' : i === n ? 'active' : 'pending');
    if(i < n) dot.innerHTML = '✓';
    else dot.innerHTML = i;
  }

  // Update lines
  for(let i = 1; i <= 3; i++) {
    const line = document.getElementById('sline-' + i);
    line.className = 'step-line ' + (i < n ? 'active' : '');
  }

  currentStep = n;

  if(n === 3) renderCal();
  if(n === 4) updateSummary();
}

// ─── SERVICES ────────────────────────────────────────
function selectService(el, name, dur) {
  document.querySelectorAll('.service-option').forEach(o => o.classList.remove('selected'));
  el.classList.add('selected');
  state.service = name;
  state.serviceDur = dur;
  document.getElementById('btn-next-1').disabled = false;
}

// ─── EXPERTS ─────────────────────────────────────────
function selectExpert(el, name) {
  document.querySelectorAll('.expert-option').forEach(o => o.classList.remove('selected'));
  el.classList.add('selected');
  state.expert = name;
  document.getElementById('btn-next-2').disabled = false;
}

// ─── CALENDAR ────────────────────────────────────────
let calViewDate = new Date(2026, 3, 1); // April 2026

const MONTHS = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];

// Days with available slots (simulate)
const availableDays = new Set([
  '2026-04-26','2026-04-27','2026-04-28','2026-04-29','2026-04-30',
  '2026-05-02','2026-05-05','2026-05-06','2026-05-07','2026-05-08','2026-05-09',
  '2026-05-12','2026-05-13','2026-05-14','2026-05-15','2026-05-16',
]);

const timeSlots = ['08:00','08:30','09:00','09:30','10:00','10:30',
                   '11:00','14:00','14:30','15:00','15:30','16:00','16:30'];
const unavailableSlots = new Set(['09:30','10:30','14:30']);

function changeCalMonth(dir) {
  calViewDate.setMonth(calViewDate.getMonth() + dir);
  renderCal();
}

function renderCal() {
  document.getElementById('cal-month').textContent = MONTHS[calViewDate.getMonth()] + ' ' + calViewDate.getFullYear();
  const year = calViewDate.getFullYear();
  const month = calViewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month + 1, 0).getDate();
  const today = new Date();
  const todayStr = fmt(today);

  let html = '';
  for(let i = 0; i < firstDay; i++) html += `<div class="cal-date empty"></div>`;

  for(let d = 1; d <= lastDate; d++) {
    const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const isPast = dateStr < todayStr;
    const isAvail = availableDays.has(dateStr);
    const isToday = dateStr === todayStr;
    const isSelected = dateStr === state.date;

    let cls = 'cal-date';
    if(isPast) cls += ' disabled';
    else if(isSelected) cls += ' selected';
    else if(isToday) cls += ' today';
    else if(isAvail) cls += ' has-slot';
    else cls += ' disabled';

    const clickable = !isPast && isAvail;
    html += `<div class="${cls}" ${clickable ? `onclick="selectDate('${dateStr}')"` : ''}>${d}</div>`;
  }

  document.getElementById('cal-days').innerHTML = html;
}

function fmt(d) { return d.toISOString().split('T')[0]; }

function selectDate(dateStr) {
  state.date = dateStr;
  state.time = null;
  renderCal();
  renderTimeSlots(dateStr);
  document.getElementById('time-section').style.display = 'block';
  document.getElementById('btn-next-3').disabled = true;
}

function renderTimeSlots(dateStr) {
  const el = document.getElementById('time-slots');
  el.innerHTML = timeSlots.map(t => {
    const unavail = unavailableSlots.has(t);
    const selected = t === state.time;
    let cls = 'time-slot';
    if(unavail) cls += ' unavailable';
    if(selected) cls += ' selected';
    return `<div class="${cls}" ${!unavail ? `onclick="selectTime('${t}')"` : ''}>${t}</div>`;
  }).join('');
}

function selectTime(t) {
  state.time = t;
  renderTimeSlots(state.date);
  document.getElementById('btn-next-3').disabled = false;
}

// ─── SUMMARY ─────────────────────────────────────────
function updateSummary() {
  document.getElementById('sum-service').textContent = state.service || '—';
  document.getElementById('sum-expert').textContent = state.expert || '—';
  document.getElementById('sum-dur').textContent = state.serviceDur || '—';
  if(state.date && state.time) {
    const d = new Date(state.date + 'T12:00:00');
    const dayNames = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
    document.getElementById('sum-datetime').textContent =
      `${dayNames[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()].slice(0,3)} — ${state.time}`;
  }
}

// ─── CONFIRM ─────────────────────────────────────────
function confirmBooking() {
  const name = document.getElementById('f-name').value.trim();
  const email = document.getElementById('f-email').value.trim();
  const company = document.getElementById('f-company').value.trim();

  if(!name || !email || !company) {
    shakeFields();
    return;
  }

  const code = 'DI-' + String(Math.floor(Math.random() * 9000) + 1000);
  document.getElementById('success-code').textContent = code;

  const d = new Date(state.date + 'T12:00:00');
  const dayNames = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
  const dateLabel = `${dayNames[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} de ${d.getFullYear()} às ${state.time}`;

  document.getElementById('success-summary').innerHTML = `
    <div class="summary-box" style="margin-bottom:0">
      <div class="summary-row"><div class="summary-icon">◈</div><div class="summary-key">Serviço</div><div class="summary-val">${state.service}</div></div>
      <div class="summary-row"><div class="summary-icon">◎</div><div class="summary-key">Especialista</div><div class="summary-val">${state.expert}</div></div>
      <div class="summary-row"><div class="summary-icon">◷</div><div class="summary-key">Data & Hora</div><div class="summary-val">${dateLabel}</div></div>
      <div class="summary-row"><div class="summary-icon">@</div><div class="summary-key">E-mail</div><div class="summary-val">${email}</div></div>
    </div>
  `;

  document.querySelectorAll('.step-panel').forEach(p => p.classList.remove('active'));
  document.getElementById('step-success').classList.add('active');

  // Mark all steps done
  for(let i = 1; i <= 4; i++) {
    const dot = document.getElementById('sdot-' + i);
    dot.className = 'step-dot done';
    dot.innerHTML = '✓';
  }
  for(let i = 1; i <= 3; i++) {
    document.getElementById('sline-' + i).className = 'step-line active';
  }
}

function shakeFields() {
  ['f-name','f-email','f-company'].forEach(id => {
    const el = document.getElementById(id);
    if(!el.value.trim()) {
      el.style.borderColor = 'var(--red)';
      el.style.animation = 'shake 0.3s ease';
      setTimeout(() => { el.style.animation = ''; }, 400);
    }
  });
}

function resetBooking() {
  state.service = null; state.serviceDur = null;
  state.expert = null; state.date = null; state.time = null;
  document.querySelectorAll('.service-option,.expert-option').forEach(el => el.classList.remove('selected'));
  document.getElementById('f-name').value = '';
  document.getElementById('f-email').value = '';
  document.getElementById('f-company').value = '';
  document.getElementById('f-phone').value = '';
  document.getElementById('f-notes').value = '';
  document.getElementById('time-section').style.display = 'none';
  document.getElementById('btn-next-1').disabled = true;
  document.getElementById('btn-next-2').disabled = true;
  document.getElementById('btn-next-3').disabled = true;
  goStep(1);
}

// ─── SCROLL REVEAL ────────────────────────────────────
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => { if(e.isIntersecting) { e.target.classList.add('visible'); } });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// ─── SHAKE ANIMATION ──────────────────────────────────
const style = document.createElement('style');
style.textContent = `
  @keyframes shake {
    0%,100%{transform:translateX(0)}
    25%{transform:translateX(-6px)}
    75%{transform:translateX(6px)}
  }
`;
document.head.appendChild(style);


// ═══════════════════════════════════════
//  INTEGRAÇÃO API — DataImpress Booking
// ═══════════════════════════════════════
const API = window.location.origin + '/api';

// Garante que state tem os campos de ID
if (typeof state !== 'undefined') {
  state.serviceId    = null;
  state.specialistId = null;
}

async function loadServicesFromAPI() {
  try {
    const r    = await fetch(API + '/services');
    const data = await r.json();
    if (!data.success) return;
    const grid = document.querySelector('.service-grid');
    if (!grid) return;
    const icons = ['📊','🔍','🎓','⚡','🏗️','📈'];
    grid.innerHTML = data.data.map((svc, i) => `
      <div class="service-option" onclick="selectService(this,'${svc.name.replace(/'/g,"\\'")}','${svc.duration_min} min','${svc.id}')">
        ${i === 0 ? '<div class="tag-hot">Popular</div>' : ''}
        <div class="s-icon">${icons[i] || '📋'}</div>
        <div class="s-name">${svc.name}</div>
        <div class="s-dur">⏱ ${svc.duration_min} min${!svc.price_brl ? ' — Grátis' : ''}</div>
      </div>`).join('');
  } catch(e) { console.warn('API indisponível, usando dados locais.'); }
}

async function loadSpecialistsFromAPI() {
  try {
    const r    = await fetch(API + '/specialists');
    const data = await r.json();
    if (!data.success) return;
    const list = document.querySelector('.expert-list');
    if (!list) return;
    list.innerHTML = data.data.map(sp => `
      <div class="expert-option" onclick="selectExpert(this,'${sp.name.replace(/'/g,"\\'")}','${sp.id}')">
        <div class="expert-avatar" style="background:${sp.color || '#c8272a'}">${sp.name.charAt(0)}</div>
        <div>
          <div class="expert-name">${sp.name}</div>
          <div class="expert-role">${sp.role_title}</div>
        </div>
        <div class="expert-avail" style="color:#2ec97e;font-weight:600">● Disponível</div>
      </div>`).join('') + `
      <div class="expert-option" onclick="selectExpert(this,'Sem Preferência',null)">
        <div class="expert-avatar" style="background:#3d4966">?</div>
        <div>
          <div class="expert-name">Sem Preferência</div>
          <div class="expert-role">Qualquer especialista disponível</div>
        </div>
        <div class="expert-avail" style="color:#2ec97e;font-weight:600">● Mais vagas</div>
      </div>`;
  } catch(e) { console.warn('API indisponível.'); }
}

// Override selectService para guardar ID
const _origSvc = window.selectService;
window.selectService = function(el, name, dur, id) {
  document.querySelectorAll('.service-option').forEach(o => o.classList.remove('selected'));
  el.classList.add('selected');
  state.service    = name;
  state.serviceDur = dur;
  state.serviceId  = id || null;
  document.getElementById('btn-next-1').disabled = false;
};

// Override selectExpert para guardar ID
const _origExp = window.selectExpert;
window.selectExpert = function(el, name, id) {
  document.querySelectorAll('.expert-option').forEach(o => o.classList.remove('selected'));
  el.classList.add('selected');
  state.expert       = name;
  state.specialistId = id || null;
  document.getElementById('btn-next-2').disabled = false;
};

// Override confirmBooking para usar API real
window.confirmBooking = async function() {
  const name    = document.getElementById('f-name').value.trim();
  const email   = document.getElementById('f-email').value.trim();
  const company = document.getElementById('f-company').value.trim();
  if (!name || !email || !company) { shakeFields(); return; }

  const btn = document.querySelector('#step-4 .btn-next');
  if (btn) { btn.disabled = true; btn.textContent = 'Aguarde...'; }

  try {
    const res = await fetch(API + '/bookings', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_name:    name,
        client_email:   email,
        client_company: company,
        client_phone:   document.getElementById('f-phone').value.trim(),
        service_id:     state.serviceId,
        specialist_id:  state.specialistId || null,
        scheduled_date: state.date,
        scheduled_time: state.time,
        meeting_type:   'online',
        notes:          document.getElementById('f-notes').value.trim(),
      }),
    });
    const data = await res.json();

    if (!res.ok) {
      alert(data.message || 'Erro ao agendar.');
      if (btn) { btn.disabled = false; btn.textContent = '✓ Confirmar Agendamento'; }
      return;
    }

    document.getElementById('success-code').textContent = data.data.code;
    document.getElementById('success-summary').innerHTML = `
      <div class="summary-box" style="margin-bottom:0;text-align:left">
        <div class="summary-row"><div class="summary-icon">◈</div><div class="summary-key">Serviço</div><div class="summary-val">${state.service}</div></div>
        <div class="summary-row"><div class="summary-icon">◎</div><div class="summary-key">Especialista</div><div class="summary-val">${state.expert}</div></div>
        <div class="summary-row"><div class="summary-icon">◷</div><div class="summary-key">Data & Hora</div><div class="summary-val">${state.date} às ${state.time}</div></div>
        <div class="summary-row"><div class="summary-icon">@</div><div class="summary-key">E-mail</div><div class="summary-val">${email}</div></div>
      </div>`;

    document.querySelectorAll('.step-panel').forEach(p => p.classList.remove('active'));
    document.getElementById('step-success').classList.add('active');
    for (let i=1;i<=4;i++) { const d=document.getElementById('sdot-'+i); d.className='step-dot done'; d.innerHTML='✓'; }
    for (let i=1;i<=3;i++) document.getElementById('sline-'+i).className='step-line active';

  } catch(e) {
    alert('Erro de conexão com o servidor.');
    if (btn) { btn.disabled = false; btn.textContent = '✓ Confirmar Agendamento'; }
  }
};

// Inicializa
(async () => {
  await loadServicesFromAPI();
  await loadSpecialistsFromAPI();
})();