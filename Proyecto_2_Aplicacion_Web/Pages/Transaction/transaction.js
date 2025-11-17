const apiBaseUrl = "http://localhost:5002";

function getToken() {
  const tokenRow = document.cookie
    .split("; ")
    .find((row) => row.startsWith("token="));
  return tokenRow ? tokenRow.split("=")[1] : null;
}

// ========================================
// FUNCIONES PARA MODAL VER FACTURA (LECTURA)
// ========================================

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
  if (!token) {
    throw new Error("No hay token de autenticación");
  }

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

function mostrarFacturaCompleta(datosFactura) {
  // Actualizar título con número de factura
  document.getElementById("titulo-numero-factura").textContent =
    datosFactura.codFacturaVenta || "-";

  // Llenar campos de texto (formato visual)
  document.getElementById("facturaEmpleado-txt").textContent =
    datosFactura.nombreEmpleado || "—";
  document.getElementById("facturaCliente-txt").textContent =
    datosFactura.nombreCliente || "—";
  document.getElementById("facturaSucursal-txt").textContent =
    datosFactura.nombreSucursal || "—";
  document.getElementById("facturaMetodoPago-txt").textContent =
    datosFactura.metodoPago || "—";

  // Formatear fecha
  if (datosFactura.fecha) {
    const fecha = new Date(datosFactura.fecha);
    const dia = String(fecha.getDate()).padStart(2, "0");
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const año = fecha.getFullYear();
    document.getElementById(
      "facturaFecha-txt"
    ).textContent = `${dia}/${mes}/${año}`;
  } else {
    document.getElementById("facturaFecha-txt").textContent = "—";
  }

  // Llenar tabla de detalles
  if (datosFactura.detalles && Array.isArray(datosFactura.detalles)) {
    llenarDetallesFactura(datosFactura.detalles);
  }

  // Mostrar total (descuento removido)
  document.getElementById("facturaTotal").textContent = parseFloat(
    datosFactura.total || 0
  ).toFixed(2);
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

    // Determinar tipo (Medicamento o Artículo)
    let tipo = "—";

    // Primero intentar con tipoDetalle (M/A)
    if (detalle.tipoDetalle) {
      console.log("tipoDetalle:", detalle.tipoDetalle);
      if (detalle.tipoDetalle === "M") {
        tipo = "Medicamento";
      } else if (detalle.tipoDetalle === "A") {
        tipo = "Artículo";
      } else {
        tipo = detalle.tipoDetalle; // Si es algo diferente, mostrar tal cual
      }
    }
    // Si no hay tipoDetalle, intentar deducir por propiedades
    else if (detalle.codMedicamento) {
      tipo = "Medicamento";
    } else if (detalle.codArticulo) {
      tipo = "Artículo";
    }

    // Obtener nombre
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

  // Actualizar contador de productos
  document.getElementById("productos-total").textContent = detalles.length;
}

function cerrarModalVerFactura() {
  document.getElementById("modal-ver-factura").classList.remove("is-open");
}

// ========================================
// FUNCIONES DE FILTRADO
// ========================================

let facturasCopia = []; // Guardar copia original de facturas

