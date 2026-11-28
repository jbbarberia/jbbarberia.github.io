// Funciones compartidas por las tres páginas.
(function () {
  var cfg = window.JB_CONFIG || {};

  window.jbApi = async function (accion, datos) {
    if (!cfg.API_URL || cfg.API_URL.indexOf('http') !== 0) {
      throw new Error('Falta configurar la URL de Apps Script en config.js.');
    }
    var cuerpo = Object.assign({ accion: accion }, datos || {});
    var r;
    try {
      // text/plain evita el permiso previo (CORS) que Apps Script no contesta.
      r = await fetch(cfg.API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(cuerpo)
      });
    } catch (e) {
      throw new Error('Sin conexión. Revisa tu internet e intenta otra vez.');
    }
    var json;
    try { json = await r.json(); } catch (e) { throw new Error('El servidor no respondió bien. Intenta otra vez.'); }
    return json;
  };

  window.jbEnlaceTarjeta = function (id, clave) {
    var base = location.href.replace(/[^/]*([?#].*)?$/, '');
    return base + 'tarjeta.html?id=' + encodeURIComponent(id) + '&k=' + encodeURIComponent(clave);
  };

  // Igual que en el servidor: quita +52 o 521 y deja 10 dígitos.
  window.jbTel = function (v) {
    var d = String(v || '').replace(/\D/g, '');
    if (d.length === 13 && d.indexOf('521') === 0) d = d.slice(3);
    else if (d.length === 12 && d.indexOf('52') === 0) d = d.slice(2);
    return d;
  };

  // Identificador de este celular, para limitar intentos de PIN por aparato.
  window.jbDispositivo = function () {
    try {
      var id = localStorage.getItem('jbDispositivo');
      if (!id) { id = 'd' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36); localStorage.setItem('jbDispositivo', id); }
      return id;
    } catch (e) { return 'sin-id'; }
  };

  window.jbEsc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  var MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  window.jbFechaCorta = function (iso) {
    var p = String(iso || '').split('-');
    if (p.length !== 3) return '—';
    return Number(p[2]) + ' ' + MESES[Number(p[1]) - 1];
  };

  window.jbHace = function (iso) {
    if (!iso) return 'nunca';
    var dias = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
    if (dias <= 0) return 'hoy';
    if (dias === 1) return 'ayer';
    return 'hace ' + dias + ' días';
  };

  // Dibuja los sellos de la tarjeta grande
  window.jbSellos = function (contenedor, sellos, meta, nuevo) {
    contenedor.innerHTML = '';
    contenedor.style.gridTemplateColumns = 'repeat(' + (meta <= 10 ? 5 : Math.ceil(meta / 2)) + ',minmax(0,1fr))';
    for (var i = 1; i <= meta; i++) {
      var s = document.createElement('div');
      var hecho = i <= sellos;
      s.className = 'stamp ' + (hecho ? 'done' : 'todo') + (i === nuevo ? ' pop' : '');
      s.setAttribute('aria-label', 'Sello ' + i + (hecho ? ' marcado' : ' pendiente'));
      s.innerHTML = i + (i === meta ? '<span class="free-tag">GRATIS</span>' : '') +
        (hecho ? '<span class="tick" aria-hidden="true">✓</span>' : '');
      contenedor.appendChild(s);
    }
  };
})();
