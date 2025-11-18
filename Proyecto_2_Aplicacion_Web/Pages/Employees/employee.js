// Temporarily disabled for local front-end work.
// Archivo activado: lógica para controlar modal y renderizado de empleados.
// merge.js - Lógica unificada para employee.html
// Combina lo mejor de employees.js y employee-ui.js

const OFFLINE_MODE = false;
const API_BASE_URL = "https://pharm-api-production.up.railway.app/api";

// Obtener token de autenticación
function getToken() {
    const tokenRow = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="));
    return tokenRow ? tokenRow.split("=")[1] : null;
}

const MOCK_EMPLEADOS = [
    { codEmpleado: 1, nomEmpleado: "Juan", apeEmpleado: "Pérez", nroTel: "123456789", calle: "Av. Siempre Viva", altura: "742", tipoEmpleado: "Cajero", nomSucursal: "Sucursal Centro", codTipoEmpleado: 2, codTipoDocumento: 1, codSucursal: 1, email: "juan.perez@example.com", fechaIngreso: "2024-10-01T00:00:00" },
    { codEmpleado: 2, nomEmpleado: "Ana", apeEmpleado: "García", nroTel: "987654321", calle: "Calle Falsa", altura: "123", tipoEmpleado: "Administrador", nomSucursal: "Sucursal Norte", codTipoEmpleado: 1, codTipoDocumento: 2, codSucursal: 2, email: "ana.garcia@example.com", fechaIngreso: "2024-09-15T00:00:00" }
];
const MOCK_TIPOS_EMPLEADO = [ 
    { codTipoEmpleado: 1, tipo: "Farmacéutico" }, 
    { codTipoEmpleado: 2, tipo: "Técnico en Farmacia" },
    { codTipoEmpleado: 3, tipo: "Administrativo" },
    { codTipoEmpleado: 4, tipo: "Gerente" },
    { codTipoEmpleado: 5, tipo: "Cajero" },
    { codTipoEmpleado: 6, tipo: "Repositor" }
];
const MOCK_TIPOS_DOCUMENTO = [ 
    { codTipoDocumento: 1, tipo: "DNI" }, 
    { codTipoDocumento: 2, tipo: "Pasaporte" }, 
    { codTipoDocumento: 3, tipo: "CUIT" },
    { codTipoDocumento: 4, tipo: "LC" },
    { codTipoDocumento: 5, tipo: "LE" }
];
const MOCK_SUCURSALES = [ { codSucursal: 1, nomSucursal: "Sucursal Centro" }, { codSucursal: 2, nomSucursal: "Sucursal Norte" } ];

// Variable global para almacenar copia de empleados
let empleadosCopia = [];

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

function renderizarEmpleados(empleados) {
    const tbody = document.getElementById("tabla-ventas-body");
    tbody.innerHTML = "";
    
    if (!empleados || empleados.length === 0) {
        tbody.innerHTML = "<tr><td colspan='6' style='text-align: center; padding: 20px; color: #a0aec0;'>No hay empleados registrados</td></tr>";
        return;
    }
    
    empleados.forEach((empleado) => {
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
          <td data-label="Cod Empleado">${empleado.codEmpleado}</td>
          <td data-label="Empleado">${nombreCompleto}</td>
          <td data-label="Sucursal" title="${empleado.nomSucursal ?? ""}">${empleado.nomSucursal ?? ""}</td>
          <td data-label="Fecha Ingreso">${fechaIngreso}</td>
          <td data-label="Puesto">${empleado.tipoEmpleado ?? ""}</td>
          <td data-label="Acciones">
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
    console.log("Función abrirModal llamada");
    const modal = document.getElementById("modal-empleado");
    console.log("Modal encontrado:", modal);
    if (!modal) return;
    // Mover temporalmente el overlay al <body> para evitar problemas con
    // contenedores transformados/overflow que puedan recortar el fixed.
    if (modal.parentElement !== document.body) {
        // almacenar referencias para devolverlo luego
        modal._origParent = modal.parentElement;
        modal._nextSibling = modal.nextSibling;
        document.body.appendChild(modal);
        console.log("Modal movido al body");
    }

    // IMPORTANTE: Remover display none inline antes de agregar clase
    modal.style.display = "";
    modal.style.removeProperty("display");
    void modal.offsetWidth;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    console.log("Modal abierto con clase is-open");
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
        try {
            const token = getToken();
            if (!token) {
                console.error("No hay token de autenticación");
                alert("Sesión expirada. Por favor, inicie sesión nuevamente.");
                return;
            }
            
            const response = await fetch(`${API_BASE_URL}/Empleados`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                }
            });
            
            if (!response.ok) {
                throw new Error(`Error en la API: ${response.status}`);
            }
            
            data = await response.json();
        } catch (error) {
            console.error("Error al cargar empleados:", error);
            alert("Error al cargar la lista de empleados");
            data = [];
        }
    }
    
    // Guardar copia para filtros
    empleadosCopia = data;
    
    // Usar función común para renderizar
    renderizarEmpleados(data);
}