function abrirModalFiltros() {
  // Contar filtros activos al abrir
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
  const filtroFactura = document
    .getElementById("filtro-factura")
    .value.toLowerCase();
  const filtroEmpleado = document
    .getElementById("filtro-empleado")
    .value.toLowerCase();
  const filtroSucursal = document
    .getElementById("filtro-sucursal")
    .value.toLowerCase();
  const filtroFechaDesde = document.getElementById("filtro-fecha-desde").value;
  const filtroFechaHasta = document.getElementById("filtro-fecha-hasta").value;
  const filtroPago = document.getElementById("filtro-pago").value;

  const facturasFiltradas = facturasCopia.filter((factura) => {
    // Filtro por número de factura
    if (
      filtroFactura &&
      !factura.codFacturaVenta.toString().includes(filtroFactura)
    ) {
      return false;
    }

    // Filtro por empleado
    if (
      filtroEmpleado &&
      !factura.codEmpleado.toString().includes(filtroEmpleado)
    ) {
      return false;
    }

    // Filtro por sucursal
    if (
      filtroSucursal &&
      !factura.nombreSucursal.toLowerCase().includes(filtroSucursal)
    ) {
      return false;
    }

    // Filtro por rango de fechas
    if (filtroFechaDesde || filtroFechaHasta) {
      const fechaFactura = new Date(factura.fecha).toISOString().split("T")[0];

      if (filtroFechaDesde && fechaFactura < filtroFechaDesde) {
        return false;
      }

      if (filtroFechaHasta && fechaFactura > filtroFechaHasta) {
        return false;
      }
    }

    // Filtro por forma de pago
    if (filtroPago && factura.metodoPago !== filtroPago) {
      return false;
    }

    return true;
  });

  // Renderizar tabla filtrada
  const tb = document.getElementById("tabla-ventas-body");
  tb.innerHTML = "";

  if (facturasFiltradas.length === 0) {
    tb.innerHTML =
      "<tr><td colspan='8' style='text-align: center; padding: 20px; color: #a0aec0;'>No se encontraron facturas que coincidan con los filtros</td></tr>";
  }

  contarFiltrosActivos();
  cerrarModalFiltros();

  facturasFiltradas.forEach((factura) => {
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
      <td data-label="Importe"><strong>$ ${parseFloat(factura.total).toFixed(
        2
      )}</strong></td>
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

  // Deshabilitar select de empleado
  const selectEmpleado = document.getElementById("filtro-empleado");
  selectEmpleado.disabled = true;
  selectEmpleado.innerHTML = '<option value="">Todos</option>';

  // Actualizar contador
  contarFiltrosActivos();

  // Mostrar todas las facturas nuevamente
  const tb = document.getElementById("tabla-ventas-body");
  tb.innerHTML = "";

  facturasCopia.forEach((factura) => {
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
      <td data-label="Importe"><strong>$ ${parseFloat(factura.total).toFixed(
        2
      )}</strong></td>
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

  contarFiltrosActivos();
}

// ========================================
// FUNCIONES PARA CARGAR EMPLEADOS DINÁMICAMENTE
// ========================================

async function cargarEmpleadosPorSucursal(codSucursal, selectId = "codEmpleado") {
  if (!codSucursal) {
    // Si no hay sucursal, mostrar todos los empleados
    llenarSelect(
      "codEmpleado",
      [],
      "codEmpleado",
      "nombreCompleto",
      "Elija un Empleado..."
    );
    return;
  }

  try {
    const response = await fetch(
      `${apiBaseUrl}/api/Empleados/Sucursal/${codSucursal}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Error en la API: ${response.status}`);
    }

    const empleados = await response.json();
    console.log("Empleados de la sucursal:", empleados);

    const empleadosFormatted = empleados.map((e) => ({
      codEmpleado: e.codEmpleado,
      nombreCompleto: `${e.nomEmpleado}, ${e.apeEmpleado}`,
    }));

    llenarSelect(
      selectId,
      empleadosFormatted,
      "codEmpleado",
      "nombreCompleto",
      selectId === "filtro-empleado" ? "Todos" : "Elija un Empleado..."
    );
    if (selectId === "filtro-empleado") {
      document.getElementById(selectId).disabled = false;
    }
  } catch (error) {
    console.error("Error al cargar empleados:", error);
    alert("Error al cargar los empleados");
  }
}

window.document.addEventListener("DOMContentLoaded", async () => {
  // Botones cerrar modal ver factura
  document
    .getElementById("close-modal-ver-factura")
    ?.addEventListener("click", cerrarModalVerFactura);
  document
    .getElementById("close-modal-ver-factura-btn")
    ?.addEventListener("click", cerrarModalVerFactura);

  // Cerrar modal al hacer click fuera
  document
    .getElementById("modal-ver-factura")
    ?.addEventListener("click", (e) => {
      if (e.target.id === "modal-ver-factura") {
        cerrarModalVerFactura();
      }
    });

  // modal referencias
  const detalleCont = document.getElementById("modal-detalles");
  const bodyDetalle = document.getElementById("details-table-body");

  try {
    const respuesta = await fetch(
      `${apiBaseUrl}/api/Facturas/mis-facturas`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
      }
    );

    if (!respuesta.ok) {
      throw new Error(
        `Error en la API: ${respuesta.status} ${respuesta.statusText}`
      );
    }

    const facturas = await respuesta.json();

    // Validar que facturas sea un array
    if (!Array.isArray(facturas)) {
      throw new Error("La respuesta de facturas no es válida");
    }

    facturas.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

    // Guardar copia para filtrado
    facturasCopia = JSON.parse(JSON.stringify(facturas));

    const tb = document.getElementById("tabla-ventas-body");

    // Llenar select de sucursales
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

    // Event listener para cargar empleados cuando se seleccione sucursal
    sucursalesSelect?.addEventListener("change", (e) => {
      const sucursalSeleccionada = e.target.value;
      const selectEmpleado = document.getElementById("filtro-empleado");
      console.log("sucursalSeleccionada:", sucursalSeleccionada);
      if (sucursalSeleccionada) {
        // Buscar el codSucursal basado en el nombre de la sucursal
        const facturaDeLaSucursal = facturas.find(
          (f) => f.nombreSucursal === sucursalSeleccionada
        );

        if (facturaDeLaSucursal) {
          console.log("codSucursal encontrado:", facturaDeLaSucursal.codSucursal);
          cargarEmpleadosPorSucursal(facturaDeLaSucursal.codSucursal, "filtro-empleado");
        }
      } else {
        // Si no hay sucursal seleccionada, deshabilitar empleado
        selectEmpleado.disabled = true;
        selectEmpleado.innerHTML = '<option value="">Todos</option>';
        selectEmpleado.value = "";
      }
    });

    // Validar si hay facturas
    if (facturas.length === 0) {
      tb.innerHTML =
        "<tr><td colspan='8' style='text-align: center; padding: 20px;'>No hay facturas registradas</td></tr>";
      return;
    }

    // Render facturas
    facturas.forEach((factura) => {
      const tr = document.createElement("tr");
      // Formatear fecha a dd/mm/yyyy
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
        <td data-label="Importe"><strong>${new Intl.NumberFormat("es-AR", {
          style: "currency",
          currency: "ARS",
        }).format(factura.total)}</strong></td>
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

    // Event listeners para modal de filtros
    document
      .getElementById("btn-abrir-filtros")
      ?.addEventListener("click", abrirModalFiltros);
    document
      .getElementById("close-modal-filtros")
      ?.addEventListener("click", cerrarModalFiltros);
    document
      .getElementById("btn-aplicar-filtros")
      ?.addEventListener("click", filtrarFacturas);
    document
      .getElementById("btn-limpiar-filtros")
      ?.addEventListener("click", limpiarFiltros);

    // Cerrar modal al hacer click fuera
    document.getElementById("modal-filtros")?.addEventListener("click", (e) => {
      if (e.target.id === "modal-filtros") {
        cerrarModalFiltros();
      }
    });

    // Actualizar contador de filtros activos en tiempo real
    document
      .getElementById("filtro-factura")
      ?.addEventListener("input", contarFiltrosActivos);
    document
      .getElementById("filtro-descuento")
      ?.addEventListener("change", contarFiltrosActivos);
    document
      .getElementById("filtro-sucursal")
      ?.addEventListener("change", contarFiltrosActivos);
    document
      .getElementById("filtro-empleado")
      ?.addEventListener("change", contarFiltrosActivos);
    document
      .getElementById("filtro-fecha-desde")
      ?.addEventListener("change", contarFiltrosActivos);
    document
      .getElementById("filtro-fecha-hasta")
      ?.addEventListener("change", contarFiltrosActivos);
    document
      .getElementById("filtro-pago")
      ?.addEventListener("change", contarFiltrosActivos);

    // Validar que no se ingresen fechas mayores a hoy
    const hoy = new Date().toISOString().split("T")[0];
    document.getElementById("filtro-fecha-desde")?.setAttribute("max", hoy);
    document.getElementById("filtro-fecha-hasta")?.setAttribute("max", hoy);

    // Validación de rango de fechas
    const fechaDesde = document.getElementById("filtro-fecha-desde");
    const fechaHasta = document.getElementById("filtro-fecha-hasta");

    fechaDesde?.addEventListener("change", () => {
      const valorDesde = fechaDesde.value;
      if (valorDesde) {
        // Establecer mínimo de fecha hasta = fecha desde
        fechaHasta.setAttribute("min", valorDesde);
        // Si no hay fecha hasta, establecer hoy por defecto
        if (!fechaHasta.value) {
          fechaHasta.value = hoy;
        }
        // Si fecha hasta es anterior a fecha desde, ajustarla
        if (fechaHasta.value && fechaHasta.value < valorDesde) {
          fechaHasta.value = valorDesde;
        }
      }
    });

    fechaHasta?.addEventListener("change", () => {
      const valorHasta = fechaHasta.value;
      const valorDesde = fechaDesde.value;
      // Si hay fecha hasta pero no fecha desde, establecer fecha desde como hoy
      if (valorHasta && !valorDesde) {
        fechaDesde.value = hoy;
        fechaHasta.setAttribute("min", hoy);
      }
      // Validar que fecha hasta no sea anterior a fecha desde
      if (valorDesde && valorHasta && valorHasta < valorDesde) {
        alert("La fecha hasta no puede ser anterior a la fecha desde");
        fechaHasta.value = valorDesde;
      }
    });

    // Delegación de eventos para botones
    document.addEventListener("click", (e) => {
      const btn = e.target.closest(".btn-detalles");
      if (!btn) return;

      const idFactura = parseInt(btn.dataset.id);
      const numFacturaDetalleSpan = document.getElementById("details-numero");
      numFacturaDetalleSpan.textContent = idFactura;
      const facturaSeleccionada = facturas.find(
        (fact) => fact.codFacturaVenta === idFactura
      );

      // Validar que la factura existe
      if (!facturaSeleccionada) {
        console.error("Factura no encontrada:", idFactura);
        alert("Error: No se encontró la factura");
        return;
      }

      // Validar que tiene detalles
      if (
        !facturaSeleccionada.detalles ||
        !Array.isArray(facturaSeleccionada.detalles)
      ) {
        console.warn("La factura no tiene detalles");
        bodyDetalle.innerHTML =
          "<tr><td colspan='5'>No hay detalles disponibles</td></tr>";
        detalleCont.classList.add("is-open");
        return;
      }

      // limpiar tabla de detalles antes de cargar
      bodyDetalle.innerHTML = "";

      facturaSeleccionada.detalles.forEach((d) => {
        const trDet = document.createElement("tr");
        // Determinar descripción: usar descripcion, si no nombreMedicamento, si no nombreArticulo, si no "Sin descripción"
        const descripcionFinal =
          d.descripcion ||
          d.nombreMedicamento ||
          d.nombreArticulo ||
          "Sin descripción";
        trDet.innerHTML = `
          <td>${d.codigoDetalle ?? "—"}</td>
          <td>${d.tipoDetalle ?? "—"}</td>
          <td>${descripcionFinal}</td>
          <td> ${new Intl.NumberFormat("es-AR", {
            style: "currency",
            currency: "ARS",
          }).format(d.precioUnitario)}</td>
          <td>${d.cantidad ?? "—"}</td>
          <td> ${new Intl.NumberFormat("es-AR", {
            style: "currency",
            currency: "ARS",
          }).format(d.subtotal)}</td>
        `;
        bodyDetalle.appendChild(trDet);
      });

      detalleCont.classList.add("is-open");
    });

    // Botón editar factura
    document.addEventListener("click", async (e) => {
      const btn = e.target.closest(".btn-editar");
      if (!btn) return;

      const idFactura = parseInt(btn.dataset.id);
      const facturaSeleccionada = facturas.find(
        (fact) => fact.codFacturaVenta === idFactura
      );

      if (!facturaSeleccionada) {
        console.error("Factura no encontrada:", idFactura);
        alert("Error: No se encontró la factura");
        return;
      }

      console.log("=== DATOS DE FACTURA SELECCIONADA ===");
      console.log("Factura completa:", facturaSeleccionada);
      console.log("codEmpleado:", facturaSeleccionada.codEmpleado);
      console.log("codFormaPago:", facturaSeleccionada.codFormaPago);
      console.log("codMetodoPago:", facturaSeleccionada.codMetodoPago);
      console.log("codCliente:", facturaSeleccionada.codCliente);
      console.log("codSucursal:", facturaSeleccionada.codSucursal);

      // Abrir modal
      modal.classList.add("is-open");

      // LIMPIAR DETALLES ANTERIORES DE LA UI
      const detallesList = document.querySelector(".detalles-list");
      if (detallesList) {
        detallesList.innerHTML = '<div class="empty-state">Cargando factura...</div>';
      }
      document.getElementById("detallesAgregados").innerHTML = "0";

      // Mostrar spinner de carga
      const modalBody = modal.querySelector(".modal-body");
      if (modalBody) {
        modalBody.classList.add("loading");
      }

      try {
        // Cargar datos de los combobox ANTES de asignar valores
        await cargarDatosFormulario();

        // Ahora sí, cargar datos en el formulario modal
        document.getElementById("codEmpleado").value = String(
          facturaSeleccionada.codEmpleado || ""
        );

        // CORRECCIÓN: Usar codMetodoPago en lugar de codFormaPago
        document.getElementById("formaPago").value = String(
          facturaSeleccionada.codMetodoPago ||
            facturaSeleccionada.codFormaPago ||
            ""
        );

        document.getElementById("codCliente").value = String(
          facturaSeleccionada.codCliente || ""
        );
        document.getElementById("codSucursal").value = String(
          facturaSeleccionada.codSucursal || ""
        );

        console.log("Valores asignados a los selects:");
        console.log(
          "codEmpleado select:",
          document.getElementById("codEmpleado").value
        );
        console.log(
          "formaPago select:",
          document.getElementById("formaPago").value
        );
        console.log(
          "codCliente select:",
          document.getElementById("codCliente").value
        );
        console.log(
          "codSucursal select:",
          document.getElementById("codSucursal").value
        );

        console.log("Factura seleccionada cargada:", {
          codEmpleado: facturaSeleccionada.codEmpleado,
          codFormaPago: facturaSeleccionada.codFormaPago,
          codCliente: facturaSeleccionada.codCliente,
          codSucursal: facturaSeleccionada.codSucursal,
        });

        // Cargar detalles en la lista
        detalles = [];
        detallesArticulos = [];
        detallesMedicamentos = [];

        console.log("Detalles del API:", facturaSeleccionada.detalles);

        if (
          facturaSeleccionada.detalles &&
          Array.isArray(facturaSeleccionada.detalles)
        ) {
          facturaSeleccionada.detalles.forEach((detalle, idx) => {
            console.log(`Detalle ${idx}:`, detalle);

            // Determinar tipo por tipoDetalle o por propiedades disponibles
            if (
              detalle.tipoDetalle === "Medicamento" ||
              detalle.codMedicamento
            ) {
              // IMPORTANTE: Recalcular subtotal = cantidad * precioUnitario
              const precioUnit = detalle.precioUnitario || 0;
              const cant = detalle.cantidad || 0;
              const subtotalCalculado = cant * precioUnit;

              // Determinar descripción: usar descripcion, si no nombreMedicamento, si no nombreProducto, si no "Medicamento sin nombre"
              const descripcionFinal =
                detalle.descripcion ||
                detalle.nombreMedicamento ||
                detalle.nombreProducto ||
                "Medicamento sin nombre";

              console.log(
                `Medicamento: cantidad=${cant}, precio=${precioUnit}, subtotal=${subtotalCalculado}`
              );

              const obj = {
                codMedicamento: detalle.codMedicamento,
                tipoDetalle: "Medicamento",
                descripcion: descripcionFinal,
                cantidad: cant,
                precioUnitario: precioUnit,
                subtotal: subtotalCalculado,
              };
              detallesMedicamentos.push(obj);
              detalles.push(obj);
            } else if (
              detalle.tipoDetalle === "Articulo" ||
              detalle.codArticulo
            ) {
              // IMPORTANTE: Recalcular subtotal = cantidad * precioUnitario
              const precioUnit = detalle.precioUnitario || 0;
              const cant = detalle.cantidad || 0;
              const subtotalCalculado = cant * precioUnit;

              // Determinar descripción: usar descripcion, si no nombreArticulo, si no nombreProducto, si no "Artículo sin nombre"
              const descripcionFinal =
                detalle.descripcion ||
                detalle.nombreArticulo ||
                detalle.nombreProducto ||
                "Artículo sin nombre";

              console.log(
                `Artículo: cantidad=${cant}, precio=${precioUnit}, subtotal=${subtotalCalculado}`
              );

              const obj = {
                codArticulo: detalle.codArticulo,
                tipoDetalle: "Artículo",
                descripcion: descripcionFinal,
                cantidad: cant,
                precioUnitario: precioUnit,
                subtotal: subtotalCalculado,
              };
              detallesArticulos.push(obj);
              detalles.push(obj);
            }
          });
        }

        console.log("Total detalles cargados:", detalles.length);
        console.log("Detalles procesados:", detalles);

        // Actualizar contador y lista
        document.getElementById("detallesAgregados").innerHTML =
          detalles.length;

        // Guardar el total original de la factura
        const detallesList = document.querySelector(".detalles-list");
        if (detallesList) {
          detallesList.dataset.totalFactura = facturaSeleccionada.total;
        }

        actualizarListaDetalles();

        // Cambiar título del modal
        document.getElementById(
          "modal-title"
        ).textContent = `Editar Factura #${idFactura}`;

        // Cambiar texto del botón de submit
        document.getElementById("btnSubmit").innerHTML =
          '<i class="fas fa-edit"></i> Actualizar Factura';
        document.getElementById("btnSubmit").dataset.modo = "editar";
        document.getElementById("btnSubmit").dataset.idFactura = idFactura;

        // Hacer que los campos principales sean readonly en modo edición
        document.getElementById("codEmpleado").disabled = true;
        document.getElementById("formaPago").disabled = true;
        document.getElementById("codCliente").disabled = true;
        document.getElementById("codSucursal").disabled = true;

        // IMPORTANTE: Habilitar el selector de tipo en modo edición para agregar más detalles
        const tipoSelect = document.getElementById("tipo");
        if (tipoSelect) {
          tipoSelect.disabled = false;
        }

        // Limpiar el contenedor dinámico
        document.getElementById("contenedorDinamico").innerHTML = "";

        // Abrir modal (ya se abrió antes, esto es redundante pero lo dejamos)
        // modal.classList.add("is-open");
        console.log("Factura cargada para editar:", facturaSeleccionada);
      } finally {
        // Quitar spinner de carga
        if (modalBody) {
          modalBody.classList.remove("loading");
        }
      }
    });

    // Cerrar modal
    const volver = document.getElementById("back-btn");
    volver.addEventListener("click", () => {
      // Deshabilitar combobox de tipo al cerrar
      const tipoSelect = document.getElementById("tipo");
      if (tipoSelect) {
        tipoSelect.disabled = true;
      }
      detalleCont.classList.remove("is-open");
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
});

let detalles = [];
let detallesArticulos = [];
let detallesMedicamentos = [];
let articulosDisponibles = []; // Almacenar artículos disponibles
let medicamentosDisponibles = []; // Almacenar medicamentos disponibles

// Función helper para llenar combobox preservando la opción por defecto
function llenarSelect(
  selectId,
  datos,
  valorProp,
  textoProp,
  textoDefault = "Elija una opción..."
) {
  const select = document.getElementById(selectId);
  if (!select) {
    console.error(`No se encontró el elemento ${selectId}`);
    return;
  }

  // Limpiar todas las opciones
  select.innerHTML = "";

  // Agregar la opción por defecto SIEMPRE como primera opción
  const option = document.createElement("option");
  option.value = "";
  option.textContent = textoDefault;
  option.selected = true;
  option.hidden = true;
  option.disabled = true;
  select.appendChild(option);

  // Agregar opciones del array
  if (Array.isArray(datos)) {
    datos.forEach((item) => {
      const opt = document.createElement("option");
      opt.value = item[valorProp];
      opt.textContent = item[textoProp];
      select.appendChild(opt);
    });
  }
}

// Función para cargar datos de los combobox
async function cargarDatosFormulario() {
  try {
    ///Data para Select de sucursales
    const sucursales = await fetch(
      `${apiBaseUrl}/api/Empleados/mis-sucursales`,
      {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      }
    );

    if (!sucursales.ok) {
      throw new Error(`Error al obtener sucursales: ${sucursales.status}`);
    }

    const sucursalesData = await sucursales.json();
    console.log("sucursales :", sucursalesData);

    llenarSelect(
      "codSucursal",
      sucursalesData,
      "codSucursal",
      "nomSucursal",
      "Elija una Sucursal..."
    );

    // data para Select de Empleados
    const empleados = await fetch(
      `${apiBaseUrl}/api/Empleados`,
      {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      }
    );
    const empleadosData = await empleados.json();

    console.log("empleados :", empleadosData);

    // Crear array con nombre completo para mostrar
    const empleadosFormatted = empleadosData.map((e) => ({
      codEmpleado: e.codEmpleado,
      nombreCompleto: `${e.nomEmpleado}, ${e.apeEmpleado}`,
    }));

    llenarSelect(
      "codEmpleado",
      empleadosFormatted,
      "codEmpleado",
      "nombreCompleto",
      "Elija un Empleado..."
    );

    // data para Select de formas de Pago
    const formasPagos = await fetch(
      `${apiBaseUrl}/api/facturas/formas-pago`,
      {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      }
    );
    const formasPagoData = await formasPagos.json();

    llenarSelect(
      "formaPago",
      formasPagoData,
      "codMetodoPago",
      "formaPago",
      "Elija una Forma de Pago..."
    );

    // data para Select de clientes
    const clientes = await fetch(
      `${apiBaseUrl}/api/cliente`,
      {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      }
    );
    const clientesData = await clientes.json();

    console.log("clientes: ", clientesData);

    // Crear array con nombre completo para mostrar
    const clientesFormatted = clientesData.map((c) => ({
      codCliente: c.codCliente,
      nombreCompleto: `${c.nomCliente}, ${c.apeCliente}`,
    }));

    llenarSelect(
      "codCliente",
      clientesFormatted,
      "codCliente",
      "nombreCompleto",
      "Elija un Cliente..."
    );
  } catch (error) {
    console.error("error al obtener Datos para select", error);
    alert(
      "Error al cargar los datos del formulario. Por favor, recarga la página."
    );
  }
}

// Referencias globales a elementos del DOM
const contenedorDinamico = document.getElementById("contenedorDinamico");
const nuevaVenta = document.getElementById("btn-nueva-venta");
const modal = document.getElementById("modal-empleado");

// Validar que los elementos existen
if (!nuevaVenta) {
  console.error("Botón 'btn-nueva-venta' no encontrado");
}
if (!modal) {
  console.error("Modal 'modal-empleado' no encontrado");
}

//abrir modal
if (nuevaVenta) {
  nuevaVenta.addEventListener("click", async () => {
    const modalBody = modal.querySelector(".modal-body");
    if (modalBody) {
      modalBody.classList.add("loading");
      console.log("Abriendo modal de nueva venta...");
    }

    // Limpiar datos previos
    detalles = [];
    detallesArticulos = [];
    detallesMedicamentos = [];
    formulario.reset();
    formularioDetalle.reset();
    document.getElementById("contenedorDinamico").innerHTML = "";
    document.getElementById("detallesAgregados").innerHTML = "0";
    actualizarListaDetalles();

    // Resetear totales a 0
    const subtotalEl = document.getElementById("subtotalFactura");
    const totalEl = document.getElementById("totalFactura");
    if (subtotalEl) subtotalEl.textContent = "0.00";
    if (totalEl) totalEl.textContent = "0.00";

    // Habilitar campos para nueva venta
    document.getElementById("formaPago").disabled = false;
    document.getElementById("codCliente").disabled = false;
    document.getElementById("codSucursal").disabled = false;
    document.getElementById("tipo").disabled = false;

    modal.classList.add("is-open");
    // Cargar datos de los combobox
    await cargarDatosFormulario();
    document.getElementById("codEmpleado").disabled = true;
    // Agregar event listener al select de sucursal para cargar empleados dinámicamente
    const selectSucursal = document.getElementById("codSucursal");
    if (selectSucursal) {
      selectSucursal.addEventListener("change", (e) => {
        document.getElementById("codEmpleado").disabled = false;
        const codSucursal = e.target.value;
        cargarEmpleadosPorSucursal(codSucursal);
      });
    }
    modalBody.classList.remove("loading");
  });
} //Cerrar modal
const botonCerrar = document.getElementById("close-modal");
if (botonCerrar) {
  botonCerrar.addEventListener("click", () => {
    // Resetear título y botón a estado de nueva venta
    document.getElementById("modal-title").textContent =
      "Registrar Nueva Venta";
    document.getElementById("btnSubmit").innerHTML =
      '<i class="fas fa-save"></i> Crear Venta';
    document.getElementById("btnSubmit").dataset.modo = "";
    document.getElementById("btnSubmit").dataset.idFactura = "";

    // Deshabilitar combobox de tipo al cerrar
    document.getElementById("tipo").disabled = true;

    // Habilitar campos al cerrar
    document.getElementById("codEmpleado").disabled = false;
    document.getElementById("formaPago").disabled = false;
    document.getElementById("codCliente").disabled = false;
    document.getElementById("codSucursal").disabled = false;

    // Limpiar detalles
    detalles = [];
    detallesArticulos = [];
    detallesMedicamentos = [];
    document.getElementById("detallesAgregados").innerHTML = "0";
    document.getElementById("contenedorDinamico").innerHTML = "";
    actualizarListaDetalles();

    modal.classList.remove("is-open");
  });
}

const formulario = document.getElementById("facturaForm");

//cerrar modal de nueva factura
const botonCancelar = document.getElementById("cancel-modal");
const formularioDetalle = document.getElementById("formDetalles");
const limpiarDetalle = document.getElementById("limparDetalle");

//cerrar el modal
if (botonCancelar) {
  botonCancelar.addEventListener("click", () => {
    // Deshabilitar combobox de tipo al cerrar
    const tipoSelect = document.getElementById("tipo");
    if (tipoSelect) {
      tipoSelect.disabled = true;
    }

    // Habilitar campos de factura al cerrar
    document.getElementById("codEmpleado").disabled = false;
    document.getElementById("formaPago").disabled = false;
    document.getElementById("codCliente").disabled = false;
    document.getElementById("codSucursal").disabled = false;

    formulario.reset();
    formularioDetalle.reset();

    // Resetear título y botón a estado de nueva venta
    document.getElementById("modal-title").textContent =
      "Registrar Nueva Venta";
    botonAgregar.innerHTML = '<i class="fas fa-save"></i> Crear Venta';
    botonAgregar.dataset.modo = "";
    botonAgregar.dataset.idFactura = "";

    // Limpiar detalles
    detalles = [];
    detallesArticulos = [];
    detallesMedicamentos = [];
    document.getElementById("detallesAgregados").innerHTML = "0";
    document.getElementById("contenedorDinamico").innerHTML = "";
    actualizarListaDetalles();

    modal.classList.remove("is-open");
  });
}

//limpiar detalles
if (limpiarDetalle) {
  limpiarDetalle.addEventListener("click", () => {
    formularioDetalle.reset();
    detalles = [];
    detallesArticulos = [];
    detallesMedicamentos = [];
    const detallesAgregados = document.getElementById("detallesAgregados");
    detallesAgregados.innerHTML = 0;
    document.getElementById("contenedorDinamico").innerHTML = "";

    // Reactivar selector de tipo
    const tipoSelect = document.getElementById("tipo");
    if (tipoSelect) {
      tipoSelect.disabled = false;
    }

    actualizarListaDetalles();
    console.log("detalles guardados: ", detalles);
  });
}

//eliminar factura
document.addEventListener("click", async (e) => {
  const btn = e.target.closest(".btn-eliminar");
  if (!btn) return;

  // Confirmación con modal antes de eliminar
  const confirmed = await showConfirmationModal(
    "¿Eliminar factura?",
    "Esta acción no se puede deshacer. Se eliminará permanentemente la factura y todos sus detalles.",
    "Eliminar",
    "Cancelar"
  );

  if (!confirmed) return;

  const idFactura = parseInt(btn.dataset.id);

  try {
    const response = await fetch(
      `${apiBaseUrl}/api/Facturas/${idFactura}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      }
    );

    if (response.ok) {
      // Remover la fila de la tabla
      const parentElement = btn.parentElement;
      const granParentElement = parentElement.parentElement;
      const grangranParentElement = granParentElement.parentElement;
      grangranParentElement.style.display = "none";

      console.log("✅ Factura eliminada correctamente");
    } else {
      alert("❌ Error al eliminar la factura");
      console.error("Error:", response.statusText);
    }
  } catch (error) {
    console.error("Error al eliminar factura:", error);
    alert("❌ No se pudo eliminar la factura");
  }
});

//condicion si es medicamento o articulo
const seleccion = document.getElementById("tipo");

// Listener para cambio de sucursal - limpiar detalles y recargar medicamentos
const sucursalSelect = document.getElementById("codSucursal");
if (sucursalSelect) {
  sucursalSelect.addEventListener("change", () => {
    console.log("Sucursal cambiada - limpiando detalles...");

    // Limpiar todos los detalles agregados
    detalles = [];
    detallesArticulos = [];
    detallesMedicamentos = [];

    // Actualizar contador de detalles
    const detallesAgregados = document.getElementById("detallesAgregados");
    if (detallesAgregados) {
      detallesAgregados.innerHTML = 0;
    }

    // Actualizar lista visual de detalles
    actualizarListaDetalles();

    // Limpiar formulario de detalles
    const formularioDetalle = document.getElementById("formDetalles");
    if (formularioDetalle) {
      formularioDetalle.reset();
    }

    // Limpiar contenedor dinámico
    document.getElementById("contenedorDinamico").innerHTML = "";

    // Reactivar selector de tipo
    const tipoSelect = document.getElementById("tipo");
    if (tipoSelect) {
      tipoSelect.disabled = false;
    }

    // Limpiar totales
    const subtotalEl = document.getElementById("subtotalFactura");
    const totalEl = document.getElementById("totalFactura");
    if (subtotalEl) subtotalEl.textContent = "0.00";
    if (totalEl) totalEl.textContent = "0.00";

    console.log("✅ Detalles limpiados por cambio de sucursal");
  });
}

seleccion.addEventListener("change", async () => {
  // Deshabilitar botones mientras se cambia el tipo
  document.getElementById("agregarDetalle").disabled = true;
  document.getElementById("limpiarFormulario").disabled = true;
  
  if (seleccion.value === "Articulo") {
    contenedorDinamico.innerHTML = `
                        <div class="form-group" style="position: relative;">
                          <label for="searchArticulo">Artículo <span class="required">*</span></label>
                          <input type="text" id="searchArticulo" placeholder="Escribe o selecciona un artículo..." required style="padding: 12px 16px; border: 2px solid #e2e8f0; border-radius: 10px; font-size: 14px; color: #2d3748; background: white; font-family: 'Poppins', sans-serif; width: 100%; box-sizing: border-box;">
                          <div id="dropdownArticulo" style="position: absolute; top: 100%; left: 0; right: 0; background: white; border: 2px solid #299b63; border-top: none; border-radius: 0 0 10px 10px; max-height: 250px; overflow-y: auto; z-index: 1000; margin-top: -2px; display: none;"></div>
                          <input type="hidden" id="codArticulo" name="codArticulo" required>
                        </div>
                        <div class="form-group">
                          <label for="cantidadArticulo">Cantidad <span class="required">*</span></label>
                          <input type="number" name="" id="cantidadArticulo" placeholder="Ingrese cantidad" min="1" required>
                          <span id="error-cantidad-articulo" style="color: red; font-size: 12px; display: none; margin-top: 4px;">La cantidad debe ser mayor a cero</span>
                        </div>
                        `;
    try {
      const sucursalId = String(document.getElementById("codSucursal").value);
      console.log("sucursal ID ", sucursalId);

      // Validar que sucursal está seleccionada
      if (!sucursalId) {
        console.warn("Selecciona una sucursal primero para cargar artículos");
        return;
      }

      const articulos = await fetch(
        `${apiBaseUrl}/api/articulos/sucursal/${sucursalId}`,
        {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        }
      );

      // Validar que la petición fue exitosa
      if (!articulos.ok) {
        console.error(`Error al obtener artículos: ${articulos.status}`);
        return;
      }

      const articulosData = await articulos.json();
      console.log("articulos ", articulosData);
      console.log("=== ESTRUCTURA COMPLETA DE ARTÍCULO ===");
      if (articulosData[0]) {
        console.log("Ejemplo artículo:", articulosData[0]);
        console.log("Campos de precio:");
        console.log("- precioVenta:", articulosData[0].precioVenta);
        console.log("- precio:", articulosData[0].precio);
        console.log("- precioUnitario:", articulosData[0].precioUnitario);
        console.log("Todos los campos:", Object.keys(articulosData[0]));
      }

      // Validar que articulosData es un array
      if (!Array.isArray(articulosData)) {
        console.warn("Los artículos no tienen formato esperado", articulosData);
        return;
      }

      // Almacenar artículos disponibles globalmente
      articulosDisponibles = articulosData;

      const selectArticulos = document.getElementById("codArticulo");
      if (!selectArticulos) {
        console.error("No se encontró el elemento codArticulo");
        return;
      }

      // Limpiar y dejar opción por defecto
      selectArticulos.innerHTML =
        '<option value="" selected hidden disabled>Elija un Artículo...</option>';

      // FILTRAR: Solo mostrar artículos con stock disponible > 0
      const articulosConStock = articulosData.filter((a) => {
        const stock = parseFloat(a.stockDisponible || 0);
        return stock > 0;
      });

      console.log(
        `Artículos con stock: ${articulosConStock.length} de ${articulosData.length}`
      );

      articulosConStock.forEach((a) => {
        const opcion = document.createElement("option");
        opcion.value = a.codArticulo;
        opcion.textContent = `${a.descripcion} (Stock: ${a.stockDisponible})`;
        selectArticulos.append(opcion);
      });

      // Crear combobox searchable para artículos
      const searchArticulo = document.getElementById("searchArticulo");
      const dropdownArticulo = document.getElementById("dropdownArticulo");
      const hiddenCodArticulo = document.getElementById("codArticulo");

      if (searchArticulo) {
        // Llenar dropdown con opciones
        const renderDropdown = (filtro = "") => {
          dropdownArticulo.innerHTML = "";
          const articuosFiltrados = articulosDisponibles.filter(a => {
            const stock = parseFloat(a.stockDisponible || 0);
            if (stock <= 0) return false;
            return filtro === "" || a.descripcion.toLowerCase().includes(filtro.toLowerCase());
          });

          if (articuosFiltrados.length === 0 && filtro.length > 0) {
            dropdownArticulo.innerHTML = '<div style="padding: 12px; color: #a0aec0;">No hay coincidencias</div>';
            return;
          }

          articuosFiltrados.forEach(a => {
            const div = document.createElement("div");
            div.style.cssText = "padding: 12px 16px; cursor: pointer; border-bottom: 1px solid #e2e8f0; transition: background 0.2s;";
            div.textContent = `${a.descripcion} (Stock: ${a.stockDisponible})`;
            div.onmouseover = () => div.style.background = "#f8f9fa";
            div.onmouseout = () => div.style.background = "";
            div.onclick = (e) => {
              e.stopPropagation();
              searchArticulo.value = a.descripcion;
              hiddenCodArticulo.value = a.codArticulo;
              dropdownArticulo.style.display = "none";
              // Habilitar botones cuando se selecciona un artículo
              document.getElementById("agregarDetalle").disabled = false;
              document.getElementById("limpiarFormulario").disabled = false;
            };
            dropdownArticulo.appendChild(div);
          });
        };

        searchArticulo.addEventListener("focus", () => {
          renderDropdown(searchArticulo.value);
          dropdownArticulo.style.display = "block";
        });

        searchArticulo.addEventListener("input", (e) => {
          renderDropdown(e.target.value);
          dropdownArticulo.style.display = "block";
        });

        document.addEventListener("click", (e) => {
          if (e.target !== searchArticulo && !dropdownArticulo.contains(e.target)) {
            dropdownArticulo.style.display = "none";
          }
        });
      }
    } catch (error) {
      console.error(
        "error al obtener datos para el select de Articulos",
        error
      );
    }
  } else {
    contenedorDinamico.innerHTML = `
                      <div class="form-group" style="position: relative;">
                        <label for="searchMedicamento">Medicamento <span class="required">*</span></label>
                        <input type="text" id="searchMedicamento" placeholder="Escribe o selecciona un medicamento..." required style="padding: 12px 16px; border: 2px solid #e2e8f0; border-radius: 10px; font-size: 14px; color: #2d3748; background: white; font-family: 'Poppins', sans-serif; width: 100%; box-sizing: border-box;">
                        <div id="dropdownMedicamento" style="position: absolute; top: 100%; left: 0; right: 0; background: white; border: 2px solid #299b63; border-top: none; border-radius: 0 0 10px 10px; max-height: 250px; overflow-y: auto; z-index: 1000; margin-top: -2px; display: none;"></div>
                        <input type="hidden" id="codMedicamento" name="codMedicamento" required>
                      </div>
                      <div class="form-group">
                        <label for="cantidadMedicamento">Cantidad <span class="required">*</span></label>
                        <input type="number" name="" id="cantidadMedicamento" placeholder="Ingrese cantidad" required min="1">
                        <span id="error-cantidad-medicamento" style="color: red; font-size: 12px; display: none; margin-top: 4px;">La cantidad debe ser mayor a cero</span>
                      </div>
                      <div class="form-group checkbox-group">
                        <label for="checkbox">
                          <input type="checkbox" name="" id="checkbox" style="margin-right: 8px;">
                          Requiere Receta
                        </label>
                      </div>`;
    //popular los select de contenedor dinamico
    try {
      const sucursalId = String(document.getElementById("codSucursal").value);
      console.log("sucursal ID para medicamentos:", sucursalId);

      // Validar que sucursal está seleccionada
      if (!sucursalId) {
        console.warn(
          "Selecciona una sucursal primero para cargar medicamentos"
        );
        return;
      }

      const medicamentos = await fetch(
        `${apiBaseUrl}/api/medicamentos/sucursal/${sucursalId}`,
        {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        }
      );

      // Validar que la petición fue exitosa
      if (!medicamentos.ok) {
        console.error(`Error al obtener medicamentos: ${medicamentos.status}`);
        return;
      }

      const medicamentosData = await medicamentos.json();
      console.log("medicamentos: ", medicamentosData);
      console.log("=== ESTRUCTURA COMPLETA DE MEDICAMENTO ===");
      if (medicamentosData[0]) {
        console.log("Ejemplo medicamento:", medicamentosData[0]);
        console.log("Campos de precio:");
        console.log("- precioVenta:", medicamentosData[0].precioVenta);
        console.log("- precio:", medicamentosData[0].precio);
        console.log("- precioUnitario:", medicamentosData[0].precioUnitario);
        console.log("Todos los campos:", Object.keys(medicamentosData[0]));
      }

      // Almacenar medicamentos disponibles globalmente
      medicamentosDisponibles = medicamentosData;

      const selectMedicamentos = document.getElementById("codMedicamento");
      selectMedicamentos.innerHTML =
        '<option value="" selected hidden disabled>Elija un Medicamento...</option>';

      // FILTRAR: Solo mostrar medicamentos con stock disponible > 0
      const medicamentosConStock = medicamentosData.filter((m) => {
        const stock = parseFloat(m.stockDisponible || 0);
        return stock > 0;
      });

      console.log(
        `Medicamentos con stock: ${medicamentosConStock.length} de ${medicamentosData.length}`
      );

      medicamentosConStock.forEach((m) => {
        const opcion = document.createElement("option");
        opcion.value = m.codMedicamento;
        opcion.textContent = `${m.descripcion} (Stock: ${m.stockDisponible})`;
        selectMedicamentos.append(opcion);
      });

      // Crear combobox searchable para medicamentos
      const searchMedicamento = document.getElementById("searchMedicamento");
      const dropdownMedicamento = document.getElementById("dropdownMedicamento");
      const hiddenCodMedicamento = document.getElementById("codMedicamento");

      if (searchMedicamento) {
        // Llenar dropdown con opciones
        const renderDropdown = (filtro = "") => {
          dropdownMedicamento.innerHTML = "";
          const medicamentosFiltrados = medicamentosDisponibles.filter(m => {
            const stock = parseFloat(m.stockDisponible || 0);
            if (stock <= 0) return false;
            return filtro === "" || m.descripcion.toLowerCase().includes(filtro.toLowerCase());
          });

          if (medicamentosFiltrados.length === 0 && filtro.length > 0) {
            dropdownMedicamento.innerHTML = '<div style="padding: 12px; color: #a0aec0;">No hay coincidencias</div>';
            return;
          }

          medicamentosFiltrados.forEach(m => {
            const div = document.createElement("div");
            div.style.cssText = "padding: 12px 16px; cursor: pointer; border-bottom: 1px solid #e2e8f0; transition: background 0.2s;";
            div.textContent = `${m.descripcion} (Stock: ${m.stockDisponible})`;
            div.onmouseover = () => div.style.background = "#f8f9fa";
            div.onmouseout = () => div.style.background = "";
            div.onclick = (e) => {
              e.stopPropagation();
              searchMedicamento.value = m.descripcion;
              hiddenCodMedicamento.value = m.codMedicamento;
              dropdownMedicamento.style.display = "none";
              // Habilitar botones cuando se selecciona un medicamento
              document.getElementById("agregarDetalle").disabled = false;
              document.getElementById("limpiarFormulario").disabled = false;
            };
            dropdownMedicamento.appendChild(div);
          });
        };

        searchMedicamento.addEventListener("focus", () => {
          renderDropdown(searchMedicamento.value);
          dropdownMedicamento.style.display = "block";
        });

        searchMedicamento.addEventListener("input", (e) => {
          renderDropdown(e.target.value);
          dropdownMedicamento.style.display = "block";
        });

        document.addEventListener("click", (e) => {
          if (e.target !== searchMedicamento && !dropdownMedicamento.contains(e.target)) {
            dropdownMedicamento.style.display = "none";
          }
        });
      }

      // Coberturas deshabilitadas - funcionalidad no implementada
    } catch (error) {
      console.error(
        "error al obtener datos para el select de Medicamentos",
        error
      );
    }
  }
});

// Función para actualizar la lista de detalles mostrada
function actualizarListaDetalles() {
  const detallesList = document.querySelector(".detalles-list");

  if (!detallesList) return;

  if (detalles.length === 0) {
    detallesList.innerHTML =
      '<p class="empty-state">No hay detalles agregados aún</p>';

    // IMPORTANTE: Resetear totales a 0 cuando no hay detalles
    const subtotalEl = document.getElementById("subtotalFactura");
    const totalEl = document.getElementById("totalFactura");
    if (subtotalEl) subtotalEl.textContent = "0.00";
    if (totalEl) totalEl.textContent = "0.00";

    return;
  }

  detallesList.innerHTML = detalles
    .map((detalle, index) => {
      let tipo = "";
      let descripcion = detalle.descripcion || "Producto sin nombre";
      let cantidad = detalle.cantidad || 0;
      let precioUnitario = detalle.precioUnitario || 0;
      let subtotal = detalle.subtotal || cantidad * precioUnitario;

      console.log(`📦 Detalle ${index}:`, detalle);
      console.log(`  - tipoDetalle: "${detalle.tipoDetalle}"`);
      console.log(`  - codMedicamento: ${detalle.codMedicamento}`);
      console.log(`  - codArticulo: ${detalle.codArticulo}`);

      // Determinar tipo: primero por tipoDetalle, luego por códigos
      if (detalle.tipoDetalle === "Medicamento" || detalle.codMedicamento) {
        tipo = "Medicamento";
      } else if (
        detalle.tipoDetalle === "Articulo" ||
        detalle.tipoDetalle === "Artículo" ||
        detalle.codArticulo
      ) {
        tipo = "Artículo";
      }

      console.log(`  - Tipo detectado: "${tipo}"`);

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
                <span class="cantidad-valor">${cantidad}</span>
              </div>
            </div>
            <div class="detalle-row">
              <span class="label">Precio Unitario:</span>
              <span class="value">${parseFloat(precioUnitario).toFixed(
                2
              )}</span>
            </div>
            <div class="detalle-row subtotal-row">
              <span class="label">Subtotal:</span>
              <span class="value subtotal-value">${parseFloat(subtotal).toFixed(
                2
              )}</span>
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
    })
    .join("");

  // Actualizar el total
  actualizarTotalFactura();

  // Agregar listeners para editar cantidad (mostrar botones +/-)
  document.querySelectorAll(".btn-editar-detalle").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const index = parseInt(btn.dataset.index);
      const detalle = detalles[index];
      const cantidadControl = document.querySelector(
        `.cantidad-control[data-index="${index}"]`
      );

      // Verificar si ya está en modo edición
      const yaEstaEditando = cantidadControl.querySelector(".btn-cantidad");

      if (yaEstaEditando) {
        // Si ya está editando, volver a modo normal
        cantidadControl.innerHTML = `<span class="cantidad-valor">${detalle.cantidad}</span>`;
        btn.innerHTML = '<i class="fas fa-edit"></i> Editar';
      } else {
        // Activar modo edición: mostrar botones +/-
        cantidadControl.innerHTML = `
          <button type="button" class="btn-cantidad" data-index="${index}" data-accion="restar" title="Reducir cantidad">−</button>
          <span class="cantidad-valor">${detalle.cantidad}</span>
          <button type="button" class="btn-cantidad" data-index="${index}" data-accion="sumar" title="Aumentar cantidad">+</button>
        `;
        btn.innerHTML = '<i class="fas fa-check"></i> Listo';

        // Agregar listeners a los nuevos botones +/-
        cantidadControl
          .querySelectorAll(".btn-cantidad")
          .forEach((btnCantidad) => {
            btnCantidad.addEventListener("click", (e) => {
              e.preventDefault();
              const accion = btnCantidad.dataset.accion;

              // Obtener stock disponible para validación
              let stockDisponible = Infinity;

              if (detalle.codMedicamento) {
                const productoSeleccionado = medicamentosDisponibles.find(
                  (m) =>
                    String(m.codMedicamento) === String(detalle.codMedicamento)
                );
                stockDisponible = parseFloat(
                  productoSeleccionado?.stockDisponible || Infinity
                );
              } else if (detalle.codArticulo) {
                const productoSeleccionado = articulosDisponibles.find(
                  (a) => String(a.codArticulo) === String(detalle.codArticulo)
                );
                stockDisponible = parseFloat(
                  productoSeleccionado?.stockDisponible || Infinity
                );
              }

              if (accion === "sumar") {
                // Validar stock antes de sumar
                if (detalles[index].cantidad + 1 > stockDisponible) {
                  alert(`Stock insuficiente. Disponible: ${stockDisponible}`);
                  return;
                }
                detalles[index].cantidad++;
              } else if (accion === "restar" && detalles[index].cantidad > 1) {
                detalles[index].cantidad--;
              }

              // Recalcular subtotal
              detalles[index].subtotal =
                detalles[index].cantidad *
                (detalles[index].precioUnitario || 0);

              // Actualizar la lista
              actualizarListaDetalles();
            });
          });
      }
    });
  });

  // Agregar listeners para cambiar cantidad with botones +/-
  document.querySelectorAll(".btn-cantidad").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const index = parseInt(btn.dataset.index);
      const accion = btn.dataset.accion;
      const detalle = detalles[index];

      // Obtener stock disponible para validación
      let stockDisponible = Infinity;

      if (detalle.codMedicamento) {
        const productoSeleccionado = medicamentosDisponibles.find(
          (m) => String(m.codMedicamento) === String(detalle.codMedicamento)
        );
        stockDisponible = parseFloat(
          productoSeleccionado?.stockDisponible || Infinity
        );
      } else if (detalle.codArticulo) {
        const productoSeleccionado = articulosDisponibles.find(
          (a) => String(a.codArticulo) === String(detalle.codArticulo)
        );
        stockDisponible = parseFloat(
          productoSeleccionado?.stockDisponible || Infinity
        );
      }

      if (accion === "sumar") {
        // Validar stock antes de sumar
        if (detalles[index].cantidad + 1 > stockDisponible) {
          alert(`Stock insuficiente. Disponible: ${stockDisponible}`);
          return;
        }
        detalles[index].cantidad++;
      } else if (accion === "restar" && detalles[index].cantidad > 1) {
        detalles[index].cantidad--;
      }

      // Recalcular subtotal
      detalles[index].subtotal =
        detalles[index].cantidad * (detalles[index].precioUnitario || 0);

      // Actualizar la lista
      actualizarListaDetalles();
    });
  });

  // Agregar listeners para eliminar detalles
  document.querySelectorAll(".btn-eliminar-detalle").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const index = parseInt(btn.dataset.index);
      detalles.splice(index, 1);
      detallesArticulos = detalles.filter((d) => d.codArticulo);
      detallesMedicamentos = detalles.filter((d) => d.codMedicamento);

      document.getElementById("detallesAgregados").innerHTML = detalles.length;
      actualizarListaDetalles();
    });
  });

  // Actualizar el total
  actualizarTotalFactura();
}

// Función para recalcular y actualizar el total de la factura
function actualizarTotalFactura() {
  console.log("🔄 Actualizando totales...");
  console.log("Array detalles:", detalles);

  // Recalcular todos los subtotales primero
  const totalCalculado = detalles.reduce((sum, detalle) => {
    // Asegurar que cada detalle tiene el subtotal correcto
    const precioUnit = parseFloat(detalle.precioUnitario) || 0;
    const cant = parseInt(detalle.cantidad) || 0;
    const subtotalItem = cant * precioUnit;
    console.log(
      `Detalle: cant=${cant}, precio=${precioUnit}, subtotal=${subtotalItem}`
    );
    return sum + subtotalItem;
  }, 0);

  const subtotalEl = document.getElementById("subtotalFactura");
  const totalEl = document.getElementById("totalFactura");

  console.log("📊 Elementos del DOM:");
  console.log("subtotalEl:", subtotalEl);
  console.log("totalEl:", totalEl);
  console.log("Total calculado:", totalCalculado);

  if (subtotalEl) {
    const nuevoValor = parseFloat(totalCalculado).toFixed(2);
    console.log("Actualizando subtotal a:", nuevoValor);
    subtotalEl.textContent = nuevoValor;
    console.log("Subtotal después de actualizar:", subtotalEl.textContent);
  } else {
    console.error("❌ No se encontró el elemento subtotalFactura");
  }

  if (totalEl) {
    const nuevoValor = parseFloat(totalCalculado).toFixed(2);
    console.log("Actualizando total a:", nuevoValor);
    totalEl.textContent = nuevoValor;
    console.log("Total después de actualizar:", totalEl.textContent);
  } else {
    console.error("❌ No se encontró el elemento totalFactura");
  }
}

// agregar detalle
const botonAgregarDetalles = document.getElementById("agregarDetalle");
botonAgregarDetalles.addEventListener("click", () => {
  const detallesList = document.querySelector(".detalles-list");
  const editandoIndexStr = detallesList?.dataset.editandoIndex;
  const editandoIndex =
    editandoIndexStr !== undefined && editandoIndexStr !== null
      ? parseInt(editandoIndexStr)
      : null;
  const modoEdicion = editandoIndex !== null && !isNaN(editandoIndex);

  // Validar que se haya seleccionado un tipo
  if (!seleccion.value) {
    alert("Por favor, selecciona un tipo de detalle (Medicamento o Artículo)");
    return;
  }

  //agregar o actualizar detalle al array para el formdata
  if (seleccion.value === "Articulo") {
    const articulo = document.getElementById("codArticulo").value;
    const cantidad = document.getElementById("cantidadArticulo").value;
    const errorSpan = document.getElementById("error-cantidad-articulo");

    // Ocultar error previo
    if (errorSpan) errorSpan.style.display = "none";

    if (!articulo || !cantidad) {
      alert("Por favor, completa todos los campos");
      return;
    }

    // Validar que la cantidad sea mayor a cero
    if (parseFloat(cantidad) <= 0) {
      if (errorSpan) {
        errorSpan.textContent = "La cantidad debe ser mayor a cero";
        errorSpan.style.display = "block";
      }
      return;
    }

    // Buscar el artículo en la lista de disponibles para obtener descripcion, precio y stock
    const articuloSeleccionado = articulosDisponibles.find(
      (a) => String(a.codArticulo) === String(articulo)
    );

    console.log("Artículo seleccionado:", articuloSeleccionado);
    console.log("Stock disponible:", articuloSeleccionado?.stockDisponible);
    console.log("Cantidad solicitada:", cantidad);

    // Validar stock disponible
    if (
      articuloSeleccionado &&
      articuloSeleccionado.stockDisponible !== undefined
    ) {
      const stockDisponible = parseFloat(
        articuloSeleccionado.stockDisponible || 0
      );
      console.log(
        "Validando stock - Disponible:",
        stockDisponible,
        "Solicitado:",
        parseFloat(cantidad)
      );
      if (parseFloat(cantidad) > stockDisponible) {
        if (errorSpan) {
          errorSpan.textContent = `Stock insuficiente. Disponible: ${stockDisponible}`;
          errorSpan.style.display = "block";
        }
        alert(`Stock insuficiente. Disponible: ${stockDisponible}`);
        return;
      }
    } else {
      console.warn(
        "El artículo no tiene información de stock:",
        articuloSeleccionado
      );
    }

    const descripcion = articuloSeleccionado
      ? articuloSeleccionado.descripcion
      : "Artículo sin nombre";
    const precioUnitario = articuloSeleccionado
      ? parseFloat(articuloSeleccionado.precioUnitario || 0)
      : 0;
    const subtotal = parseFloat(cantidad) * precioUnitario;

    console.log("💰 DATOS DEL DETALLE ARTÍCULO:");
    console.log("Descripción:", descripcion);
    console.log("Precio Unitario:", precioUnitario);
    console.log("Cantidad:", parseFloat(cantidad));
    console.log("Subtotal calculado:", subtotal);

    const objDetalle = {
      codArticulo: parseInt(articulo),
      tipoDetalle: "Artículo",
      descripcion: descripcion,
      cantidad: parseFloat(cantidad),
      precioUnitario: precioUnitario,
      subtotal: subtotal,
    };

    console.log("Objeto detalle a agregar:", objDetalle);

    if (modoEdicion) {
      // Actualizar detalle existente
      detalles[editandoIndex] = objDetalle;
      detallesArticulos = detalles.filter((d) => d.codArticulo);
      detallesMedicamentos = detalles.filter((d) => d.codMedicamento);
      alert("Detalle actualizado correctamente");
      delete detallesList.dataset.editandoIndex;
    } else {
      // Agregar nuevo detalle
      detallesArticulos.push(objDetalle);
      detalles.push(objDetalle);
    }
  }
  if (seleccion.value === "Medicamento") {
    const medicamento = document.getElementById("codMedicamento").value;
    const cantidad = document.getElementById("cantidadMedicamento").value;
    const errorSpan = document.getElementById("error-cantidad-medicamento");

    // Ocultar error previo
    if (errorSpan) errorSpan.style.display = "none";

    if (!medicamento || !cantidad) {
      alert("Por favor, completa todos los campos");
      return;
    }

    // Validar que la cantidad sea mayor a cero
    if (parseFloat(cantidad) <= 0) {
      if (errorSpan) {
        errorSpan.textContent = "La cantidad debe ser mayor a cero";
        errorSpan.style.display = "block";
      }
      return;
    }

    // Buscar el medicamento en la lista de disponibles para obtener descripcion, precio y stock
    const medicamentoSeleccionado = medicamentosDisponibles.find(
      (m) => String(m.codMedicamento) === String(medicamento)
    );

    console.log("Medicamento seleccionado:", medicamentoSeleccionado);
    console.log("Stock disponible:", medicamentoSeleccionado?.stockDisponible);
    console.log("Cantidad solicitada:", cantidad);

    // Validar stock disponible
    if (
      medicamentoSeleccionado &&
      medicamentoSeleccionado.stockDisponible !== undefined
    ) {
      const stockDisponible = parseFloat(
        medicamentoSeleccionado.stockDisponible || 0
      );
      console.log(
        "Validando stock - Disponible:",
        stockDisponible,
        "Solicitado:",
        parseFloat(cantidad)
      );
      if (parseFloat(cantidad) > stockDisponible) {
        if (errorSpan) {
          errorSpan.textContent = `Stock insuficiente. Disponible: ${stockDisponible}`;
          errorSpan.style.display = "block";
        }
        alert(`Stock insuficiente. Disponible: ${stockDisponible}`);
        return;
      }
    } else {
      console.warn(
        "El medicamento no tiene información de stock:",
        medicamentoSeleccionado
      );
    }

    const descripcion = medicamentoSeleccionado
      ? medicamentoSeleccionado.descripcion
      : "Medicamento sin nombre";
    const precioUnitario = medicamentoSeleccionado
      ? parseFloat(medicamentoSeleccionado.precioUnitario || 0)
      : 0;
    const subtotal = parseFloat(cantidad) * precioUnitario;

    console.log("💰 DATOS DEL DETALLE MEDICAMENTO:");
    console.log("Descripción:", descripcion);
    console.log("Precio Unitario:", precioUnitario);
    console.log("Cantidad:", parseFloat(cantidad));
    console.log("Subtotal calculado:", subtotal);

    const objDetalle = {
      codMedicamento: parseInt(medicamento),
      tipoDetalle: "Medicamento",
      descripcion: descripcion,
      cantidad: parseFloat(cantidad),
      precioUnitario: precioUnitario,
      subtotal: subtotal,
    };

    console.log("Objeto detalle a agregar:", objDetalle);

    if (modoEdicion) {
      // Actualizar detalle existente
      detalles[editandoIndex] = objDetalle;
      detallesArticulos = detalles.filter((d) => d.codArticulo);
      detallesMedicamentos = detalles.filter((d) => d.codMedicamento);
      alert("Detalle actualizado correctamente");
      delete detallesList.dataset.editandoIndex;
    } else {
      // Agregar nuevo detalle
      detallesMedicamentos.push(objDetalle);
      detalles.push(objDetalle);
    }
  }

  // Actualizar contador y lista después de agregar
  const detallesAgregados = document.getElementById("detallesAgregados");
  detallesAgregados.innerHTML = detalles.length;

  // Actualizar la lista de detalles mostrada
  actualizarListaDetalles();
  console.log("detalles guardados: ", detalles);

  // Restaurar botón a estado normal
  const btnAgregar = document.getElementById("agregarDetalle");
  if (btnAgregar) {
    btnAgregar.innerHTML = '<i class="fas fa-plus"></i> Agregar Detalle';
    btnAgregar.classList.remove("editing-mode");
  }

  // Reactivar selector de tipo para poder agregar más detalles
  const tipoSelect = document.getElementById("tipo");
  if (tipoSelect) {
    tipoSelect.disabled = false;
  }

  // Limpiar el formulario de detalles
  formularioDetalle.reset();
  document.getElementById("contenedorDinamico").innerHTML = "";
});

// Limpiar formulario
const botonLimpiarFormulario = document.getElementById("limpiarFormulario");
if (botonLimpiarFormulario) {
  botonLimpiarFormulario.addEventListener("click", () => {
    // Limpiar selector de tipo
    seleccion.value = "";
    
    // Limpiar contenedor dinámico
    document.getElementById("contenedorDinamico").innerHTML = "";
    
    // Limpiar todos los inputs en el formulario de detalles
    formularioDetalle.reset();
    
    // Deshabilitar botones de nuevo
    document.getElementById("agregarDetalle").disabled = true;
    document.getElementById("limpiarFormulario").disabled = true;
    
    console.log("✅ Formulario limpiado");
  });
}

const botonAgregar = document.getElementById("btnSubmit");
botonAgregar.addEventListener("click", async (e) => {
  e.preventDefault();
  
  // Validar que todos los campos requeridos estén completos
  const codEmpleado = document.getElementById("codEmpleado").value;
  const codCliente = document.getElementById("codCliente").value;
  const codSucursal = document.getElementById("codSucursal").value;
  const codMetodoPago = document.getElementById("formaPago").value;

  if (!codEmpleado || !codCliente || !codSucursal || !codMetodoPago) {
    alert("Por favor, completa todos los campos requeridos");
    return;
  }

  // Validar que haya al menos un detalle agregado
  if (detalles.length === 0) {
    alert("Por favor, agrega al menos un detalle a la factura");
    return;
  }

  // Preparar detalles con la estructura correcta que espera la API
  const detalleArticulosAPI = detallesArticulos.map((detalle) => ({
    codArticulo: parseInt(detalle.codArticulo),
    cantidad: parseInt(detalle.cantidad),
  }));

  const detalleMedicamentosAPI = detallesMedicamentos.map((detalle) => ({
    codMedicamento: parseInt(detalle.codMedicamento),
    cantidad: parseInt(detalle.cantidad),
    cobertura: null, // Coberturas deshabilitadas
  }));

  console.log("🔍 DETALLES ANTES DE ENVIAR:");
  console.log("detallesArticulos original:", detallesArticulos);
  console.log("detallesMedicamentos original:", detallesMedicamentos);
  console.log("detalleArticulosAPI procesado:", detalleArticulosAPI);
  console.log("detalleMedicamentosAPI procesado:", detalleMedicamentosAPI);

  const factura = {
    codEmpleado: parseInt(codEmpleado),
    codCliente: parseInt(codCliente),
    codSucursal: parseInt(codSucursal),
    codFormaPago: parseInt(codMetodoPago),
    detalleArticulos: detalleArticulosAPI.length > 0 ? detalleArticulosAPI : [],
    detalleMedicamentos:
      detalleMedicamentosAPI.length > 0 ? detalleMedicamentosAPI : [],
  };

  console.log("📦 FACTURA A ENVIAR:");
  console.log(JSON.stringify(factura, null, 2));

  try {
    // Verificar si estamos en modo edición
    const modoEditar = botonAgregar.dataset.modo === "editar";
    const idFactura = botonAgregar.dataset.idFactura;

    console.log("🔍 VERIFICANDO MODO:");
    console.log("dataset.modo:", botonAgregar.dataset.modo);
    console.log("modoEditar:", modoEditar);
    console.log("idFactura:", idFactura);

    let url = `${apiBaseUrl}/api/Facturas`;
    let metodo = "POST";
    let mensajeExito = "¡Factura creada correctamente!";

    // Si estamos editando, usar PUT con el ID
    if (modoEditar && idFactura) {
      url = `${url}/${idFactura}`;
      metodo = "PUT";
      mensajeExito = "¡Factura actualizada correctamente!";
      console.log("✅ MODO EDICIÓN ACTIVADO");
      console.log("URL:", url);
      console.log("Método:", metodo);
    } else {
      console.log("📝 MODO CREACIÓN ACTIVADO");
      console.log("URL:", url);
      console.log("Método:", metodo);
    }

    console.log("🌐 ENVIANDO REQUEST:");
    console.log("URL completa:", url);
    console.log("Método HTTP:", metodo);
    console.log("Body:", JSON.stringify(factura, null, 2));

    const respuesta = await fetch(url, {
      method: metodo,
      headers: {
        Authorization: `Bearer ${getToken()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(factura),
    });

    if (!respuesta.ok) {
      const errorData = await respuesta.text();
      console.error("❌ ERROR EN RESPUESTA:");
      console.error("Status:", respuesta.status);
      console.error("Status Text:", respuesta.statusText);
      console.error("Error Data:", errorData);
      throw new Error(
        errorData ||
          `Error al ${modoEditar ? "actualizar" : "crear"} la factura`
      );
    }

    const data = await respuesta.json();
    console.log(
      `Factura ${modoEditar ? "actualizada" : "creada"} exitosamente:`,
      data
    );
    alert(mensajeExito);

    // Limpiar formularios y cerrar modal
    modal.classList.remove("is-open");
    formulario.reset();
    formularioDetalle.reset();
    detalles = [];
    detallesArticulos = [];
    detallesMedicamentos = [];
    document.getElementById("detallesAgregados").innerHTML = "0";
    document.getElementById("contenedorDinamico").innerHTML = "";
    document.getElementById("modal-title").textContent =
      "Registrar Nueva Venta";
    botonAgregar.innerHTML = '<i class="fas fa-save"></i> Crear Venta';
    botonAgregar.dataset.modo = "";
    botonAgregar.dataset.idFactura = "";
    actualizarListaDetalles();

    // Recargar la tabla de facturas
    location.reload();
  } catch (error) {
    console.error("Error al guardar factura:", error);
    alert(`Error: ${error.message}`);
  }
});

// Alinear el resumen de la factura con el botón "Agregar Detalle" al abrir el modal

 document.addEventListener('DOMContentLoaded', function () {
      const modal = document.getElementById('modal-empleado');
      const resumen = document.getElementById('resumenFactura');
      const agregarBtn = document.getElementById('agregarDetalle');

      function resetResumen() {
        if (resumen) {
          resumen.style.removeProperty('margin-top');
          resumen.style.removeProperty('transform');
        }
      }

      function alignResumen() {
        if (!resumen || !agregarBtn || !modal) return;
        // don't apply alignment on small screens
        if (window.innerWidth <= 900) { resetResumen(); return; }

        const modalContent = modal.querySelector('.modal-content-nuevaFactura') || modal;
        const modalBody = modalContent.querySelector('.modal-body') || modalContent;
        const agregarRect = agregarBtn.getBoundingClientRect();
        const modalBodyRect = modalBody.getBoundingClientRect();
        const resumenRect = resumen.getBoundingClientRect();

        // position of button relative to modal body top
        const buttonTopRel = agregarRect.top - modalBodyRect.top;
        // position of resumen top relative to modal body top
        const resumenTopRel = resumenRect.top - modalBodyRect.top;

        // delta we need to move resumen by (px)
        const delta = Math.round(buttonTopRel - resumenTopRel);

        // apply transform so the resumen visually aligns with the button
        resumen.style.transform = `translateY(${delta}px)`;
      }

      // Align when opening modal via button
      const openBtn = document.getElementById('btn-nueva-venta');
      if (openBtn) openBtn.addEventListener('click', function () { setTimeout(resetResumen, 250); });

      // Also observe when modal classes change (in case other code toggles is-open)
      if (modal) {
        const mo = new MutationObserver(function (mutations) {
          mutations.forEach(m => {
            if (m.type === 'attributes' && modal.classList.contains('is-open')) {
              // Ensure resumen is reset (no transform) when modal opens
              setTimeout(resetResumen, 200);
            }
            if (m.type === 'attributes' && !modal.classList.contains('is-open')) {
              resetResumen();
            }
          });
        });
        mo.observe(modal, { attributes: true });
      }

      window.addEventListener('resize', function () { setTimeout(resetResumen, 120); });
    });