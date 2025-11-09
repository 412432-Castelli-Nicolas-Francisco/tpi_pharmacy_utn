// Temporarily disabled for local front-end work.
// To re-enable: remove the surrounding `if (false) { ... }` wrapper or restore from `backups/js/Pages/Employees/merge.js`.
if (false) {
// merge.js - Lógica unificada para employee.html
// Combina lo mejor de employees.js y employee-ui.js

const OFFLINE_MODE = true;

const MOCK_EMPLEADOS = [
    { codEmpleado: 1, nomEmpleado: "Juan", apeEmpleado: "Pérez", nroTel: "123456789", calle: "Av. Siempre Viva", altura: "742", tipoEmpleado: "Cajero", nomSucursal: "Sucursal Centro", codTipoEmpleado: 2, codTipoDocumento: 1, codSucursal: 1, email: "juan.perez@example.com", fechaIngreso: "2024-10-01T00:00:00" },
    { codEmpleado: 2, nomEmpleado: "Ana", apeEmpleado: "García", nroTel: "987654321", calle: "Calle Falsa", altura: "123", tipoEmpleado: "Administrador", nomSucursal: "Sucursal Norte", codTipoEmpleado: 1, codTipoDocumento: 2, codSucursal: 2, email: "ana.garcia@example.com", fechaIngreso: "2024-09-15T00:00:00" }
];
const MOCK_TIPOS_EMPLEADO = [ { codTipoEmpleado: 1, tipo: "Administrador" }, { codTipoEmpleado: 2, tipo: "Cajero" } ];
const MOCK_TIPOS_DOCUMENTO = [ { codTipoDocumento: 1, tipo: "DNI" }, { codTipoDocumento: 2, tipo: "Pasaporte" } ];
const MOCK_SUCURSALES = [ { codSucursal: 1, nomSucursal: "Sucursal Centro" }, { codSucursal: 2, nomSucursal: "Sucursal Norte" } ];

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
    modal.style.display = "flex";
    void modal.offsetWidth;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    const firstInput = modal.querySelector("input, select, textarea, button");
    if (firstInput) firstInput.focus();
}

function cerrarModal() {
    const modal = document.getElementById("modal-empleado");
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    setTimeout(() => {
        modal.style.display = "none";
    }, 180);
}

async function cargarYRenderizarEmpleados() {
    let data = [];
    if (OFFLINE_MODE) {
        data = MOCK_EMPLEADOS;
    } else {
        // Aquí iría la llamada real a la API
        data = [];
    }
    const tbody = document.getElementById("tabla-ventas-body");
    tbody.innerHTML = "";
    data.forEach((empleado) => {
        const tr = document.createElement("tr");
        tr.setAttribute("data-id", empleado.codEmpleado);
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
    let tipoEmpleadoData, tipoDocumentoData, sucursalesData;
    if (OFFLINE_MODE) {
        tipoEmpleadoData = MOCK_TIPOS_EMPLEADO;
        tipoDocumentoData = MOCK_TIPOS_DOCUMENTO;
        sucursalesData = MOCK_SUCURSALES;
    } else {
        tipoEmpleadoData = [];
        tipoDocumentoData = [];
        sucursalesData = [];
    }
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
    document.getElementById("modal-title").textContent = "Registrar Empleado";
    document.getElementById("btnSubmit").innerHTML = '<i class="fas fa-save"></i> Crear Empleado';
    await cargarSelects();
    setMaxFechaIngreso();
    abrirModal();
}

document.addEventListener("DOMContentLoaded", () => {
    cargarYRenderizarEmpleados();
    const btnAbrir = document.getElementById("btn-nueva-venta");
    const btnCerrar = document.getElementById("close-modal");
    const btnCancelar = document.getElementById("cancel-modal");
    btnAbrir.addEventListener("click", abrirModalCrear);
    btnCerrar.addEventListener("click", cerrarModal);
    btnCancelar.addEventListener("click", cerrarModal);
});

} // end disabled wrapper
