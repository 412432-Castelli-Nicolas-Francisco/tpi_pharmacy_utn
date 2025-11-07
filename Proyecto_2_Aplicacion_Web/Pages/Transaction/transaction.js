window.document.addEventListener("DOMContentLoaded", async () => {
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

    const tbody = document.getElementById("tbody");

    facturas.forEach((factura) => {
      const tr = document.createElement("tr");
      // botón con data-cod para no usar id numérico
      tr.innerHTML = `
    <td>${factura.codFacturaVenta}</td>
    <td>${factura.nombreCliente}</td>
    <td>${factura.nombreSucursal}</td>
    <td>${factura.nombreEmpleado}</td>
    <td>${factura.fecha?.split("T")[0] ?? "—"}</td>
    <td>${factura.metodoPago ?? "—"}</td>
    <td><strong>${factura.total ?? "0"}</strong></td>
    <td><button class="button ver-detalle" data-cod="${
      factura.codFacturaVenta
    }">Ver Detalles</button></td>
  `;
      tbody.appendChild(tr);
    });

    
    tbody.addEventListener("click", (e) => {
      if (!e.target.matches(".ver-detalle")) return;

      const cod = e.target.dataset.cod;
      const detalleCont = document.getElementById("detalle");
      const bodyDetalle = document.getElementById("bodyDetalle");

      
      detalleCont.style.display = "block";

      bodyDetalle.innerHTML = "";

      // Buscar la factura correspondiente (si tenés el array en scope)
      const factura = facturas.find(
        (f) => String(f.codFacturaVenta) === String(cod)
      );
      if (!factura) {
        console.warn("Factura no encontrada para código:", cod);
        return;
      }

      const detalles = factura.detalles ?? factura.detalle; // intenta ambos nombres
      if (!detalles) {
        // no hay detalles
        const trEmpty = document.createElement("tr");
        trEmpty.innerHTML = `<td colspan="5">Sin detalles disponibles</td>`;
        bodyDetalle.appendChild(trEmpty);
        return;
      }

      // Si detalles es array → iterar; si es objeto → tomarlo como único
      if (Array.isArray(detalles)) {
        detalles.forEach((d) => {
          const trDet = document.createElement("tr");
          // usa optional chaining por si faltan campos
          trDet.innerHTML = `
        <td>${d.codigoDetalle ?? "—"}</td>
        <td>${d.tipoDetalle ?? "—"}</td>
        <td>${d.precioUnitario ?? "—"}</td>
        <td>${d.cantidad ?? "—"}</td>
        <td>${d.subtotal ?? "—"}</td>
      `;
          bodyDetalle.appendChild(trDet);
        });
      } else {
        // detalles es objeto
        const d = detalles;
        const trDet = document.createElement("tr");
        trDet.innerHTML = `
      <td>${d.codigoDetalle ?? "—"}</td>
      <td>${d.tipoDetalle ?? "—"}</td>
      <td>${d.precioUnitario ?? "—"}</td>
      <td>${d.cantidad ?? "—"}</td>
      <td>${d.subtotal ?? "—"}</td>
    `;
        bodyDetalle.appendChild(trDet);
      }
      const volver = document.getElementById("back-btn");
      volver.addEventListener("click", () => {
        detalleCont.style.display = "none";
      });
    });
  } catch (error) {
    console.error("Error al obtener las facturas:", error);
  }
});
