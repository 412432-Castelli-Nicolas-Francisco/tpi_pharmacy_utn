// ==================== CONFIGURACIÓN ====================
const apiBaseUrl = "http://localhost:5002";

// ============================================
// CARGAR MODAL DINÁMICAMENTE
// ============================================
async function cargarModalNuevaVenta() {
  try {
    // Cambia el nombre del archivo aquí:
    const response = await fetch('modal-form.html');
    if (!response.ok) throw new Error('No se pudo cargar el modal');
    const html = await response.text();
    
    // Buscar si ya existe el modal en el DOM
    const modalExistente = document.getElementById('modal-empleado');
    if (modalExistente) {
      modalExistente.remove(); // Eliminar el antiguo si existe
    }
    
    // Insertar el nuevo modal al final del body
    document.body.insertAdjacentHTML('beforeend', html);
    
    console.log('✅ Modal cargado dinámicamente');
    
    // Reinicializar event listeners del modal después de cargarlo
    inicializarEventListenersModal();
    
  } catch (error) {
    console.error('❌ Error al cargar el modal:', error);
    alert('Error al cargar el formulario de nueva venta');
  }
}

// Cargar el modal cuando se hace clic en "Nueva Venta"
document.getElementById('btn-nueva-venta')?.addEventListener('click', async function() {
  await cargarModalNuevaVenta();
  
  // Abrir el modal después de cargarlo
  const modal = document.getElementById('modal-empleado');
  if (modal) {
    modal.classList.add('is-open');
    
    // Cargar datos iniciales (sucursales, empleados, etc.)
    await cargarDatosIniciales();
  }
});

// ============================================
// FUNCIÓN PARA INICIALIZAR EVENT LISTENERS
// ============================================
function inicializarEventListenersModal() {
  const modal = document.getElementById('modal-empleado');
  const btnClose = document.getElementById('close-modal');
  const btnCancel = document.getElementById('cancel-modal');
  
  // Cerrar modal
  [btnClose, btnCancel].forEach(btn => {
    btn?.addEventListener('click', function() {
      modal?.classList.remove('is-open');
      setTimeout(() => modal?.remove(), 300); // Eliminar del DOM después de la animación
    });
  });
  
  // Cerrar al hacer clic fuera del modal
  modal?.addEventListener('click', function(e) {
    if (e.target === modal) {
      modal.classList.remove('is-open');
      setTimeout(() => modal?.remove(), 300);
    }
  });
  
  console.log('✅ Event listeners del modal inicializados');
}

// ============================================
// FUNCIÓN PARA MOSTRAR/OCULTAR RESUMEN
// ============================================
//function actualizarVisibilidadResumen() {
//  const resumen = document.getElementById('resumenFactura');
//  const detalles = document.querySelectorAll('.detalle-item');
//
//  if (detalles.length > 0) {
//    resumen?.classList.add('visible');
//  } else {
//    resumen?.classList.remove('visible');
//  }
//}

// ============================================
// MODIFICAR TU FUNCIÓN renderDetalles EXISTENTE
// ============================================
// Busca tu función renderDetalles() y agrega al final:
// actualizarVisibilidadResumen();




// ==================== UTILIDADES ====================
function getToken() {
  const tokenRow = document.cookie.split("; ").find((row) => row.startsWith("token="));
  return tokenRow ? tokenRow.split("=")[1] : null;
}

function llenarSelect(selectId, datos, valorProp, textoProp, textoDefault = "Elija una opción...") {
  const select = document.getElementById(selectId);
  if (!select) return console.error(`No se encontró ${selectId}`);
  
  select.innerHTML = `<option value="" selected hidden disabled>${textoDefault}</option>`;
  if (Array.isArray(datos)) {
    datos.forEach((item) => {
      const opt = document.createElement("option");
      opt.value = item[valorProp];
      opt.textContent = item[textoProp];
      select.appendChild(opt);
    });
  }
}

