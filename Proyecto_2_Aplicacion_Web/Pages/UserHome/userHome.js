
const contenido = document.getElementById('contenido');

const boton = document.getElementById('boton');

const token = document.cookie
.split('; ')
.find(row => row.startsWith('token='))
.split('=')[1];


document.addEventListener("DOMContentLoaded", async () => {
    const respuesta = await fetch("https://pharm-api-production.up.railway.app/api/Empleados/mis-sucursales", 
    {headers: {
        "Authorization": `Bearer ${token}`

    }}
    )
    const data = await respuesta.json();


     try {

    const content = await fetch("https://pharm-api-production.up.railway.app/api/Facturas/mis-facturas",
        {
        headers: {
        "Authorization": `Bearer ${token}`
        }})
    const contentData = await content.json();
    contenido.innerText = JSON.stringify(contentData, null, 2);
    
   
    const facturasDiarias = contentData.filter(factura => { 
        return factura.fecha.split("T")[0] === new Date().toISOString().split('T')[0];
        
    })
   const totalDiario = facturasDiarias.reduce((acc, factura) => acc + factura.total, 0);
   console.log("Total de facturas del día:", totalDiario);

   //Inserta el total diario en el HTML*********************************************************************************
    
    const FacturasUltimos7Dias = contentData.filter(factura => {
        const fechaFactura = new Date(factura.fecha);
        const fechaHace7Dias = new Date();
        fechaHace7Dias.setDate(fechaHace7Dias.getDate() - 7);
        return fechaFactura >= fechaHace7Dias;});

    const totalUltimos7Dias = FacturasUltimos7Dias.reduce((acc, factura) => acc + factura.total, 0);

    //Inserta el total de los últimos 7 días en el HTML***********************************************************************

    



    } catch (error) {
        console.error("Error:", error);
    }
});


