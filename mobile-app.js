function spSincronizarModoMovil() {
  const esMovil = window.innerWidth <= 768;
  document.body.classList.toggle('sp-es-movil', esMovil);
  if (!esMovil) return;

  // Actualizar hora en "Venta HH:MM"
  const ahora = new Date();
  const hh = String(ahora.getHours()).padStart(2, '0');
  const mm = String(ahora.getMinutes()).padStart(2, '0');
  const titulo = document.getElementById('sp-mob-venta-titulo');
  if (titulo) titulo.textContent = 'Venta ' + hh + ':' + mm;

  // Leer SIEMPRE el total completo de la venta (#totalPagarMontoCentro)
  const totalVentaReal = document.getElementById('totalPagarMontoCentro');
  const mobTotal = document.getElementById('sp-mob-total-texto');
  if (totalVentaReal && mobTotal) {
    const nuevoTexto = 'Cobrar ' + totalVentaReal.textContent.trim();
    if (mobTotal.textContent !== nuevoTexto) {
      mobTotal.textContent = nuevoTexto;
    }
  }

  // Sincronizar botones superiores: Modo Claro/Oscuro y Venta Nocturna
  const btnMobTema = document.getElementById('sp-mob-btn-tema');
  if (btnMobTema) {
    const esOscuro = document.body.classList.contains('dark-mode');
    btnMobTema.textContent = esOscuro ? '☀️ Claro' : '🌙 Oscuro';
  }
  const btnMobNoct = document.getElementById('sp-mob-btn-nocturna');
  if (btnMobNoct) {
    const activa = (typeof spVentaNocturnaActiva !== 'undefined' && !!spVentaNocturnaActiva);
    btnMobNoct.classList.toggle('activa', activa);
    btnMobNoct.textContent = activa ? '🌃 Nocturna ON' : '🌃 Nocturna';
  }
  // Acortar botón de clientes en móvil
  document.querySelectorAll('#tabla-clientes button').forEach(btn => {
    if (btn.textContent.includes('Ver Estado de cuenta')) {
      btn.textContent = 'Estado de cuenta';
    }
  });
}

function spMobCambiarTab(btn, tabName) {
  document.querySelectorAll('.sp-mob-nav-item').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  if (typeof spCambiarTab === 'function') {
    const btnOriginal = document.querySelector(`nav .tab-btn[onclick*="'${tabName}'"]`);
    spCambiarTab(tabName, btnOriginal || btn);
  }
}

window.addEventListener('resize', spSincronizarModoMovil);
window.addEventListener('DOMContentLoaded', () => {
  const topbar = document.getElementById('sp-mobile-app-shell');
  if (topbar) document.body.prepend(topbar);

  const modalEstado = document.getElementById('modal-estado-cuenta-cliente');
  if (modalEstado && modalEstado.parentElement !== document.body) {
    document.body.appendChild(modalEstado);
  }

  spSincronizarModoMovil();
  setInterval(spSincronizarModoMovil, 350);
});
function spAbrirAccesosRapidos() {
  const modal = document.getElementById('sp-mob-accesos-rapidos');
  if (modal) modal.classList.add('abierto');
}

function spCerrarAccesosRapidos() {
  const modal = document.getElementById('sp-mob-accesos-rapidos');
  if (modal) modal.classList.remove('abierto');
}

