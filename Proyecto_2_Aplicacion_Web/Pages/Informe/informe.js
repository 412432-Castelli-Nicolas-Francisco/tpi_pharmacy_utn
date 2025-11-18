// ========================================
// CONFIGURACIÓN DE LA API
// ========================================

const API_CONFIG = {
    baseUrl: 'https://pharm-api-production.up.railway.app' // URL de tu API
};

// Variable global para rastrear el tipo de consulta actual
let currentQueryType = null;

// Obtener token de las cookies (igual que en tu proyecto)
function getToken() {
    const cookieRow = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="));
    
    if (!cookieRow) {
        console.error('No se encontró el token en las cookies');
        // TODO: Redirigir al login si no hay token
        // window.location.href = '/login.html';
        return null;
    }
    
    return cookieRow.split("=")[1];
}

// ========================================
// FUNCIONES DE API
// ========================================

/**
 * Función genérica para hacer peticiones a la API
 */
async function fetchAPI(endpoint, params = {}) {
    try {
        const token = getToken();
        if (!token) {
            throw new Error('No hay token de autenticación');
        }

        // Construir URL con parámetros
        const url = new URL(`${API_CONFIG.baseUrl}${endpoint}`);
        
        // Agregar parámetro anti-caché
        const allParams = { ...params, timestamp: new Date().getTime() };
        
        Object.keys(allParams).forEach(key => {
            if (allParams[key]) {
                url.searchParams.append(key, allParams[key]);
            }
        });

        console.log('URL de la petición:', url.toString());
        console.log('Parámetros enviados:', allParams);

        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            cache: 'no-store'
        });

        if (!response.ok) {
            // Manejar error 401 (no autorizado)
            if (response.status === 401) {
                console.error('Token expirado o inválido');
                // TODO: Redirigir al login
                // window.location.href = '/login.html';
                throw new Error('Sesión expirada. Por favor inicia sesión nuevamente.');
            }
            throw new Error(`Error HTTP: ${response.status}`);
        }

        const data = await response.json();
        console.log('Respuesta de la API:', data);
        return data;

    } catch (error) {
        console.error('Error en la petición:', error);
        throw error;
    }
}

/**
 * Función para formatear fechas de DD/MM/YYYY a formato API
 */
function formatearFechaParaAPI(fechaInput) {
    if (!fechaInput) return null;
    // El input type="date" devuelve formato YYYY-MM-DD
    // La API espera DD/MM/YYYY
    const [year, month, day] = fechaInput.split('-');
    return `${day}/${month}/${year}`;
}

// ========================================
// FUNCIÓN PARA LLENAR COMBOBOX DE OBRAS SOCIALES
// ========================================

/**
 * Obtiene las obras sociales de la API y llena los combobox
 */
async function cargarObrasSociales() {
    try {
        const obrasSociales = await fetchAPI('/api/informes/obras-sociales');
        
        if (Array.isArray(obrasSociales) && obrasSociales.length > 0) {
            // IDs de los combobox que necesitan ser llenados
            const comboIds = ['obraSocial1', 'obraSocial3', 'obraSocial4'];
            
            comboIds.forEach(comboId => {
                const combo = document.getElementById(comboId);
                if (combo) {
                    // Limpiar opciones excepto la primera (Todas/Seleccione)
                    while (combo.options.length > 2) {
                        combo.remove(2);
                    }
                    
                    // Agregar nuevas opciones
                    obrasSociales.forEach(obra => {
                        const option = document.createElement('option');
                        option.value = obra.nombre;
                        option.textContent = obra.nombre;
                        combo.appendChild(option);
                    });
                }
            });
            
            console.log('Obras sociales cargadas:', obrasSociales);
        }
    } catch (error) {
        console.error('Error al cargar obras sociales:', error);
    }
}

/**
 * Obtiene los estados de autorización de la API y llena el combobox
 */
