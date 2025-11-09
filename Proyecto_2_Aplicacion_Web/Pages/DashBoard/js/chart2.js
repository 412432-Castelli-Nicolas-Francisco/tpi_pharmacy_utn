// Chart doughnut para clientes por obras sociales.
// Ejecutar al cargar el DOM. Comprueba existencia de canvas y Chart.js.
document.addEventListener('DOMContentLoaded', () => {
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
        labels: ['Osde', 'Swiss Medical', 'Galeno', 'Medifé', 'Pami' , 'Otro'],
        datasets: [{
          label: 'Obras Sociales',
          data: [49,12,8,6,5,3],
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