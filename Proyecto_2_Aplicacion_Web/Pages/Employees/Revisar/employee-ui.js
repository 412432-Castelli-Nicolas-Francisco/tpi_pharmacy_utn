// Temporarily disabled for local front-end work.
// To re-enable: remove the surrounding `if (false) { ... }` wrapper or restore from `backups/js/Pages/Employees/employee-ui.js`.
if (false) {
// UI logic for Pages/Employees/employee.html
document.addEventListener("DOMContentLoaded", () => {
  initEmpleadoPantalla().catch(err => console.error(err));
});

async function obtenerToken() {
  try {
    return document.cookie
      .split("; ")
      .find(row => row.startsWith("token="))
      .split("=")[1];
  } catch (error) {
    console.error("Cookie not found. User might not be logged in.");
    // Volver al Home si no hay token
    window.location.href = "../Home/home.html";
    throw error;
  }
}

async function initEmpleadoPantalla() {
  // Botones del modal y acciones
  const btnAbrir = document.getElementById("btn-nueva-venta");
  const modal = document.getElementById("modal-empleado");
  const btnCerrar = document.getElementById("close-modal");
  const btnCancelar = document.getElementById("cancel-modal");
  const form = document.getElementById("employeeForm");
  const tbody = document.getElementById("tabla-ventas-body");

  if (!btnAbrir || !modal || !btnCerrar || !btnCancelar || !form || !tbody) {
    console.warn("Faltan elementos del DOM esperados en employee.html");
  }

  // Delegación de eventos para Editar/Eliminar en la tabla
  tbody.addEventListener("click", async (e) => {
    const btn = e.target.closest(".btn-editar, .btn-eliminar");
    if (!btn) return;
    const id = btn.getAttribute("data-id");
    if (!id) return;

    if (btn.classList.contains("btn-editar")) {
      await abrirModalEditar(Number(id));
    } else if (btn.classList.contains("btn-eliminar")) {
      await eliminarEmpleado(Number(id));
    }
  });

  // Abrir modal en modo creación
  btnAbrir.addEventListener("click", () => abrirModalCrear());

  // Cerrar modal por botón X o Cancelar
  btnCerrar.addEventListener("click", cerrarModal);
  btnCancelar.addEventListener("click", cerrarModal);

  // Envío del formulario (creación/edición)
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const modo = form.dataset.modo; // 'create' | 'edit'
    const id = form.dataset.id ? Number(form.dataset.id) : null;
    if (modo === "edit" && id != null) {
      await enviarDataEmpleado("PUT", id);
    } else {
      await enviarDataEmpleado("POST");
    }
  });

  // Cargar lista inicial
  await cargarYRenderizarEmpleados();
}

function setMaxFechaIngreso() {
  const input = document.getElementById("fechaIngreso");
  if (!input) return;
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  const max = `${yyyy}-${mm}-${dd}`;
  input.setAttribute("max", max);
}

function abrirModal() {
  const modal = document.getElementById("modal-empleado");
  if (!modal) return;
  // Si ya está visible, no repetir
  if (modal.classList.contains("is-open")) return;
  modal.style.display = "flex"; // fallback inmediato
  // Forzar un reflow antes de agregar la clase para que la transición se dispare
  void modal.offsetWidth;
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  // Auto-focus primer campo si existe
  const firstInput = modal.querySelector("input, select, textarea, button");
  if (firstInput) firstInput.focus();
}

function cerrarModal() {
  const modal = document.getElementById("modal-empleado");
  if (!modal) return;
  if (!modal.classList.contains("is-open")) {
    modal.style.display = "none";
    return;
  }
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  // Esperar fin de transición antes de ocultar completamente
  setTimeout(() => {
    modal.style.display = "none";
  }, 180); // coincide con ~160ms de contenido + margen
}

