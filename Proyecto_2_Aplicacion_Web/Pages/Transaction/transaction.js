function getToken() {
  const tokenRow = document.cookie
    .split("; ")
    .find((row) => row.startsWith("token="));
  return tokenRow ? tokenRow.split("=")[1] : null;
}
window.document.addEventListener("DOMContentLoaded", async () => {
  // modal referencias
  const detalleCont = document.getElementById("modal-detalles");
  const bodyDetalle = document.getElementById("details-table-body");

  try {
    const respuesta = await fetch(
      "https://pharm-api-production.up.railway.app/api/Facturas/mis-facturas",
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

    const tb = document.getElementById("tabla-ventas-body");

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
        <td>${factura.codFacturaVenta}</td>
        <td>${factura.nombreCliente}</td>
        <td>${factura.nombreSucursal}</td>
        <td>${factura.nombreEmpleado}</td>
        <td>${fechaFormato}</td>
        <td>${factura.metodoPago}</td>
        <td><strong> ${new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS'
}).format(factura.total)}</strong></td>
        <td>
          <div class="action-buttons">
            <button class="button button-info btn-detalles" 
              data-id="${factura.codFacturaVenta}"
              title="Ver Detalles">
              <i class="fas fa-eye"></i>
            </button>

            <button class="button button-warning btn-editar" 
              data-id="${factura.codFacturaVenta}" 
              title="Editar">
              <i class="fas fa-edit"></i>
            </button>

            <button class="button button-danger btn-eliminar" 
              data-id="${factura.codFacturaVenta}"
              title="Eliminar">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </td>
      `;
      tb.appendChild(tr);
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
          <td> ${new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS'
}).format(d.precioUnitario)}</td>
          <td>${d.cantidad ?? "—"}</td>
          <td> ${new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS'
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

      // Abrir modal
      modal.classList.add("is-open");

      // Cargar datos de los combobox ANTES de asignar valores
      await cargarDatosFormulario();

      // Ahora sí, cargar datos en el formulario modal
      document.getElementById("codEmpleado").value = String(
        facturaSeleccionada.codEmpleado || ""
      );
      document.getElementById("formaPago").value = String(
        facturaSeleccionada.codFormaPago || ""
      );
      document.getElementById("codCliente").value = String(
        facturaSeleccionada.codCliente || ""
      );
      document.getElementById("codSucursal").value = String(
        facturaSeleccionada.codSucursal || ""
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
          if (detalle.tipoDetalle === "Medicamento" || detalle.codMedicamento) {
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
              descripcion: descripcionFinal,
              cantidad: cant,
              codCobertura: detalle.codCobertura || null,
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
      document.getElementById("detallesAgregados").innerHTML = detalles.length;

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

      // Limpiar el contenedor dinámico
      document.getElementById("contenedorDinamico").innerHTML = "";

      // Abrir modal
      modal.classList.add("is-open");
      console.log("Factura cargada para editar:", facturaSeleccionada);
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
// Función para cargar empleados según la sucursal seleccionada
async function cargarEmpleadosPorSucursal(codSucursal) {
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
    const respuesta = await fetch(
      `https://pharm-api-production.up.railway.app/api/Empleados/Sucursal/${codSucursal}`,
      {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      }
    );

    if (!respuesta.ok) {
      throw new Error(`Error al obtener empleados: ${respuesta.status}`);
    }

    const empleadosData = await respuesta.json();
    console.log("Empleados de la sucursal:", empleadosData);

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
  } catch (error) {
    console.error("Error al cargar empleados por sucursal:", error);
    alert("Error al cargar los empleados de la sucursal");
  }
}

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

  // Guardar la opción por defecto
  const defaultOption = select.options[0];

  // Limpiar todas las opciones excepto la primera
  while (select.options.length > 1) {
    select.remove(1);
  }

  // Asegurar que la opción por defecto esté presente
  if (!defaultOption) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = textoDefault;
    option.selected = true;
    option.hidden = true;
    option.disabled = true;
    select.appendChild(option);
  }

  // Agregar opciones del array
  if (Array.isArray(datos)) {
    datos.forEach((item) => {
      const option = document.createElement("option");
      option.value = item[valorProp];
      option.textContent = item[textoProp];
      select.appendChild(option);
    });
  }
}