async function showConfirmationModal(titulo, mensaje, btnConfirmar, btnCancelar) {
  return new Promise((resolve) => {
    const modal = document.createElement("div");
    modal.className = "modal is-open";
    modal.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:9999;";
    modal.innerHTML = `
      <div class="modal-content" style="background:white;padding:30px;border-radius:8px;max-width:400px;text-align:center;">
        <h3 style="margin-bottom:15px;">${titulo}</h3>
        <p style="margin-bottom:25px;color:#666;">${mensaje}</p>
        <div class="modal-actions" style="display:flex;gap:10px;justify-content:center;">
          <button class="button button-danger" id="confirm-btn" style="padding:10px 20px;">${btnConfirmar}</button>
          <button class="button button-secondary" id="cancel-btn" style="padding:10px 20px;">${btnCancelar}</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    
    modal.querySelector("#confirm-btn").onclick = () => {
      modal.remove();
      resolve(true);
    };
    modal.querySelector("#cancel-btn").onclick = () => {
      modal.remove();
      resolve(false);
    };
  });
}

// ==================== VARIABLES GLOBALES ====================
let detalles = [];
let detallesArticulos = [];
let detallesMedicamentos = [];
let articulosDisponibles = [];
let medicamentosDisponibles = [];
let facturasCopia = [];

// ==================== MODAL VER FACTURA (LECTURA) ====================
async function abrirModalVerFactura(codFacturaVenta) {
  try {
    console.log("🔍 Abriendo modal para factura:", codFacturaVenta);
    const datos = await obtenerDetallesFactura(codFacturaVenta);
    console.log("📦 Datos recibidos:", datos);
    mostrarFacturaCompleta(datos);
    document.getElementById("modal-ver-factura").classList.add("is-open");
  } catch (error) {
    console.error("❌ Error al abrir modal:", error);
    alert("Error al cargar los detalles de la factura: " + error.message);
  }
}

async function obtenerDetallesFactura(codFacturaVenta) {
  const token = getToken();
  if (!token) throw new Error("No hay token de autenticación");

  console.log("🌐 Llamando API para factura:", codFacturaVenta);
  const url = `${apiBaseUrl}/api/Facturas/${codFacturaVenta}/detalles`;
  console.log("📍 URL:", url);

  const response = await fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  console.log("📡 Response status:", response.status);

  if (!response.ok) {
    const errorText = await response.text();
    console.error("❌ Error response:", errorText);
    throw new Error(`Error en la API: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  console.log("✅ Datos parseados:", data);
  return data;
}

/* function mostrarFacturaCompleta(datosFactura) {
  document.getElementById("titulo-numero-factura").textContent = datosFactura.codFacturaVenta || "-";
  document.getElementById("facturaEmpleado-txt").textContent = datosFactura.nombreEmpleado || "—";
  document.getElementById("facturaCliente-txt").textContent = datosFactura.nombreCliente || "—";
  document.getElementById("facturaSucursal-txt").textContent = datosFactura.nombreSucursal || "—";
  document.getElementById("facturaMetodoPago-txt").textContent = datosFactura.metodoPago || "—";

  if (datosFactura.fecha) {
    const fecha = new Date(datosFactura.fecha);
    const dia = String(fecha.getDate()).padStart(2, "0");
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const año = fecha.getFullYear();
    document.getElementById("facturaFecha-txt").textContent = `${dia}/${mes}/${año}`;
  } else {
    document.getElementById("facturaFecha-txt").textContent = "—";
  }

  if (datosFactura.detalles && Array.isArray(datosFactura.detalles)) {
    llenarDetallesFactura(datosFactura.detalles);
  }

  document.getElementById("facturaTotal").textContent = parseFloat(datosFactura.total || 0).toFixed(2);
}
 */

function mostrarFacturaCompleta(datosFactura) {
  console.log("🔍 ESTRUCTURA COMPLETA DE datosFactura:", datosFactura);
  console.log("🔍 Tipo de datosFactura.detalles:", typeof datosFactura.detalles);
  console.log("🔍 ¿Es array?", Array.isArray(datosFactura.detalles));
  
  if (datosFactura.detalles && datosFactura.detalles.length > 0) {
    console.log("🔍 PRIMER DETALLE COMPLETO:");
    console.log(JSON.stringify(datosFactura.detalles[0], null, 2));
    console.log("🔍 Keys del primer detalle:", Object.keys(datosFactura.detalles[0]));
  }

  document.getElementById("titulo-numero-factura").textContent = datosFactura.codFacturaVenta || "-";
  document.getElementById("facturaEmpleado-txt").textContent = datosFactura.nombreEmpleado || "—";
  document.getElementById("facturaCliente-txt").textContent = datosFactura.nombreCliente || "—";
  document.getElementById("facturaSucursal-txt").textContent = datosFactura.nombreSucursal || "—";
  document.getElementById("facturaMetodoPago-txt").textContent = datosFactura.metodoPago || "—";

  if (datosFactura.fecha) {
    const fecha = new Date(datosFactura.fecha);
    const dia = String(fecha.getDate()).padStart(2, "0");
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const año = fecha.getFullYear();
    document.getElementById("facturaFecha-txt").textContent = `${dia}/${mes}/${año}`;
  } else {
    document.getElementById("facturaFecha-txt").textContent = "—";
  }

  if (datosFactura.detalles && Array.isArray(datosFactura.detalles)) {
    llenarDetallesFactura(datosFactura.detalles);
  }

  document.getElementById("facturaTotal").textContent = parseFloat(datosFactura.total || 0).toFixed(2);
}

function llenarDetallesFactura(detalles) {
  console.log("📋 Llenando tabla con", detalles.length, "detalles:", detalles);
  const tbody = document.getElementById("detalles-list-factura");

  if (!tbody) {
    console.error("❌ No se encontró el elemento 'detalles-list-factura'");
    return;
  }

  tbody.innerHTML = "";

  detalles.forEach((detalle, index) => {
    console.log(`  📌 Detalle ${index + 1}:`, detalle);
    const tr = document.createElement("tr");

    let tipo = "—";
    if (detalle.tipoDetalle) {
      tipo = detalle.tipoDetalle === "M" ? "Medicamento" : detalle.tipoDetalle === "A" ? "Artículo" : detalle.tipoDetalle;
    } else if (detalle.codMedicamento) {
      tipo = "Medicamento";
    } else if (detalle.codArticulo) {
      tipo = "Artículo";
    }

    const nombre = detalle.nombreMedicamento || detalle.nombreArticulo || "—";

    tr.innerHTML = `
      <td>${detalle.codigoDetalle || "—"}</td>
      <td>${tipo}</td>
      <td>${nombre}</td>
      <td>$ ${parseFloat(detalle.precioUnitario || 0).toFixed(2)}</td>
      <td>${detalle.cantidad || "—"}</td>
      <td>$ ${parseFloat(detalle.subtotal || 0).toFixed(2)}</td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById("productos-total").textContent = detalles.length;
}

function cerrarModalVerFactura() {
  document.getElementById("modal-ver-factura").classList.remove("is-open");
}

// ==================== FILTROS ====================
function abrirModalFiltros() {
  contarFiltrosActivos();
  document.getElementById("modal-filtros").classList.add("is-open");
}

function cerrarModalFiltros() {
  document.getElementById("modal-filtros").classList.remove("is-open");
}

function contarFiltrosActivos() {
  let count = 0;
  if (document.getElementById("filtro-factura").value) count++;
  if (document.getElementById("filtro-empleado").value) count++;
  if (document.getElementById("filtro-sucursal").value) count++;
  if (document.getElementById("filtro-fecha-desde").value) count++;
  if (document.getElementById("filtro-fecha-hasta").value) count++;
  if (document.getElementById("filtro-pago").value) count++;

  const contador = document.getElementById("filtros-activos-count");
  const countSpan = document.getElementById("count-activos");

  if (count > 0) {
    countSpan.textContent = count;
    contador.style.display = "inline";
  } else {
    contador.style.display = "none";
  }
}

function filtrarFacturas() {
  const filtroFactura = document.getElementById("filtro-factura").value.toLowerCase();
  const filtroEmpleado = document.getElementById("filtro-empleado").value.toLowerCase();
  const filtroSucursal = document.getElementById("filtro-sucursal").value.toLowerCase();
  const filtroFechaDesde = document.getElementById("filtro-fecha-desde").value;
  const filtroFechaHasta = document.getElementById("filtro-fecha-hasta").value;
  const filtroPago = document.getElementById("filtro-pago").value;

  const facturasFiltradas = facturasCopia.filter((factura) => {
    if (filtroFactura && !factura.codFacturaVenta.toString().includes(filtroFactura)) return false;
    if (filtroEmpleado && !factura.codEmpleado.toString().includes(filtroEmpleado)) return false;
    if (filtroSucursal && !factura.nombreSucursal.toLowerCase().includes(filtroSucursal)) return false;

    if (filtroFechaDesde || filtroFechaHasta) {
      const fechaFactura = new Date(factura.fecha).toISOString().split("T")[0];
      if (filtroFechaDesde && fechaFactura < filtroFechaDesde) return false;
      if (filtroFechaHasta && fechaFactura > filtroFechaHasta) return false;
    }

    if (filtroPago && factura.metodoPago !== filtroPago) return false;

    return true;
  });

  renderizarTablaFacturas(facturasFiltradas);
  contarFiltrosActivos();
  cerrarModalFiltros();
}

function limpiarFiltros() {
  document.getElementById("filtro-factura").value = "";
  document.getElementById("filtro-empleado").value = "";
  document.getElementById("filtro-sucursal").value = "";
  document.getElementById("filtro-fecha-desde").value = "";
  document.getElementById("filtro-fecha-hasta").value = "";
  document.getElementById("filtro-pago").value = "";

  const selectEmpleado = document.getElementById("filtro-empleado");
  selectEmpleado.disabled = true;
  selectEmpleado.innerHTML = '<option value="">Todos</option>';

  contarFiltrosActivos();
  renderizarTablaFacturas(facturasCopia);
}

function renderizarTablaFacturas(facturas) {
  const tb = document.getElementById("tabla-ventas-body");
  tb.innerHTML = "";

  if (facturas.length === 0) {
    tb.innerHTML = "<tr><td colspan='8' style='text-align: center; padding: 20px; color: #a0aec0;'>No se encontraron facturas que coincidan con los filtros</td></tr>";
    return;
  }

  facturas.forEach((factura) => {
    const tr = document.createElement("tr");
    const fechaObj = new Date(factura.fecha);
    const dia = String(fechaObj.getDate()).padStart(2, "0");
    const mes = String(fechaObj.getMonth() + 1).padStart(2, "0");
    const año = fechaObj.getFullYear();
    const fechaFormato = `${dia}/${mes}/${año}`;

    tr.innerHTML = `
      <td data-label="Nro Factura">${factura.codFacturaVenta}</td>
      <td data-label="Cliente">${factura.nombreCliente}</td>
      <td data-label="Sucursal">${factura.nombreSucursal}</td>
      <td data-label="Empleado">${factura.nombreEmpleado}</td>
      <td data-label="Fecha Venta">${fechaFormato}</td>
      <td data-label="Método de Pago">${factura.metodoPago}</td>
      <td data-label="Importe"><strong>$ ${parseFloat(factura.total).toFixed(2)}</strong></td>
      <td data-label="Acciones">
        <div class="action-buttons">
          <button class="button button-info btn-detalles" 
            data-id="${factura.codFacturaVenta}"
            title="Ver Detalles">
            <i class="fas fa-eye"></i>
          </button>
          <button class="button button-warning btn-editar" 
            data-id="${factura.codFacturaVenta}"
            title="Editar Factura">
            <i class="fas fa-edit"></i>
          </button>
          <button class="button button-danger btn-eliminar" 
            data-id="${factura.codFacturaVenta}"
            title="Eliminar Factura">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </td>
    `;
    tb.appendChild(tr);
  });
}

// ==================== CARGAR DATOS ====================
async function cargarDatosFormulario() {
  try {
    const [sucursales, empleados, formasPago, clientes] = await Promise.all([
      fetch(`${apiBaseUrl}/api/Empleados/mis-sucursales`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      }).then(r => r.json()),
      fetch(`${apiBaseUrl}/api/Empleados`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      }).then(r => r.json()),
      fetch(`${apiBaseUrl}/api/facturas/formas-pago`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      }).then(r => r.json()),
      fetch(`${apiBaseUrl}/api/cliente`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      }).then(r => r.json())
    ]);

    llenarSelect("codSucursal", sucursales, "codSucursal", "nomSucursal", "Elija una Sucursal...");
    llenarSelect("codEmpleado", empleados.map(e => ({
      codEmpleado: e.codEmpleado,
      nombreCompleto: `${e.nomEmpleado}, ${e.apeEmpleado}`
    })), "codEmpleado", "nombreCompleto", "Elija un Empleado...");
    llenarSelect("formaPago", formasPago, "codMetodoPago", "formaPago", "Elija una Forma de Pago...");
    llenarSelect("codCliente", clientes.map(c => ({
      codCliente: c.codCliente,
      nombreCompleto: `${c.nomCliente}, ${c.apeCliente}`
    })), "codCliente", "nombreCompleto", "Elija un Cliente...");
  } catch (error) {
    console.error("Error al cargar datos:", error);
    alert("Error al cargar los datos del formulario");
  }
}

async function cargarEmpleadosPorSucursal(codSucursal, selectId = "codEmpleado") {
  if (!codSucursal) {
    llenarSelect(selectId, [], "codEmpleado", "nombreCompleto", selectId === "filtro-empleado" ? "Todos" : "Elija un Empleado...");
    return;
  }
  
  try {
    const empleados = await fetch(`${apiBaseUrl}/api/Empleados/Sucursal/${codSucursal}`, {
      headers: { Authorization: `Bearer ${getToken()}` }
    }).then(r => r.json());
    
    llenarSelect(selectId, empleados.map(e => ({
      codEmpleado: e.codEmpleado,
      nombreCompleto: `${e.nomEmpleado}, ${e.apeEmpleado}`
    })), "codEmpleado", "nombreCompleto", selectId === "filtro-empleado" ? "Todos" : "Elija un Empleado...");
    
    if (selectId === "filtro-empleado") {
      document.getElementById(selectId).disabled = false;
    }
  } catch (error) {
    console.error("Error al cargar empleados:", error);
  }
}

// ==================== ACTUALIZAR LISTA DETALLES ====================
function actualizarListaDetalles() {
  const detallesList = document.querySelector(".detalles-list");
  if (!detallesList) return;

  if (detalles.length === 0) {
    detallesList.innerHTML = '<p class="empty-state">No hay detalles agregados aún</p>';
    document.getElementById("subtotalFactura").textContent = "0.00";
    document.getElementById("totalFactura").textContent = "0.00";
    return;
  }

  detallesList.innerHTML = detalles.map((detalle, index) => {
    let tipo = "";
    if (detalle.tipoDetalle === "Medicamento" || detalle.codMedicamento) {
      tipo = "Medicamento";
    } else if (detalle.tipoDetalle === "Articulo" || detalle.tipoDetalle === "Artículo" || detalle.codArticulo) {
      tipo = "Artículo";
    }

    const descripcion = detalle.descripcion || "Producto sin nombre";
    const subtotal = (detalle.cantidad || 0) * (detalle.precioUnitario || 0);

    return `
      <div class="detalle-item">
        <div class="detalle-info">
          <div class="detalle-header">
            <strong class="tipo-badge">${tipo}</strong>
            <span class="descripcion-producto">${descripcion}</span>
          </div>
          <div class="detalle-details">
            <div class="detalle-row">
              <span class="label">Cantidad:</span>
              <div class="cantidad-control" data-index="${index}">
                <span class="cantidad-valor">${detalle.cantidad}</span>
              </div>
            </div>
            <div class="detalle-row">
              <span class="label">Precio Unitario:</span>
              <span class="value">${parseFloat(detalle.precioUnitario).toFixed(2)}</span>
            </div>
            <div class="detalle-row subtotal-row">
              <span class="label">Subtotal:</span>
              <span class="value subtotal-value">${subtotal.toFixed(2)}</span>
            </div>
          </div>
        </div>
        <div class="detalle-actions">
          <button type="button" class="btn-editar-detalle" data-index="${index}" title="Editar cantidad">
            <i class="fas fa-edit"></i> Editar
          </button>
          <button type="button" class="btn-eliminar-detalle" data-index="${index}" title="Eliminar detalle">
            <i class="fas fa-trash"></i> Eliminar
          </button>
        </div>
      </div>
    `;
  }).join("");

  // Listeners para editar cantidad
  document.querySelectorAll(".btn-editar-detalle").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const index = parseInt(btn.dataset.index);
      const detalle = detalles[index];
      const cantidadControl = document.querySelector(`.cantidad-control[data-index="${index}"]`);

      const yaEstaEditando = cantidadControl.querySelector(".btn-cantidad");

      if (yaEstaEditando) {
        cantidadControl.innerHTML = `<span class="cantidad-valor">${detalle.cantidad}</span>`;
        btn.innerHTML = '<i class="fas fa-edit"></i> Editar';
      } else {
        cantidadControl.innerHTML = `
          <button type="button" class="btn-cantidad" data-index="${index}" data-accion="restar" title="Reducir cantidad">−</button>
          <span class="cantidad-valor">${detalle.cantidad}</span>
          <button type="button" class="btn-cantidad" data-index="${index}" data-accion="sumar" title="Aumentar cantidad">+</button>
        `;
        btn.innerHTML = '<i class="fas fa-check"></i> Listo';

        cantidadControl.querySelectorAll(".btn-cantidad").forEach((btnCantidad) => {
          btnCantidad.addEventListener("click", (e) => {
            e.preventDefault();
            const accion = btnCantidad.dataset.accion;

            let stockDisponible = Infinity;

            if (detalle.codMedicamento) {
              const productoSeleccionado = medicamentosDisponibles.find(
                (m) => String(m.codMedicamento) === String(detalle.codMedicamento)
              );
              stockDisponible = parseFloat(productoSeleccionado?.stockDisponible || Infinity);
            } else if (detalle.codArticulo) {
              const productoSeleccionado = articulosDisponibles.find(
                (a) => String(a.codArticulo) === String(detalle.codArticulo)
              );
              stockDisponible = parseFloat(productoSeleccionado?.stockDisponible || Infinity);
            }

            if (accion === "sumar") {
              if (detalles[index].cantidad + 1 > stockDisponible) {
                alert(`Stock insuficiente. Disponible: ${stockDisponible}`);
                return;
              }
              detalles[index].cantidad++;
            } else if (accion === "restar" && detalles[index].cantidad > 1) {
              detalles[index].cantidad--;
            }

            detalles[index].subtotal = detalles[index].cantidad * (detalles[index].precioUnitario || 0);
            actualizarListaDetalles();
          });
        });
      }
    });
  });

  // Listeners para eliminar
  document.querySelectorAll(".btn-eliminar-detalle").forEach((btn) => {
    btn.onclick = (e) => {
      e.preventDefault();
      const index = parseInt(btn.dataset.index);
      detalles.splice(index, 1);
      detallesArticulos = detalles.filter(d => d.codArticulo);
      detallesMedicamentos = detalles.filter(d => d.codMedicamento);
      document.getElementById("detallesAgregados").innerHTML = detalles.length;
      actualizarListaDetalles();
    };
  });

  actualizarTotalFactura();
}

function actualizarTotalFactura() {
  console.log("🔄 Actualizando totales...");
  const total = detalles.reduce((sum, d) => sum + (d.cantidad * d.precioUnitario), 0);
  console.log("Total calculado:", total);
  
  const subtotalEl = document.getElementById("subtotalFactura");
  const totalEl = document.getElementById("totalFactura");
  
  if (subtotalEl) subtotalEl.textContent = total.toFixed(2);
  if (totalEl) totalEl.textContent = total.toFixed(2);
}

// ==================== GESTIÓN MODAL FACTURA ====================
function limpiarModal() {
  detalles = [];
  detallesArticulos = [];
  detallesMedicamentos = [];
  document.getElementById("facturaForm").reset();
  document.getElementById("formDetalles").reset();
  document.getElementById("contenedorDinamico").innerHTML = "";
  document.getElementById("detallesAgregados").innerHTML = "0";
  actualizarListaDetalles();
  
  document.getElementById("modal-title").textContent = "Registrar Nueva Venta";
  document.getElementById("btnSubmit").innerHTML = '<i class="fas fa-save"></i> Crear Venta';
  document.getElementById("btnSubmit").dataset.modo = "";
  document.getElementById("btnSubmit").dataset.idFactura = "";
  
  ["codEmpleado", "formaPago", "codCliente", "codSucursal"].forEach(id => {
    document.getElementById(id).disabled = false;
  });
  document.getElementById("tipo").disabled = true;
}

// ==================== AGREGAR DETALLE ====================
document.getElementById("agregarDetalle")?.addEventListener("click", () => {
  const tipo = document.getElementById("tipo").value;
  if (!tipo) return alert("Selecciona un tipo de detalle");

  const esArticulo = tipo === "Articulo";
  const codProducto = document.getElementById(esArticulo ? "codArticulo" : "codMedicamento").value;
  const cantidad = parseFloat(document.getElementById(esArticulo ? "cantidadArticulo" : "cantidadMedicamento").value);
  const errorSpan = document.getElementById(esArticulo ? "error-cantidad-articulo" : "error-cantidad-medicamento");

  if (errorSpan) errorSpan.style.display = "none";

  if (!codProducto || !cantidad) return alert("Completa todos los campos");
  if (cantidad <= 0) {
    if (errorSpan) {
      errorSpan.textContent = "La cantidad debe ser mayor a cero";
      errorSpan.style.display = "block";
    }
    return;
  }

  const productos = esArticulo ? articulosDisponibles : medicamentosDisponibles;
  const campoCod = esArticulo ? "codArticulo" : "codMedicamento";
  const productoSeleccionado = productos.find(p => String(p[campoCod]) === String(codProducto));

  if (!productoSeleccionado) return alert("Producto no encontrado");

  const stockDisponible = parseFloat(productoSeleccionado.stockDisponible || 0);
  if (cantidad > stockDisponible) {
    if (errorSpan) {
      errorSpan.textContent = `Stock insuficiente. Disponible: ${stockDisponible}`;
      errorSpan.style.display = "block";
    }
    return alert(`Stock insuficiente. Disponible: ${stockDisponible}`);
  }

  const precioUnitario = parseFloat(productoSeleccionado.precioUnitario || 0);
  const objDetalle = {
    [campoCod]: parseInt(codProducto),
    tipoDetalle: esArticulo ? "Artículo" : "Medicamento",
    descripcion: productoSeleccionado.descripcion || "Sin nombre",
    cantidad,
    precioUnitario,
    subtotal: cantidad * precioUnitario
  };

  if (esArticulo) detallesArticulos.push(objDetalle);
  else detallesMedicamentos.push(objDetalle);
  
  detalles.push(objDetalle);
  document.getElementById("detallesAgregados").innerHTML = detalles.length;
  actualizarListaDetalles();
  
  document.getElementById("formDetalles").reset();
  document.getElementById("contenedorDinamico").innerHTML = "";
  document.getElementById("tipo").disabled = false;
});


// ==================== SUBMIT FACTURA (CORREGIDO) ====================
document.getElementById("btnSubmit")?.addEventListener("click", async (e) => {
  e.preventDefault();

  const codEmpleado = document.getElementById("codEmpleado").value;
  const codCliente = document.getElementById("codCliente").value;
  const codSucursal = document.getElementById("codSucursal").value;
  const codMetodoPago = document.getElementById("formaPago").value;

  if (!codEmpleado || !codCliente || !codSucursal || !codMetodoPago) {
    return alert("Completa todos los campos requeridos");
  }
  
  if (detalles.length === 0) {
    return alert("Agrega al menos un detalle");
  }

  // ✅ FIX: Asegurar que los arrays estén sincronizados
  detallesArticulos = detalles.filter(d => d.codArticulo);
  detallesMedicamentos = detalles.filter(d => d.codMedicamento);

  console.log("📦 DETALLES ANTES DE ENVIAR:");
  console.log("  - Array detalles:", detalles);
  console.log("  - Array detallesArticulos:", detallesArticulos);
  console.log("  - Array detallesMedicamentos:", detallesMedicamentos);

  // ✅ Construir el payload según espera el backend
  const factura = {
    codEmpleado: parseInt(codEmpleado),
    codCliente: parseInt(codCliente),
    codSucursal: parseInt(codSucursal),
    codFormaPago: parseInt(codMetodoPago),
    
    // ✅ El backend espera SOLO estos campos en los DTOs
    detalleArticulos: detallesArticulos.map(d => ({
      codArticulo: d.codArticulo,
      cantidad: d.cantidad
    })),
    
    detalleMedicamentos: detallesMedicamentos.map(d => ({
      codMedicamento: d.codMedicamento,
      cantidad: d.cantidad,
      codCobertura: d.codCobertura || null
    }))
  };

  console.log("📤 PAYLOAD FINAL A ENVIAR:", JSON.stringify(factura, null, 2));
  console.log("📊 RESUMEN:");
  console.log("  - Artículos a enviar:", factura.detalleArticulos.length);
  console.log("  - Medicamentos a enviar:", factura.detalleMedicamentos.length);
  console.log("  - Total detalles:", factura.detalleArticulos.length + factura.detalleMedicamentos.length);

  const modoEditar = e.target.dataset.modo === "editar";
  const idFactura = e.target.dataset.idFactura;
  const url = modoEditar 
    ? `${apiBaseUrl}/api/Facturas/${idFactura}`
    : `${apiBaseUrl}/api/Facturas`;

  const metodo = modoEditar ? "PUT" : "POST";

  try {
    console.log(`🌐 Enviando ${metodo} a ${url}`);
    
    const respuesta = await fetch(url, {
      method: metodo,
      headers: {
        Authorization: `Bearer ${getToken()}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(factura)
    });

    console.log("📡 Response status:", respuesta.status);

    if (!respuesta.ok) {
      const errorData = await respuesta.text();
      console.error("❌ Error del servidor:", errorData);
      throw new Error(errorData || `Error al ${modoEditar ? "actualizar" : "crear"} la factura`);
    }

    console.log(`✅ Factura ${modoEditar ? "actualizada" : "creada"} correctamente`);
    alert(`¡Factura ${modoEditar ? "actualizada" : "creada"} correctamente!`);
    
    document.getElementById("modal-empleado").classList.remove("is-open");
    limpiarModal();
    location.reload();
    
  } catch (error) {
    console.error("❌ Error en el proceso:", error);
    alert(`Error: ${error.message}`);
  }
});



