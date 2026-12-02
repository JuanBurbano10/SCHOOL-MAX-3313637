/* School Max · control de acceso y modo bloqueo
   Cambia CFG para decidir qué módulos quedan abiertos. */
(function () {
  var CFG = {
    lockEnabled: false,         // módulos eliminados: solo existe Matrículas
    open: ['matriculas'],       // módulos que SÍ están disponibles en modo bloqueo
    pin: 'admin2026'            // PIN de administrador para desbloquear (cámbialo)
  };
  var PUBLIC = ['inicio', 'login', 'recuperar'];
  var NAMES = { dashboard: 'Inicio', usuarios: 'Usuarios', matriculas: 'Matrículas', cursos: 'Cursos', notas: 'Notas', boletines: 'Boletines', reportes: 'Reportes' };
  var KEY = 'schoolmax_store_v1';

  function readStore() { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } }
  function storageOk() { try { localStorage.setItem('sm_t', '1'); localStorage.removeItem('sm_t'); return true; } catch (e) { return false; } }
  function unlocked() { try { return sessionStorage.getItem('sm_unlocked') === '1'; } catch (e) { return false; } }
  function isLocked(p) { return CFG.lockEnabled && !unlocked() && PUBLIC.indexOf(p) < 0 && CFG.open.indexOf(p) < 0; }
  function pageOf(href) {
    if (!href) return null;
    var m = href.split('#')[0].split('?')[0].match(/([a-z]+)\.html$/);
    return m ? m[1] : null;
  }
  function notice(msg) { try { sessionStorage.setItem('sm_notice', msg); } catch (e) {} }

  var page = window.SM_PAGE || '';
  var SM = window.SM = {
    cfg: CFG, names: NAMES,
    isLocked: isLocked,
    lockEnabled: function () { return CFG.lockEnabled && !unlocked(); },
    home: function () { return 'matriculas.html'; },
    unlock: function (pin) { if (pin === CFG.pin) { try { sessionStorage.setItem('sm_unlocked', '1'); } catch (e) {} return true; } return false; },
    relock: function () { try { sessionStorage.removeItem('sm_unlocked'); } catch (e) {} },
    session: function () { return readStore().session || null; },
    toast: function (msg, kind) {
      var t = document.createElement('div');
      t.setAttribute('role', 'status');
      t.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:9999;max-width:360px;padding:12px 16px;border-radius:8px;font:500 14px/20px Inter,system-ui,sans-serif;color:#fff;box-shadow:0 8px 24px rgba(0,0,0,.2);background:' + (kind === 'ok' ? '#15803D' : kind === 'err' ? '#BA1A1A' : '#083B68');
      t.textContent = msg; document.body.appendChild(t);
      setTimeout(function () { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; setTimeout(function () { t.remove(); }, 300); }, 3800);
    }
  };

  // 1) Acceso: páginas internas exigen sesión; módulos cerrados redirigen
  if (PUBLIC.indexOf(page) < 0 && page) {
    if (storageOk() && !readStore().session) { location.replace('login.html'); return; }
    if (isLocked(page)) {
      notice('El módulo «' + (NAMES[page] || page) + '» está bloqueado. Solo Matrículas está disponible.');
      location.replace('matriculas.html'); return;
    }
  }

  // 2) Bloquear enlaces a módulos cerrados
  document.addEventListener('DOMContentLoaded', function () {
    var links = document.querySelectorAll('a[href]');
    for (var i = 0; i < links.length; i++) {
      (function (a) {
        var href = a.getAttribute('href'), target = pageOf(href);
        if (target && isLocked(target)) {
          a.removeAttribute('href');
          a.setAttribute('aria-disabled', 'true'); a.setAttribute('tabindex', '0'); a.setAttribute('role', 'link');
          a.title = 'Módulo bloqueado'; a.style.opacity = '.55'; a.style.cursor = 'not-allowed';
          var ic = document.createElement('span');
          ic.className = 'material-symbols-outlined'; ic.textContent = 'lock';
          ic.style.cssText = 'font-size:16px;margin-left:auto'; ic.setAttribute('aria-hidden', 'true');
          a.appendChild(ic);
          var msg = 'El módulo «' + (NAMES[target] || target) + '» está bloqueado en este momento.';
          a.addEventListener('click', function (e) { e.preventDefault(); SM.toast(msg); });
          a.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); SM.toast(msg); } });
        } else if (/cerrar sesi/i.test(a.textContent)) {
          a.addEventListener('click', function () {
            try { var s = readStore(); delete s.session; localStorage.setItem(KEY, JSON.stringify(s)); sessionStorage.removeItem('sm_unlocked'); } catch (e) {}
          });
        }
      })(links[i]);
    }
    var n; try { n = sessionStorage.getItem('sm_notice'); sessionStorage.removeItem('sm_notice'); } catch (e) {}
    if (n) SM.toast(n);
  });
})();