function spEjecutarAccesoRapido(accion) {
  spCerrarAccesosRapidos();
  if (accion === 'venta_rapida' && typeof spAgregarArticuloComun === 'function') {
    spAgregarArticuloComun();
  } else if (accion === 'verificador' && typeof spAbrirModalBuscar === 'function') {
    spAbrirModalBuscar();
  } else if (accion === 'entrada' && typeof spEjecutarMovimientoCajaDesdeVenta === 'function') {
    spEjecutarMovimientoCajaDesdeVenta('ENTRADA');
  } else if (accion === 'salida' && typeof spEjecutarMovimientoCajaDesdeVenta === 'function') {
    spEjecutarMovimientoCajaDesdeVenta('SALIDA');
  } else if (accion === 'cliente') {
    const btnCli = document.querySelector('[onclick*="Cliente"], #btn-seleccionar-cliente');
    if (btnCli) btnCli.click();
    else if (typeof spCambiarTab === 'function') spCambiarTab('clientes', document.querySelector('nav .tab-btn[onclick*="clientes"]'));
  } else if (accion === 'descuento' && typeof spAbrirModalDescuentoGlobal === 'function') {
    spAbrirModalDescuentoGlobal();
  } else if (accion === 'whatsapp' && typeof spReimprimirUltimoTicket === 'function') {
    spReimprimirUltimoTicket();
  } else if (accion === 'cajon') {
    const btnCajon = document.querySelector('[onclick*="Cajon"], [onclick*="cajon"]');
    if (btnCajon) btnCajon.click();
    else if (typeof spAbrirModalNuevoTicket === 'function') spAbrirModalNuevoTicket();
  }
}
window.addEventListener('DOMContentLoaded', () => {
  const filtrosInv = document.querySelector('#tab-productos .filtros-inventario');
  if (filtrosInv && !document.getElementById('sp-mob-btn-filtro-prod')) {
    const btnFiltro = document.createElement('button');
    btnFiltro.type = 'button';
    btnFiltro.id = 'sp-mob-btn-filtro-prod';
    btnFiltro.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>';
    btnFiltro.onclick = () => {
      document.getElementById('tab-productos')?.classList.toggle('sp-filtro-abierto');
    };
    filtrosInv.appendChild(btnFiltro);
  }

  const tabProd = document.getElementById('tab-productos');
  if (tabProd && !tabProd.querySelector('.sp-mob-fab-agregar')) {
    const fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'sp-mob-fab-agregar';
    fab.textContent = '+';
    fab.onclick = () => {
      if (typeof spAlternarSeccionProductos === 'function') {
        const btnOrig = document.querySelector('#tab-productos .sp-productos-menu button');
        spAlternarSeccionProductos('panel-agregar-producto', btnOrig || fab);
      }
    };
    tabProd.appendChild(fab);
  }
});

setInterval(() => {
  if (window.innerWidth > 768) return;
  document.querySelectorAll('#tabla-productos tr').forEach(tr => {
    if (!tr.dataset.iniciales) {
      const desc = tr.querySelector('td:nth-child(3)')?.textContent.trim() || 'PR';
      tr.dataset.iniciales = desc.slice(0, 2).toUpperCase();
    }
  });
}, 400);
function spSincronizarListaProductosMovil() {
  if (window.innerWidth > 768) return;
  const tbody = document.getElementById('tabla-productos');
  const container = tbody.closest('.table-container');
  if (!tbody || !container) return;

  let lista = document.getElementById('sp-mob-lista-productos');
  if (!lista) {
    lista = document.createElement('div');
    lista.id = 'sp-mob-lista-productos';
    container.appendChild(lista);
  }

  const filas = Array.from(tbody.querySelectorAll('tr'));
  const firma = filas.length + ':' + (filas[0]?.textContent.slice(0, 40) || '') + ':' + (filas[filas.length - 1]?.textContent.slice(0, 40) || '');
  if (lista.dataset.firma === firma) return;
  lista.dataset.firma = firma;

  lista.innerHTML = '';
  filas.forEach(tr => {
    const celdas = tr.querySelectorAll('td');
    if (celdas.length < 7) return;
    const codigo = celdas[1].textContent.trim();
    const clonDesc = celdas[2].cloneNode(true);
    clonDesc.querySelectorAll('span, .badge, small').forEach(el => el.remove());
    const nombre = clonDesc.textContent.trim();
    const precio = celdas[5].textContent.trim();
    const stock = celdas[6].textContent.trim();
    const iniciales = nombre.slice(0, 2).toUpperCase() || 'PR';

    const item = document.createElement('div');
    item.className = 'sp-mob-prod-item';
    item.innerHTML = `
      <div class="sp-mob-prod-avatar">${iniciales}</div>
      <div class="sp-mob-prod-info">
        <div class="sp-mob-prod-nombre">${nombre}</div>
        <div class="sp-mob-prod-codigo">${codigo}</div>
      </div>
      <div class="sp-mob-prod-der">
        <div class="sp-mob-prod-precio">${precio}</div>
        <div class="sp-mob-prod-stock">${stock} pz</div>
      </div>
    `;
    item.onclick = () => {
      celdas[2].click();
    };
    lista.appendChild(item);
  });
}

