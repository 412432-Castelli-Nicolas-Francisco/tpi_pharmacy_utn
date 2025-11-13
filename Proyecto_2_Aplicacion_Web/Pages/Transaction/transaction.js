window.document.addEventListener("DOMContentLoaded", async () => {
  // Obtener token globalmente
  const tokenCookie = document.cookie
    .split("; ")
    .find((row) => row.startsWith("token="))
    ?.split("=")[1];
  
  window.token = tokenCookie; // Hacer token global

  if (!window.token) {
    console.error('No hay token de autenticación. Redirigiendo al login...');
    window.location.href = '../Login/login.html';
    return;
  }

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
          Authorization: `Bearer ${window.token}`,
        },
      }
    );

    if (!respuesta.ok) {
      throw new Error(`Error en la API: ${respuesta.status} ${respuesta.statusText}`);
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
      tb.innerHTML = "<tr><td colspan='8' style='text-align: center; padding: 20px;'>No hay facturas registradas</td></tr>";
      return;
    }

    // Render facturas
    facturas.forEach((factura) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${factura.codFacturaVenta}</td>
        <td>${factura.nombreCliente}</td>
        <td>${factura.nombreSucursal}</td>
        <td>${factura.nombreEmpleado}</td>
        <td>${factura.fecha.split("T")[0]}</td>
        <td>${factura.metodoPago}</td>
        <td><strong>${factura.total}</strong></td>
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
      if (!facturaSeleccionada.detalles || !Array.isArray(facturaSeleccionada.detalles)) {
        console.warn("La factura no tiene detalles");
        bodyDetalle.innerHTML = "<tr><td colspan='5'>No hay detalles disponibles</td></tr>";
        detalleCont.classList.add("is-open");
        return;
      }

      // limpiar tabla de detalles antes de cargar
      bodyDetalle.innerHTML = "";

      facturaSeleccionada.detalles.forEach((d) => {
        const trDet = document.createElement("tr");
        trDet.innerHTML = `
          <td>${d.codigoDetalle ?? "—"}</td>
          <td>${d.tipoDetalle ?? "—"}</td>
          <td>${d.precioUnitario ?? "—"}</td>
          <td>${d.cantidad ?? "—"}</td>
          <td>${d.subtotal ?? "—"}</td>
        `;
        bodyDetalle.appendChild(trDet);
      });

      detalleCont.classList.add("is-open");
    });

    // Botón editar factura
    document.addEventListener("click", (e) => {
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

      // Cargar datos en el formulario modal
      document.getElementById("codEmpleado").value = facturaSeleccionada.codEmpleado || "";
      document.getElementById("formaPago").value = facturaSeleccionada.codMetodoPago || "";
      document.getElementById("codCliente").value = facturaSeleccionada.codCliente || "";
      document.getElementById("codSucursal").value = facturaSeleccionada.codSucursal || "";

      // Cargar detalles en la lista
      detalles = [];
      detallesArticulos = [];
      detallesMedicamentos = [];

      if (facturaSeleccionada.detalles && Array.isArray(facturaSeleccionada.detalles)) {
        facturaSeleccionada.detalles.forEach((detalle) => {
          if (detalle.codMedicamento) {
            const obj = {
              codMedicamento: detalle.codMedicamento,
              cantidad: detalle.cantidad,
              codCobertura: detalle.codCobertura || null,
            };
            detallesMedicamentos.push(obj);
            detalles.push(obj);
          } else if (detalle.codArticulo) {
            const obj = {
              codArticulo: detalle.codArticulo,
              cantidad: detalle.cantidad,
            };
            detallesArticulos.push(obj);
            detalles.push(obj);
          }
        });
      }

      // Actualizar contador y lista
      document.getElementById("detallesAgregados").innerHTML = detalles.length;
      actualizarListaDetalles();

      // Cambiar título del modal
      document.getElementById("modal-title").textContent = `Editar Factura #${idFactura}`;
      
      // Cambiar texto del botón de submit
      document.getElementById("btnSubmit").innerHTML = '<i class="fas fa-edit"></i> Actualizar Factura';
      document.getElementById("btnSubmit").dataset.modo = "editar";
      document.getElementById("btnSubmit").dataset.idFactura = idFactura;

      // Limpiar el contenedor dinámico
      document.getElementById("contenedorDinamico").innerHTML = "";

      // Abrir modal
      modal.classList.add("is-open");
      console.log("Factura cargada para editar:", facturaSeleccionada);
    });

    // Cerrar modal
    const volver = document.getElementById("back-btn");
    volver.addEventListener("click", () => {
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

// Función helper para llenar combobox preservando la opción por defecto
function llenarSelect(selectId, datos, valorProp, textoProp, textoDefault = "Elija una opción...") {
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
    
    modal.classList.add("is-open");
    try {
      ///Data para Select de sucursales
      const sucursales = await fetch(
        "https://pharm-api-production.up.railway.app/api/Empleados/mis-sucursales",
        {
          headers: {
            Authorization: `Bearer ${window.token}`,
          },
        }
      );
      
      if (!sucursales.ok) {
        throw new Error(`Error al obtener sucursales: ${sucursales.status}`);
      }
      
      const sucursalesData = await sucursales.json();
      console.log("sucursales :", sucursalesData);

      llenarSelect("codSucursal", sucursalesData, "codSucursal", "nomSucursal", "Elija una Sucursal...");
      
      // data para Select de Empleados
      const empleados = await fetch(
        "https://pharm-api-production.up.railway.app/api/Empleados",
        {
          headers: {
            Authorization: `Bearer ${window.token}`,
          },
        }
      );
      const empleadosData = await empleados.json();

      console.log("empleados :", empleadosData);
      
      // Crear array con nombre completo para mostrar
      const empleadosFormatted = empleadosData.map(e => ({
        codEmpleado: e.codEmpleado,
        nombreCompleto: `${e.nomEmpleado}, ${e.apeEmpleado}`
      }));
      
      llenarSelect("codEmpleado", empleadosFormatted, "codEmpleado", "nombreCompleto", "Elija un Empleado...");

      // data para Select de formas de Pago
      const formasPagos = await fetch(
        "https://pharm-api-production.up.railway.app/api/facturas/formas-pago",
        {
          headers: {
            Authorization: `Bearer ${window.token}`,
          },
        }
      );
      const formasPagoData = await formasPagos.json();

      llenarSelect("formaPago", formasPagoData, "codMetodoPago", "formaPago", "Elija una Forma de Pago...");

      // data para Select de clientes
      const clientes = await fetch(
        "https://pharm-api-production.up.railway.app/api/cliente",
        {
          headers: {
            Authorization: `Bearer ${window.token}`,
          },
        }
      );
      const clientesData = await clientes.json();

      console.log("clientes: ", clientesData);
      
      // Crear array con nombre completo para mostrar
      const clientesFormatted = clientesData.map(c => ({
        codCliente: c.codCliente,
        nombreCompleto: `${c.nomCliente}, ${c.apeCliente}`
      }));
      
      llenarSelect("codCliente", clientesFormatted, "codCliente", "nombreCompleto", "Elija un Cliente...");
    } catch (error) {
      console.error("error al obtener Datos para select", error);
      alert("Error al cargar los datos del formulario. Por favor, recarga la página.");
      modal.classList.remove("is-open");
    }
  });
}//Cerrar modal
const botonCerrar = document.getElementById("close-modal");
if (botonCerrar) {
  botonCerrar.addEventListener("click", () => {
    // Resetear título y botón a estado de nueva venta
    document.getElementById("modal-title").textContent = "Registrar Nueva Venta";
    document.getElementById("btnSubmit").innerHTML = '<i class="fas fa-save"></i> Crear Venta';
    document.getElementById("btnSubmit").dataset.modo = "";
    document.getElementById("btnSubmit").dataset.idFactura = "";
    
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
    formulario.reset();
    formularioDetalle.reset();
    
    // Resetear título y botón a estado de nueva venta
    document.getElementById("modal-title").textContent = "Registrar Nueva Venta";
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

  // Confirmación antes de eliminar
  if (!confirm("¿Está seguro de que desea eliminar esta factura?")) {
    return;
  }

  const idFactura = parseInt(btn.dataset.id);
  
  try {
    const response = await fetch(
      `https://pharm-api-production.up.railway.app/api/facturas/${idFactura}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${window.token}`,
        },
      }
    );

    if (response.ok) {
      // Remover la fila de la tabla
      const parentElement = btn.parentElement;
      const granParentElement = parentElement.parentElement;
      const grangranParentElement = granParentElement.parentElement;
      grangranParentElement.style.display = "none";
      
      console.log("Factura eliminada correctamente");
    } else {
      alert("Error al eliminar la factura");
      console.error("Error:", response.statusText);
    }
  } catch (error) {
    console.error("Error al eliminar factura:", error);
    alert("No se pudo eliminar la factura");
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
            Authorization: `Bearer ${window.token}`,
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

      const selectArticulos = document.getElementById("codArticulo");
      if (!selectArticulos) {
        console.error("No se encontró el elemento codArticulo");
        return;
      }
      
      // Limpiar y dejar opción por defecto
      selectArticulos.innerHTML = '<option value="" selected hidden disabled>Elija un Artículo...</option>';
      articulosData.forEach((a) => {
        const opcion = document.createElement("option");
        opcion.value = a.codArticulo;
        opcion.textContent = a.descripcion;
        selectArticulos.append(opcion);
      });
    } catch (error) {
      console.error("error al obtener datos para el select de Articulos", error);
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
            Authorization: `Bearer ${window.token}`,
          },
        }
      );
      const medicamentosData = await medicamentos.json();
      console.log("medicamentos: ", medicamentosData);
      const selectMedicamentos = document.getElementById("codMedicamento");
      selectMedicamentos.innerHTML = '<option value="" selected hidden disabled>Elija un Medicamento...</option>';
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
            Authorization: `Bearer ${window.token}`,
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
        console.warn("Las coberturas no tienen formato esperado", coberturaData);
        return;
      }
      
      const selectCoberturas = document.getElementById("codCobertura");
      if (!selectCoberturas) {
        console.error("No se encontró el elemento codCobertura");
        return;
      }
      
      selectCoberturas.innerHTML = '<option value="" selected hidden disabled>Elija una Cobertura...</option>';
      coberturaData.forEach((c) => {
        const opcion = document.createElement("option");
        opcion.value = c.codCobertura || c.codCorbertura; // Soportar ambos nombres
        opcion.textContent = c.nomCobertura || c.nombre || "Cobertura"; // Mostrar nombre correcto
        selectCoberturas.append(opcion);
      });
    } catch (error) {
      console.error("error al obtener datos para el select de Medicamentos", error);
    }
  }
});

