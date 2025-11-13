document.addEventListener('DOMContentLoaded', async () => {


    const obrasSociales = await fetch("https://pharm-api-production.up.railway.app/api/dashboard/porcentaje-ventas-obra-social",{
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const obrasSocialesData = await obrasSociales.json()

        console.log("obrasSociales:",  obrasSocialesData);
        const porcentajes = []
        const nombresObras = []
        obrasSocialesData.forEach(element => {
          const porcentaje = element.porcentaje * 100;
          const nombre = element.nomObraSocial
          porcentajes.push(porcentaje);
          nombresObras.push(nombre);

        });


        
        


    const canvas = document.getElementById('doughnut');
    if (!canvas) {
      console.error('No se encontró un <canvas id="doughnut"> en el DOM.');
      return;
    }
    if (typeof Chart === 'undefined') {
      console.error('Chart.js no está cargado. Asegúrate de incluir el script de Chart.js antes de este archivo.');
      return;
    }
  
    const ctx = canvas.getContext('2d');
    // Crear el gráfico con la misma configuración que ya tienes
    var myChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: nombresObras,
        datasets: [{
          label: 'Obras Sociales',
          data: porcentajes,
          backgroundColor: [
            'rgba(41,155,99,1)',
            'rgba(54,162,235,1)',
            'rgba(255,206,86,1)',
            'rgba(120,192,192,1)',
            'rgba(153,102,255,1)',
            'rgba(255,159,64,1)'
          ],
          borderColor: [
            'rgba(255, 99, 132, 1)',
            'rgba(54, 162, 235, 1)',
            'rgba(255, 206, 86, 1)',
            'rgba(75, 192, 192, 1)',
            'rgba(153, 102, 255, 1)',
            'rgba(255, 159, 64, 1)'
          ],
          borderWidth: 1
        }]
      },
      options: {
        responsive: true
      }
    });
  });