setInterval(spSincronizarListaProductosMovil, 400);

function spSincronizarListaClientesMovil() {
  if (window.innerWidth > 768) return;
  const tabCli = document.getElementById('tab-clientes');
  const tbody = document.getElementById('tabla-clientes');
  if (!tabCli || !tbody) return;

  if (!tabCli.querySelector('.sp-mob-cli-header')) {
    const header = document.createElement('div');
    header.className = 'sp-mob-cli-header';
    header.innerHTML = `
      <h2>Clientes</h2>
      <button type="button" class="sp-mob-cli-lupa" aria-label="Buscar cliente">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
      </button>
    `;
    header.querySelector('.sp-mob-cli-lupa').onclick = () => {
      tabCli.classList.toggle('sp-cli-buscando');
      const inp = tabCli.querySelector('input[placeholder*="Buscar"]');
      if (tabCli.classList.contains('sp-cli-buscando') && inp) inp.focus();
    };
    tabCli.prepend(header);
  }

  if (!tabCli.querySelector('.sp-mob-fab-cliente')) {
    const fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'sp-mob-fab-cliente';
    fab.textContent = '+';
    fab.onclick = () => {
      tabCli.classList.toggle('sp-cli-registrando'); const inpNom = tabCli.querySelector('input[placeholder*="Nombre"]'); if (tabCli.classList.contains('sp-cli-registrando') && inpNom) inpNom.focus();
    };
    tabCli.appendChild(fab);
  }

  const container = tbody.closest('.table-container');
  if (!container) return;

  let lista = document.getElementById('sp-mob-lista-clientes');
  if (!lista) {
    lista = document.createElement('div');
    lista.id = 'sp-mob-lista-clientes';
    container.appendChild(lista);
  }

  const filas = Array.from(tbody.querySelectorAll('tr'));
  const firma = filas.length + ':' + (filas[0]?.textContent.slice(0, 40) || '') + ':' + (filas[filas.length - 1]?.textContent.slice(0, 40) || '');
  if (lista.dataset.firma === firma) return;
  lista.dataset.firma = firma;

  const clientes = filas.map(tr => {
    const celdas = tr.querySelectorAll('td');
    if (celdas.length < 2) return null;
    const codigo = celdas[0].textContent.trim();
    const clonNom = celdas[1].cloneNode(true); clonNom.querySelectorAll('button, span, small').forEach(e => e.remove()); const nombre = clonNom.textContent.replace(/Estado de cuenta/gi, '').trim();
    const saldo = celdas[4]?.textContent.trim() || '';
    const btnEstado = tr.querySelector('button');
    return { codigo, nombre, saldo, btnEstado, tr };
  }).filter(Boolean).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

  lista.innerHTML = '';
  let letraActual = '';
  clientes.forEach(cli => {
    const letra = (cli.nombre[0] || '#').toUpperCase();
    if (letra !== letraActual) {
      letraActual = letra;
      const divLetra = document.createElement('div');
      divLetra.className = 'sp-mob-cli-letra';
      divLetra.textContent = letraActual;
      lista.appendChild(divLetra);
    }

    const iniciales = cli.nombre.slice(0, 2).toUpperCase() || 'CL';
    const item = document.createElement('div');
    item.className = 'sp-mob-cli-item';
    item.innerHTML = `
      <div class="sp-mob-cli-avatar-wrap">
        <div class="sp-mob-cli-avatar">${iniciales}</div>
        <div class="sp-mob-cli-badge">👤</div>
      </div>
      <div class="sp-mob-cli-info">
        <div class="sp-mob-cli-nombre">${cli.nombre}</div>
        <div class="sp-mob-cli-codigo">${cli.codigo}</div>
      </div>
      ${cli.saldo && cli.saldo !== '$ 0,00' && cli.saldo !== '$0,00' ? `<div class="sp-mob-cli-saldo">${cli.saldo}</div>` : ''}
    `;
    item.onclick = () => {
      if (cli.btnEstado) cli.btnEstado.click();
      else cli.tr.click();
    };
    lista.appendChild(item);
  });
}