async function cargarYRenderizarEmpleados() {
  const token = await obtenerToken();
  const tbody = document.getElementById("tabla-ventas-body");
  tbody.innerHTML = ""; // limpiar cualquier fila estática

  // Obtener datos: usar DEV_DATA cuando estemos en modo desarrollo
  let data;
  if (typeof window !== 'undefined' && window.DEV) {
    data = (window.DEV_DATA && window.DEV_DATA.empleados) || [];
  } else {
    const request = await fetch("https://pharm-api-production.up.railway.app/api/Empleados", {
      headers: { Authorization: `Bearer ${token}` },
    });
    data = await request.json();
  }

  data.forEach((empleado) => {
    const tr = document.createElement("tr");
    tr.setAttribute("data-id", empleado.codEmpleado);

    // Rellenar 6 columnas para coincidir con los encabezados: Cod, Empleado, Sucursal, Fecha, Puesto, Acciones
    const fechaIngreso = (empleado.fechaIngreso || "").toString().split("T")[0] ?? "";
    const nombreCompleto = [empleado.nomEmpleado, empleado.apeEmpleado].filter(Boolean).join(" ");
    tr.innerHTML = `
      <td>${empleado.codEmpleado ?? ""}</td>
      <td title="${nombreCompleto}">${nombreCompleto}</td>
      <td title="${empleado.nomSucursal ?? ""}">${empleado.nomSucursal ?? ""}</td>
      <td>${fechaIngreso}</td>
      <td>${empleado.tipoEmpleado ?? ""}</td>
      <td>
        <div class="action-buttons">
          <button class="button button-warning btn-editar" data-id="${empleado.codEmpleado}" title="Editar Empleado">
            <i class="fas fa-edit"></i>
          </button>
          <button class="button button-danger btn-eliminar" data-id="${empleado.codEmpleado}" title="Eliminar Empleado">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

async function cargarSelects() {
  const token = await obtenerToken();
  const headers = { headers: { Authorization: `Bearer ${token}` } };

  // Obtener datos para selects (usar DEV_DATA en desarrollo)
  let tipoEmpleadoData, tipoDocumentoData, sucursalesData;
  if (typeof window !== 'undefined' && window.DEV) {
    tipoEmpleadoData = (window.DEV_DATA && window.DEV_DATA.tiposEmpleado) || [];
    tipoDocumentoData = (window.DEV_DATA && window.DEV_DATA.tiposDocumento) || [];
    sucursalesData = (window.DEV_DATA && window.DEV_DATA.sucursales) || [];
  } else {
    const tiposEmpleadoFetch = fetch(
      "https://pharm-api-production.up.railway.app/api/empleados/tipos-empleado",
      headers
    ).then((r) => r.json());
    const tiposDocumentoFetch = fetch(
      "https://pharm-api-production.up.railway.app/api/empleados/tipos-documento",
      headers
    ).then((r) => r.json());
    const sucursalesFetch = fetch(
      "https://pharm-api-production.up.railway.app/api/Sucursales",
      headers
    ).then((r) => r.json());

    [tipoEmpleadoData, tipoDocumentoData, sucursalesData] = await Promise.all([
      tiposEmpleadoFetch,
      tiposDocumentoFetch,
      sucursalesFetch,
    ]);
  }

  // Limpiar y rellenar selects
  const tipoEmpleadoSelect = document.getElementById("codTipoEmpleado");
  if (tipoEmpleadoSelect) {
    tipoEmpleadoSelect.innerHTML = `<option value="" disabled selected hidden>Seleccione un tipo de empleado</option>`;
    if (Array.isArray(tipoEmpleadoData)) {
      tipoEmpleadoSelect.innerHTML += tipoEmpleadoData
        .map((tipo) => `<option value="${tipo.codTipoEmpleado}">${tipo.tipo}</option>`) 
        .join("");
    }
  }

  const tipoDocumentoSelect = document.getElementById("codTipoDocumento");
  if (tipoDocumentoSelect) {
    tipoDocumentoSelect.innerHTML = `<option value="" disabled selected hidden>Seleccione un tipo de documento</option>`;
    if (Array.isArray(tipoDocumentoData)) {
      tipoDocumentoSelect.innerHTML += tipoDocumentoData
        .map((tipo) => `<option value="${tipo.codTipoDocumento}">${tipo.tipo}</option>`) 
        .join("");
    }
  }

  const sucursalSelect = document.getElementById("codSucursal");
  if (sucursalSelect) {
    sucursalSelect.innerHTML = `<option value="" disabled selected hidden>Seleccione una sucursal</option>`;
    if (Array.isArray(sucursalesData)) {
      sucursalSelect.innerHTML += sucursalesData
        .map((tipo) => `<option value="${tipo.codSucursal}">${tipo.nomSucursal}</option>`) 
        .join("");
    }
  }
}

async function abrirModalCrear() {
  const form = document.getElementById("employeeForm");
  form.reset();
  form.dataset.modo = "create";
  delete form.dataset.id;

  // Título y botón
  document.getElementById("modal-title").textContent = "Registrar Empleado";
  document.getElementById("btnSubmit").innerHTML = '<i class="fas fa-save"></i> Crear Empleado';

  await cargarSelects();
  setMaxFechaIngreso();
  abrirModal();
}

async function abrirModalEditar(codEmpleado) {
  const token = await obtenerToken();
  const form = document.getElementById("employeeForm");
  form.reset();
  form.dataset.modo = "edit";
  form.dataset.id = String(codEmpleado);

  document.getElementById("modal-title").textContent = "Editar Empleado";
  document.getElementById("btnSubmit").innerHTML = '<i class="fas fa-save"></i> Guardar Cambios';

  await cargarSelects();

  let empleado;
  if (typeof window !== 'undefined' && window.DEV) {
    empleado = (window.DEV_DATA && (window.DEV_DATA.empleados || []).find(e => e.codEmpleado === Number(codEmpleado))) || {};
  } else {
    const res = await fetch(
      `https://pharm-api-production.up.railway.app/api/Empleados/${codEmpleado}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    if (!res.ok) {
      alert("No se pudo cargar el empleado.");
      return;
    }
    empleado = await res.json();
  }

  // Rellenar campos
  document.getElementById("nomEmpleado").value = empleado.nomEmpleado ?? "";
  document.getElementById("apeEmpleado").value = empleado.apeEmpleado ?? "";
  document.getElementById("nroTel").value = empleado.nroTel ?? "";
  document.getElementById("calle").value = empleado.calle ?? "";
  document.getElementById("altura").value = empleado.altura ?? "";
  document.getElementById("email").value = empleado.email ?? "";
  document.getElementById("fechaIngreso").value = (empleado.fechaIngreso || "").split("T")[0];
  document.getElementById("codTipoEmpleado").value = empleado.codTipoEmpleado ?? "";
  document.getElementById("codTipoDocumento").value = empleado.codTipoDocumento ?? "";
  document.getElementById("codSucursal").value = empleado.codSucursal ?? "";
  setMaxFechaIngreso();

  abrirModal();
}