async function cargarEstadosAutorizacion() {
    try {
        const estados = await fetchAPI('/api/informes/estados-autorizaciones');
        
        if (Array.isArray(estados) && estados.length > 0) {
            const combo = document.getElementById('estadoAutorizacion');
            if (combo) {
                // Limpiar opciones excepto la primera
                while (combo.options.length > 1) {
                    combo.remove(1);
                }
                
                // Agregar nuevas opciones
                estados.forEach(estado => {
                    const option = document.createElement('option');
                    option.value = estado;
                    option.textContent = estado;
                    combo.appendChild(option);
                });
            }
            
            console.log('Estados de autorización cargados:', estados);
        }
    } catch (error) {
        console.error('Error al cargar estados de autorización:', error);
    }
}

/**
 * Obtiene los estados de reintegro de la API y llena el combobox
 */
async function cargarEstadosReintegro() {
    try {
        const estados = await fetchAPI('/api/informes/estados-autorizaciones');
        
        if (Array.isArray(estados) && estados.length > 0) {
            const combo = document.getElementById('estadoReintegro');
            if (combo) {
                // Limpiar opciones excepto la primera
                while (combo.options.length > 1) {
                    combo.remove(1);
                }
                
                // Agregar nuevas opciones
                estados.forEach(estado => {
                    const option = document.createElement('option');
                    option.value = estado;
                    option.textContent = estado;
                    combo.appendChild(option);
                });
            }
            
            console.log('Estados de reintegro cargados:', estados);
        }
    } catch (error) {
        console.error('Error al cargar estados de reintegro:', error);
    }
}

// ========================================
// FUNCIONES PARA CADA ENDPOINT
// ========================================

async function consultarVentasMedicamentos() {
    const fechaInicio = document.getElementById('fechaInicio1').value;
    const fechaFin = document.getElementById('fechaFin1').value;
    const obraSocial = document.getElementById('obraSocial1').value;

    // Validación de campos requeridos
    if (!fechaInicio || !fechaFin) {
        alert('Por favor complete las fechas de inicio y fin');
        return null;
    }

    const params = {
        fechaInicio: fechaInicio,
        fechaFin: fechaFin
    };

    if (obraSocial) {
        params.nombreObraSocial = obraSocial;
    }

    return await fetchAPI('/api/informes/ventas-medicamentos-obra-social', params);
}

async function consultarTopEstacion() {
    const estacion = document.getElementById('estacion').value;

    if (!estacion) {
        alert('Por favor seleccione una estación');
        return null;
    }

    return await fetchAPI('/api/informes/top-medicamento-vendedor-por-estacion', { estacion });
}

async function consultarClientesAutorizados() {
    return await fetchAPI('/api/informes/compras-suministros-con-autorizacion-obra-social');
}

async function consultarRecetasObraSocial() {
    const obraSocial = document.getElementById('obraSocial3').value;
    const estado = document.getElementById('estadoAutorizacion').value;

    // Obra Social ahora es opcional
    const params = {};

    if (obraSocial) {
        params.obraSocial = obraSocial;
    }

    if (estado) {
        params.estado = estado;
    }

    return await fetchAPI('/api/informes/recetas-obra-social-y-estado', params);
}

async function consultarReintegros() {
    const fechaInicio = document.getElementById('fechaInicio4').value;
    const fechaFin = document.getElementById('fechaFin4').value;
    const estadoReintegro = document.getElementById('estadoReintegro').value;
    const obraSocial = document.getElementById('obraSocial4').value;

    if (!fechaInicio || !fechaFin) {
        alert('Por favor complete las fechas de inicio y fin');
        return null;
    }

    const params = {
        fechaInicio: fechaInicio,
        fechaFin: fechaFin
    };

    if (estadoReintegro) {
        params.estado = estadoReintegro;
    }

    if (obraSocial) {
        params.nombreObraSocial = obraSocial;
    }

    console.log('🔍 Parámetros de Reintegros:', params);
    const resultado = await fetchAPI('/api/informes/reintegros-obras-sociales', params);
    console.log('📊 Resultado de Reintegros:', resultado);
    return resultado;
}