setInterval(spSincronizarListaClientesMovil, 400);

setInterval(() => {
  if (window.innerWidth > 768) return;
  const tabVentasActiva = document.getElementById('tab-ventas')?.classList.contains('active');
  document.body.classList.toggle('sp-ocultar-topbar', !tabVentasActiva);
}, 200);


document.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const tabCli = document.getElementById('tab-clientes');
  if (!tabCli || !tabCli.contains(btn)) return;
  const txt = btn.textContent || '';
  if (txt.includes('Proveedores')) tabCli.classList.add('sp-viendo-proveedores');
  else if (txt.includes('Clientes')) tabCli.classList.remove('sp-viendo-proveedores');
});
function spSincronizarListaProveedoresMovil() {
  if (window.innerWidth > 768) return;
  const tabCli = document.getElementById('tab-clientes');
  const tbodyProv = document.getElementById('sp-f4-prov-tabla');
  if (!tabCli || !tbodyProv) return;

  const container = tbodyProv.closest('.table-container');
  if (!container) return;

  let lista = document.getElementById('sp-mob-lista-proveedores');
  if (!lista) {
    lista = document.createElement('div');
    lista.id = 'sp-mob-lista-proveedores';
    container.appendChild(lista);
  }

  const filas = Array.from(tbodyProv.querySelectorAll('tr'));
  const firma = filas.length + ':' + (filas[0]?.textContent.slice(0, 40) || '') + ':' + (filas[filas.length - 1]?.textContent.slice(0, 40) || '');
  if (lista.dataset.firma === firma) return;
  lista.dataset.firma = firma;

  const proveedores = filas.map(tr => {
    const celdas = tr.querySelectorAll('td');
    if (celdas.length < 2) return null;
    const nombre = celdas[0].textContent.trim();
    const tel = celdas[1]?.textContent.trim() || '';
    const saldo = celdas[2]?.textContent.trim() || '';
    const btnCuenta = tr.querySelector('button');
    return { nombre, tel, saldo, btnCuenta, tr };
  }).filter(Boolean).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

  lista.innerHTML = '';
  let letraActual = '';
  proveedores.forEach(prov => {
    const letra = (prov.nombre[0] || '#').toUpperCase();
    if (letra !== letraActual) {
      letraActual = letra;
      const divLetra = document.createElement('div');
      divLetra.className = 'sp-mob-cli-letra';
      divLetra.textContent = letraActual;
      lista.appendChild(divLetra);
    }

    const iniciales = prov.nombre.slice(0, 2).toUpperCase() || 'PR';
    const item = document.createElement('div');
    item.className = 'sp-mob-cli-item';
    item.innerHTML = `
      <div class="sp-mob-cli-avatar-wrap">
        <div class="sp-mob-prov-avatar">${iniciales}</div>
        <div class="sp-mob-prov-badge">🚚</div>
      </div>
      <div class="sp-mob-cli-info">
        <div class="sp-mob-cli-nombre">${prov.nombre}</div>
        <div class="sp-mob-cli-codigo">${prov.tel || 'Sin teléfono'}</div>
      </div>
      ${prov.saldo && prov.saldo !== '$ 0,00' && prov.saldo !== '$0,00' ? `<div class="sp-mob-cli-saldo">${prov.saldo}</div>` : ''}
    `;
    item.onclick = () => {
      if (prov.btnCuenta) prov.btnCuenta.click();
      else prov.tr.click();
    };
    lista.appendChild(item);
  });
}

setInterval(spSincronizarListaProveedoresMovil, 400);