// Función para actualizar la lista de detalles mostrada
function actualizarListaDetalles() {
  const detallesList = document.querySelector(".detalles-list");
  
  if (!detallesList) return;
  
  if (detalles.length === 0) {
    detallesList.innerHTML = '<p class="empty-state">No hay detalles agregados aún</p>';
    return;
  }
  
  detallesList.innerHTML = detalles.map((detalle, index) => {
    let tipo = "";
    let codigo = "";
    let cantidad = detalle.cantidad || 0;
    
    if (detalle.codMedicamento) {
      tipo = "Medicamento";
      codigo = detalle.codMedicamento;
    } else if (detalle.codArticulo) {
      tipo = "Artículo";
      codigo = detalle.codArticulo;
    }
    
    return `
      <div class="detalle-item">
        <div class="detalle-info">
          <strong>${tipo}</strong>
          <div class="codigo">Código: ${codigo}</div>
          <div class="cantidad">Cantidad: <strong>${cantidad}</strong></div>
        </div>
        <button type="button" class="btn-eliminar-detalle" data-index="${index}" title="Eliminar detalle">
          <i class="fas fa-trash"></i> Eliminar
        </button>
      </div>
    `;
  }).join("");
  
  // Agregar listeners para eliminar detalles
  document.querySelectorAll(".btn-eliminar-detalle").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const index = parseInt(btn.dataset.index);
      detalles.splice(index, 1);
      detallesArticulos = detalles.filter(d => d.codArticulo);
      detallesMedicamentos = detalles.filter(d => d.codMedicamento);
      
      document.getElementById("detallesAgregados").innerHTML = detalles.length;
      actualizarListaDetalles();
    });
  });
}