async function consultarVentasObraSocial() {
    const fechaInicio = document.getElementById('fechaInicio5').value;
    const fechaFin = document.getElementById('fechaFin5').value;

    if (!fechaInicio || !fechaFin) {
        alert('Por favor complete las fechas de inicio y fin');
        return null;
    }

    console.log('Consultando ventas por obra social:', { fechaInicio, fechaFin });

    return await fetchAPI('/api/informes/reporte-ventas-por-obra-social', {
        fechaInicio: fechaInicio,
        fechaFin: fechaFin
    });
}

// ========================================
// MANEJO DEL SELECTOR DE CONSULTAS
// ========================================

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

// ========================================
// FUNCIÓN PARA LIMPIAR FILTROS
// ========================================

function limpiarFiltros() {
    const panelActivo = document.querySelector('.filtros-panel.active');
    if (panelActivo) {
        panelActivo.querySelectorAll('input, select').forEach(input => {
            input.value = '';
        });
    }
}

// ========================================
// FUNCIÓN PRINCIPAL PARA EJECUTAR CONSULTA
// ========================================

async function ejecutarConsulta(tipoConsulta) {
    // Guardar tipo de consulta para exportación
    currentQueryType = tipoConsulta;
    
    // Mostrar panel de resultados
    const resultadosPanel = document.getElementById('resultados-panel');
    resultadosPanel.classList.add('active');
    
    // Mostrar loading
    document.getElementById('loading').classList.add('active');
    document.getElementById('tabla-resultados').style.display = 'none';
    document.getElementById('empty-state').style.display = 'none';
    
    // Deshabilitar controles mientras carga
    document.querySelectorAll('select, button').forEach(el => {
        el.disabled = true;
    });
    
    try {
        let resultado = null;
        
        // Llamar a la función correspondiente según el tipo de consulta
        switch(tipoConsulta) {
            case 'ventas-medicamentos':
                resultado = await consultarVentasMedicamentos();
                break;
            case 'top-estacion':
                resultado = await consultarTopEstacion();
                break;
            case 'clientes-autorizados':
                resultado = await consultarClientesAutorizados();
                break;
            case 'recetas-obra-social':
                resultado = await consultarRecetasObraSocial();
                break;
            case 'reintegros':
                resultado = await consultarReintegros();
                break;
            case 'ventas-obra-social':
                resultado = await consultarVentasObraSocial();
                break;
        }
        
        // Procesar y mostrar resultados
        if (resultado && Array.isArray(resultado) && resultado.length > 0) {
            generarResultados(tipoConsulta, resultado);
        } else {
            document.getElementById('loading').classList.remove('active');
            document.getElementById('empty-state').style.display = 'block';
        }
        
    } catch (error) {
        console.error('Error al ejecutar consulta:', error);
        document.getElementById('loading').classList.remove('active');
        document.getElementById('empty-state').style.display = 'block';
        
        // TODO: Mejorar el manejo de errores - mostrar mensaje específico al usuario
        alert('Error al realizar la consulta. Por favor intente nuevamente.');
        
    } finally {
        // Habilitar controles después de la consulta
        document.querySelectorAll('select, button').forEach(el => {
            el.disabled = false;
        });
    }
}

// ========================================
// FUNCIÓN PARA GENERAR RESULTADOS
// ========================================

