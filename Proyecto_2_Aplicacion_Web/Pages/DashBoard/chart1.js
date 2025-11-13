 
 window.document.addEventListener("DOMContentLoaded", async ()=>{
  try {
    const ingresosMesuales = await fetch("https://pharm-api-production.up.railway.app/api/dashboard/ingresos-por-mes-anio-actual",{
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const ingresosMesualesData = await ingresosMesuales.json();
        console.log("ingreos mensuales ",ingresosMesualesData);     

        const totales = []
        console.log("totales: ", totales);
        
        ingresosMesualesData.forEach(element => {
             const totalMes = element.totalMes
             totales.push(totalMes);
       
       
        });

        const ctx = document.getElementById('lineChart').getContext('2d');

  new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
      datasets: [{
        label: 'Ganancias en $',
        data: totales,
        backgroundColor: [
            'rgba(85, 85, 85, 1)',
            
        ],
        borderColor: [
            'rgba(255, 99, 132, 1)'
        ],
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
    }

  });

  } catch (error) {
    console.error("error para traer los datos de ingresos", error)
  }
  

 


 });


 
 
 
 
 


  

 