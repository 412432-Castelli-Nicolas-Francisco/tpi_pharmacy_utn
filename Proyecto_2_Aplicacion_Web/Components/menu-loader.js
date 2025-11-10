/* Minimal loader que inyecta Components/menu.html dentro de .container
   y luego carga dinámicamente Components/menu.js para garantizar
   que el script se ejecute después de que el HTML esté en el DOM. */
(async function() {
    try {
        const container = document.querySelector('.container');
        if (!container) return;

        const res = await fetch('../../Components/menu.html', { cache: 'no-store' });
        if (!res.ok) {
            console.error('No se pudo cargar menu.html:', res.status, res.statusText);
            return;
        }

        const html = await res.text();
        // Insertar el topbar y sidebar al inicio del contenedor
        container.insertAdjacentHTML('afterbegin', html);

        // Evitar cargar menu.js si ya está presente
        const existing = Array.from(document.getElementsByTagName('script')).some(s => s.src && s.src.includes('Components/menu.js'));
        if (existing) return;

        // Crear y añadir el script de menu.js después de la inserción
        const s = document.createElement('script');
        s.src = '../../Components/menu.js';
        s.async = false; // mantener orden síncrono: ejecutar inmediatamente después de añadirse
        document.body.appendChild(s);

    } catch (err) {
        console.error('Error cargando el menú:', err);
    }
})();