function generarResultados(tipoConsulta, data) {
    document.getElementById('loading').classList.remove('active');
    
    let headers = [];
    let rows = [];
    
    // TODO: Ajustar los nombres de las propiedades según la respuesta real de tu API
    // Estos nombres son estimados - verifica la estructura exacta de tu API
    
    switch(tipoConsulta) {
        case 'ventas-medicamentos':
            headers = ['Fecha Venta', 'Cliente', 'Medicamento', 'Cantidad', 'Médico', 'Obra Social', 'Descuento', 'Stock Actual', 'Tipo Venta'];
            rows = data.map(item => {
                // Formatear la fecha de ISO a DD/MM/YYYY HH:MM
                let fechaFormato = '-';
                if (item.fechaVenta) {
                    const fecha = new Date(item.fechaVenta);
                    const dia = String(fecha.getDate()).padStart(2, '0');
                    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
                    const año = fecha.getFullYear();
                    const horas = String(fecha.getHours()).padStart(2, '0');
                    const minutos = String(fecha.getMinutes()).padStart(2, '0');
                    fechaFormato = `${dia}/${mes}/${año} ${horas}:${minutos}`;
                }
                return [
                    fechaFormato,
                    item.cliente != null ? item.cliente : '-',
                    item.medicamento != null ? item.medicamento : '-',
                    item.cantidadVendida != null ? item.cantidadVendida : '-',
                    item.medico != null ? item.medico : '-',
                    item.obraSocial != null ? item.obraSocial : '-',
                    item.montoDescuento != null ? `${item.montoDescuento}%` : '-',
                    item.stockActual != null ? item.stockActual : '-',
                    item.tipoVenta != null ? item.tipoVenta : '-'
                ];
            });
            break;
            
        case 'top-estacion':
            headers = ['Estación', 'Posición', 'Medicamento', 'Vendedor', 'Cantidad Vendida'];
            rows = data.map((item, index) => [
                item.estacion != null ? item.estacion : '-',
                index + 1,
                item.medicamentoMasVendido != null ? item.medicamentoMasVendido : '-',
                item.vendedor != null ? item.vendedor : '-',
                item.totalVendido != null ? item.totalVendido : '-'
            ]);
            break;
            
        case 'clientes-autorizados':
            headers = ['Cliente', 'Obra Social'];
            rows = data.map(item => [
                item.nombreCliente != null ? item.nombreCliente : '-',
                item.obraSocial != null ? item.obraSocial : '-'
            ]);
            break;
            
        case 'recetas-obra-social':
            headers = ['Médico', 'Matrícula', 'Fecha Receta', 'Diagnóstico', 'Tipo Receta', 'Cliente', 'DNI', 'Obra Social', 'Estado Autorización'];
            rows = data.map(item => [
                item.nombreMedico != null ? item.nombreMedico : '-',
                item.nroMatricula != null ? item.nroMatricula : '-',
                item.fechaReceta != null ? item.fechaReceta : '-',
                item.diagnostico != null ? item.diagnostico : '-',
                item.tipoReceta != null ? item.tipoReceta : '-',
                item.nombreCliente != null ? item.nombreCliente : '-',
                item.nroDocumentoCliente != null ? item.nroDocumentoCliente : '-',
                item.obraSocial != null ? item.obraSocial : '-',
                item.estadoAutorizacion != null ? item.estadoAutorizacion : '-'
            ]);
            break;
            
        case 'reintegros':
            headers = ['Código', 'Fecha Emisión', 'Fecha Reembolso', 'Estado', 'Obra Social', 'Cliente', 'Medicamento', 'Total a Reintegrar'];
            rows = data.map(item => {
                // Formatear fechaEmision
                let fechaEmisionFormato = '';
                if (item.fechaEmision) {
                    const fecha = new Date(item.fechaEmision);
                    const dia = String(fecha.getDate()).padStart(2, '0');
                    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
                    const año = fecha.getFullYear();
                    fechaEmisionFormato = `${dia}/${mes}/${año}`;
                } else {
                    fechaEmisionFormato = '-';
                }
                
                // Formatear fechaReembolso
                let fechaReembolsoFormato = '';
                if (item.fechaReembolso) {
                    const fecha = new Date(item.fechaReembolso);
                    const dia = String(fecha.getDate()).padStart(2, '0');
                    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
                    const año = fecha.getFullYear();
                    fechaReembolsoFormato = `${dia}/${mes}/${año}`;
                } else {
                    fechaReembolsoFormato = '-';
                }
                
                return [
                    item.codigoReintegro != null ? item.codigoReintegro : '-',
                    fechaEmisionFormato,
                    fechaReembolsoFormato,
                    item.estadoReintegro != null ? item.estadoReintegro : '-',
                    item.obraSocial != null ? item.obraSocial : '-',
                    item.cliente != null ? item.cliente : '-',
                    item.medicamento != null ? item.medicamento : '-',
                    item.totalAReintegrar != null ? new Intl.NumberFormat('es-AR', {
                        style: 'currency',
                        currency: 'ARS'
                        }).format(item.totalAReintegrar) : '-'
                ];
            });
            break;
            
        case 'ventas-obra-social':
            headers = ['Obra Social', 'Cant. Ventas', 'Clientes Distintos', 'Total Recaudado', 'Promedio Venta', 'Porcentaje Total Recaudado', 'Reintegros Pendientes'];
            rows = data.map(item => [
                item.obraSocial != null ? item.obraSocial : '-',
                item.cantidadVentas != null ? item.cantidadVentas : '-',
                item.clientesDistintos != null ? item.clientesDistintos : '-',
                item.totalRecaudado != null ? new Intl.NumberFormat('es-AR', {
                        style: 'currency',
                        currency: 'ARS'
                        }).format(item.totalRecaudado) : '-',
                item.promedioVenta != null ? new Intl.NumberFormat('es-AR', {
                        style: 'currency',
                        currency: 'ARS'
                        }).format(item.promedioVenta) : '-',
                item.porcentajeTotalRecaudado != null ? `${item.porcentajeTotalRecaudado}%` : '-',
                item.reintegrosPendientes != null ? item.reintegrosPendientes : '-'
            ]);
            break;
    }
    
    if (rows.length > 0) {
        mostrarTabla(headers, rows);
    } else {
        document.getElementById('empty-state').style.display = 'block';
    }
}

