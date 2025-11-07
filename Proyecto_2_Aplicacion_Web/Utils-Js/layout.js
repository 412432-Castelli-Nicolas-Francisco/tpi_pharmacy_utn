// ============================================
// FECHA Y HORA EN TIEMPO REAL
// ============================================

function updateDateTime() {
    const now = new Date();
    
    // Formato de hora: HH:MM:SS
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const timeString = `${hours}:${minutes}:${seconds}`;
    
    // Formato de fecha: Día, DD de Mes de YYYY
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    const dateString = now.toLocaleDateString('es-AR', options);
    
    // Actualizar el DOM
    const timeDisplay = document.getElementById('time-display');
    const dateDisplay = document.getElementById('date-display');
    
    if (timeDisplay) timeDisplay.textContent = timeString;
    if (dateDisplay) dateDisplay.textContent = dateString;
}

// Iniciar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    // Actualizar inmediatamente
    updateDateTime();
    
    // Actualizar cada segundo
    setInterval(updateDateTime, 1000);
});