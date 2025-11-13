/**
 * Modal de Confirmación Reutilizable
 * Uso: await showConfirmationModal('¿Eliminar?', 'Esta acción no se puede deshacer')
 */

function showConfirmationModal(titulo, mensaje, textoAceptar = 'Eliminar', textoCancelar = 'Cancelar') {
    return new Promise((resolve) => {
        // Crear overlay
        const overlay = document.createElement('div');
        overlay.className = 'confirmation-modal-overlay';
        
        // Crear modal
        const modal = document.createElement('div');
        modal.className = 'confirmation-modal';
        
        // Determinar icono y color según el tipo
        const esEliminar = textoAceptar.toLowerCase().includes('eliminar') || titulo.toLowerCase().includes('eliminar');
        const iconoClase = esEliminar ? 'fa-trash-alt' : 'fa-question-circle';
        const colorClase = esEliminar ? 'danger' : 'warning';
        
        modal.innerHTML = `
            <div class="confirmation-modal-content">
                <div class="confirmation-modal-icon ${colorClase}">
                    <i class="fas ${iconoClase}"></i>
                </div>
                <h2 class="confirmation-modal-title">${titulo}</h2>
                <p class="confirmation-modal-message">${mensaje}</p>
                <div class="confirmation-modal-actions">
                    <button class="btn-cancel">${textoCancelar}</button>
                    <button class="btn-accept ${colorClase}">${textoAceptar}</button>
                </div>
            </div>
        `;
        
        overlay.appendChild(modal);
        document.body.appendChild(overlay);
        
        // Handlers
        const btnCancel = modal.querySelector('.btn-cancel');
        const btnAccept = modal.querySelector('.btn-accept');
        
        const cerrar = () => {
            overlay.remove();
        };
        
        const aceptar = () => {
            cerrar();
            resolve(true);
        };
        
        const rechazar = () => {
            cerrar();
            resolve(false);
        };
        
        btnCancel.addEventListener('click', rechazar);
        btnAccept.addEventListener('click', aceptar);
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) rechazar();
        });
        
        // Cerrar con Escape
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                document.removeEventListener('keydown', handleKeyDown);
                rechazar();
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        
        // Focus en botón Cancelar por defecto
        btnCancel.focus();
    });
}

/**
 * Modal de Logout/Despedida
 * Muestra un modal amigable diciendo adiós con loading
 */
function showLogoutModal() {
    return new Promise((resolve) => {
        // Crear overlay
        const overlay = document.createElement('div');
        overlay.className = 'logout-modal-overlay';
        
        // Crear modal
        const modal = document.createElement('div');
        modal.className = 'logout-modal';
        
        modal.innerHTML = `
            <div class="logout-modal-content">
                <div class="logout-spinner">
                    <div class="spinner-circle"></div>
                </div>
                <h2 class="logout-modal-title">¡Hasta luego!</h2>
                <p class="logout-modal-message">Cerrando tu sesión...</p>
                <div class="logout-progress">
                    <div class="progress-bar"></div>
                </div>
            </div>
        `;
        
        overlay.appendChild(modal);
        document.body.appendChild(overlay);
        
        // Animar el progress bar
        setTimeout(() => {
            const progressBar = modal.querySelector('.progress-bar');
            if (progressBar) {
                progressBar.style.width = '100%';
            }
        }, 50);
        
        // Cerrar después de 1 segundo (más rápido)
        setTimeout(() => {
            overlay.remove();
            resolve(true);
        }, 1000);
    });
}

/**
 * Modal de Bienvenida/Login
 * Muestra un modal amigable dando la bienvenida al usuario
 */
function showWelcomeModal(nombreUsuario = 'Usuario') {
    return new Promise((resolve) => {
        // Esperar a que el DOM esté completamente listo
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => mostrarWelcomeModal(nombreUsuario, resolve));
        } else {
            mostrarWelcomeModal(nombreUsuario, resolve);
        }
    });
}

function mostrarWelcomeModal(nombreUsuario, resolve) {
    // Crear overlay
    const overlay = document.createElement('div');
    overlay.className = 'welcome-modal-overlay';
    
    // Crear modal
    const modal = document.createElement('div');
    modal.className = 'welcome-modal';
    
    modal.innerHTML = `
        <div class="welcome-modal-content">
            <div class="welcome-icon">
                <i class="fas fa-check-circle"></i>
            </div>
            <h2 class="welcome-modal-title">¡Bienvenido!</h2>
            <p class="welcome-modal-message">Hola, <strong>${nombreUsuario}</strong></p>
            <p class="welcome-modal-subtitle">Tu sesión se ha iniciado correctamente</p>
            <div class="welcome-progress">
                <div class="progress-bar-welcome"></div>
            </div>
        </div>
    `;
    
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
    
    // Forzar reflow para iniciar animaciones
    void overlay.offsetHeight;
    
    // Animar el progress bar después de que aparezca
    setTimeout(() => {
        const progressBar = modal.querySelector('.progress-bar-welcome');
        if (progressBar) {
            progressBar.style.width = '100%';
        }
    }, 100);
    
    // Cerrar después de 2.5 segundos
    setTimeout(() => {
        overlay.style.opacity = '0';
        overlay.style.transition = 'opacity 0.3s ease';
        setTimeout(() => {
            overlay.remove();
            resolve(true);
        }, 300);
    }, 2500);
}