// ==================== INICIALIZACIÓN (CONTINUACIÓN) ====================
document.addEventListener("DOMContentLoaded", async () => {
  // Botones modal ver factura
  document.getElementById("close-modal-ver-factura")?.addEventListener("click", cerrarModalVerFactura);
  document.getElementById("close-modal-ver-factura-btn")?.addEventListener("click", cerrarModalVerFactura);

  // Cerrar modal al hacer click fuera
  document.getElementById("modal-ver-factura")?.addEventListener("click", (e) => {
    if (e.target.id === "modal-ver-factura") {
      cerrarModalVerFactura();
    }
  });

  // Event listeners para modal de filtros
  document.getElementById("btn-abrir-filtros")?.addEventListener("click", abrirModalFiltros);
  document.getElementById("close-modal-filtros")?.addEventListener("click", cerrarModalFiltros);
  document.getElementById("btn-aplicar-filtros")?.addEventListener("click", filtrarFacturas);
  document.getElementById("btn-limpiar-filtros")?.addEventListener("click", limpiarFiltros);

  // Cerrar modal filtros al hacer click fuera
  document.getElementById("modal-filtros")?.addEventListener("click", (e) => {
    if (e.target.id === "modal-filtros") {
      cerrarModalFiltros();
    }
  });

  // Actualizar contador de filtros en tiempo real
  ["filtro-factura", "filtro-empleado", "filtro-sucursal", "filtro-fecha-desde", "filtro-fecha-hasta", "filtro-pago"].forEach(id => {
    const element = document.getElementById(id);
    if (element) {
      element.addEventListener(element.tagName === "SELECT" ? "change" : "input", contarFiltrosActivos);
    }
  });

  // Validación de fechas
  const hoy = new Date().toISOString().split("T")[0];
  const fechaDesde = document.getElementById("filtro-fecha-desde");
  const fechaHasta = document.getElementById("filtro-fecha-hasta");

  if (fechaDesde) fechaDesde.setAttribute("max", hoy);
  if (fechaHasta) fechaHasta.setAttribute("max", hoy);

  fechaDesde?.addEventListener("change", () => {
    const valorDesde = fechaDesde.value;
    if (valorDesde) {
      fechaHasta.setAttribute("min", valorDesde);
      if (!fechaHasta.value) {
        fechaHasta.value = hoy;
      }
      if (fechaHasta.value && fechaHasta.value < valorDesde) {
        fechaHasta.value = valorDesde;
      }
    }
  });

  fechaHasta?.addEventListener("change", () => {
    const valorHasta = fechaHasta.value;
    const valorDesde = fechaDesde.value;
    if (valorHasta && !valorDesde) {
      fechaDesde.value = hoy;
      fechaHasta.setAttribute("min", hoy);
    }
    if (valorDesde && valorHasta && valorHasta < valorDesde) {
      alert("La fecha hasta no puede ser anterior a la fecha desde");
      fechaHasta.value = valorDesde;
    }
  });

  // Cargar facturas
  try {
    const facturas = await fetch(`${apiBaseUrl}/api/Facturas/mis-facturas`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`,
      },
    }).then(r => {
      if (!r.ok) throw new Error(`Error en la API: ${r.status} ${r.statusText}`);
      return r.json();
    });

    if (!Array.isArray(facturas)) {
      throw new Error("La respuesta de facturas no es válida");
    }

    facturas.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
    facturasCopia = JSON.parse(JSON.stringify(facturas));

    // Llenar select de sucursales para filtros
    const sucursalesSet = new Set(facturas.map((f) => f.nombreSucursal));
    const sucursalesSelect = document.getElementById("filtro-sucursal");
    sucursalesSet.forEach((sucursal) => {
      if (sucursal) {
        const option = document.createElement("option");
        option.value = sucursal;
        option.textContent = sucursal;
        sucursalesSelect.appendChild(option);
      }
    });

    // Event listener para cargar empleados cuando se seleccione sucursal en filtros
    sucursalesSelect?.addEventListener("change", (e) => {
      const sucursalSeleccionada = e.target.value;
      const selectEmpleado = document.getElementById("filtro-empleado");
      
      if (sucursalSeleccionada) {
        const facturaDeLaSucursal = facturas.find((f) => f.nombreSucursal === sucursalSeleccionada);
        if (facturaDeLaSucursal) {
          cargarEmpleadosPorSucursal(facturaDeLaSucursal.codSucursal, "filtro-empleado");
        }
      } else {
        selectEmpleado.disabled = true;
        selectEmpleado.innerHTML = '<option value="">Todos</option>';
        selectEmpleado.value = "";
      }
    });

    // Renderizar tabla inicial
    renderizarTablaFacturas(facturas);

    // ==================== DELEGACIÓN DE EVENTOS ====================
    
    // VER DETALLES
    document.addEventListener("click", (e) => {
      const btn = e.target.closest(".btn-detalles");
      if (!btn) return;

      const idFactura = parseInt(btn.dataset.id);
      abrirModalVerFactura(idFactura);
    });

    
// ==================== EDITAR FACTURA (SOLUCIÓN FINAL) ====================
document.addEventListener("click", async (e) => {
  const btn = e.target.closest(".btn-editar");
  if (!btn) return;

  const idFactura = parseInt(btn.dataset.id);
  const facturaSeleccionada = facturasCopia.find((fact) => fact.codFacturaVenta === idFactura);

  if (!facturaSeleccionada) {
    console.error("❌ Factura no encontrada:", idFactura);
    return alert("Error: No se encontró la factura");
  }

  console.log("=== EDITANDO FACTURA #" + idFactura + " ===");

  const modal = document.getElementById("modal-empleado");
  modal.classList.add("is-open");

  const modalBody = modal.querySelector(".modal-body");
  if (modalBody) modalBody.classList.add("loading");

  try {
    // 1️⃣ Cargar formulario
    await cargarDatosFormulario();

    // 2️⃣ Llenar campos
    document.getElementById("codEmpleado").value = String(facturaSeleccionada.codEmpleado || "");
    document.getElementById("formaPago").value = String(facturaSeleccionada.codMetodoPago || facturaSeleccionada.codFormaPago || "");
    document.getElementById("codCliente").value = String(facturaSeleccionada.codCliente || "");
    document.getElementById("codSucursal").value = String(facturaSeleccionada.codSucursal || "");

    // 3️⃣ Cargar productos de la sucursal PRIMERO
    const sucursalId = facturaSeleccionada.codSucursal;
    console.log("🏢 Cargando productos de sucursal:", sucursalId);

    try {
      const articulosData = await fetch(`${apiBaseUrl}/api/articulos/sucursal/${sucursalId}`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      }).then(r => r.json());
      articulosDisponibles = articulosData;
      console.log("✅ Artículos cargados:", articulosDisponibles.length);
    } catch (error) {
      console.error("❌ Error al cargar artículos:", error);
      articulosDisponibles = [];
    }

    try {
      const medicamentosData = await fetch(`${apiBaseUrl}/api/medicamentos/sucursal/${sucursalId}`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      }).then(r => r.json());
      medicamentosDisponibles = medicamentosData;
      console.log("✅ Medicamentos cargados:", medicamentosDisponibles.length);
    } catch (error) {
      console.error("❌ Error al cargar medicamentos:", error);
      medicamentosDisponibles = [];
    }

    // 4️⃣ Obtener detalles de la factura
    console.log("📥 Obteniendo detalles de factura...");
    const datosCompletos = await obtenerDetallesFactura(idFactura);
    
    console.log("📦 Datos recibidos:", datosCompletos);
    console.log("📋 Detalles:", datosCompletos.detalles);

    // 5️⃣ Limpiar arrays
    detalles = [];
    detallesArticulos = [];
    detallesMedicamentos = [];

    // 6️⃣ Procesar detalles
    if (datosCompletos.detalles && Array.isArray(datosCompletos.detalles)) {
      console.log("🔄 Procesando", datosCompletos.detalles.length, "detalles...");
      
      datosCompletos.detalles.forEach((detalle, idx) => {
        console.log(`\n📌 Detalle ${idx + 1}:`, detalle);

        const cantidad = parseInt(detalle.cantidad) || 0;
        const precioUnitario = parseFloat(detalle.precioUnitario) || 0;
        const subtotal = cantidad * precioUnitario;
        const tipo = detalle.tipoDetalle || '';

        // ✅ MEDICAMENTO
        if (tipo === "Medicamento" || tipo === "M" || detalle.nombreMedicamento) {
          const nombreMed = detalle.nombreMedicamento;
          console.log("  💊 Buscando medicamento:", nombreMed);

          // Buscar el medicamento en los disponibles por nombre
          const medicamentoEncontrado = medicamentosDisponibles.find(m => 
            m.descripcion && m.descripcion.toLowerCase() === nombreMed.toLowerCase()
          );

          if (medicamentoEncontrado) {
            const obj = {
              codMedicamento: parseInt(medicamentoEncontrado.codMedicamento),
              tipoDetalle: "Medicamento",
              descripcion: nombreMed,
              cantidad: cantidad,
              precioUnitario: precioUnitario,
              subtotal: subtotal,
              codCobertura: detalle.codCobertura || null
            };

            console.log("  ✅ Medicamento encontrado y agregado:", obj);
            detallesMedicamentos.push(obj);
            detalles.push(obj);
          } else {
            console.warn("  ⚠️ Medicamento NO encontrado en productos disponibles:", nombreMed);
            console.warn("  ℹ️ Medicamentos disponibles:", medicamentosDisponibles.map(m => m.descripcion));
          }
        }
        // ✅ ARTÍCULO
        else if (tipo === "Articulo" || tipo === "Artículo" || tipo === "A" || detalle.nombreArticulo) {
          const nombreArt = detalle.nombreArticulo;
          console.log("  📦 Buscando artículo:", nombreArt);

          // Buscar el artículo en los disponibles por nombre
          const articuloEncontrado = articulosDisponibles.find(a => 
            a.descripcion && a.descripcion.toLowerCase() === nombreArt.toLowerCase()
          );

          if (articuloEncontrado) {
            const obj = {
              codArticulo: parseInt(articuloEncontrado.codArticulo),
              tipoDetalle: "Artículo",
              descripcion: nombreArt,
              cantidad: cantidad,
              precioUnitario: precioUnitario,
              subtotal: subtotal
            };

            console.log("  ✅ Artículo encontrado y agregado:", obj);
            detallesArticulos.push(obj);
            detalles.push(obj);
          } else {
            console.warn("  ⚠️ Artículo NO encontrado en productos disponibles:", nombreArt);
            console.warn("  ℹ️ Artículos disponibles:", articulosDisponibles.map(a => a.descripcion));
          }
        }
        else {
          console.warn("  ⚠️ Detalle sin tipo reconocible:", detalle);
        }
      });
    }

    console.log("\n✅ RESUMEN FINAL:");
    console.log("  - Total detalles:", detalles.length);
    console.log("  - Artículos:", detallesArticulos.length);
    console.log("  - Medicamentos:", detallesMedicamentos.length);
    console.log("  - Array completo:", detalles);

    // 7️⃣ Actualizar UI
    document.getElementById("detallesAgregados").innerHTML = detalles.length;
    actualizarListaDetalles();

    // 8️⃣ Configurar modal en modo edición
    document.getElementById("modal-title").textContent = `Editar Factura #${idFactura}`;
    document.getElementById("btnSubmit").innerHTML = '<i class="fas fa-edit"></i> Actualizar Factura';
    document.getElementById("btnSubmit").dataset.modo = "editar";
    document.getElementById("btnSubmit").dataset.idFactura = idFactura;

    // 9️⃣ Deshabilitar campos principales
    document.getElementById("codEmpleado").disabled = true;
    document.getElementById("formaPago").disabled = true;
    document.getElementById("codCliente").disabled = true;
    document.getElementById("codSucursal").disabled = true;

    // 🔟 Habilitar tipo para agregar más
    const tipoSelect = document.getElementById("tipo");
    if (tipoSelect) tipoSelect.disabled = false;

    document.getElementById("contenedorDinamico").innerHTML = "";

    console.log("✅ Modal configurado correctamente\n");

  } catch (error) {
    console.error("❌ Error al cargar factura:", error);
    alert("Error al cargar la factura: " + error.message);
  } finally {
    if (modalBody) modalBody.classList.remove("loading");
  }
});

    // ELIMINAR FACTURA
    document.addEventListener("click", async (e) => {
      const btn = e.target.closest(".btn-eliminar");
      if (!btn) return;

      const confirmed = await showConfirmationModal(
        "¿Eliminar factura?",
        "Esta acción no se puede deshacer. Se eliminará permanentemente la factura y todos sus detalles.",
        "Eliminar",
        "Cancelar"
      );

      if (!confirmed) return;

      const idFactura = parseInt(btn.dataset.id);

      try {
        const response = await fetch(`${apiBaseUrl}/api/Facturas/${idFactura}`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        });

        if (response.ok) {
          const row = btn.closest("tr");
          if (row) row.style.display = "none";
          console.log("✅ Factura eliminada correctamente");
          alert("Factura eliminada correctamente");
        } else {
          alert("❌ Error al eliminar la factura");
          console.error("Error:", response.statusText);
        }
      } catch (error) {
        console.error("Error al eliminar factura:", error);
        alert("❌ No se pudo eliminar la factura");
      }
    });

  } catch (error) {
    console.error("Error al obtener las facturas:", error);
    const tb = document.getElementById("tabla-ventas-body");
    tb.innerHTML = `
      <tr>
        <td colspan='8' style='text-align: center; padding: 20px; color: #d32f2f;'>
          <strong>Error al cargar las facturas:</strong> ${error.message}
        </td>
      </tr>
    `;
  }

  // ==================== BOTONES MODAL FACTURA ====================
  document.getElementById("btn-nueva-venta")?.addEventListener("click", async () => {
    limpiarModal();
    const modal = document.getElementById("modal-empleado");
    const modalBody = modal.querySelector(".modal-body");
    if (modalBody) modalBody.classList.add("loading");

    modal.classList.add("is-open");
    await cargarDatosFormulario();
    document.getElementById("codEmpleado").disabled = true;

    // Event listener para cargar empleados por sucursal
    const selectSucursal = document.getElementById("codSucursal");
    if (selectSucursal) {
      selectSucursal.addEventListener("change", (e) => {
        document.getElementById("codEmpleado").disabled = false;
        cargarEmpleadosPorSucursal(e.target.value);
      });
    }

    if (modalBody) modalBody.classList.remove("loading");
  });

  document.getElementById("close-modal")?.addEventListener("click", () => {
    document.getElementById("modal-empleado").classList.remove("is-open");
    limpiarModal();
  });

  document.getElementById("cancel-modal")?.addEventListener("click", () => {
    document.getElementById("modal-empleado").classList.remove("is-open");
    limpiarModal();
  });

  // Limpiar detalles
  document.getElementById("limparDetalle")?.addEventListener("click", () => {
    document.getElementById("formDetalles").reset();
    detalles = [];
    detallesArticulos = [];
    detallesMedicamentos = [];
    document.getElementById("detallesAgregados").innerHTML = "0";
    document.getElementById("contenedorDinamico").innerHTML = "";
    
    const tipoSelect = document.getElementById("tipo");
    if (tipoSelect) tipoSelect.disabled = false;
    
    actualizarListaDetalles();
  });

  // Listener para cambio de sucursal - limpiar detalles
  const sucursalSelect = document.getElementById("codSucursal");
  if (sucursalSelect) {
    sucursalSelect.addEventListener("change", () => {
      console.log("Sucursal cambiada - limpiando detalles...");
      
      detalles = [];
      detallesArticulos = [];
      detallesMedicamentos = [];
      
      const detallesAgregados = document.getElementById("detallesAgregados");
      if (detallesAgregados) detallesAgregados.innerHTML = "0";
      
      actualizarListaDetalles();
      
      const formularioDetalle = document.getElementById("formDetalles");
      if (formularioDetalle) formularioDetalle.reset();
      
      document.getElementById("contenedorDinamico").innerHTML = "";
      
      const tipoSelect = document.getElementById("tipo");
      if (tipoSelect) tipoSelect.disabled = false;
      
      const subtotalEl = document.getElementById("subtotalFactura");
      const totalEl = document.getElementById("totalFactura");
      if (subtotalEl) subtotalEl.textContent = "0.00";
      if (totalEl) totalEl.textContent = "0.00";
      
      console.log("✅ Detalles limpiados por cambio de sucursal");
    });
  }
});

