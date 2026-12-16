(function(){
  const C128=["212222","222122","222221","121223","121322","131222","122213","122312","132212","221213","221312","231212","112232","122132","122231","113222","123122","123221","223211","221132","221231","213212","223112","312131","311222","321122","321221","312212","322112","322211","212123","212321","232121","111323","131123","131321","112313","132113","132311","211313","231113","231311","112133","112331","132131","113123","113321","133121","313121","211331","231131","213113","213311","213131","311123","311321","331121","312113","312311","332111","314111","221411","431111","111224","111422","121124","121421","141122","141221","112214","112412","122114","122411","142112","142211","241211","221114","413111","241112","134111","111242","121142","121241","114212","124112","124211","411212","421112","421211","212141","214121","412121","111143","111341","131141","114113","114311","411113","411311","113141","114131","311141","411131","211412","211214","211232","2331112"];
  window._spCB = { sel: null, cola: [] };
  window.spGenerarSVGCode128 = function(txt, h) {
    const s = String(txt || '').trim(); if (!s) return '';
    const codes = [104]; let chk = 104;
    for (let i = 0; i < s.length; i++) { let cc = s.charCodeAt(i); if (cc < 32 || cc > 126) cc = 45; const v = cc - 32; codes.push(v); chk += v * (i + 1); }
    codes.push(chk % 103, 106);
    let mod = ''; for (const c of codes) mod += C128[c] || '';
    let u = 20; for (let i = 0; i < mod.length; i++) u += parseInt(mod[i], 10);
    const ht = h || 46; let x = 10, r = '';
    for (let i = 0; i < mod.length; i++) { const w = parseInt(mod[i], 10); if (i % 2 === 0) r += '<rect x="' + x + '" y="0" width="' + w + '" height="' + ht + '" fill="#000"/>'; x += w; }
    return '<svg xmlns="http://w3.org" viewBox="0 0 ' + u + ' ' + ht + '" preserveAspectRatio="none" style="width:100%;max-width:230px;height:' + ht + 'px;display:block;margin:0 auto;background:#fff;">' + r + '</svg>';
  };
  window._spCBObtenerProductos = function() {
    try {
      if (typeof spGet === 'function' && typeof SP_KEYS !== 'undefined' && SP_KEYS.PRODUCTOS) return spGet(SP_KEYS.PRODUCTOS) || [];
      const raw = localStorage.getItem('sp_productos');
      return raw ? JSON.parse(raw) : [];
    } catch (e) { return []; }
  };
  window.spGenerarNuevoCodigoEAN13 = function() {
    const ex = new Set(window._spCBObtenerProductos().map(x => String(x.codigo || '').trim()));
    for (let i = 0; i < 200; i++) {
      const b = '779' + String(Math.floor(100000000 + Math.random() * 900000000));
      let s = 0; for (let j = 0; j < 12; j++) s += (parseInt(b[j], 10) || 0) * (j % 2 === 0 ? 1 : 3);
      const cand = b + String((10 - (s % 10)) % 10);
      if (!ex.has(cand)) { const inp = document.getElementById('sp-cb-codigo-input'); if (inp) { inp.value = cand; spActualizarPreviewCodigoManual(); } return; }
    }
  };
  window.spAbrirPanelCodigosBarra = function() {
    document.getElementById('sp-modal-codigos-barra')?.classList.add('abierto');
    spRenderListaCodigosBarra();
    setTimeout(() => document.getElementById('sp-cb-buscar')?.focus(), 40);
  };
  window.spCerrarPanelCodigosBarra = function() {
    document.getElementById('sp-modal-codigos-barra')?.classList.remove('abierto');
  };
  window.spGuardarCodigoEnProducto = function() {
    const sel = window._spCB.sel; if (!sel) { alert('Seleccioná un producto.'); return; }
    const nuevo = (document.getElementById('sp-cb-codigo-input')?.value || '').trim(); if (!nuevo) { alert('Ingresá un código.'); return; }
    const prods = window._spCBObtenerProductos(), nom = String(sel.nombre || sel.descripcion || '');
    if (prods.find(x => String(x.codigo || '').trim() === nuevo && String(x.nombre || x.descripcion || '') !== nom)) { alert('Código duplicado en otro producto.'); return; }
    const idx = prods.findIndex(x => String(x.codigo || '') === String(sel.codigo || '') && String(x.nombre || x.descripcion || '') === nom);
    if (idx >= 0) {
      prods[idx].codigo = nuevo; window._spCB.sel = prods[idx];
      if (typeof spSet === 'function' && typeof SP_KEYS !== 'undefined') spSet(SP_KEYS.PRODUCTOS, prods); else localStorage.setItem('sp_productos', JSON.stringify(prods));
      if (typeof spRenderProductos === 'function') spRenderProductos();
      spRenderListaCodigosBarra(); spActualizarPreviewCodigoManual(); alert('Código guardado.');
    }
  };
  window.spRenderListaCodigosBarra = function() {
    const cont = document.getElementById('sp-cb-lista-productos'); if (!cont) return;
    const q = (document.getElementById('sp-cb-buscar')?.value || '').toLowerCase().trim();
    const f = document.getElementById('sp-cb-filtro-tipo')?.value || 'todos';
    const lista = window._spCBObtenerProductos().filter(x => {
      const n = String(x.nombre || x.descripcion || '').toLowerCase(), c = String(x.codigo || '').toLowerCase();
      if (q && !n.includes(q) && !c.includes(q)) return false;
      if (f === 'sin-codigo' && /^[0-9]{8,14}$/.test(c)) return false;
      if (f === 'con-stock' && (Number(x.stock) || 0) <= 0) return false;
      return true;
    }).slice(0, 150);
    if (!lista.length) { cont.innerHTML = '<div style="padding:16px;text-align:center;color:#64748b;">Sin resultados.</div>'; return; }
    const sel = window._spCB.sel;
    cont.innerHTML = lista.map((x, i) => {
      const n = String(x.nombre || x.descripcion || 'Sin nombre'), c = String(x.codigo || 'Sin código'), pr = Number(x.venta ?? x.precioVenta ?? x.precio ?? 0);
      const act = sel && String(sel.codigo) === String(x.codigo) && String(sel.nombre || sel.descripcion) === String(x.nombre || x.descripcion);
      return '<div class="sp-cb-item ' + (act ? 'activo' : '') + '" data-i="' + i + '"><div class="sp-cb-item-info"><strong>' + n.replace(/</g,'&lt;') + '</strong><small>Cód: ' + c + ' · $' + pr.toLocaleString('es-AR',{minimumFractionDigits:2}) + ' · Stock: ' + (x.stock ?? 0) + '</small></div><span style="font-size:12px;font-weight:700;color:#2563eb;">Elegir →</span></div>';
    }).join('');
    cont.querySelectorAll('.sp-cb-item').forEach((el, i) => {
      el.onclick = () => { window._spCB.sel = lista[i]; const inp = document.getElementById('sp-cb-codigo-input'); if (inp) inp.value = String(lista[i].codigo || ''); spRenderListaCodigosBarra(); spActualizarPreviewCodigoManual(); };
    });
  };
  function htmlEt(prod, codO, vN, vP) {
    const n = String(prod?.desc || prod?.nombre || prod?.descripcion || 'Producto'), c = String(codO || prod?.codigo || '00000000'), pr = Number(prod?.venta ?? prod?.precioVenta ?? prod?.precio ?? 0);
    return '<div class="etiqueta-item" style="background:#fff;color:#000;padding:6px 8px;border:1px solid #cbd5e1;border-radius:6px;display:inline-flex;flex-direction:column;align-items:center;text-align:center;min-width:190px;max-width:240px;">' + (vN ? '<div style="font-size:11px;font-weight:700;margin-bottom:3px;color:#000;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + n.replace(/</g,'&lt;') + '</div>' : '') + window.spGenerarSVGCode128(c, 46) + '<div style="font-size:11px;font-weight:700;letter-spacing:1.2px;margin-top:2px;color:#000;">' + c + '</div>' + (vP ? '<div style="font-size:13px;font-weight:800;margin-top:2px;color:#000;">$ ' + pr.toLocaleString('es-AR',{minimumFractionDigits:2}) + '</div>' : '') + '</div>';
  }
  window.spActualizarPreviewCodigoManual = function() {
    const b = document.getElementById('sp-cb-preview'); if (!b) return;
    const c = (document.getElementById('sp-cb-codigo-input')?.value || '').trim();
    if (!window._spCB.sel && !c) { b.innerHTML = '<span style="color:#64748b;font-size:13px;">Seleccioná un producto</span>'; return; }
    b.innerHTML = htmlEt(window._spCB.sel || { nombre: 'Producto', precioVenta: 0 }, c || '00000000', !!document.getElementById('sp-cb-mostrar-nombre')?.checked, !!document.getElementById('sp-cb-mostrar-precio')?.checked);
  };
  function pintarCola() {
    const q = window._spCB.cola, t = document.getElementById('sp-cb-cola-total'), c = document.getElementById('sp-cb-cola-lista');
    if (t) t.textContent = String(q.reduce((a, b) => a + b.cantidad, 0));
    if (!c) return;
    c.innerHTML = q.length ? q.map((it, i) => '<div class="sp-cb-cola-row"><span><strong>' + it.cantidad + '×</strong> ' + String(it.producto.nombre || it.producto.descripcion || 'Prod').replace(/</g,'&lt;') + ' (' + it.codigo + ')</span><button type="button" onclick="spQuitarItemColaEtiquetas(' + i + ')" style="background:none;border:none;color:#dc2626;cursor:pointer;font-weight:700;">✕</button></div>').join('') : '<span style="color:#64748b;">Sin etiquetas en cola</span>';
  }
  window.spAgregarAColaEtiquetas = function() {
    const c = (document.getElementById('sp-cb-codigo-input')?.value || '').trim(); if (!window._spCB.sel && !c) { alert('Seleccioná un producto.'); return; }
    window._spCB.cola.push({ producto: window._spCB.sel || { nombre: 'Producto', precioVenta: 0 }, codigo: c || String(window._spCB.sel.codigo || ''), cantidad: Math.max(1, Math.min(500, parseInt(document.getElementById('sp-cb-cantidad')?.value || '1', 10))) }); pintarCola();
  };
  window.spVaciarColaEtiquetas = function() { window._spCB.cola = []; pintarCola(); };
  window.spQuitarItemColaEtiquetas = function(i) { window._spCB.cola.splice(i, 1); pintarCola(); };
  window.spImprimirEtiquetasCodigosBarra = function(modo) {
    const vN = !!document.getElementById('sp-cb-mostrar-nombre')?.checked, vP = !!document.getElementById('sp-cb-mostrar-precio')?.checked;
    const [wMm, hMm] = (document.getElementById('sp-cb-tamano')?.value || '50x25').split('x');
    let items = (modo === 'cola' && window._spCB.cola.length) ? window._spCB.cola : [];
    if (!items.length) {
      const c = (document.getElementById('sp-cb-codigo-input')?.value || '').trim(); if (!window._spCB.sel && !c) { alert('Seleccioná un producto.'); return; }
      items = [{ producto: window._spCB.sel || { nombre: 'Producto', precioVenta: 0 }, codigo: c || String(window._spCB.sel.codigo || ''), cantidad: Math.max(1, Math.min(500, parseInt(document.getElementById('sp-cb-cantidad')?.value || '1', 10))) }];
    }
    let celdas = '';
    for (const it of items) { const b = htmlEt(it.producto, it.codigo, vN, vP); for (let i = 0; i < it.cantidad; i++) celdas += '<div class="sheet-cell">' + b + '</div>'; }
    const w = window.open('', '_blank', 'width=820,height=640'); if (!w) return;
    w.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>Etiquetas</title><style>body{font-family:Arial;margin:8mm;background:#fff;color:#000;}.grid{display:flex;flex-wrap:wrap;gap:4mm;}.sheet-cell{width:' + wMm + 'mm;min-height:' + hMm + 'mm;break-inside:avoid;}.etiqueta-item{width:100%!important;max-width:none!important;min-width:0!important;border:1px dashed #999!important;box-sizing:border-box;}@media print{body{margin:3mm;}.etiqueta-item{border:none!important;}}</style></head><body><div class="grid">' + celdas + '</div><script>window.onload=function(){setTimeout(function(){window.print();},250);};<\/script></body></html>');
    w.document.close();
  };
})();
  window._spCBObtenerProductos = function() {
    try {
      let data = (typeof spGet === 'function') ? spGet('sp_productos') : null;
      if (!data) data = JSON.parse(localStorage.getItem('sp_productos') || '[]');
      if (Array.isArray(data)) return data;
      if (data && typeof data === 'object') return Object.values(data);
    } catch (e) {}
    return [];
  };
  function normTxt(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  }
  window.spRenderListaCodigosBarra = function() {
    const cont = document.getElementById('sp-cb-lista-productos'); if (!cont) return;
    const q = normTxt(document.getElementById('sp-cb-buscar')?.value || '');
    const f = document.getElementById('sp-cb-filtro-tipo')?.value || 'todos';
    const todos = window._spCBObtenerProductos();
    const lista = todos.filter(x => {
      if (!x || typeof x !== 'object') return false;
      const nomRaw = x.nombre || x.descripcion || x.desc || x.articulo || x.titulo || '';
      const codRaw = x.codigo || x.cod || x.barcode || '';
      const n = normTxt(nomRaw), c = normTxt(codRaw);
      if (q && !n.includes(q) && !c.includes(q)) return false;
      if (f === 'sin-codigo' && /^[0-9]{8,14}$/.test(String(codRaw).trim())) return false;
      if (f === 'con-stock' && (Number(x.stock) || 0) <= 0) return false;
      return true;
    }).slice(0, 150);

    if (!lista.length) {
      cont.innerHTML = '<div style="padding:16px;text-align:center;color:#64748b;font-size:13px;">No hay coincidencias (' + todos.length + ' productos cargados).</div>';
      return;
    }
    const sel = window._spCB.sel;
    cont.innerHTML = lista.map((x, i) => {
      const n = String(x.nombre || x.descripcion || x.desc || x.articulo || 'Sin nombre');
      const c = String(x.codigo || x.cod || 'Sin código');
      const pr = Number(x.venta ?? x.precioVenta ?? x.precio ?? 0);
      const act = sel && String(sel.codigo) === String(x.codigo) && String(sel.nombre || sel.descripcion) === String(x.nombre || x.descripcion);
      return '<div class="sp-cb-item ' + (act ? 'activo' : '') + '" data-i="' + i + '"><div class="sp-cb-item-info"><strong>' + n.replace(/</g,'&lt;') + '</strong><small>Cód: ' + c + ' · $' + pr.toLocaleString('es-AR',{minimumFractionDigits:2,maximumFractionDigits:2}) + ' · Stock: ' + (x.stock ?? 0) + '</small></div><span style="font-size:12px;font-weight:700;color:#2563eb;">Elegir →</span></div>';
    }).join('');
    cont.querySelectorAll('.sp-cb-item').forEach((el, i) => {
      el.onclick = () => {
        window._spCB.sel = lista[i];
        const inp = document.getElementById('sp-cb-codigo-input');
        if (inp) inp.value = String(lista[i].codigo || lista[i].cod || '');
        spRenderListaCodigosBarra();
        spActualizarPreviewCodigoManual();
      };
    });
  };
  window._spCBPrecioProd = function(prod) {
    return Number(prod?.venta ?? prod?.venta ?? prod?.precioVenta ?? prod?.precio ?? 0);
  };
  window._spCBNombreProd = function(prod) {
    return String(prod?.desc || prod?.desc || prod?.nombre || prod?.descripcion || 'Producto');
  };
  window.spModoSoloCodigoBarra = function() {
    const chkP = document.getElementById('sp-cb-mostrar-precio');
    const chkN = document.getElementById('sp-cb-mostrar-nombre');
    if (chkP) chkP.checked = false;
    if (chkN) chkN.checked = false;
    spActualizarPreviewCodigoManual();
  };
  window.spModoEtiquetaCompleta = function() {
    const chkP = document.getElementById('sp-cb-mostrar-precio');
    const chkN = document.getElementById('sp-cb-mostrar-nombre');
    if (chkP) chkP.checked = true;
    if (chkN) chkN.checked = true;
    spActualizarPreviewCodigoManual();
  };
  window.spToggleTamanoPersonalizado = function() {
    const val = document.getElementById('sp-cb-tamano')?.value || '50x25';
    const box = document.getElementById('sp-cb-custom-dims');
    if (box) box.style.display = (val === 'custom') ? 'flex' : 'none';
  };
  window._spCBObtenerMedidasMM = function() {
    const val = document.getElementById('sp-cb-tamano')?.value || '50x25';
    if (val === 'custom') {
      const w = Math.max(15, Math.min(210, parseInt(document.getElementById('sp-cb-ancho-mm')?.value || '55', 10)));
      const h = Math.max(10, Math.min(297, parseInt(document.getElementById('sp-cb-alto-mm')?.value || '28', 10)));
      return [String(w), String(h)];
    }
    return val.split('x');
  };
  window.spCargarLogoEtiqueta = function(ev) {
    const file = ev?.target?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
      try { localStorage.setItem('sp_cb_logo_negocio', String(e.target.result || '')); } catch (err) {}
      spActualizarPreviewCodigoManual();
    };
    reader.readAsDataURL(file);
  };
  window.spQuitarLogoEtiqueta = function() {
    try { localStorage.removeItem('sp_cb_logo_negocio'); } catch (err) {}
    const inp = document.getElementById('sp-cb-logo-file');
    if (inp) inp.value = '';
    spActualizarPreviewCodigoManual();
  };
  window._spCBConstruirEtiqueta = function(prod, codO, vN, vP) {
    const n = String(prod?.desc || prod?.nombre || prod?.descripcion || 'Producto');
    const c = String(codO || prod?.codigo || '00000000');
    const pr = Number(prod?.venta ?? prod?.precioVenta ?? prod?.precio ?? 0);
    const bg = document.getElementById('sp-cb-color-fondo')?.value || '#ffffff';
    const ink = document.getElementById('sp-cb-color-tinta')?.value || '#000000';
    let logo = '';
    try { logo = localStorage.getItem('sp_cb_logo_negocio') || ''; } catch (e) {}
    const svg = window.spGenerarSVGCode128(c, 44).replace(/fill="#000"/g, 'fill="' + ink + '"').replace(/background:#fff;/g, 'background:transparent;');
    return '<div class="etiqueta-item" style="background:' + bg + ';color:' + ink + ';padding:6px 8px;border:1px solid #cbd5e1;border-radius:6px;display:inline-flex;flex-direction:column;align-items:center;text-align:center;min-width:190px;max-width:240px;">' +
      (logo ? '<img src="' + logo + '" alt="Logo" style="max-height:24px;max-width:110px;object-fit:contain;margin-bottom:3px;" />' : '') +
      (vN ? '<div style="font-size:11px;font-weight:700;margin-bottom:3px;color:' + ink + ';max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + n.replace(/</g,'&lt;') + '</div>' : '') +
      svg +
      '<div style="font-size:11px;font-weight:700;letter-spacing:1.2px;margin-top:2px;color:' + ink + ';">' + c + '</div>' +
      (vP ? '<div style="font-size:13px;font-weight:800;margin-top:2px;color:' + ink + ';">$ ' + pr.toLocaleString('es-AR',{minimumFractionDigits:2,maximumFractionDigits:2}) + '</div>' : '') +
    '</div>';
  };
  window.spActualizarPreviewCodigoManual = function() {
    const b = document.getElementById('sp-cb-preview'); if (!b) return;
    const c = (document.getElementById('sp-cb-codigo-input')?.value || '').trim();
    if (!window._spCB.sel && !c) { b.innerHTML = '<span style="color:#64748b;font-size:13px;">Seleccioná un producto</span>'; return; }
    b.innerHTML = window._spCBConstruirEtiqueta(window._spCB.sel || { desc: 'Producto', venta: 0 }, c || '00000000', !!document.getElementById('sp-cb-mostrar-nombre')?.checked, !!document.getElementById('sp-cb-mostrar-precio')?.checked);
  };
  window.spImprimirEtiquetasCodigosBarra = function(modo) {
    const vN = !!document.getElementById('sp-cb-mostrar-nombre')?.checked, vP = !!document.getElementById('sp-cb-mostrar-precio')?.checked;
    const [wMm, hMm] = window._spCBObtenerMedidasMM();
    let items = (modo === 'cola' && window._spCB.cola.length) ? window._spCB.cola : [];
    if (!items.length) {
      const c = (document.getElementById('sp-cb-codigo-input')?.value || '').trim(); if (!window._spCB.sel && !c) { alert('Seleccioná un producto.'); return; }
      items = [{ producto: window._spCB.sel || { desc: 'Producto', venta: 0 }, codigo: c || String(window._spCB.sel.codigo || ''), cantidad: Math.max(1, Math.min(500, parseInt(document.getElementById('sp-cb-cantidad')?.value || '1', 10))) }];
    }
    let celdas = '';
    for (const it of items) { const b = window._spCBConstruirEtiqueta(it.producto, it.codigo, vN, vP); for (let i = 0; i < it.cantidad; i++) celdas += '<div class="sheet-cell">' + b + '</div>'; }
    const w = window.open('', '_blank', 'width=820,height=640'); if (!w) return;
    w.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>Etiquetas</title><style>body{font-family:Arial;margin:8mm;background:#fff;color:#000;-webkit-print-color-adjust:exact;print-color-adjust:exact;}.grid{display:flex;flex-wrap:wrap;gap:4mm;}.sheet-cell{width:' + wMm + 'mm;min-height:' + hMm + 'mm;break-inside:avoid;}.etiqueta-item{width:100%!important;max-width:none!important;min-width:0!important;border:1px dashed #999!important;box-sizing:border-box;}@media print{body{margin:3mm;}.etiqueta-item{border:none!important;}}</style></head><body><div class="grid">' + celdas + '</div><script>window.onload=function(){setTimeout(function(){window.print();},250);};<\/script></body></html>');
    w.document.close();
  };
  window.spSeleccionarPresetFondo = function(val) {
    const inp = document.getElementById('sp-cb-color-fondo');
    if (inp && val) inp.value = val;
    spActualizarPreviewCodigoManual();
  };
  window.spRestablecerEstiloEtiqueta = function() {
    const preset = document.getElementById('sp-cb-color-fondo-preset');
    const bg = document.getElementById('sp-cb-color-fondo');
    const ink = document.getElementById('sp-cb-color-tinta');
    if (preset) preset.value = '#ffffff';
    if (bg) bg.value = '#ffffff';
    if (ink) ink.value = '#000000';
    try { localStorage.removeItem('sp_cb_logo_pos'); } catch (e) {}
    spActualizarPreviewCodigoManual();
  };
  window._spCBIniciarArrastreLogo = function(ev, img) {
    ev.preventDefault();
    const box = img.closest('.etiqueta-item');
    if (!box) return;
    const rectBox = box.getBoundingClientRect();
    const rectImg = img.getBoundingClientRect();
    const offX = ev.clientX - rectImg.left;
    const offY = ev.clientY - rectImg.top;
    function onMove(e) {
      let x = Math.max(0, Math.min(rectBox.width - rectImg.width, e.clientX - rectBox.left - offX));
      let y = Math.max(0, Math.min(rectBox.height - rectImg.height, e.clientY - rectBox.top - offY));
      img.style.position = 'absolute';
      img.style.left = Math.round(x) + 'px';
      img.style.top = Math.round(y) + 'px';
      img.style.margin = '0';
      try { localStorage.setItem('sp_cb_logo_pos', JSON.stringify({ x: Math.round(x), y: Math.round(y) })); } catch (err) {}
    }
    function onUp() {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    }
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };
  window._spCBConstruirEtiqueta = function(prod, codO, vN, vP) {
    const n = String(prod?.desc || prod?.nombre || prod?.descripcion || 'Producto');
    const c = String(codO || prod?.codigo || '00000000');
    const pr = Number(prod?.venta ?? prod?.precioVenta ?? prod?.precio ?? 0);
    const bg = document.getElementById('sp-cb-color-fondo')?.value || '#ffffff';
    const ink = document.getElementById('sp-cb-color-tinta')?.value || '#000000';
    let logo = '', pos = null;
    try {
      logo = localStorage.getItem('sp_cb_logo_negocio') || '';
      pos = JSON.parse(localStorage.getItem('sp_cb_logo_pos') || 'null');
    } catch (e) {}
    const logoStyle = pos
      ? 'position:absolute;left:' + pos.x + 'px;top:' + pos.y + 'px;max-height:28px;max-width:90px;object-fit:contain;cursor:move;z-index:5;'
      : 'max-height:24px;max-width:110px;object-fit:contain;margin-bottom:3px;cursor:move;z-index:5;';
    const svg = window.spGenerarSVGCode128(c, 44).replace(/fill="#000"/g, 'fill="' + ink + '"').replace(/background:#fff;/g, 'background:transparent;');
    return '<div class="etiqueta-item" style="position:relative;overflow:hidden;background:' + bg + ';color:' + ink + ';padding:6px 8px;border:1px solid #cbd5e1;border-radius:6px;display:inline-flex;flex-direction:column;align-items:center;text-align:center;min-width:190px;max-width:240px;">' +
      (logo ? '<img src="' + logo + '" alt="Logo" onmousedown="spIniciarArrastreLogoWrap(event,this)" style="' + logoStyle + '" title="Arrastrá para mover el logo" />' : '') +
      (vN ? '<div style="font-size:11px;font-weight:700;margin-bottom:3px;color:' + ink + ';max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + n.replace(/</g,'&lt;') + '</div>' : '') +
      svg +
      '<div style="font-size:11px;font-weight:700;letter-spacing:1.2px;margin-top:2px;color:' + ink + ';">' + c + '</div>' +
      (vP ? '<div style="font-size:13px;font-weight:800;margin-top:2px;color:' + ink + ';">$ ' + pr.toLocaleString('es-AR',{minimumFractionDigits:2,maximumFractionDigits:2}) + '</div>' : '') +
    '</div>';
  };
  window.spIniciarArrastreLogoWrap = function(ev, img) {
    if (window._spCBIniciarArrastreLogo) window._spCBIniciarArrastreLogo(ev, img);
  };
  window.spToggleTamanoPersonalizado = function() {
    const val = document.getElementById('sp-cb-tamano')?.value || '50x25';
    const box = document.getElementById('sp-cb-custom-dims');
    if (box) box.style.display = (val === 'custom') ? 'flex' : 'none';
    spActualizarPreviewCodigoManual();
  };
  document.getElementById('sp-cb-ancho-mm')?.addEventListener('input', () => spActualizarPreviewCodigoManual());
  document.getElementById('sp-cb-alto-mm')?.addEventListener('input', () => spActualizarPreviewCodigoManual());

  const _origConstruir = window._spCBConstruirEtiqueta;
  window._spCBConstruirEtiqueta = function(prod, codO, vN, vP) {
    const [wStr, hStr] = window._spCBObtenerMedidasMM();
    const wMm = Number(wStr) || 50, hMm = Number(hStr) || 25;
    const wPx = Math.round(wMm * 3.78), hPx = Math.round(hMm * 3.78);
    const escala = Math.max(0.55, Math.min(1.6, wMm / 50));
    const n = String(prod?.desc || prod?.nombre || prod?.descripcion || 'Producto');
    const c = String(codO || prod?.codigo || '00000000');
    const pr = Number(prod?.venta ?? prod?.precioVenta ?? prod?.precio ?? 0);
    const bg = document.getElementById('sp-cb-color-fondo')?.value || '#ffffff';
    const ink = document.getElementById('sp-cb-color-tinta')?.value || '#000000';
    let logo = '', pos = null;
    try {
      logo = localStorage.getItem('sp_cb_logo_negocio') || '';
      pos = JSON.parse(localStorage.getItem('sp_cb_logo_pos') || 'null');
    } catch (e) {}
    const hBarras = Math.max(22, Math.round(hPx * 0.42));
    const fsNom = Math.max(8, Math.round(11 * escala));
    const fsCod = Math.max(8, Math.round(10.5 * escala));
    const fsPr = Math.max(9, Math.round(13 * escala));
    const logoMaxH = Math.max(14, Math.round(24 * escala));
    const logoStyle = pos
      ? 'position:absolute;left:' + pos.x + 'px;top:' + pos.y + 'px;max-height:' + logoMaxH + 'px;max-width:95px;object-fit:contain;cursor:move;z-index:5;'
      : 'max-height:' + logoMaxH + 'px;max-width:110px;object-fit:contain;margin-bottom:2px;cursor:move;z-index:5;';
    const svg = window.spGenerarSVGCode128(c, hBarras).replace(/fill="#000"/g, 'fill="' + ink + '"').replace(/background:#fff;/g, 'background:transparent;');
    return '<div class="etiqueta-item" style="position:relative;overflow:hidden;background:' + bg + ';color:' + ink + ';width:' + wPx + 'px;min-height:' + hPx + 'px;padding:' + Math.max(3, Math.round(5 * escala)) + 'px ' + Math.max(4, Math.round(7 * escala)) + 'px;border:1px solid #cbd5e1;border-radius:6px;display:inline-flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;box-sizing:border-box;">' +
      (logo ? '<img src="' + logo + '" alt="Logo" onmousedown="spIniciarArrastreLogoWrap(event,this)" style="' + logoStyle + '" title="Arrastrá para mover el logo" />' : '') +
      (vN ? '<div style="font-size:' + fsNom + 'px;font-weight:700;margin-bottom:2px;color:' + ink + ';max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + n.replace(/</g,'&lt;') + '</div>' : '') +
      svg +
      '<div style="font-size:' + fsCod + 'px;font-weight:700;letter-spacing:1px;margin-top:2px;color:' + ink + ';">' + c + '</div>' +
      (vP ? '<div style="font-size:' + fsPr + 'px;font-weight:800;margin-top:1px;color:' + ink + ';">$ ' + pr.toLocaleString('es-AR',{minimumFractionDigits:2,maximumFractionDigits:2}) + '</div>' : '') +
    '</div><div style="font-size:11px;color:#64748b;margin-top:6px;">Vista previa real: <strong>' + wMm + ' × ' + hMm + ' mm</strong></div>';
  };
  window.spCerrarModalLectorMovil = function() {
  const m = document.getElementById("sp-modal-lector-movil");
  if (m) { m.classList.remove("abierto"); m.style.display = "none"; }
};
window.spAbrirModalLectorMovil = async function() {
  const m = document.getElementById("sp-modal-lector-movil");
  if (m) {
    if (!m.dataset.closeBound) {
      m.dataset.closeBound = "1";
      m.addEventListener("click", (e) => { if (e.target === m) window.spCerrarModalLectorMovil(); });
      const btnX = m.querySelector("button, .sp-cb-close, [onclick]");
      if (btnX) btnX.onclick = window.spCerrarModalLectorMovil;
    }
    m.classList.add("abierto");
    m.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.75);display:flex;align-items:center;justify-content:center;z-index:999999;";
    const card = m.querySelector(".sp-cb-modal");
    if (card) card.style.cssText = "background:#ffffff;color:#0f172a;width:min(430px,92vw);border-radius:16px;box-shadow:0 24px 60px rgba(0,0,0,0.45);overflow:hidden;border:1px solid #cbd5e1;";
    const hdr = m.querySelector(".sp-cb-header");
    if (hdr) hdr.style.cssText = "padding:14px 18px;background:#f8fafc;border-bottom:1px solid #e2e8f0;display:flex;align-items:center;justify-content:space-between;gap:12px;";
  }

  const urlEl = document.getElementById("sp-lm-url");
  const qrBox = document.getElementById("sp-lm-qr-box");
  if (urlEl) urlEl.textContent = "Conectando túnel seguro...";
  if (qrBox) qrBox.innerHTML = "<div style='padding:24px;color:#475569;font-size:13px;'>Generando enlace QR...</div>";

  try {
    let res = await fetch("http://localhost:3000/api/lector-tunel").then(r => r.json());
    if (!res || !res.ok) {
      await new Promise(r => setTimeout(r, 2500));
      res = await fetch("http://localhost:3000/api/lector-tunel").then(r => r.json());
    }
    const base = (res && res.url) ? res.url.replace(/\/$/, "") : "http://localhost:3000";
    const url = base + "/lector" + (res && res.pcId ? "?pc=" + encodeURIComponent(res.pcId) : "");

    if (urlEl) {
      urlEl.textContent = url;
      urlEl.style.cssText = "font-family:monospace;font-size:13px;font-weight:800;padding:10px 14px;background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;border-radius:10px;user-select:all;width:100%;box-sizing:border-box;word-break:break-all;";
    }

    if (qrBox) {
      const qrSrc = "http://localhost:3000/api/lector-qr?url=" + encodeURIComponent(url) + "&t=" + Date.now();
      qrBox.innerHTML = "<img src='" + qrSrc + "' alt='QR Lector' style='width:200px;height:200px;display:block;' />";
    }
    if (qrBox && !document.getElementById('sp-lm-apk-wrap')) {
      const wrap = document.createElement('div');
      wrap.id = 'sp-lm-apk-wrap';
      wrap.style.cssText = 'margin-top:14px;padding-top:12px;border-top:1px dashed #cbd5e1;width:100%;text-align:center;';
      wrap.innerHTML = '<a href="https://github.com/sabrose1/sistemas-pala-lector-android/releases/latest/download/SistemasPalaLector.apk" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:8px 14px;border-radius:10px;background:#0f172a;color:#ffffff;font-size:12.5px;font-weight:700;text-decoration:none;box-shadow:0 2px 6px rgba(15,23,42,0.15);">📲 Descargar App Android (APK)</a><div style="font-size:11px;color:#64748b;margin-top:5px;">Instalá la app en tu celular y luego escaneá el QR de arriba</div>';
      const bodyCont = qrBox.parentNode;
      if (bodyCont) bodyCont.appendChild(wrap);
    }
  } catch (error) {
    console.error("[LECTOR]", error);
    if (urlEl) urlEl.textContent = "No se pudo generar el enlace.";
    if (qrBox) qrBox.textContent = String(error.message || error);
  }
};
  (function iniciarMonitorLectorMovil() {
    if (window._spLectorMonitorInit) return;
    window._spLectorMonitorInit = true;
    async function actualizarEstadoLector() {
      try {
        const st = await fetch('http://localhost:3000/api/lector-estado').then(r => r.json());
        let badge = document.getElementById('sp-lm-status-bar');
        if (!badge) {
          const footer = document.querySelector('.footer-status, footer, #status-bar') || Array.from(document.querySelectorAll('div,footer')).find(el => (el.textContent || '').includes('WI-FI LOCAL'));
          if (footer) {
            badge = document.createElement('span');
            badge.id = 'sp-lm-status-bar';
            badge.style.cssText = 'margin-left:10px;padding:3px 10px;border-radius:999px;font-size:11.5px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:5px;';
            badge.onclick = () => { if (typeof spAbrirModalLectorMovil === 'function') spAbrirModalLectorMovil(); };
            footer.appendChild(badge);
          }
        }
        const modalInfo = document.getElementById('sp-lm-dispositivo-estado');
        if (st && st.conectado) {
          const texto = st.activo
            ? ('📱 Activo: ' + st.dispositivo)
            : ('📱 En espera: ' + st.dispositivo);
          if (badge) {
            badge.textContent = texto;
            badge.style.background = st.activo ? '#16a34a' : '#d97706';
            badge.style.color = '#ffffff';
          }
          if (modalInfo) {
            modalInfo.textContent = st.activo
              ? ('🟢 Dispositivo activo: ' + st.dispositivo + ' (cámara escaneando)')
              : ('🟡 Dispositivo vinculado: ' + st.dispositivo + ' (en reposo)');
            modalInfo.style.color = st.activo ? '#16a34a' : '#d97706';
          }
        } else {
          if (badge) {
            badge.textContent = '📱 Lector: Sin conectar';
            badge.style.background = 'rgba(148,163,184,0.2)';
            badge.style.color = 'inherit';
          }
          if (modalInfo) {
            modalInfo.textContent = '⚪ Ningún celular conectado todavía';
            modalInfo.style.color = '#64748b';
          }
        }
      } catch (e) {}
    }
    setInterval(actualizarEstadoLector, 2500);
    setTimeout(actualizarEstadoLector, 1000);
  })();
  window.spLectorBuscarProducto = function(codigo) {
    const c = String(codigo || '').trim().toLowerCase();
    const lista = Array.isArray(window.productos) ? window.productos : (typeof productos !== 'undefined' && Array.isArray(productos) ? productos : []);
    const p = lista.find(item => String(item.codigo || item.codigoBarras || '').trim().toLowerCase() === c);
    if (!p) return null;
    return {
      codigo: p.codigo || p.codigoBarras || codigo,
      nombre: p.descripcion || p.nombre || 'Producto',
      precio: Number(p.precioVenta ?? p.precio ?? 0),
      stock: Number(p.stock ?? 0)
    };
  };
  window.spLectorActualizarProducto = function(datos) {
    const c = String(datos.codigo || '').trim().toLowerCase();
    const lista = Array.isArray(window.productos) ? window.productos : (typeof productos !== 'undefined' && Array.isArray(productos) ? productos : []);
    const p = lista.find(item => String(item.codigo || item.codigoBarras || '').trim().toLowerCase() === c);
    if (!p) return false;
    if (datos.precio !== undefined && datos.precio !== '' && !isNaN(Number(datos.precio))) {
      const nuevoPrecio = Number(datos.precio);
      if ('precioVenta' in p) p.precioVenta = nuevoPrecio;
      else p.precio = nuevoPrecio;
    }
    if (datos.stock !== undefined && datos.stock !== '' && !isNaN(Number(datos.stock))) {
      p.stock = Number(datos.stock);
    }
    try { if (typeof guardarProductos === 'function') guardarProductos(); } catch (e) {}
    try { localStorage.setItem('productos', JSON.stringify(lista)); } catch (e) {}
    try { if (typeof renderizarTablaInventario === 'function') renderizarTablaInventario(); } catch (e) {}
    try { if (typeof mostrarProductos === 'function') mostrarProductos(); } catch (e) {}
    return true;
  };
  window._spObtenerFuenteProductos = function() {
    if (Array.isArray(window.productos) && window.productos.length) return { tipo: 'global', lista: window.productos };
    if (typeof productos !== 'undefined' && Array.isArray(productos) && productos.length) return { tipo: 'global', lista: productos };
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      try {
        const val = JSON.parse(localStorage.getItem(k));
        if (Array.isArray(val) && val.length && typeof val[0] === 'object' && val[0] !== null) {
          const sample = val[0];
          if ('codigo' in sample || 'codigoBarras' in sample || 'precio' in sample || 'precioVenta' in sample) {
            return { tipo: 'ls', key: k, lista: val };
          }
        }
      } catch (e) {}
    }
    return null;
  };
  window.spLectorBuscarProducto = function(codigo) {
    const c = String(codigo || '').trim().toLowerCase();
    const fuente = window._spObtenerFuenteProductos();
    if (!fuente) return null;
    const p = fuente.lista.find(item => String(item.codigo || item.codigoBarras || item.barcode || item.sku || '').trim().toLowerCase() === c);
    if (!p) return null;
    return {
      codigo: p.codigo || p.codigoBarras || p.barcode || codigo,
      nombre: p.descripcion || p.nombre || p.producto || p.titulo || 'Producto',
      precio: Number(p.precioVenta ?? p.precio_venta ?? p.precio ?? 0),
      stock: Number(p.stock ?? p.cantidad ?? p.existencia ?? 0)
    };
  };
  window.spLectorActualizarProducto = function(datos) {
    const c = String(datos.codigo || '').trim().toLowerCase();
    const fuente = window._spObtenerFuenteProductos();
    if (!fuente) return false;
    const p = fuente.lista.find(item => String(item.codigo || item.codigoBarras || item.barcode || item.sku || '').trim().toLowerCase() === c);
    if (!p) return false;
    if (datos.precio !== undefined && datos.precio !== '' && !isNaN(Number(datos.precio))) {
      const v = Number(datos.precio);
      if ('precioVenta' in p) p.precioVenta = v;
      else if ('precio_venta' in p) p.precio_venta = v;
      else p.precio = v;
    }
    if (datos.stock !== undefined && datos.stock !== '' && !isNaN(Number(datos.stock))) {
      const s = Number(datos.stock);
      if ('stock' in p) p.stock = s;
      else if ('cantidad' in p) p.cantidad = s;
      else p.stock = s;
    }
    if (fuente.tipo === 'ls') localStorage.setItem(fuente.key, JSON.stringify(fuente.lista));
    try { if (typeof guardarProductos === 'function') guardarProductos(); } catch (e) {}
    try { if (typeof renderizarTablaInventario === 'function') renderizarTablaInventario(); } catch (e) {}
    try { if (typeof mostrarProductos === 'function') mostrarProductos(); } catch (e) {}
    try { if (typeof cargarInventario === 'function') cargarInventario(); } catch (e) {}
    return true;
  };
  window.spLectorBuscarProducto = function(codigo) {
    const c = String(codigo || '').trim().toLowerCase();
    const lista = (typeof spGet === 'function' && typeof SP_KEYS !== 'undefined' && SP_KEYS.PRODUCTOS)
      ? spGet(SP_KEYS.PRODUCTOS)
      : (Array.isArray(window.productos) ? window.productos : []);
    if (!Array.isArray(lista)) return null;
    const p = lista.find(item => String(item.codigo || item.codigoPaquete || '').trim().toLowerCase() === c);
    if (!p) return null;
    return {
      codigo: String(p.codigo || codigo),
      nombre: String(p.desc || p.descripcion || p.nombre || 'Producto'),
      precio: Number(p.venta ?? p.precio ?? 0),
      stock: Number(p.stock ?? 0)
    };
  };
  window.spLectorActualizarProducto = async function(datos) {
    const c = String(datos.codigo || '').trim().toLowerCase();
    const lista = (typeof spGet === 'function' && typeof SP_KEYS !== 'undefined' && SP_KEYS.PRODUCTOS)
      ? spGet(SP_KEYS.PRODUCTOS)
      : null;
    if (!Array.isArray(lista)) return false;
    const p = lista.find(item => String(item.codigo || item.codigoPaquete || '').trim().toLowerCase() === c);
    if (!p) return false;
    if (datos.precio !== undefined && datos.precio !== '' && !isNaN(Number(datos.precio))) {
      p.venta = Number(datos.precio);
    }
    if (datos.stock !== undefined && datos.stock !== '' && !isNaN(Number(datos.stock))) {
      p.stock = Number(datos.stock);
    }
    p.actualizadoEn = new Date().toISOString();
    if (typeof spSet === 'function' && typeof SP_KEYS !== 'undefined' && SP_KEYS.PRODUCTOS) {
      spSet(SP_KEYS.PRODUCTOS, lista);
    }
    try { if (typeof spSyncEditarProductoRPC === 'function') await spSyncEditarProductoRPC(p.codigo, p); } catch (e) {}
    try { if (typeof spRenderProductos === 'function') spRenderProductos(); } catch (e) {}
    try { if (typeof renderizarTablaInventario === 'function') renderizarTablaInventario(); } catch (e) {}
    try { if (typeof spNotificar === 'function') spNotificar('📱 Actualizado desde celular: ' + (p.desc || p.codigo) + ' ($' + p.venta + ' · Stock: ' + p.stock + ')', 'success'); } catch (e) {}
    return true;
  };
  (function iniciarVinculacionPersistenteLector() {
    if (window._spLectorPersistenciaInit) return;
    window._spLectorPersistenciaInit = true;
    // Cloudflare desactivado: lector por HTTPS local.

    window.spDesacoplarLectorMovil = function() {
      window._spDesacopladoHasta = Date.now() + 12000;
      localStorage.removeItem('sp_lector_vinculado');
      const btnDes = document.getElementById('sp-lm-btn-desacoplar');
      if (btnDes) btnDes.style.display = 'none';
      const modalInfo = document.getElementById('sp-lm-dispositivo-estado');
      if (modalInfo) { modalInfo.textContent = '⚪ Ningún celular conectado todavía'; modalInfo.style.color = '#64748b'; }
      fetch('http://localhost:3000/api/lector-desacoplar', { method: 'POST' }).catch(() => {});
    };

    setInterval(async () => {
      try {
        const st = await fetch('http://localhost:3000/api/lector-estado').then(r => r.json());
        if (window._spDesacopladoHasta && Date.now() < window._spDesacopladoHasta) return; if (st && st.conectado && st.dispositivo) {
          localStorage.setItem('sp_lector_vinculado', st.dispositivo);
        }
        const guardado = localStorage.getItem('sp_lector_vinculado');
        const modalInfo = document.getElementById('sp-lm-dispositivo-estado');
        if (modalInfo && guardado) {
          let btnDes = document.getElementById('sp-lm-btn-desacoplar');
          if (!btnDes) {
            btnDes = document.createElement('button');
            btnDes.id = 'sp-lm-btn-desacoplar';
            btnDes.type = 'button';
            btnDes.textContent = '🔌 Desacoplar dispositivo (' + guardado + ')';
            btnDes.style.cssText = 'margin-top:8px;padding:7px 14px;border-radius:10px;border:none;background:#dc2626;color:#fff;font-size:12.5px;font-weight:700;cursor:pointer;';
            btnDes.onclick = () => window.spDesacoplarLectorMovil();
            modalInfo.parentNode.insertBefore(btnDes, modalInfo.nextSibling);
          }
          btnDes.style.display = 'inline-block';
          btnDes.textContent = '🔌 Desacoplar dispositivo (' + guardado + ')';
          if (!st || !st.conectado) {
            modalInfo.textContent = '🔵 Vinculado: ' + guardado + ' (esperando reconexión...)';
            modalInfo.style.color = '#2563eb';
          }
        }
      } catch (e) {}
    }, 2500);
  })();
  window.spLectorObtenerDepartamentos = function() {
    const lista = (typeof spGet === 'function' && typeof SP_KEYS !== 'undefined' && SP_KEYS.PRODUCTOS) ? spGet(SP_KEYS.PRODUCTOS) : [];
    const set = new Set(['General', 'Almacén', 'Bebidas', 'Kiosco', 'Limpieza', 'Lácteos', 'Fiambrería', 'Perfumería']);
    if (Array.isArray(lista)) lista.forEach(p => { if (p && p.depto && p.depto !== 'TODOS') set.add(String(p.depto).trim()); });
    return Array.from(set);
  };
  window.spLectorCrearProducto = async function(datos) {
    const codigo = String(datos.codigo || '').trim();
    const desc = String(datos.nombre || '').trim();
    const venta = Number(datos.venta || 0);
    const costo = Number(datos.costo || 0);
    const stock = Math.max(0, Number(datos.stock || 0));
    const depto = String(datos.depto || 'General').trim() || 'General';
    if (!codigo || !desc || !(venta > 0)) return false;
    const lista = (typeof spGet === 'function' && typeof SP_KEYS !== 'undefined' && SP_KEYS.PRODUCTOS) ? spGet(SP_KEYS.PRODUCTOS) : [];
    if (!Array.isArray(lista)) return false;
    if (lista.some(item => String(item.codigo || '').trim().toLowerCase() === codigo.toLowerCase())) return false;
    const nuevo = {
      codigo, desc, depto, costo, venta, stock,
      stockMin: 5, granel: false, formaVenta: 'unidad', tieneUnidad: true, tienePack: false,
      creadoEn: new Date().toISOString(), actualizadoEn: new Date().toISOString()
    };
    lista.unshift(nuevo);
    if (typeof spSet === 'function' && typeof SP_KEYS !== 'undefined' && SP_KEYS.PRODUCTOS) spSet(SP_KEYS.PRODUCTOS, lista);
    try { if (typeof spSyncEditarProductoRPC === 'function') await spSyncEditarProductoRPC(nuevo.codigo, nuevo); } catch (e) {}
    try { if (typeof spRenderProductos === 'function') spRenderProductos(); } catch (e) {}
    try { if (typeof renderizarTablaInventario === 'function') renderizarTablaInventario(); } catch (e) {}
    try { if (typeof spNotificar === 'function') spNotificar('🆕 Producto creado desde celular: ' + desc + ' ($' + venta + ')', 'success'); } catch (e) {}
    return true;
  };
  window.spLectorObtenerDepartamentos = function() {
    const set = new Set(['General']);
    const sel = document.getElementById('prod-depto');
    if (sel && sel.options) {
      Array.from(sel.options).forEach(o => {
        const v = String(o.value || o.textContent || '').trim();
        if (v && v !== 'TODOS' && !v.toLowerCase().includes('selecciona')) set.add(v);
      });
    }
    try {
      if (typeof spGet === 'function' && typeof SP_KEYS !== 'undefined') {
        if (SP_KEYS.DEPARTAMENTOS) {
          const ds = spGet(SP_KEYS.DEPARTAMENTOS);
          if (Array.isArray(ds)) ds.forEach(d => { const n = typeof d === 'string' ? d : (d && (d.nombre || d.desc)); if (n) set.add(String(n).trim()); });
        }
        if (SP_KEYS.PRODUCTOS) {
          const ps = spGet(SP_KEYS.PRODUCTOS);
          if (Array.isArray(ps)) ps.forEach(p => { if (p && p.depto && p.depto !== 'TODOS') set.add(String(p.depto).trim()); });
        }
      }
    } catch (e) {}
    return Array.from(set);
  };
  window.spLectorCrearProducto = async function(datos) {
    const codigo = String(datos.codigo || '').trim();
    const desc = String(datos.nombre || '').trim();
    const venta = Number(datos.venta || 0);
    const costo = Number(datos.costo || 0);
    const stock = Math.max(0, Number(datos.stock || 0));
    const depto = String(datos.depto || 'General').trim() || 'General';
    if (!codigo || !desc || !(venta > 0)) return false;
    const lista = (typeof spGet === 'function' && typeof SP_KEYS !== 'undefined' && SP_KEYS.PRODUCTOS) ? spGet(SP_KEYS.PRODUCTOS) : [];
    if (!Array.isArray(lista)) return false;
    if (lista.some(item => String(item.codigo || '').trim().toLowerCase() === codigo.toLowerCase())) return false;
    const nuevo = {
      codigo, desc, depto, costo, venta, stock,
      stockMin: 5, granel: false, formaVenta: 'unidad', tieneUnidad: true, tienePack: false,
      creadoEn: new Date().toISOString(), actualizadoEn: new Date().toISOString()
    };
    lista.unshift(nuevo);
    if (typeof spSet === 'function' && typeof SP_KEYS !== 'undefined' && SP_KEYS.PRODUCTOS) spSet(SP_KEYS.PRODUCTOS, lista);
    try { if (typeof spSyncEditarProductoRPC === 'function') await spSyncEditarProductoRPC(nuevo.codigo, nuevo); } catch (e) {}
    try { if (typeof spRenderProductos === 'function') spRenderProductos(); } catch (e) {}
    try { if (typeof renderizarTablaInventario === 'function') renderizarTablaInventario(); } catch (e) {}
    try { if (typeof spNotificar === 'function') spNotificar('🆕 Producto creado desde celular: ' + desc + ' ($' + venta + ')', 'success'); } catch (e) {}
    return true;
  };

window.spLectorBuscarProducto = function(c) { return window._spLectorBridge ? window._spLectorBridge.buscar(c) : null; };
window.spLectorActualizarProducto = async function(d) { return window._spLectorBridge ? await window._spLectorBridge.actualizar(d) : false; };
window.spLectorObtenerDepartamentos = function() { return window._spLectorBridge ? window._spLectorBridge.departamentos() : ['General']; };
window.spLectorCrearProducto = async function(d) { return window._spLectorBridge ? await window._spLectorBridge.crear(d) : false; };
