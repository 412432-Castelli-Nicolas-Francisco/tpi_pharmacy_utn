import { fetchGet } from "../Utils/fetch.js";

const ventas = document.getElementById("ventas");
const recaudacion = document.getElementById("recaudacion");

const token = document.cookie
  .split("; ")
  .find((row) => row.startsWith("token="))
  .split("=")[1];

  
  document.addEventListener("DOMContentLoaded", async () => {
  //const sucursales = fetchGet("https://pharm-api-production.up.railway.app/api/Empleados/mis-sucursales", token)
  const respuesta = await fetch(
    "https://pharm-api-production.up.railway.app/api/Empleados/mis-sucursales",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  const data = await respuesta.json();
  console.log("Sucursales del empleado:", sucursales);

  try {
    const facturas = await fetch(
      "https://pharm-api-production.up.railway.app/api/Facturas/mis-facturas",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    const facturasData = await facturas.json();
    console.log(facturasData);

    const facturasDiarias = facturasData.filter((factura) => {
      const fechaFactura = new Date(factura.fecha);
      const fechaHoy = new Date();
      return fechaFactura.toDateString() === fechaHoy.toDateString();
    });
    console.log("Facturas del día:", facturasDiarias);

    const totalDiario = facturasDiarias.reduce(
      (acc, factura) => acc + factura.total,
      0
    );
    console.log("Total de facturas del día:", totalDiario);

    //Inserta el total diario en el HTML*********************************************************************************
    ventas.innerText = `$${totalDiario.toFixed(2)}`;

    const FacturasUltimos7Dias = contentData.filter((factura) => {
      const fechaFactura = new Date(factura.fecha);
      const fechaHace7Dias = new Date();
      fechaHace7Dias.setDate(fechaHace7Dias.getDate() - 7);
      return fechaFactura >= fechaHace7Dias;
    });

    const totalUltimos7Dias = FacturasUltimos7Dias.reduce(
      (acc, factura) => acc + factura.total,
      0
    );

    //Inserta el total de los últimos 7 días en el HTML***********************************************************************
    recaudacion.innerText = `$${totalUltimos7Dias.toFixed(2)}`;

    //Fetch para grafico de ventas con obra social *****************************************************************************************
    const facturasParaGrafico = await fetch(
      "https://pharm-api-production.up.railway.app/api/", //cambiar ruta para porcentajes de grafico facturas pagadas con obrasoscial
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );









  } catch (error) {
    console.error("Error:", error);
  }
});
