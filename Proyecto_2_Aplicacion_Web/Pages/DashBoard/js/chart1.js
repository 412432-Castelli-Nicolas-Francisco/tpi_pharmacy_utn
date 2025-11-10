// Chart de línea para ingresos por periodo.
// Se ejecuta cuando el DOM está listo y comprueba que Chart.js y el canvas existen.
document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('lineChart');
  if (!canvas) {
    console.error('No se encontró un <canvas id="lineChart"> en el DOM.');
    return;
  }

  if (typeof Chart === 'undefined') {
    console.error('Chart.js no está cargado. Asegúrate de incluir el script de Chart.js antes de este archivo.');
    return;
  }

  const ctx = canvas.getContext('2d');

  new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
      datasets: [{
        label: 'Ganancias en $',
        data: [2500,1900,2100,1800,2500,3000,2800,3200,4000,4200,4500,5000],
        backgroundColor: [
            'rgba(85, 85, 85, 1)'
        ],
        borderColor: [
            'rgba(255, 99, 132, 1)'
        ],
        borderWidth: 1
      }]
    },
    options: {
      responsive: true
    }
  });

});