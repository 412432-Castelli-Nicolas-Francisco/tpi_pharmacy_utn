// Temporarily disabled for local front-end work.
// Archivo activado: lógica para controlar modal y renderizado de empleados.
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
    // Mover temporalmente el overlay al <body> para evitar problemas con
    // contenedores transformados/overflow que puedan recortar el fixed.
    if (modal.parentElement !== document.body) {
        // almacenar referencias para devolverlo luego
        modal._origParent = modal.parentElement;
        modal._nextSibling = modal.nextSibling;
        document.body.appendChild(modal);
    }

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
        // devolver el modal a su contenedor original si lo movimos
        if (modal._origParent) {
            try {
                if (modal._nextSibling && modal._nextSibling.parentElement === modal._origParent) {
                    modal._origParent.insertBefore(modal, modal._nextSibling);
                } else {
                    modal._origParent.appendChild(modal);
                }
            } catch (e) {
                // si algo falla, dejarlo en body (no crítico)
            }
            delete modal._origParent;
            delete modal._nextSibling;
        }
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
        
        // Formatear fecha a dd/mm/yyyy
        const fechaObj = new Date(empleado.fechaIngreso);
        const dia = String(fechaObj.getDate()).padStart(2, '0');
        const mes = String(fechaObj.getMonth() + 1).padStart(2, '0');
        const año = fechaObj.getFullYear();
        const fechaIngreso = `${dia}/${mes}/${año}`;
        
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

function cargarSelects() {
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
    document.getElementById("btnSubmit").innerHTML = '<i class="fas fa-save"></i> Crear';
    cargarSelects();
    setMaxFechaIngreso();
    
    // Remover readonly y disabled de los campos (para poder crearlos)
    const fieldsToUnlock = document.querySelectorAll('[data-readonly="true"]');
    fieldsToUnlock.forEach(field => {
        field.removeAttribute('readonly');
        field.removeAttribute('disabled');
    });
    
    abrirModal();
}

async function abrirModalEditar(codEmpleado) {
    const form = document.getElementById("employeeForm");
    if (!form) return;
    form.reset();
    form.dataset.modo = "edit";
    form.dataset.id = String(codEmpleado);
    document.getElementById("modal-title").textContent = "Editar Empleado";
    document.getElementById("btnSubmit").innerHTML = '<i class="fas fa-save"></i> Guardar';
    cargarSelects();
    setMaxFechaIngreso();

    // Aplicar readonly a los campos que no deben ser modificables
    const fieldsToLock = document.querySelectorAll('[data-readonly="true"]');
    fieldsToLock.forEach(field => {
        field.setAttribute('readonly', 'readonly');
        field.setAttribute('disabled', 'disabled');
    });

    let empleado = null;
    if (OFFLINE_MODE) {
        empleado = MOCK_EMPLEADOS.find(e => Number(e.codEmpleado) === Number(codEmpleado));
    } else {
        // En modo online aquí iría la petición para obtener empleado por id
        empleado = null;
    }

    if (empleado) {
        const setIf = (id, value) => { const el = document.getElementById(id); if (el) el.value = value ?? ""; };
        setIf('nomEmpleado', empleado.nomEmpleado);
        setIf('apeEmpleado', empleado.apeEmpleado);
        setIf('nroTel', empleado.nroTel);
        setIf('email', empleado.email);
        setIf('calle', empleado.calle);
        setIf('altura', empleado.altura);
        setIf('fechaIngreso', (empleado.fechaIngreso || '').toString().split('T')[0] || '');
        setIf('codTipoEmpleado', empleado.codTipoEmpleado ?? '');
        setIf('codTipoDocumento', empleado.codTipoDocumento ?? '');
        setIf('codSucursal', empleado.codSucursal ?? '');
    }

    abrirModal();
}

document.addEventListener("DOMContentLoaded", () => {
    cargarYRenderizarEmpleados();
    const btnAbrir = document.getElementById("btn-nueva-venta");
    const btnCerrar = document.getElementById("close-modal");
    const btnCancelar = document.getElementById("cancel-modal");
    if (btnAbrir) btnAbrir.addEventListener("click", abrirModalCrear);
    if (btnCerrar) btnCerrar.addEventListener("click", cerrarModal);
    if (btnCancelar) btnCancelar.addEventListener("click", cerrarModal);
    // Delegación para botones de la tabla (Editar / Eliminar)
    const tbody = document.getElementById('tabla-ventas-body');
    if (tbody) {
        tbody.addEventListener('click', async (e) => {
            const btn = e.target.closest('.btn-editar, .btn-eliminar');
            if (!btn) return;
            const id = btn.getAttribute('data-id');
            if (!id) return;
            if (btn.classList.contains('btn-editar')) {
                abrirModalEditar(Number(id));
            } else if (btn.classList.contains('btn-eliminar')) {
                // Mostrar modal de confirmación personalizado
                const confirmed = await showConfirmationModal(
                    '¿Eliminar empleado?',
                    'Esta acción no se puede deshacer. Se eliminará permanentemente el registro del empleado.',
                    'Eliminar',
                    'Cancelar'
                );
                if (!confirmed) return;
                
                // comportamiento simple de eliminación en modo offline
                if (OFFLINE_MODE) {
                    const idx = MOCK_EMPLEADOS.findIndex(x => Number(x.codEmpleado) === Number(id));
                    if (idx >= 0) {
                        MOCK_EMPLEADOS.splice(idx, 1);
                        cargarYRenderizarEmpleados();
                    }
                } else {
                    // en producción: llamar API de eliminación
                    // fetch(`https://api/.../Empleados/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } })...
                }
            }
        });
    }
});

// Confirm modal helpers
function openConfirmModal(message) {
    const modal = document.getElementById('modal-confirm');
    const msg = document.getElementById('confirm-message');
    if (!modal || !msg) return;
    msg.textContent = message;
    modal.style.display = 'flex';
    void modal.offsetWidth;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    // focus primary action
    const ok = document.getElementById('confirm-ok');
    if (ok) ok.focus();
}

function closeConfirmModal() {
    const modal = document.getElementById('modal-confirm');
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    setTimeout(() => { modal.style.display = 'none'; }, 160);
}

function showConfirm(message) {
    return new Promise((resolve) => {
        const modal = document.getElementById('modal-confirm');
        const btnOk = document.getElementById('confirm-ok');
        const btnCancel = document.getElementById('confirm-cancel');
        const btnClose = document.getElementById('confirm-close');
        if (!modal || !btnOk || !btnCancel) {
            resolve(window.confirm(message));
            return;
        }

        function cleanup() {
            btnOk.removeEventListener('click', onOk);
            btnCancel.removeEventListener('click', onCancel);
            if (btnClose) btnClose.removeEventListener('click', onCancel);
            document.removeEventListener('keydown', onKey);
            closeConfirmModal();
        }

        function onOk() { cleanup(); resolve(true); }
        function onCancel() { cleanup(); resolve(false); }
        function onKey(e) {
            if (e.key === 'Escape') { e.preventDefault(); onCancel(); }
            if (e.key === 'Enter') { e.preventDefault(); onOk(); }
        }

        btnOk.addEventListener('click', onOk);
        btnCancel.addEventListener('click', onCancel);
        if (btnClose) btnClose.addEventListener('click', onCancel);
        document.addEventListener('keydown', onKey);

        openConfirmModal(message);
    });
}
