function getToken() {
  const tokenRow = document.cookie.split("; ").find(row => row.startsWith("token="));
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
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const facturas = await respuesta.json();
    facturas.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

    const tb = document.getElementById("tabla-ventas-body");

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

      detalleCont.style.display = "flex";
    });

    // Cerrar modal
    const volver = document.getElementById("back-btn");
    volver.addEventListener("click", () => {
      detalleCont.style.display = "none";
    });
  } catch (error) {
    console.error("Error al obtener las facturas:", error);
  }
});

let detalles = [];
let detallesArticulos = [];
let detallesMedicamentos = [];
const token = getToken();
const nuevaVenta = document.getElementById("btn-nueva-venta");
const modal = document.getElementById("modal-empleado");
//abrir modal
nuevaVenta.addEventListener("click", async () => {
  ///aca agregar la url para sacar cod empleado
  modal.style.display = "grid";
  try {
    ///Data para Select de sucursales
    const sucursales = await fetch(
      "https://pharm-api-production.up.railway.app/api/Empleados/mis-sucursales",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    const sucursalesData = await sucursales.json();
    console.log("sucursales :", sucursalesData);

    const selectSucursales = document.getElementById("codSucursal");

    selectSucursales.innerHTML = "";
    sucursalesData.forEach((s) => {
      const opcion = document.createElement("option");
      opcion.value = s.codSucursal;
      opcion.textContent = s.nomSucursal;
      selectSucursales.append(opcion);
    });
    // data para Select de Empleados
    const empleados = await fetch(
      "https://pharm-api-production.up.railway.app/api/Empleados",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    const empleadosData = await empleados.json();

    console.log("empleados :", empleadosData);
    const selectEmpleados = document.getElementById("codEmpleado");
    selectEmpleados.innerHTML = "";
    empleadosData.forEach((e) => {
      const opcion = document.createElement("option");
      opcion.value = e.codEmpleado;
      opcion.textContent = e.nomEmpleado + "," + " " + e.apeEmpleado;
      selectEmpleados.append(opcion);
    });

    // data para Select de formas de Pago
    const formasPagos = await fetch(
      "https://pharm-api-production.up.railway.app/api/facturas/formas-pago",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    const formasPagoData = await formasPagos.json();

    const selectFormaPago = document.getElementById("formaPago");
    selectFormaPago.innerHTML = "";
    formasPagoData.forEach((f) => {
      const opcion = document.createElement("option");
      opcion.value = f.codMetodoPago;
      opcion.textContent = f.formaPago;
      selectFormaPago.append(opcion);
    });

    // data para Select de clientes
    const clientes = await fetch(
      "https://pharm-api-production.up.railway.app/api/cliente",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    const clientesData = await clientes.json();

    console.log("clientes: ", clientesData);
    const selectClientes = document.getElementById("codCliente");
    selectClientes.innerHTML = "";
    clientesData.forEach((c) => {
      const opcion = document.createElement("option");
      opcion.value = c.codCliente;
      opcion.textContent = c.nomCliente + "," + " " + c.apeCliente;
      selectClientes.append(opcion);
    });
  } catch (error) {
    console.error("error al obtener Datos para select", error);
  }
});

//Cerrar modal
const botonCerrar = document.getElementById("close-modal");
botonCerrar.addEventListener("click", () => {
  modal.style.display = "none";
});

const formulario = document.getElementById("facturaForm");

//cerrar modal de nueva factura
const botonCancelar = document.getElementById("cancel-modal");
const formularioDetalle = document.getElementById("formDetalles");
const limpiarDetalle = document.getElementById("limparDetalle");

//cerrar el modal
botonCancelar.addEventListener("click", () => {
  formulario.reset();
  formularioDetalle.reset();
  modal.style.display = "none";
});
//limpiar detalles
limpiarDetalle.addEventListener("click", () => {
  formularioDetalle.reset();
  detalles = [];
  const detallesAgregados = document.getElementById("detallesAgregados");
  detallesAgregados.innerHTML = 0;
  console.log("detalles guardados: ", detalles);
});

//eliminar factura
document.addEventListener("click", (e) => {
  const btn = e.target.closest(".btn-eliminar");
  if (!btn) return;

  const parentElement = btn.parentElement;
  const granParentElement = parentElement.parentElement;
  const grangranParentElement = granParentElement.parentElement;
  grangranParentElement.style.display = "none";
});

//condicion si es medicamento o articulo
const seleccion = document.getElementById("tipo");
seleccion.addEventListener("change", async () => {
  const contenedorDinamico = document.getElementById("contenedorDinamico");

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

      const articulos = await fetch(
        `https://pharm-api-production.up.railway.app/api/articulos/sucursal/${sucursalId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const articulosData = await articulos.json();
      console.log("articulos ", articulosData);

      const selectArticulos = document.getElementById("codArticulo");
      selectArticulos.innerHTML = "";
      articulosData.forEach((a) => {
        const opcion = document.createElement("option");
        opcion.value = a.codArticulo;
        opcion.textContent = a.descripcion;
        selectArticulos.append(opcion);
      });
    } catch (error) {
      console.error("error al obtener datos para el select de Articulos");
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
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const medicamentosData = await medicamentos.json();
      console.log("medicamentos: ", medicamentosData);
      const selectMedicamentos = document.getElementById("codMedicamento");
      selectMedicamentos.innerHTML = "";
      medicamentosData.forEach((m) => {
        const opcion = document.createElement("option");
        opcion.value = m.codMedicamento;
        opcion.textContent = m.descripcion;
        selectMedicamentos.append(opcion);
      });
      //popular el select de cobertura
      const codCliente = document.getElementById("codCliente").value;
      const cobertura = await fetch(
        `https://pharm-api-production.up.railway.app/api/coberturas/cliente/${codCliente}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const coberturaData = await cobertura.json();
      const selectCoberturas = document.getElementById("codCobertura");
      selectCoberturas.innerHTML = "";
      coberturaData.forEach((c) => {
        const opcion = document.createElement("option");
        opcion.value = c.codCorbertura;
        opcion.textContent = codCliente.textContent;
        selectCoberturas.append(opcion);
      });
    } catch (error) {
      console.error("error al obtener datos para el select de Medicamentos");
    }
  }
});
// agregar detalle
const botonAgregarDetalles = document.getElementById("agregarDetalle");
botonAgregarDetalles.addEventListener("click", () => {
  const detallesAgregados = document.getElementById("detallesAgregados");
  const cantidadDetalles = detalles.length; //agregar numero al contador de detalles
  detallesAgregados.innerHTML = cantidadDetalles + 1;
  console.log("detalles guardados: ", detalles);

  //agregar detalle al array para el formdata
  if (seleccion.value === "Articulo") {
    const articulo = document.getElementById("codArticulo").value;
    const cantidad = document.getElementById("cantidadArticulo").value;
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
    const cobertura = selectCobertura ? selectCobertura.value : null;
    const objDetalle = {
      codMedicamento: medicamento,
      cantidad: cantidad,
      codCobertura: cobertura,
    };
    detallesMedicamentos.push(objDetalle);
    detalles.push(objDetalle);
  }
});

const botonAgregar = document.getElementById("btnSubmit");
botonAgregar.addEventListener("click", async (e) => {
  const factura = {
    codEmpleado: document.getElementById("codEmpleado").value,
    codCliente: document.getElementById("codCliente").value,
    codSucursal: document.getElementById("codSucursal").value,
    codFormaPago: document.getElementById("formaPago").value,

    detalleArticulos: detallesArticulos || null,
    detalleMedicamentos: detallesMedicamentos || null,
  };

  try {
    const nuevaFactura = await fetch(
      "https://pharm-api-production.up.railway.app/api/facturas",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(factura),
      }
    );
    const data = await nuevaFactura.json();
    console.log(data);
    modal.style.display = "none";
    formulario.reset();
    formularioDetalle.reset();
  } catch (error) {
    console.error("Error al guardar factura:", error);
  }
});
