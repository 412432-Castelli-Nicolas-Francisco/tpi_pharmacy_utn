// Temporarily disabled for local front-end work.
// To re-enable: remove the surrounding `if (false) { ... }` wrapper or restore from `backups/js/Pages/Informe/informe.js`.
if (false) {
// Actualizar fecha y hora
        function actualizarDateTime() {
            const now = new Date();
            
            const horas = String(now.getHours()).padStart(2, '0');
            const minutos = String(now.getMinutes()).padStart(2, '0');
            const segundos = String(now.getSeconds()).padStart(2, '0');
            document.getElementById('time-display').textContent = `${horas}:${minutos}:${segundos}`;
            
            const opciones = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
            const fechaFormateada = now.toLocaleDateString('es-ES', opciones);
            document.getElementById('date-display').textContent = fechaFormateada;
        }
        
        setInterval(actualizarDateTime, 1000);
        actualizarDateTime();

        // Manejo del selector de consultas
        document.getElementById('tipoConsulta').addEventListener('change', function(e) {
            const tipoConsulta = e.target.value;
            
            // Ocultar todos los paneles de filtros
            document.querySelectorAll('.filtros-panel').forEach(panel => {
                panel.classList.remove('active');
            });
            
            // Ocultar panel de resultados
            document.getElementById('resultados-panel').classList.remove('active');
            
            // Mostrar el panel de filtros correspondiente
            if (tipoConsulta) {
                const panelFiltros = document.getElementById(`filtros-${tipoConsulta}`);
                if (panelFiltros) {
                    panelFiltros.classList.add('active');
                }
            }
        });

        // Función para limpiar filtros
        function limpiarFiltros() {
            const panelActivo = document.querySelector('.filtros-panel.active');
            if (panelActivo) {
                panelActivo.querySelectorAll('input, select').forEach(input => {
                    input.value = '';
                });
            }
        }

        // Función para ejecutar consulta
        function ejecutarConsulta(tipoConsulta) {
            // Mostrar panel de resultados
            const resultadosPanel = document.getElementById('resultados-panel');
            resultadosPanel.classList.add('active');
            
            // Mostrar loading
            document.getElementById('loading').classList.add('active');
            document.getElementById('tabla-resultados').style.display = 'none';
            document.getElementById('empty-state').style.display = 'none';
            
            // Simular consulta a base de datos
            setTimeout(() => {
                generarResultados(tipoConsulta);
            }, 1500);
        }

        // Función para generar resultados según el tipo de consulta
        function generarResultados(tipoConsulta) {
            document.getElementById('loading').classList.remove('active');
            
            let headers = [];
            let data = [];
            
            switch(tipoConsulta) {
                case 'ventas-medicamentos':
                    headers = ['Fecha Venta', 'Cliente', 'Medicamento', 'Cantidad', 'Médico', 'Obra Social', 'Descuento', 'Stock Actual'];
                    data = [
                        ['15/10/2024', 'García, Juan', 'Ibuprofeno 600mg', '2', 'Dr. Pérez', 'OSDE', '10%', '150'],
                        ['15/10/2024', 'Martínez, Ana', 'Amoxicilina 500mg', '1', 'Dr. López', 'Swiss Medical', '15%', '80'],
                        ['16/10/2024', 'Rodríguez, Carlos', 'Paracetamol 500mg', '3', 'Dr. González', 'IOMA', '0%', '200']
                    ];
                    break;
                    
                case 'top-estacion':
                    headers = ['Estación', 'Medicamento', 'Vendedor', 'Total Vendido'];
                    data = [
                        ['Invierno', 'Ibuprofeno 600mg', 'López, María', '250'],
                        ['Invierno', 'Amoxicilina 500mg', 'García, Pedro', '180'],
                        ['Invierno', 'Paracetamol 500mg', 'Martínez, Laura', '150']
                    ];
                    break;
                    
                case 'clientes-autorizados':
                    headers = ['Cliente', 'Obra Social'];
                    data = [
                        ['García, Juan Pablo', 'OSDE'],
                        ['Martínez, Ana María', 'Swiss Medical'],
                        ['Rodríguez, Carlos Alberto', 'IOMA']
                    ];
                    break;
                    
                case 'recetas-obra-social':
                    headers = ['Médico', 'Matrícula', 'Fecha Receta', 'Diagnóstico', 'Tipo', 'Estado Receta', 'Cliente', 'DNI', 'Obra Social', 'Estado Autorización'];
                    data = [
                        ['Dr. Pérez, Juan', 'MN 12345', '10/10/2024', 'Infección respiratoria', 'Simple', 'Activa', 'García, Juan', '12345678', 'OSDE', 'AUTORIZADA'],
                        ['Dr. López, María', 'MN 23456', '11/10/2024', 'Dolor crónico', 'Crónica', 'Activa', 'Martínez, Ana', '23456789', 'OSDE', 'AUTORIZADA']
                    ];
                    break;
                    
                case 'reintegros':
                    headers = ['Fecha Emisión', 'Estado', 'Días Pendiente', 'Obra Social', 'Cliente', 'Medicamento', 'Descuento', 'Monto'];
                    data = [
                        ['01/10/2024', 'Pendiente', '14', 'OSDE', 'García, Juan', 'Ibuprofeno 600mg', '10%', '$1,500'],
                        ['05/10/2024', 'Aprobado', '10', 'Swiss Medical', 'Martínez, Ana', 'Amoxicilina 500mg', '15%', '$2,300']
                    ];
                    break;
                    
                case 'ventas-obra-social':
                    headers = ['Obra Social', 'Cant. Ventas', 'Clientes', 'Total Recaudado', 'Promedio', 'Porcentaje', 'Reintegros Pendientes'];
                    data = [
                        ['OSDE', '150', '85', '$450,000', '$3,000', '35.5%', '12'],
                        ['Swiss Medical', '120', '65', '$380,000', '$3,167', '30.0%', '8'],
                        ['IOMA', '100', '55', '$250,000', '$2,500', '19.7%', '5']
                    ];
                    break;
            }
            
            if (data.length > 0) {
                mostrarTabla(headers, data);
            } else {
                document.getElementById('empty-state').style.display = 'block';
            }
        }

        // Función para mostrar tabla con resultados
        function mostrarTabla(headers, data) {
            const tablaHead = document.getElementById('tabla-head');
            const tablaBody = document.getElementById('tabla-body');
            
            // Generar headers
            let headHTML = '<tr>';
            headers.forEach(header => {
                headHTML += `<th>${header}</th>`;
            });
            headHTML += '</tr>';
            tablaHead.innerHTML = headHTML;
            
            // Generar body
            let bodyHTML = '';
            data.forEach(row => {
                bodyHTML += '<tr>';
                row.forEach(cell => {
                    bodyHTML += `<td>${cell}</td>`;
                });
                bodyHTML += '</tr>';
            });
            tablaBody.innerHTML = bodyHTML;
            
            document.getElementById('tabla-resultados').style.display = 'block';
        }

        // Funciones de exportación (simuladas)
        function exportarExcel() {
            alert('Exportando a Excel...');
            // Aquí iría la lógica real de exportación
        }

        function exportarPDF() {
            alert('Exportando a PDF...');
            // Aquí iría la lógica real de exportación
        }

        function imprimirReporte() {
            window.print();
        }

        // Manejo de dropdowns en sidebar
        document.querySelectorAll('.dropdown-toggle').forEach(toggle => {
        toggle.addEventListener('click', function(e) {
            e.preventDefault();
            const parent = this.closest('.dropdown-container');
            parent.classList.toggle('open');
            });
        });

    } // end disabled wrapper