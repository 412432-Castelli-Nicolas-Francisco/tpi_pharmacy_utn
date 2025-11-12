// ========================================
// CONFIGURACIÓN DE LA API
// ========================================

const API_CONFIG = {
    baseUrl: 'https://pharm-api-production.up.railway.app' // URL de tu API
};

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
                    while (combo.options.length > 1) {
                        combo.remove(1);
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

    if (!obraSocial) {
        alert('Por favor seleccione una obra social');
        return null;
    }

    const params = {
        obraSocial: obraSocial
    };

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

    return await fetchAPI('/api/informes/reintegros-obras-sociales', params);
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
                    item.totalAReintegrar != null ? `$${item.totalAReintegrar}` : '-'
                ];
            });
            break;
            
        case 'ventas-obra-social':
            headers = ['Obra Social', 'Cant. Ventas', 'Clientes Distintos', 'Total Recaudado', 'Promedio Venta', 'Porcentaje Total Recaudado', 'Reintegros Pendientes'];
            rows = data.map(item => [
                item.obraSocial != null ? item.obraSocial : '-',
                item.cantidadVentas != null ? item.cantidadVentas : '-',
                item.clientesDistintos != null ? item.clientesDistintos : '-',
                item.totalRecaudado != null ? `$${item.totalRecaudado}` : '-',
                item.promedioVenta != null ? `$${item.promedioVenta}` : '-',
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

// TODO: Implementar exportación real a Excel usando una librería como SheetJS
function exportarExcel() {
    alert('Funcionalidad de exportación a Excel - TODO: Implementar con librería SheetJS');
    // Ejemplo: https://docs.sheetjs.com/docs/getting-started/installation/
}

// TODO: Implementar exportación real a PDF usando una librería como jsPDF
function exportarPDF() {
    alert('Funcionalidad de exportación a PDF - TODO: Implementar con librería jsPDF');
    // Ejemplo: https://github.com/parallax/jsPDF
}

function imprimirReporte() {
    window.print();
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
