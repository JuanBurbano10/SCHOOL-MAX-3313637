var DEFAULT_MATRICULAS = [
  { id: 1, radicado: 'MAT-2026-001', nombres: 'Sofía Valentina', apellidos: 'Morales Pérez', doc: '1032456789', fnac: '2014-05-12', dir: 'Calle 45 # 12-30', curso: '6° - A', acudiente: 'Marta Lucía Morales', parentesco: 'Madre', estado: 'Activo' },
  { id: 2, radicado: 'MAT-2026-002', nombres: 'Isaías Daniel', apellidos: 'Reyes Carruyo', doc: '1045123890', fnac: '2014-08-20', dir: 'Cra 15 # 80-12', curso: '6° - A', acudiente: 'Carlos Reyes', parentesco: 'Padre', estado: 'Activo' },
  { id: 3, radicado: 'MAT-2026-003', nombres: 'Daniel', apellidos: 'Parra Trujillo', doc: '1028990112', fnac: '2009-02-14', dir: 'Av 68 # 23-40', curso: '11° - A', acudiente: 'Camilo Parra', parentesco: 'Padre', estado: 'Activo' },
  { id: 4, radicado: 'MAT-2026-004', nombres: 'Valeria', apellidos: 'Gómez Castro', doc: '1039876543', fnac: '2011-11-03', dir: 'Calle 100 # 19-10', curso: '9° - B', acudiente: 'Ana Castro', parentesco: 'Madre', estado: 'Activo' }
];
var matriculas = DEFAULT_MATRICULAS.slice();

function loadData() {
  try { var db = JSON.parse(localStorage.getItem('schoolmax_db_v1')) || {}; if (Array.isArray(db.matriculas)) matriculas = db.matriculas; } catch (e) {}
}
function saveData() {
  try { var db = JSON.parse(localStorage.getItem('schoolmax_db_v1')) || {}; db.matriculas = matriculas; localStorage.setItem('schoolmax_db_v1', JSON.stringify(db)); } catch (e) {}
}
function renderMatriculas() {
  var q = document.getElementById('search-mat').value.toLowerCase();
  var curso = document.getElementById('filter-curso-mat').value;
  var rows = matriculas.filter(function(m) { return (!curso || m.curso === curso) && (m.nombres + ' ' + m.apellidos + ' ' + m.doc + ' ' + m.radicado).toLowerCase().includes(q); });
  var tbody = document.getElementById('mat-tbody');
  tbody.innerHTML = rows.length ? rows.map(function(m) {
    return '<tr><td><strong>' + m.radicado + '</strong></td><td>' + m.nombres + ' ' + m.apellidos + '</td><td>' + m.doc + '</td><td>' + m.curso + '</td><td>' + (m.acudiente || '—') + '</td><td><span class="status ' + m.estado.toLowerCase() + '">' + m.estado + '</span></td><td><div class="actions"><button type="button" class="icon-btn" onclick="editMatricula(' + m.id + ')" aria-label="Editar">✎</button><button type="button" class="icon-btn danger" onclick="deleteMatricula(' + m.id + ')" aria-label="Eliminar">⌫</button></div></td></tr>';
  }).join('') : '<tr><td colspan="7" class="empty">No hay matrículas registradas.</td></tr>';
}
function openMatricula(m) {
  document.getElementById('mat-form').reset();
  document.getElementById('m-id').value = m ? m.id : '';
  document.getElementById('dialog-title').textContent = m ? 'Editar matrícula' : 'Nueva matrícula';
  if (m) ['nombres','apellidos','doc','fnac','dir','curso','estado','acudiente','parentesco'].forEach(function(k) { document.getElementById('m-' + k).value = m[k] || ''; });
  document.getElementById('mat-dialog').showModal();
}
function editMatricula(id) { openMatricula(matriculas.find(function(m) { return m.id === id; })); }
function deleteMatricula(id) { if (confirm('¿Eliminar esta matrícula?')) { matriculas = matriculas.filter(function(m) { return m.id !== id; }); saveData(); renderMatriculas(); } }

function setTheme(theme) {
  document.body.classList.toggle('dark-theme', theme === 'dark');
  document.querySelectorAll('[data-theme]').forEach(function(button) {
    button.classList.toggle('active', button.dataset.theme === theme);
  });
  try { localStorage.setItem('matriculas_theme', theme); } catch (e) {}
}

document.addEventListener('DOMContentLoaded', function() {
  var savedTheme = 'light';
  try { savedTheme = localStorage.getItem('matriculas_theme') || 'light'; } catch (e) {}
  setTheme(savedTheme);
  document.querySelectorAll('[data-theme]').forEach(function(button) {
    button.addEventListener('click', function() { setTheme(button.dataset.theme); });
  });
  loadData(); renderMatriculas();
  document.getElementById('search-mat').addEventListener('input', renderMatriculas);
  document.getElementById('filter-curso-mat').addEventListener('change', renderMatriculas);
  document.getElementById('btn-nueva-matricula').addEventListener('click', function() { openMatricula(null); });
  document.getElementById('btn-cerrar').addEventListener('click', function() { document.getElementById('mat-dialog').close(); });
  document.getElementById('btn-cancelar').addEventListener('click', function() { document.getElementById('mat-dialog').close(); });
  document.getElementById('mat-form').addEventListener('submit', function(e) {
    e.preventDefault();
    var id = document.getElementById('m-id').value;
    var payload = { id: id ? Number(id) : Date.now(), radicado: id ? matriculas.find(function(m){ return m.id === Number(id); }).radicado : 'MAT-2026-' + String(matriculas.length + 1).padStart(3,'0'), nombres: document.getElementById('m-nombres').value.trim(), apellidos: document.getElementById('m-apellidos').value.trim(), doc: document.getElementById('m-doc').value.trim(), fnac: document.getElementById('m-fnac').value, dir: document.getElementById('m-dir').value.trim(), curso: document.getElementById('m-curso').value, estado: document.getElementById('m-estado').value, acudiente: document.getElementById('m-acudiente').value.trim(), parentesco: document.getElementById('m-parentesco').value };
    matriculas = id ? matriculas.map(function(m) { return m.id === payload.id ? payload : m; }) : [payload].concat(matriculas);
    saveData(); renderMatriculas(); document.getElementById('mat-dialog').close();
  });
});