// ==================== SELECTOR TIPO PRODUCTO ====================
document.getElementById("tipo")?.addEventListener("change", async (e) => {
  const contenedor = document.getElementById("contenedorDinamico");
  const sucursalId = document.getElementById("codSucursal").value;
  
  if (!sucursalId) {
    console.warn("Selecciona una sucursal primero");
    return;
  }

  const esArticulo = e.target.value === "Articulo";
  const url = `${apiBaseUrl}/api/${esArticulo ? 'articulos' : 'medicamentos'}/sucursal/${sucursalId}`;
  
  try {
    const productos = await fetch(url, {
      headers: { Authorization: `Bearer ${getToken()}` }
    }).then(r => {
      if (!r.ok) {
        console.error(`Error al obtener ${esArticulo ? 'artículos' : 'medicamentos'}: ${r.status}`);
        return [];
      }
      return r.json();
    });

    if (!Array.isArray(productos)) {
      console.warn("Los productos no tienen formato esperado", productos);
      return;
    }

    if (esArticulo) {
      articulosDisponibles = productos;
    } else {
      medicamentosDisponibles = productos;
    }

    const productosConStock = productos.filter(p => parseFloat(p.stockDisponible || 0) > 0);
    console.log(`${esArticulo ? 'Artículos' : 'Medicamentos'} con stock: ${productosConStock.length} de ${productos.length}`);

    const campo = esArticulo ? "codArticulo" : "codMedicamento";
    const tipo = esArticulo ? "Artículo" : "Medicamento";

    contenedor.innerHTML = `
      <div class="form-group">
        <label for="${campo}">${tipo} <span class="required">*</span></label>
        <select name="${campo}" id="${campo}" required>
          <option value="" selected hidden disabled>Elija un ${tipo}...</option>
          ${productosConStock.map(p => 
            `<option value="${p[campo]}">${p.descripcion} (Stock: ${p.stockDisponible})</option>`
          ).join('')}
        </select>
      </div>
      <div class="form-group">
        <label for="cantidad${tipo}">Cantidad <span class="required">*</span></label>
        <input type="number" id="cantidad${tipo}" placeholder="Ingrese cantidad" min="1" required>
        <span id="error-cantidad-${esArticulo ? 'articulo' : 'medicamento'}" style="color:red;font-size:12px;display:none;margin-top:4px;">
          La cantidad debe ser mayor a cero
        </span>
      </div>
      ${!esArticulo ? `
      <div class="form-group checkbox-group">
        <label for="checkbox">
          <input type="checkbox" name="" id="checkbox" style="margin-right: 8px;">
          Requiere Receta
        </label>
      </div>` : ''}
    `;
  } catch (error) {
    console.error("Error al cargar productos:", error);
  }
});