// Función para cargar datos de los combobox
async function cargarDatosFormulario() {
  try {
    ///Data para Select de sucursales
    const sucursales = await fetch(
      "https://pharm-api-production.up.railway.app/api/Empleados/mis-sucursales",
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
      "https://pharm-api-production.up.railway.app/api/Empleados",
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
      "https://pharm-api-production.up.railway.app/api/facturas/formas-pago",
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
      "https://pharm-api-production.up.railway.app/api/cliente",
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
    console.log("Abriendo modal de nueva venta...");

    // Limpiar datos previos
    detalles = [];
    detallesArticulos = [];
    detallesMedicamentos = [];
    formulario.reset();
    formularioDetalle.reset();
    document.getElementById("contenedorDinamico").innerHTML = "";
    document.getElementById("detallesAgregados").innerHTML = "0";
    actualizarListaDetalles();

    // Habilitar campos para nueva venta
    document.getElementById("codEmpleado").disabled = false;
    document.getElementById("formaPago").disabled = false;
    document.getElementById("codCliente").disabled = false;
    document.getElementById("codSucursal").disabled = false;
    document.getElementById("tipo").disabled = false;

    modal.classList.add("is-open");

    // Cargar datos de los combobox
    await cargarDatosFormulario();

    // Agregar event listener al select de sucursal para cargar empleados dinámicamente
    const selectSucursal = document.getElementById("codSucursal");
    if (selectSucursal) {
      selectSucursal.addEventListener("change", (e) => {
        const codSucursal = e.target.value;
        cargarEmpleadosPorSucursal(codSucursal);
      });
    }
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
      `https://pharm-api-production.up.railway.app/api/facturas/${idFactura}`,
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
seleccion.addEventListener("change", async () => {
  if (seleccion.value === "Articulo") {
    contenedorDinamico.innerHTML = `
                        <label for="">Articulo</label>
                        <select name="codArticulo" id="codArticulo"><option id="prueba" value="" selected hidden disabled>Elija un Articulo...</option></select>
                        <label for="">Cantidad</label>
                        <input type="number" name="" id="cantidadArticulo" placeholder="Ingrese cantidad">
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
        `https://pharm-api-production.up.railway.app/api/articulos/sucursal/${sucursalId}`,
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
      articulosData.forEach((a) => {
        const opcion = document.createElement("option");
        opcion.value = a.codArticulo;
        opcion.textContent = a.descripcion;
        selectArticulos.append(opcion);
      });
    } catch (error) {
      console.error(
        "error al obtener datos para el select de Articulos",
        error
      );
    }
  } else {
    contenedorDinamico.innerHTML = `
                      <label for="">Descripcion</label>
                      <select name="codMedicamento" id="codMedicamento"><option value="" selected hidden disabled>Elija un Medicamento...</option></select>
                      <label for="">Cantidad</label>
                      <input type="number" name="" id="cantidadMedicamento" placeholder="Ingrese cantidad" required>
                      <label for="">Cobertura</label>
                      <select name="codCobertura" id="codCobertura"><option value="" selected hidden disabled>Elija un Cobertura...</option></select>
                      <label for="">Requiere Receta</label>
                      <input type="checkbox" name="" id="checkbox" style="transform:scale(1.4)">`;
    //popular los select de contenedor dinamico
    try {
      const medicamentos = await fetch(
        "https://pharm-api-production.up.railway.app/api/medicamentos",
        {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        }
      );
      const medicamentosData = await medicamentos.json();
      console.log("medicamentos: ", medicamentosData);

      // Almacenar medicamentos disponibles globalmente
      medicamentosDisponibles = medicamentosData;

      const selectMedicamentos = document.getElementById("codMedicamento");
      selectMedicamentos.innerHTML =
        '<option value="" selected hidden disabled>Elija un Medicamento...</option>';
      medicamentosData.forEach((m) => {
        const opcion = document.createElement("option");
        opcion.value = m.codMedicamento;
        opcion.textContent = m.descripcion;
        selectMedicamentos.append(opcion);
      });

      //popular el select de cobertura
      const codCliente = document.getElementById("codCliente").value;

      // Validar que cliente está seleccionado
      if (!codCliente) {
        console.warn("Selecciona un cliente primero para cargar coberturas");
        return;
      }

      const cobertura = await fetch(
        `https://pharm-api-production.up.railway.app/api/coberturas/cliente/${codCliente}`,
        {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        }
      );

      // Validar que la petición fue exitosa
      if (!cobertura.ok) {
        console.error(`Error al obtener coberturas: ${cobertura.status}`);
        return;
      }

      const coberturaData = await cobertura.json();

      // Validar que coberturaData es un array
      if (!Array.isArray(coberturaData)) {
        console.warn(
          "Las coberturas no tienen formato esperado",
          coberturaData
        );
        return;
      }

      const selectCoberturas = document.getElementById("codCobertura");
      if (!selectCoberturas) {
        console.error("No se encontró el elemento codCobertura");
        return;
      }

      selectCoberturas.innerHTML =
        '<option value="" selected hidden disabled>Elija una Cobertura...</option>';
      coberturaData.forEach((c) => {
        const opcion = document.createElement("option");
        opcion.value = c.codCobertura || c.codCorbertura; // Soportar ambos nombres
        opcion.textContent = c.nomCobertura || c.nombre || "Cobertura"; // Mostrar nombre correcto
        selectCoberturas.append(opcion);
      });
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
    return;
  }

  detallesList.innerHTML = detalles
    .map((detalle, index) => {
      let tipo = "";
      let descripcion = detalle.descripcion || "Producto sin nombre";
      let cantidad = detalle.cantidad || 0;
      let precioUnitario = detalle.precioUnitario || 0;
      let subtotal = detalle.subtotal || cantidad * precioUnitario;

      if (detalle.codMedicamento) {
        tipo = "Medicamento";
      } else if (detalle.codArticulo) {
        tipo = "Artículo";
      }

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
              <div class="cantidad-control">
                <button type="button" class="btn-cantidad" data-index="${index}" data-accion="restar" title="Reducir cantidad">−</button>
                <span class="cantidad-valor">${cantidad}</span>
                <button type="button" class="btn-cantidad" data-index="${index}" data-accion="sumar" title="Aumentar cantidad">+</button>
              </div>
            </div>
            <div class="detalle-row">
              <span class="label">Precio Unitario:</span>
              <span class="value">$ ${parseFloat(precioUnitario).toFixed(
                2
              )}</span>
            </div>
            <div class="detalle-row subtotal-row">
              <span class="label">Subtotal:</span>
              <span class="value subtotal-value">$ ${parseFloat(
                subtotal
              ).toFixed(2)}</span>
            </div>
          </div>
        </div>
        <div class="detalle-actions">
          <button type="button" class="btn-editar-detalle" data-index="${index}" title="Editar detalle">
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

  // Agregar listeners para cambiar cantidad con botones +/-
  document.querySelectorAll(".btn-cantidad").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const index = parseInt(btn.dataset.index);
      const accion = btn.dataset.accion;

      if (accion === "sumar") {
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

  // Agregar listeners para editar detalles
  document.querySelectorAll(".btn-editar-detalle").forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      e.preventDefault();
      const index = parseInt(btn.dataset.index);
      const detalle = detalles[index];

      // Marcar que estamos en modo edición
      detallesList.dataset.editandoIndex = index;

      // Habilitar el combobox de tipo
      const tipoSelect = document.getElementById("tipo");
      if (tipoSelect) {
        tipoSelect.disabled = false;
      }

      // Cambiar texto del botón
      const btnAgregar = document.getElementById("agregarDetalle");
      if (btnAgregar) {
        btnAgregar.innerHTML =
          '<i class="fas fa-refresh"></i> Actualizar Detalle';
        btnAgregar.classList.add("editing-mode");
      }

      // Determinar si es medicamento o artículo
      if (detalle.codMedicamento) {
        document.getElementById("tipo").value = "Medicamento";
        // Trigger cambio para mostrar formulario medicamento
        document.getElementById("tipo").dispatchEvent(new Event("change"));

        // Esperar a que los datos se carguen y LUEGO rellenar
        await new Promise((resolve) => setTimeout(resolve, 800)); // Esperar a que se carguen los datos del API

        document.getElementById("codMedicamento").value =
          detalle.codMedicamento;
        document.getElementById("cantidadMedicamento").value = detalle.cantidad;
        if (detalle.codCobertura) {
          const coberturaSelect = document.getElementById("codCobertura");
          if (coberturaSelect) coberturaSelect.value = detalle.codCobertura;
        }
      } else if (detalle.codArticulo) {
        document.getElementById("tipo").value = "Articulo";
        // Trigger cambio para mostrar formulario artículo
        document.getElementById("tipo").dispatchEvent(new Event("change"));

        // Esperar a que los datos se carguen y LUEGO rellenar
        await new Promise((resolve) => setTimeout(resolve, 800)); // Esperar a que se carguen los datos del API

        document.getElementById("codArticulo").value = detalle.codArticulo;
        document.getElementById("cantidadArticulo").value = detalle.cantidad;
      }

      // Scroll al formulario
      document
        .getElementById("formDetalles")
        .scrollIntoView({ behavior: "smooth" });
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
  // Recalcular todos los subtotales primero
  const totalCalculado = detalles.reduce((sum, detalle) => {
    // Asegurar que cada detalle tiene el subtotal correcto
    const precioUnit = parseFloat(detalle.precioUnitario) || 0;
    const cant = parseInt(detalle.cantidad) || 0;
    const subtotalItem = cant * precioUnit;
    return sum + subtotalItem;
  }, 0);

  const subtotalEl = document.getElementById("subtotalFactura");
  const totalEl = document.getElementById("totalFactura");

  console.log("📊 Cálculo de Total:", {
    detallesCount: detalles.length,
    totalCalculado: totalCalculado,
    detalles: detalles,
  });

  if (subtotalEl) {
    subtotalEl.textContent = `$ ${parseFloat(totalCalculado).toFixed(2)}`;
  }
  if (totalEl) {
    // Mostrar el total calculado (que es lo correcto)
    totalEl.textContent = `$ ${parseFloat(totalCalculado).toFixed(2)}`;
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

    if (!articulo || !cantidad) {
      alert("Por favor, completa todos los campos");
      return;
    }

    // Buscar el artículo en la lista de disponibles para obtener descripcion y precio
    const articuloSeleccionado = articulosDisponibles.find(
      (a) => String(a.codArticulo) === String(articulo)
    );
    const descripcion = articuloSeleccionado
      ? articuloSeleccionado.descripcion
      : "Artículo sin nombre";
    const precioUnitario = articuloSeleccionado
      ? parseFloat(
          articuloSeleccionado.precioVenta || articuloSeleccionado.precio || 0
        )
      : 0;
    const subtotal = parseFloat(cantidad) * precioUnitario;

    const objDetalle = {
      codArticulo: articulo,
      descripcion: descripcion,
      cantidad: parseFloat(cantidad),
      precioUnitario: precioUnitario,
      subtotal: subtotal,
    };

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
    const selectCobertura = document.getElementById("codCobertura").value;

    if (!medicamento || !cantidad || !selectCobertura) {
      alert("Por favor, completa todos los campos");
      return;
    }

    // Buscar el medicamento en la lista de disponibles para obtener descripcion y precio
    const medicamentoSeleccionado = medicamentosDisponibles.find(
      (m) => String(m.codMedicamento) === String(medicamento)
    );
    const descripcion = medicamentoSeleccionado
      ? medicamentoSeleccionado.descripcion
      : "Medicamento sin nombre";
    const precioUnitario = medicamentoSeleccionado
      ? parseFloat(
          medicamentoSeleccionado.precioVenta ||
            medicamentoSeleccionado.precio ||
            0
        )
      : 0;
    const subtotal = parseFloat(cantidad) * precioUnitario;

    const cobertura = selectCobertura ? selectCobertura : null;
    const objDetalle = {
      codMedicamento: medicamento,
      descripcion: descripcion,
      cantidad: parseFloat(cantidad),
      codCobertura: cobertura,
      precioUnitario: precioUnitario,
      subtotal: subtotal,
    };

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

  // Deshabilitar combobox de tipo después de agregar/actualizar
  const tipoSelect = document.getElementById("tipo");
  if (tipoSelect) {
    tipoSelect.disabled = true;
  }

  // Limpiar el formulario de detalles
  formularioDetalle.reset();
  document.getElementById("contenedorDinamico").innerHTML = "";
});

const botonAgregar = document.getElementById("btnSubmit");
botonAgregar.addEventListener("click", async (e) => {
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

  const factura = {
    codEmpleado: codEmpleado,
    codCliente: codCliente,
    codSucursal: codSucursal,
    codMetodoPago: codMetodoPago,

    detalleArticulos: detallesArticulos.length > 0 ? detallesArticulos : null,
    detalleMedicamentos:
      detallesMedicamentos.length > 0 ? detallesMedicamentos : null,
  };

  try {
    // Verificar si estamos en modo edición
    const modoEditar = botonAgregar.dataset.modo === "editar";
    const idFactura = botonAgregar.dataset.idFactura;

    let url = "https://pharm-api-production.up.railway.app/api/facturas";
    let metodo = "POST";
    let mensajeExito = "¡Factura creada correctamente!";

    // Si estamos editando, usar PUT con el ID
    if (modoEditar && idFactura) {
      url = `${url}/${idFactura}`;
      metodo = "PUT";
      mensajeExito = "¡Factura actualizada correctamente!";
    }

    const respuesta = await fetch(url, {
      method: metodo,
      headers: {
        Authorization: `Bearer ${getToken()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(factura),
    });

    if (!respuesta.ok) {
      const errorData = await respuesta.json();
      throw new Error(
        errorData.message ||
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