// ========================================
// FUNCIÓN PARA MOSTRAR TABLA
// ========================================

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

// ========================================
// FUNCIONES DE EXPORTACIÓN
// ========================================

/**
 * Obtener nombre del tipo de consulta para el reporte
 */
function getNombreConsulta(tipo) {
    const nombres = {
        'ventas-medicamentos': 'Ventas de Medicamentos por Período',
        'top-estacion': 'Top 5 Medicamentos y Vendedores por Estación',
        'clientes-autorizados': 'Clientes con Compras Autorizadas',
        'recetas-obra-social': 'Recetas por Obra Social',
        'reintegros': 'Reintegros por Período',
        'ventas-obra-social': 'Reporte de Ventas por Obra Social'
    };
    return nombres[tipo] || 'Reporte de Consultas';
}

/**
 * Exportar datos a CSV
 */
function exportarCSV() {
    try {
        const tabla = document.querySelector('.results-table');
        if (!tabla) {
            alert('No hay datos para exportar');
            return;
        }

        // Obtener todas las filas (encabezado + datos)
        const rows = [];
        
        // Agregar encabezado
        const headers = [];
        tabla.querySelectorAll('thead th').forEach(th => {
            headers.push(th.textContent.trim());
        });
        rows.push(headers);
        
        // Agregar filas de datos
        tabla.querySelectorAll('tbody tr').forEach(tr => {
            const row = [];
            tr.querySelectorAll('td').forEach(td => {
                row.push(td.textContent.trim());
            });
            rows.push(row);
        });

        // Crear contenido CSV
        const csvContent = rows.map(row => 
            row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
        ).join('\n');
        
        // Crear blob con BOM para UTF-8
        const BOM = '\uFEFF';
        const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
        
        // Descargar archivo CSV
        const nombreArchivo = `reporte_${new Date().getTime()}.csv`;
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = nombreArchivo;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(link.href);
        
        console.log('✅ Archivo CSV descargado:', nombreArchivo);
    } catch (error) {
        console.error('❌ Error al exportar CSV:', error);
        alert('Error al generar el archivo CSV');
    }
}

/**
 * Exportar datos a PDF
 */