// agregar detalle
const botonAgregarDetalles = document.getElementById("agregarDetalle");
botonAgregarDetalles.addEventListener("click", () => {
  // Validar que se haya seleccionado un tipo
  if (!seleccion.value) {
    alert("Por favor, selecciona un tipo de detalle (Medicamento o Artículo)");
    return;
  }

  //agregar detalle al array para el formdata
  if (seleccion.value === "Articulo") {
    const articulo = document.getElementById("codArticulo").value;
    const cantidad = document.getElementById("cantidadArticulo").value;
    
    if (!articulo || !cantidad) {
      alert("Por favor, completa todos los campos");
      return;
    }

    const objDetalle = {
      codArticulo: articulo,
      cantidad: cantidad,
    };
    detallesArticulos.push(objDetalle);
    detalles.push(objDetalle);
  }
  if (seleccion.value === "Medicamento") {
    const medicamento = document.getElementById("codMedicamento").value;
    const cantidad = document.getElementById("cantidadMedicamento").value;
    const selectCobertura = document.getElementById("codCobertura").value;
    
    if (!medicamento || !cantidad || !selectCobertura) {
      alert("Por favor, completa todos los campos");
      return;
    }

    const cobertura = selectCobertura ? selectCobertura : null;
    const objDetalle = {
      codMedicamento: medicamento,
      cantidad: cantidad,
      codCobertura: cobertura,
    };
    detallesMedicamentos.push(objDetalle);
    detalles.push(objDetalle);
  }

  // Actualizar contador y lista después de agregar
  const detallesAgregados = document.getElementById("detallesAgregados");
  detallesAgregados.innerHTML = detalles.length;
  
  // Actualizar la lista de detalles mostrada
  actualizarListaDetalles();
  console.log("detalles guardados: ", detalles);
  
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
    detalleMedicamentos: detallesMedicamentos.length > 0 ? detallesMedicamentos : null,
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
        Authorization: `Bearer ${window.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(factura),
    });
    
    if (!respuesta.ok) {
      const errorData = await respuesta.json();
      throw new Error(errorData.message || `Error al ${modoEditar ? "actualizar" : "crear"} la factura`);
    }

    const data = await respuesta.json();
    console.log(`Factura ${modoEditar ? "actualizada" : "creada"} exitosamente:`, data);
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
    document.getElementById("modal-title").textContent = "Registrar Nueva Venta";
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