(function() {
  let spVistaActivaEnInv = null;
  let spPadreOriginalInv = null;
  let spSiguienteOriginalInv = null;

  function spCerrarVistaEnInventarios() {
    if (spVistaActivaEnInv && spPadreOriginalInv) {
      spVistaActivaEnInv.hidden = true;
      spVistaActivaEnInv.style.display = '';
      if (spSiguienteOriginalInv) {
        spPadreOriginalInv.insertBefore(spVistaActivaEnInv, spSiguienteOriginalInv);
      } else {
        spPadreOriginalInv.appendChild(spVistaActivaEnInv);
      }
    }
    spVistaActivaEnInv = null;
    spPadreOriginalInv = null;
    spSiguienteOriginalInv = null;

    const visor = document.getElementById('sp-mob-inv-visor');
    const grid = document.querySelector('.sp-mob-inv-grid');
    if (visor) visor.style.display = 'none';
    if (grid) grid.style.display = 'grid';
  }

  function spAbrirVistaEnInventarios(elementId, fnPreparar) {
    const el = document.getElementById(elementId);
    const tabHist = document.getElementById('tab-historial');
    if (!el || !tabHist) return;

    if (spVistaActivaEnInv) spCerrarVistaEnInventarios();

    if (typeof fnPreparar === 'function') {
      try { fnPreparar(); } catch (e) {}
    }

    spVistaActivaEnInv = el;
    spPadreOriginalInv = el.parentNode;
    spSiguienteOriginalInv = el.nextSibling;

    let visor = document.getElementById('sp-mob-inv-visor');
    if (!visor) {
      visor = document.createElement('div');
      visor.id = 'sp-mob-inv-visor';
      visor.className = 'sp-mob-inv-visor';
      visor.innerHTML = `<button type="button" class="sp-mob-inv-volver">← Volver a Inventarios</button><div class="sp-mob-inv-visor-body"></div>`;
      visor.querySelector('.sp-mob-inv-volver').onclick = spCerrarVistaEnInventarios;
      tabHist.appendChild(visor);
    }

    const body = visor.querySelector('.sp-mob-inv-visor-body');
    body.innerHTML = '';
    el.hidden = false;
    el.removeAttribute('hidden');
    el.style.display = 'block';
    body.appendChild(el);

    // Ocultar botones "Volver a todos los productos" o "×" duplicados dentro del contenido
    el.querySelectorAll('button').forEach(b => {
      if ((b.textContent || '').includes('Volver') || b.classList.contains('sp-panel-cerrar-x')) {
        b.style.display = 'none';
      }
    });

    const grid = tabHist.querySelector('.sp-mob-inv-grid');
    if (grid) grid.style.display = 'none';
    visor.style.display = 'flex';
  }

  function spMontarMenuInventarios() {
    if (window.innerWidth > 768) return;
    const tabHist = document.getElementById('tab-historial');
    if (!tabHist || tabHist.querySelector('.sp-mob-inv-grid')) return;

    const grid = document.createElement('div');
    grid.className = 'sp-mob-inv-grid';

    const items = [
      { ico: '📊', texto: 'Reporte', fn: () => spAbrirVistaEnInventarios('panel-reporte-inventario', () => { if (typeof spActualizarReporteInventario === 'function') spActualizarReporteInventario(); }) },
      { ico: '📈', texto: 'Vendidos', fn: () => spAbrirVistaEnInventarios('vista-mas-vendidos', () => { if (typeof spRenderizarMasVendidos === 'function') spRenderizarMasVendidos(); }) },
      { ico: '⚠️', texto: 'Stock', fn: () => spAbrirVistaEnInventarios('vista-bajo-stock', () => { if (typeof spRenderizarBajoStock === 'function') spRenderizarBajoStock(); }) },
      { ico: '🏷️', texto: 'Ofertas', fn: () => spAbrirVistaEnInventarios('vista-promociones', () => { if (typeof spRenderizarPromociones === 'function') spRenderizarPromociones(); }) },
      { ico: '🔔', texto: 'Avisos', fn: () => spAbrirVistaEnInventarios('panel-avisos', () => { if (typeof spCargarConfigAvisosEnModal === 'function') spCargarConfigAvisosEnModal(); }) }
    ];

    items.forEach(item => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sp-mob-inv-btn';
      btn.innerHTML = `<span class="sp-mob-inv-btn-ico">${item.ico}</span><span>${item.texto}</span>`;
      btn.onclick = item.fn;
      grid.appendChild(btn);
    });

    tabHist.prepend(grid);
  }

  setInterval(spMontarMenuInventarios, 400);
})();







