document.addEventListener("DOMContentLoaded", init);

async function obtenerToken() {
    try {
        return document.cookie
            .split('; ')
            .find(row => row.startsWith('token='))
            .split('=')[1];
    } catch (error) {
        console.error("Cookie not found. User might not be logged in.");
        window.location.href = "../Home/home.html";
    }
}

async function init() {
    const token = await obtenerToken();
    const request = await fetch("https://pharm-api-production.up.railway.app/api/Empleados",
        {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        }
    )
    const data = await request.json();

    try {
        console.log("Empleado:", data);
        const table = document.getElementById("tablaEmpleados");

        data.forEach(empleado => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${empleado.nomEmpleado}</td>
                <td>${empleado.apeEmpleado}</td>
                <td>${empleado.nroTel}</td>
                <td>${empleado.calle + " " + empleado.altura}</td>
                <td>${empleado.tipoEmpleado}</td>
                <td>${empleado.nomSucursal}</td>
                <td>
                    <button onclick="editarEmpleado(${empleado.codEmpleado})" class="btn-editar">Editar</button>
                    <button onclick="eliminarEmpleado(${empleado.codEmpleado})" class="btn-eliminar">Eliminar</button>
                </td>
            `;
            table.appendChild(row);
        });

    } catch (error) {
        console.error("Error:", error);
    }

    document.getElementById("btnCrearEmpleado").addEventListener("click", crearEmpleado);
}

async function cargarSelects() {
    const token = await obtenerToken();
    // Lanzar las tres requests en paralelo para que una lenta no bloquee a las otras
    const headers = { headers: { "Authorization": `Bearer ${token}` } };

    const tiposEmpleadoFetch = fetch("https://pharm-api-production.up.railway.app/api/empleados/tipos-empleado", headers).then(r => r.json());
    const tiposDocumentoFetch = fetch("https://pharm-api-production.up.railway.app/api/empleados/tipos-documento", headers).then(r => r.json());
    const sucursalesFetch = fetch("https://pharm-api-production.up.railway.app/api/Sucursales", headers).then(r => r.json());

    const [tipoEmpleadoData, tipoDocumentoData, sucursalesData] = await Promise.all([
        tiposEmpleadoFetch,
        tiposDocumentoFetch,
        sucursalesFetch
    ]);

    // Rellenar los selects (si existen en el DOM)
    const tipoEmpleadoSelect = document.getElementById("codTipoEmpleado");
    if (tipoEmpleadoSelect && Array.isArray(tipoEmpleadoData)) {
        tipoEmpleadoSelect.innerHTML += tipoEmpleadoData.map(tipo =>
            `<option value="${tipo.codTipoEmpleado}">${tipo.tipo}</option>`
        ).join("");
    }

    const tipoDocumentoSelect = document.getElementById("codTipoDocumento");
    if (tipoDocumentoSelect && Array.isArray(tipoDocumentoData)) {
        tipoDocumentoSelect.innerHTML += tipoDocumentoData.map(tipo =>
            `<option value="${tipo.codTipoDocumento}">${tipo.tipo}</option>`
        ).join("");
    }

    const sucursalSelect = document.getElementById("codSucursal");
    if (sucursalSelect && Array.isArray(sucursalesData)) {
        sucursalSelect.innerHTML += sucursalesData.map(tipo =>
            `<option value="${tipo.codSucursal}">${tipo.nomSucursal}</option>`
        ).join("");
    }
}

function obtenerFormEmpleado(btnText) {
    return fetch(`../Employees/employeeForm.html`)
        .then(response => response.text())
        .then(html => {
            const modalContainer = document.getElementById("modal-container");
            modalContainer.innerHTML = `
			<div class="modal-overlay" style="
				position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
				background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 9999;">
				${html}
			</div>
        `;

            modalContainer.style.display = "block";

            // Cerrar modal al hacer click fuera de la card/modal (overlay)
            const overlay = modalContainer.querySelector(".modal-overlay");
            if (overlay) {
                overlay.addEventListener("click", function (e) {
                    // Solo cerrar si el click es directamente en el overlay, no en la card/login
                    if (e.target === overlay) {
                        modalContainer.innerHTML = "";
                        // Ocultar el contenedor del modal para evitar un contenedor vacío visible
                        modalContainer.style.display = "none";
                    }
                });
            }

            // Si el elemento ya está presente, cambiar texto y resolver inmediatamente
            if (modalContainer.querySelector("#btnSubmit")) {
                modalContainer.querySelector("#btnSubmit").innerText = btnText;
                // Devolver la promesa para que quien llama espere a que los selects terminen de cargarse
                return cargarSelects().then(() => modalContainer);

            }

            // Usar MutationObserver para esperar a que el form/btnSubmit sea insertado
            return new Promise((resolve, reject) => {
                const observer = new MutationObserver((mutations, obs) => {
                    const btn = modalContainer.querySelector("#btnSubmit");
                    if (btn) {
                        btn.innerText = btnText;
                        cargarSelects().then(() => {
                            obs.disconnect();
                            resolve(modalContainer);
                        });
                    }
                });
                observer.observe(modalContainer, { childList: true, subtree: true });

                // Timeout opcional para evitar espera infinita
                setTimeout(() => {
                    // Si no aparece en 8s, desconectar y rechazar
                    observer.disconnect();
                    reject(new Error("El formulario no se cargó en el modal."));
                }, 8000);
            });
        });
}


async function obtenerEmpleadoPorId(codEmpleado) {
    try {
        const token = await obtenerToken();
        const response = await fetch(`https://pharm-api-production.up.railway.app/api/Empleados/${codEmpleado}`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        )
        if (!response.ok) throw new Error("Error al obtener empleado");
        return await response.json();
    } catch (error) {
        console.error("Error:", error);
        return null;
    }
}

async function crearEmpleado() {
    try {
        const modal = await obtenerFormEmpleado("Crear Empleado");
        const formContainer = modal.querySelector(".employeeFormContainer");
        formContainer.hidden = false;
        document.getElementById("employeeForm").addEventListener("submit", async (e) => enviarDataEmpleado(e, "POST"));
    } catch (err) {
        console.error(err);
    }
}

async function editarEmpleado(id) {
    try {
        const modal = await obtenerFormEmpleado("Guardar Empleado");
        const formContainer = modal.querySelector(".employeeFormContainer");
        const empleado = await obtenerEmpleadoPorId(id);

        if (empleado) {
            // Rellenar los campos del formulario con los datos del empleado
            modal.querySelector("#nomEmpleado").value = empleado.nomEmpleado;
            modal.querySelector("#apeEmpleado").value = empleado.apeEmpleado;
            modal.querySelector("#nroTel").value = empleado.nroTel;
            modal.querySelector("#calle").value = empleado.calle;
            modal.querySelector("#email").value = empleado.email;
            modal.querySelector("#fechaIngreso").value = empleado.fechaIngreso.split('T')[0];
            modal.querySelector("#altura").value = empleado.altura;
            modal.querySelector("#codTipoEmpleado").value = empleado.codTipoEmpleado;
            modal.querySelector("#codTipoDocumento").value = empleado.codTipoDocumento;
            modal.querySelector("#codSucursal").value = empleado.codSucursal;
        }
        formContainer.hidden = false;

        document.getElementById("employeeForm").addEventListener("submit", async (e) => enviarDataEmpleado(e, "PUT", id));
    } catch (err) {
        console.error(err);
    }
}

async function eliminarEmpleado(codEmpleado) {
    try {
        const token = await obtenerToken();

        const response = await fetch(`https://pharm-api-production.up.railway.app/api/Empleados/${codEmpleado}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        })
        if (response.ok) {
            alert("Se elimino el empleado correctamente.");
            window.location.reload();
        }
    } catch (error) {
        console.error("Error: ", error);
    }
}

async function enviarDataEmpleado(e, method, codEmpleado = null) {
    e.preventDefault();

    try {
        let url;
        if (method == "PUT") {
            url = `https://pharm-api-production.up.railway.app/api/Empleados/${codEmpleado}`;
        } else if (method == "POST") {
            url = `https://pharm-api-production.up.railway.app/api/Empleados`;
        } else {
            throw new Error("Método HTTP no soportado");
        }

        const token = await obtenerToken();
        const modal = document.getElementById("modal-container");
        const response = await fetch(url, {
            method: method,
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                nomEmpleado: modal.querySelector("#nomEmpleado").value,
                apeEmpleado: modal.querySelector("#apeEmpleado").value,
                nroTel: modal.querySelector("#nroTel").value,
                calle: modal.querySelector("#calle").value,
                altura: modal.querySelector("#altura").value,
                email: modal.querySelector("#email").value,
                fechaIngreso: modal.querySelector("#fechaIngreso").value,
                codTipoEmpleado: modal.querySelector("#codTipoEmpleado").value,
                codTipoDocumento: modal.querySelector("#codTipoDocumento").value,
                codSucursal: modal.querySelector("#codSucursal").value
            })
        });
        if (response.ok) {
            alert(`Empleado ${method === "POST" ? "creado" : "actualizado"} correctamente.`);
            window.location.reload();
        } else if (response.status == 400) {
            const errorData = await response.text();
            alert(`Error: ${errorData || "Datos inválidos."}`);
        } else {
            throw new Error("Error en la solicitud: " + await response.text());
        }
    } catch (error) {
        console.error("Error en la solicitud:", error);
    }
}