async function enviarDataEmpleado(method, codEmpleado = null) {
  const token = await obtenerToken();
  const form = document.getElementById("employeeForm");

  // Validar fechaIngreso no futura
  const fechaValor = document.getElementById("fechaIngreso").value;
  if (fechaValor) {
    const fechaSeleccionada = new Date(fechaValor + "T00:00:00");
    const hoy = new Date();
    hoy.setHours(0,0,0,0);
    if (fechaSeleccionada > hoy) {
      alert("La fecha de ingreso no puede ser mayor a la fecha actual.");
      return; // Abortamos envío
    }
  }

  const payload = {
    nomEmpleado: document.getElementById("nomEmpleado").value,
    apeEmpleado: document.getElementById("apeEmpleado").value,
    nroTel: document.getElementById("nroTel").value,
    calle: document.getElementById("calle").value,
    altura: document.getElementById("altura").value,
    email: document.getElementById("email").value,
    fechaIngreso: document.getElementById("fechaIngreso").value,
    codTipoEmpleado: document.getElementById("codTipoEmpleado").value,
    codTipoDocumento: document.getElementById("codTipoDocumento").value,
    codSucursal: document.getElementById("codSucursal").value,
  };

  // URL de la API comentada para desarrollo local
  // let url = "https://pharm-api-production.up.railway.app/api/Empleados";
  // if (method === "PUT" && codEmpleado != null) {
  //   url += `/${codEmpleado}`;
  // }
  const url = "_dev_stub_url_"; // placeholder (no se hace la petición en dev)

  let res;
  if (typeof window !== 'undefined' && window.DEV) {
    // Simular creación/actualización en memoria (DEV_DATA)
    const empleados = (window.DEV_DATA && window.DEV_DATA.empleados) || [];
    if (method === "POST") {
      // Generar nuevo id simple
      const maxId = empleados.reduce((m, it) => Math.max(m, Number(it.codEmpleado || 0)), 0);
      const nuevo = Object.assign({ codEmpleado: maxId + 1 }, payload);
      // Añadir nombres derivados para mostrar en tabla
      nuevo.nomEmpleado = payload.nomEmpleado || "";
      nuevo.apeEmpleado = payload.apeEmpleado || "";
      nuevo.nomSucursal = (window.DEV_DATA.sucursales.find(s => s.codSucursal == payload.codSucursal) || {}).nomSucursal || "";
      nuevo.tipoEmpleado = (window.DEV_DATA.tiposEmpleado.find(t => t.codTipoEmpleado == payload.codTipoEmpleado) || {}).tipo || "";
      empleados.push(nuevo);
      res = { ok: true, status: 200 };
    } else if (method === "PUT" && codEmpleado != null) {
      const idx = empleados.findIndex(e => Number(e.codEmpleado) === Number(codEmpleado));
      if (idx >= 0) {
        const updated = Object.assign({}, empleados[idx], payload);
        updated.nomEmpleado = payload.nomEmpleado || empleados[idx].nomEmpleado;
        updated.apeEmpleado = payload.apeEmpleado || empleados[idx].apeEmpleado;
        updated.nomSucursal = (window.DEV_DATA.sucursales.find(s => s.codSucursal == payload.codSucursal) || {}).nomSucursal || empleados[idx].nomSucursal || "";
        updated.tipoEmpleado = (window.DEV_DATA.tiposEmpleado.find(t => t.codTipoEmpleado == payload.codTipoEmpleado) || {}).tipo || empleados[idx].tipoEmpleado || "";
        empleados[idx] = updated;
        res = { ok: true, status: 200 };
      } else {
        res = { ok: false, status: 404, text: async () => "No encontrado" };
      }
    }
  } else {
    res = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
  }

  if (res.ok) {
    alert(`Empleado ${method === "POST" ? "creado" : "actualizado"} correctamente.`);
    cerrarModal();
    await cargarYRenderizarEmpleados();
  } else if (res.status === 400) {
    const errorData = await res.text();
    alert(`Error: ${errorData || "Datos inválidos."}`);
  } else {
    const txt = await res.text();
    alert("Error en la solicitud: " + txt);
  }
}

async function eliminarEmpleado(codEmpleado) {
  if (!confirm("¿Eliminar el empleado seleccionado?")) return;
  const token = await obtenerToken();
  if (typeof window !== 'undefined' && window.DEV) {
    const empleados = (window.DEV_DATA && window.DEV_DATA.empleados) || [];
    const idx = empleados.findIndex(e => Number(e.codEmpleado) === Number(codEmpleado));
    if (idx >= 0) {
      empleados.splice(idx, 1);
      alert("Se eliminó el empleado correctamente.");
      await cargarYRenderizarEmpleados();
      return;
    } else {
      alert("No se encontró el empleado a eliminar.");
      return;
    }
  }

  // Si no estamos en DEV, llamar al backend real
  const res = await fetch(`https://pharm-api-production.up.railway.app/api/Empleados/${codEmpleado}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.ok) {
    alert("Se eliminó el empleado correctamente.");
    await cargarYRenderizarEmpleados();
  } else {
    const txt = await res.text();
    alert("No se pudo eliminar: " + txt);
  }
}

} // end disabled wrapper