function exportarPDF() {
    try {
        const tabla = document.querySelector('.results-table');
        if (!tabla) {
            alert('No hay datos para exportar');
            return;
        }

        // Crear elemento HTML para el PDF
        const element = document.createElement('div');
        element.style.padding = '15px';
        element.style.fontFamily = 'Arial, sans-serif';
        element.style.width = '100%';
        element.style.wordWrap = 'break-word';
        element.style.overflow = 'visible';
        
        // Título
        const titulo = document.createElement('h1');
        titulo.textContent = 'Farma System - ' + getNombreConsulta(currentQueryType || '');
        titulo.style.marginBottom = '10px';
        titulo.style.fontSize = '18px';
        element.appendChild(titulo);
        
        // Fecha de generación
        const fecha = document.createElement('p');
        fecha.textContent = `Fecha de generación: ${new Date().toLocaleString('es-AR')}`;
        fecha.style.marginBottom = '15px';
        fecha.style.fontSize = '11px';
        fecha.style.color = '#666';
        element.appendChild(fecha);
        
        // Clonar tabla
        const tablaClon = tabla.cloneNode(true);
        tablaClon.style.width = '100%';
        tablaClon.style.borderCollapse = 'collapse';
        tablaClon.style.fontSize = '10px';
        tablaClon.style.tableLayout = 'fixed';
        tablaClon.style.wordWrap = 'break-word';
        
        // Estilar tabla para PDF
        tablaClon.querySelectorAll('th').forEach(th => {
            th.style.backgroundColor = '#299b63';
            th.style.color = 'white';
            th.style.padding = '8px';
            th.style.border = '1px solid #ddd';
            th.style.textAlign = 'left';
            th.style.fontWeight = 'bold';
            th.style.wordWrap = 'break-word';
            th.style.whiteSpace = 'normal';
        });
        
        tablaClon.querySelectorAll('td').forEach(td => {
            td.style.padding = '6px';
            td.style.border = '1px solid #ddd';
            td.style.wordWrap = 'break-word';
            td.style.whiteSpace = 'normal';
            td.style.overflow = 'visible';
        });
        
        tablaClon.querySelectorAll('tbody tr:nth-child(even)').forEach(tr => {
            tr.style.backgroundColor = '#f8f9fa';
        });
        
        element.appendChild(tablaClon);
        
        // Configurar opciones del PDF mejoradas para no cortar tablas
        const opt = {
            margin: [8, 8, 8, 8],
            filename: `reporte_${new Date().getTime()}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { 
                scale: 2,
                useCORS: true,
                allowTaint: true,
                logging: false
            },
            jsPDF: { 
                orientation: 'landscape', 
                unit: 'mm', 
                format: 'a4',
                compress: true
            },
            pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
        };
        
        // Generar PDF
        html2pdf().set(opt).from(element).save();
        
        console.log('✅ PDF generado:', opt.filename);
    } catch (error) {
        console.error('❌ Error al exportar PDF:', error);
        alert('Error al generar el PDF');
    }
}

/**
 * Imprimir reporte (abre diálogo de impresión del navegador)
 */
function imprimirReporte() {
    try {
        const tabla = document.querySelector('.results-table');
        if (!tabla) {
            alert('No hay datos para imprimir');
            return;
        }

        // Crear ventana para imprimir
        const ventana = window.open('', '', 'height=600, width=1200');
        
        // Contenido HTML para imprimir
        const html = `
            <!DOCTYPE html>
            <html lang="es">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Imprimir Reporte - Farma System</title>
                <style>
                    * {
                        margin: 0;
                        padding: 0;
                        box-sizing: border-box;
                    }
                    body {
                        font-family: Arial, sans-serif;
                        padding: 15px;
                        background-color: white;
                        color: #333;
                    }
                    h1 {
                        text-align: center;
                        color: #299b63;
                        margin-bottom: 8px;
                        font-size: 20px;
                    }
                    .fecha {
                        text-align: right;
                        font-size: 11px;
                        color: #666;
                        margin-bottom: 15px;
                    }
                    table {
                        width: 100%;
                        border-collapse: collapse;
                        margin-top: 10px;
                        font-size: 10px;
                        table-layout: fixed;
                        word-wrap: break-word;
                    }
                    thead {
                        background-color: #299b63;
                        color: white;
                        display: table-header-group;
                    }
                    th {
                        padding: 8px;
                        text-align: left;
                        border: 1px solid #ddd;
                        font-weight: bold;
                        white-space: normal;
                        word-wrap: break-word;
                    }
                    td {
                        padding: 6px;
                        border: 1px solid #ddd;
                        white-space: normal;
                        word-wrap: break-word;
                        overflow: visible;
                    }
                    tbody tr:nth-child(even) {
                        background-color: #f8f9fa;
                    }
                    @media print {
                        body { 
                            margin: 8px;
                            padding: 8px;
                        }
                        table { 
                            font-size: 10px;
                        }
                        h1 {
                            margin-bottom: 5px;
                            font-size: 18px;
                        }
                        .fecha {
                            margin-bottom: 10px;
                            font-size: 10px;
                        }
                    }
                </style>
            </head>
            <body>
                <h1>Farma System - ${getNombreConsulta(currentQueryType || '')}</h1>
                <div class="fecha">Fecha: ${new Date().toLocaleString('es-AR')}</div>
                ${tabla.outerHTML}
                <script>
                    window.onload = function() {
                        // Pequeño delay para asegurar que la tabla está renderizada
                        setTimeout(function() {
                            window.print();
                        }, 500);
                    }
                </script>
            </body>
            </html>
        `;
        
        ventana.document.write(html);
        ventana.document.close();
        
        console.log('✅ Diálogo de impresión abierto');
    } catch (error) {
        console.error('❌ Error al imprimir:', error);
        alert('Error al abrir el diálogo de impresión');
    }
}

// ========================================
// VALIDACIÓN DE FECHAS
// ========================================

(function() {
    const dateIds = ['fechaInicio1','fechaFin1','fechaInicio4','fechaFin4','fechaInicio5','fechaFin5'];

    function getLocalDateISO() {
        const d = new Date();
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    }

    const today = getLocalDateISO();

    function validateNotFuture(input) {
        if (!input) return;
        if (!input.value) {
            input.setCustomValidity('');
            return;
        }
        if (input.value > today) {
            input.setCustomValidity('La fecha no puede ser mayor al día de hoy');
            input.reportValidity();
        } else {
            input.setCustomValidity('');
        }
    }

    dateIds.forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        el.max = today;
        el.addEventListener('input', () => validateNotFuture(el));
        el.addEventListener('change', () => validateNotFuture(el));
        validateNotFuture(el);
    });
    
    // Validación de rangos de fechas
    const rangos = [
        { desde: 'fechaInicio1', hasta: 'fechaFin1' },
        { desde: 'fechaInicio4', hasta: 'fechaFin4' },
        { desde: 'fechaInicio5', hasta: 'fechaFin5' }
    ];
    
    rangos.forEach(rango => {
        const inputDesde = document.getElementById(rango.desde);
        const inputHasta = document.getElementById(rango.hasta);
        
        if (!inputDesde || !inputHasta) return;
        
        inputDesde.addEventListener('change', () => {
            const valorDesde = inputDesde.value;
            if (valorDesde) {
                // Establecer mínimo de fecha hasta = fecha desde
                inputHasta.setAttribute('min', valorDesde);
                // Si no hay fecha hasta, establecer hoy por defecto
                if (!inputHasta.value) {
                    inputHasta.value = today;
                }
                // Si fecha hasta es anterior a fecha desde, ajustarla
                if (inputHasta.value && inputHasta.value < valorDesde) {
                    inputHasta.value = valorDesde;
                }
            }
        });
        
        inputHasta.addEventListener('change', () => {
            const valorHasta = inputHasta.value;
            const valorDesde = inputDesde.value;
            // Si hay fecha hasta pero no fecha desde, establecer fecha desde como hoy
            if (valorHasta && !valorDesde) {
                inputDesde.value = today;
                inputHasta.setAttribute('min', today);
            }
            // Validar que fecha hasta no sea anterior a fecha desde
            if (valorDesde && valorHasta && valorHasta < valorDesde) {
                alert('La fecha hasta no puede ser anterior a la fecha desde');
                inputHasta.value = valorDesde;
            }
        });
    });
})();

// ========================================
// INICIALIZACIÓN
// ========================================

// Cargar datos cuando carga la página
document.addEventListener('DOMContentLoaded', function() {
    cargarObrasSociales();
    cargarEstadosAutorizacion();
    cargarEstadosReintegro();
});
