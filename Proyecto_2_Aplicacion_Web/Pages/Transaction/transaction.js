/*window.document.addEventListener("DOMContentLoaded", async () => {
  const token = document.cookie
    .split("; ")
    .find((row) => row.startsWith("token="))
    ?.split("=")[1];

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
    console.log(facturas);

    facturas.forEach((factura) => {
      const tb = document.getElementById("tabla-ventas-body");
      // botón con data-cod para no usar id numérico
      const tr = document.createElement("tr");
      tr.innerHTML = `
      <td>${factura.codFacturaVenta}</td>
      <td>${factura.codCliente}</td>
      <td>${factura.nombreCliente}</td>
      <td>${factura.nombreSucursal}</td>
      <td>${factura.nombreEmpleado}</td>
      <td>${factura.fecha.split("T")[0]}</td>
      <td>${factura.metodoPago}</td>
      <td><strong>${factura.total}</strong></td>
      <td>
      <div class="action-buttons">
                            <button id="verDetalles" class="button button-info btn-detalles" data-id="1" title="Ver Detalles">
                            <i class="fas fa-eye"></i>
                            </button>
                            <button class="button button-warning btn-editar" data-id="1" title="Editar">
                              <i class="fas fa-edit"></i>
                            </button>
                            <button class="button button-danger btn-eliminar" data-id="${factura.codFacturaVenta}" title="Eliminar">
                            <i class="fas fa-trash"></i>
                            </button>
                            </div>
                        </td>
              
                `;
      tb.appendChild(tr);
    });

    const verDetalles = document.getElementById("verDetalles");
    const bodyDetalle = document.getElementById("details-table-body");

    verDetalles.addEventListener("click", (e) => {
      const detalleCont = document.getElementById("modal-detalles");
      detalleCont.style.display = "block !important";
      const idFactura = parseInt(e.target.getAttribute("data-id"), 10);
      const facturaSeleccionada = facturas.find(
        (factura) => factura.codFacturaVenta === idFactura
      );
      const detalles = facturaSeleccionada.detalles;
      detalles.forEach((d) => {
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
   
      
      console.log("modal");
      
      
    });

    const volver = document.getElementById("back-btn");
    volver.addEventListener("click", () => {
      detalleCont.style.display = "none";
    });
  } catch (error) {
    console.error("Error al obtener las facturas:", error);
  }
});
*/

window.document.addEventListener("DOMContentLoaded", async () => {
  const token = document.cookie
    .split("; ")
    .find((row) => row.startsWith("token="))
    ?.split("=")[1];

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

    const tb = document.getElementById("tabla-ventas-body");

    // Render facturas
    facturas.forEach((factura) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${factura.codFacturaVenta}</td>
        <td>${factura.codCliente}</td>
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

      detalleCont.style.display = "block";
      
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