async function cargarSelects() {
    let tipoEmpleadoData, tipoDocumentoData, sucursalesData;
    if (OFFLINE_MODE) {
        tipoEmpleadoData = MOCK_TIPOS_EMPLEADO;
        tipoDocumentoData = MOCK_TIPOS_DOCUMENTO;
        sucursalesData = MOCK_SUCURSALES;
    } else {
        try {
            const token = getToken();
            if (!token) {
                console.error("No hay token de autenticación");
                tipoEmpleadoData = MOCK_TIPOS_EMPLEADO;
                tipoDocumentoData = MOCK_TIPOS_DOCUMENTO;
                sucursalesData = [];
            } else {
                // Cargar sucursales desde la API
                const sucursalesResponse = await fetch(`${API_BASE_URL}/Empleados/mis-sucursales`, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    }
                });
                
                if (sucursalesResponse.ok) {
                    sucursalesData = await sucursalesResponse.json();
                } else {
                    sucursalesData = MOCK_SUCURSALES;
                }
                
                // Cargar tipos de documento desde la API
                const tiposDocumentoResponse = await fetch(`${API_BASE_URL}/Empleados/tipos-documento`, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    }
                });
                
                if (tiposDocumentoResponse.ok) {
                    tipoDocumentoData = await tiposDocumentoResponse.json();
                } else {
                    console.error("Error al cargar tipos de documento");
                    tipoDocumentoData = MOCK_TIPOS_DOCUMENTO;
                }
                
                // Cargar tipos de empleado desde la API
                const tiposEmpleadoResponse = await fetch(`${API_BASE_URL}/Empleados/tipos-empleado`, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    }
                });
                
                if (tiposEmpleadoResponse.ok) {
                    tipoEmpleadoData = await tiposEmpleadoResponse.json();
                } else {
                    console.error("Error al cargar tipos de empleado");
                    tipoEmpleadoData = MOCK_TIPOS_EMPLEADO;
                }
            }
        } catch (error) {
            console.error("Error al cargar selects:", error);
            tipoEmpleadoData = MOCK_TIPOS_EMPLEADO;
            tipoDocumentoData = MOCK_TIPOS_DOCUMENTO;
            sucursalesData = MOCK_SUCURSALES;
        }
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
    
    // Abrir modal primero
    abrirModal();
    
    // Mostrar spinner de carga
    const modal = document.getElementById("modal-empleado");
    const modalBody = modal ? modal.querySelector(".modal-body") : null;
    if (modalBody) {
        modalBody.classList.add("loading");
    }
    
    try {
        form.reset();
        form.dataset.modo = "edit";
        form.dataset.id = String(codEmpleado);
        document.getElementById("modal-title").textContent = "Editar Empleado";
        document.getElementById("btnSubmit").innerHTML = '<i class="fas fa-save"></i> Guardar';
        await cargarSelects();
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
            const token = getToken();
            if (!token) {
                alert("Sesión expirada. Por favor, inicie sesión nuevamente.");
                return;
            }
            
            const response = await fetch(`${API_BASE_URL}/Empleados/${codEmpleado}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                }
            });
            
            if (!response.ok) {
                throw new Error(`Error en la API: ${response.status}`);
            }
            
            empleado = await response.json();
        }

        if (empleado) {
            const setIf = (id, value) => { 
                const el = document.getElementById(id); 
                if (el) {
                    el.value = value ?? ""; 
                    // Si es un select y tiene disabled, quitarlo temporalmente para setear el valor
                    if (el.tagName === 'SELECT' && el.hasAttribute('disabled')) {
                        el.removeAttribute('disabled');
                        el.value = value ?? "";
                        el.setAttribute('disabled', 'disabled');
                    }
                }
            };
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
    } catch (error) {
        console.error("Error al cargar empleado:", error);
        alert("Error al cargar los datos del empleado");
    } finally {
        // Quitar spinner de carga
        if (modalBody) {
            modalBody.classList.remove("loading");
        }
    }
}

document.addEventListener("DOMContentLoaded", async () => {
    console.log("DOM Loaded - Inicializando eventos");
    await cargarSelects();
    cargarYRenderizarEmpleados();
    const btnAbrir = document.getElementById("btn-nueva-venta");
    const btnCerrar = document.getElementById("close-modal");
    const btnCancelar = document.getElementById("cancel-modal");
    console.log("Botón abrir encontrado:", btnAbrir);
    if (btnAbrir) {
        // Usar tanto click como touchend para mobile
        const handleClick = (e) => {
            console.log("Click/Touch en botón registrar empleado", e.type);
            e.preventDefault();
            e.stopPropagation();
            abrirModalCrear();
        };
        btnAbrir.addEventListener("click", handleClick);
        btnAbrir.addEventListener("touchend", handleClick, { passive: false });
    }
    if (btnCerrar) btnCerrar.addEventListener("click", cerrarModal);
    if (btnCancelar) btnCancelar.addEventListener("click", cerrarModal);
    // Delegación para botones de la tabla (Editar / Eliminar)
    const tbody = document.getElementById('tabla-ventas-body');
    console.log("Tbody encontrado:", tbody);
    if (tbody) {
        tbody.addEventListener('click', async (e) => {
            console.log("Click en tbody, target:", e.target);
            const btn = e.target.closest('.btn-editar, .btn-eliminar');
            console.log("Botón encontrado:", btn);
            if (!btn) return;
            const id = btn.getAttribute('data-id');
            if (!id) return;
            if (btn.classList.contains('btn-editar')) {
                console.log("Abriendo modal editar para ID:", id);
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
                
                // Eliminar empleado
                if (OFFLINE_MODE) {
                    const idx = MOCK_EMPLEADOS.findIndex(x => Number(x.codEmpleado) === Number(id));
                    if (idx >= 0) {
                        MOCK_EMPLEADOS.splice(idx, 1);
                        cargarYRenderizarEmpleados();
                    }
                } else {
                    try {
                        const token = getToken();
                        if (!token) {
                            alert("Sesión expirada. Por favor, inicie sesión nuevamente.");
                            return;
                        }
                        
                        const response = await fetch(`${API_BASE_URL}/Empleados/${id}`, {
                            method: "DELETE",
                            headers: {
                                "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            }
                        });
                        
                        if (!response.ok) {
                            throw new Error(`Error en la API: ${response.status}`);
                        }
                        
                        alert("Empleado eliminado exitosamente");
                        cargarYRenderizarEmpleados();
                    } catch (error) {
                        console.error("Error al eliminar empleado:", error);
                        alert("Error al eliminar el empleado. Puede que haya un problema en el servidor.");
                    }
                }
            }
        });
    }
});

// Handler del formulario
document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("employeeForm");
    if (form) {
        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            
            const modo = form.dataset.modo;
            const codEmpleado = form.dataset.id;
            
            // Recopilar datos del formulario según formato de la API
            let formData;
            
            if (modo === "edit") {
                // En modo edición, enviar todos los campos (aunque algunos no se modifiquen)
                formData = {
                    codEmpleado: parseInt(codEmpleado),
                    nomEmpleado: document.getElementById("nomEmpleado").value.trim(),
                    apeEmpleado: document.getElementById("apeEmpleado").value.trim(),
                    nroTel: document.getElementById("nroTel").value.trim(),
                    calle: document.getElementById("calle").value.trim(),
                    altura: parseInt(document.getElementById("altura").value),
                    email: document.getElementById("email").value.trim(),
                    fechaIngreso: document.getElementById("fechaIngreso").value,
                    codTipoEmpleado: parseInt(document.getElementById("codTipoEmpleado").value),
                    codSucursal: parseInt(document.getElementById("codSucursal").value)
                };
                
                // Obtener codTipoDocumento aunque esté disabled
                const codTipoDocSelect = document.getElementById("codTipoDocumento");
                if (codTipoDocSelect) {
                    const wasDisabled = codTipoDocSelect.hasAttribute('disabled');
                    if (wasDisabled) codTipoDocSelect.removeAttribute('disabled');
                    formData.codTipoDocumento = parseInt(codTipoDocSelect.value);
                    if (wasDisabled) codTipoDocSelect.setAttribute('disabled', 'disabled');
                }
            } else {
                // En modo creación, enviar todos los campos
                formData = {
                    nomEmpleado: document.getElementById("nomEmpleado").value.trim(),
                    apeEmpleado: document.getElementById("apeEmpleado").value.trim(),
                    nroTel: document.getElementById("nroTel").value.trim(),
                    calle: document.getElementById("calle").value.trim(),
                    altura: parseInt(document.getElementById("altura").value),
                    email: document.getElementById("email").value.trim(),
                    fechaIngreso: document.getElementById("fechaIngreso").value,
                    codTipoEmpleado: parseInt(document.getElementById("codTipoEmpleado").value),
                    codTipoDocumento: parseInt(document.getElementById("codTipoDocumento").value),
                    codSucursal: parseInt(document.getElementById("codSucursal").value)
                };
            }
            
            console.log("=== DATOS A ENVIAR ===");
            console.log("Modo:", modo);
            console.log("FormData:", JSON.stringify(formData, null, 2));
            
            // Validaciones básicas
            if (!formData.email) {
                alert("Por favor complete todos los campos obligatorios");
                return;
            }
            
            // Validación adicional para modo creación
            if (modo === "create" && (!formData.nomEmpleado || !formData.apeEmpleado)) {
                alert("Por favor complete todos los campos obligatorios");
                return;
            }
            
            if (OFFLINE_MODE) {
                // Modo offline (mock)
                if (modo === "create") {
                    const newId = Math.max(...MOCK_EMPLEADOS.map(e => e.codEmpleado), 0) + 1;
                    formData.codEmpleado = newId;
                    MOCK_EMPLEADOS.push(formData);
                } else if (modo === "edit") {
                    const idx = MOCK_EMPLEADOS.findIndex(e => e.codEmpleado === parseInt(codEmpleado));
                    if (idx >= 0) {
                        MOCK_EMPLEADOS[idx] = { ...MOCK_EMPLEADOS[idx], ...formData };
                    }
                }
                cerrarModal();
                cargarYRenderizarEmpleados();
            } else {
                // Modo online (API)
                try {
                    const token = getToken();
                    if (!token) {
                        alert("Sesión expirada. Por favor, inicie sesión nuevamente.");
                        return;
                    }
                    
                    let url, method;
                    if (modo === "create") {
                        url = `${API_BASE_URL}/Empleados`;
                        method = "POST";
                    } else if (modo === "edit") {
                        url = `${API_BASE_URL}/Empleados/${codEmpleado}`;
                        method = "PUT";
                    }
                    
                    console.log("🌐 ENVIANDO REQUEST A LA API:");
                    console.log("URL:", url);
                    console.log("Método:", method);
                    console.log("Body:", JSON.stringify(formData, null, 2));
                    
                    const response = await fetch(url, {
                        method: method,
                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": `Bearer ${token}`
                        },
                        body: JSON.stringify(formData)
                    });
                    
                    console.log("=== RESPUESTA DE LA API ===");
                    console.log("Status:", response.status);
                    console.log("OK:", response.ok);
                    
                    if (!response.ok) {
                        const errorText = await response.text();
                        console.error("Error de la API:", errorText);
                        throw new Error(`Error en la API: ${response.status} - ${errorText}`);
                    }
                    
                    const result = await response.json();
                    console.log("Respuesta exitosa:", result);
                    
                    alert(modo === "create" ? "Empleado creado exitosamente" : "Empleado actualizado exitosamente");
                    cerrarModal();
                    cargarYRenderizarEmpleados();
                } catch (error) {
                    console.error("Error al guardar empleado:", error);
                    alert("Error al guardar el empleado. Verifique los datos e intente nuevamente.");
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

// ========================================
// FUNCIONES DE FILTRADO
// ========================================

async function abrirModalFiltros() {
    // Solo cargar selects si están vacíos (primera vez)
    const sucursalSelect = document.getElementById("filtro-sucursal");
    if (!sucursalSelect || sucursalSelect.children.length <= 1) {
        await cargarFiltrosSelects();
    }
    
    // Contar filtros activos al abrir (mantener valores)
    contarFiltrosActivos();
    document.getElementById("modal-filtros").classList.add("is-open");
}

function cerrarModalFiltros() {
    document.getElementById("modal-filtros").classList.remove("is-open");
}

async function cargarFiltrosSelects() {
    let sucursalesData = [];
    let tiposEmpleadoData = [];
    
    if (OFFLINE_MODE) {
        sucursalesData = MOCK_SUCURSALES;
        tiposEmpleadoData = MOCK_TIPOS_EMPLEADO;
    } else {
        try {
            const token = getToken();
            if (token) {
                // Cargar sucursales
                const sucursalesResponse = await fetch(`${API_BASE_URL}/Empleados/mis-sucursales`, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    }
                });
                
                if (sucursalesResponse.ok) {
                    sucursalesData = await sucursalesResponse.json();
                }
                
                // Cargar tipos de empleado desde la API
                const tiposEmpleadoResponse = await fetch(`${API_BASE_URL}/Empleados/tipos-empleado`, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    }
                });
                
                if (tiposEmpleadoResponse.ok) {
                    tiposEmpleadoData = await tiposEmpleadoResponse.json();
                } else {
                    tiposEmpleadoData = MOCK_TIPOS_EMPLEADO;
                }
            }
        } catch (error) {
            console.error("Error al cargar filtros:", error);
            sucursalesData = MOCK_SUCURSALES;
            tiposEmpleadoData = MOCK_TIPOS_EMPLEADO;
        }
    }
    
    // Llenar select de sucursales (conservar valor actual)
    const sucursalSelect = document.getElementById("filtro-sucursal");
    if (sucursalSelect) {
        const valorActual = sucursalSelect.value;
        sucursalSelect.innerHTML = '<option value="">Todas las sucursales</option>';
        sucursalesData.forEach(s => {
            sucursalSelect.innerHTML += `<option value="${s.codSucursal}">${s.nomSucursal}</option>`;
        });
        sucursalSelect.value = valorActual; // Restaurar valor
    }
    
    // Llenar select de puestos (conservar valor actual)
    const puestoSelect = document.getElementById("filtro-puesto");
    if (puestoSelect) {
        const valorActual = puestoSelect.value;
        puestoSelect.innerHTML = '<option value="">Todos los puestos</option>';
        tiposEmpleadoData.forEach(t => {
            puestoSelect.innerHTML += `<option value="${t.codTipoEmpleado}">${t.tipo}</option>`;
        });
        puestoSelect.value = valorActual; // Restaurar valor
    }
}

function contarFiltrosActivos() {
    let count = 0;
    if (document.getElementById("filtro-sucursal").value) count++;
    if (document.getElementById("filtro-puesto").value) count++;
    if (document.getElementById("filtro-nombre").value) count++;
    
    const contador = document.getElementById("filtros-activos-count");
    const countSpan = document.getElementById("count-activos");
    
    if (count > 0) {
        countSpan.textContent = count;
        contador.style.display = "inline";
    } else {
        contador.style.display = "none";
    }
}

function filtrarEmpleados() {
    const filtroSucursal = document.getElementById("filtro-sucursal").value;
    const filtroPuesto = document.getElementById("filtro-puesto").value;
    const filtroNombre = document.getElementById("filtro-nombre").value.toLowerCase().trim();
    
    const empleadosFiltrados = empleadosCopia.filter((empleado) => {
        // Filtro por sucursal
        if (filtroSucursal && empleado.codSucursal.toString() !== filtroSucursal) {
            return false;
        }
        
        // Filtro por puesto
        if (filtroPuesto && empleado.codTipoEmpleado.toString() !== filtroPuesto) {
            return false;
        }
        
        // Filtro por nombre o apellido
        if (filtroNombre) {
            const nombreCompleto = `${empleado.nomEmpleado || ''} ${empleado.apeEmpleado || ''}`.toLowerCase();
            if (!nombreCompleto.includes(filtroNombre)) {
                return false;
            }
        }
        
        return true;
    });
    
    // Renderizar tabla filtrada usando función común
    renderizarEmpleados(empleadosFiltrados);
    
    // Si no hay resultados, mostrar mensaje específico
    if (empleadosFiltrados.length === 0) {
        const tbody = document.getElementById("tabla-ventas-body");
        tbody.innerHTML = "<tr><td colspan='6' style='text-align: center; padding: 20px; color: #a0aec0;'>No se encontraron empleados que coincidan con los filtros</td></tr>";
    }
    
    contarFiltrosActivos();
    cerrarModalFiltros();
}

function limpiarFiltros() {
    document.getElementById("filtro-sucursal").value = "";
    document.getElementById("filtro-puesto").value = "";
    document.getElementById("filtro-nombre").value = "";
    contarFiltrosActivos();
    cargarYRenderizarEmpleados();
}

// Event listeners para filtros
document.addEventListener("DOMContentLoaded", () => {
    const btnFiltros = document.getElementById("btn-filtros");
    const btnAplicarFiltros = document.getElementById("aplicar-filtros");
    const btnLimpiarFiltros = document.getElementById("limpiar-filtros");
    const btnCerrarFiltros = document.getElementById("close-filtros");
    
    if (btnFiltros) btnFiltros.addEventListener("click", abrirModalFiltros);
    if (btnAplicarFiltros) btnAplicarFiltros.addEventListener("click", filtrarEmpleados);
    if (btnLimpiarFiltros) btnLimpiarFiltros.addEventListener("click", limpiarFiltros);
    if (btnCerrarFiltros) btnCerrarFiltros.addEventListener("click", cerrarModalFiltros);
    
    // Cerrar modal al hacer clic fuera
    const modalFiltros = document.getElementById("modal-filtros");
    if (modalFiltros) {
        modalFiltros.addEventListener("click", (e) => {
            if (e.target === modalFiltros) cerrarModalFiltros();
        });
    }
});
