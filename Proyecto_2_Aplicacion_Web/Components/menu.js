/* ============================================
   NAVBAR - JavaScript
   ============================================ */

(function() {
    'use strict';

    // Esperar a que el DOM esté listo
    function initNavbar() {
        // ============================================
        // ELEMENTOS DOM
        // ============================================
        const sidebar = document.querySelector('.sidebar');
        const menuToggle = document.querySelector('.menu-toggle');
        const sidebarOverlay = document.querySelector('.sidebar-overlay');
        const dropdownToggles = document.querySelectorAll('.dropdown-toggle');
        const navLinks = document.querySelectorAll('.nav-link');

        // Verificar que los elementos existen
        if (!sidebar || !menuToggle) {
            console.warn('Navbar elements not found');
            return;
        }

        // ============================================
        // FECHA Y HORA
        // ============================================
        function updateDateTime() {
            const now = new Date();
            
            // Formato de hora: HH:MM:SS
            const hours = String(now.getHours()).padStart(2, '0');
            const minutes = String(now.getMinutes()).padStart(2, '0');
            const seconds = String(now.getSeconds()).padStart(2, '0');
            const timeString = `${hours}:${minutes}:${seconds}`;
            
            // Formato de fecha: Día DD de Mes, YYYY
            const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
            const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
                           'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
            
            const dayName = days[now.getDay()];
            const day = now.getDate();
            const monthName = months[now.getMonth()];
            const year = now.getFullYear();
            const dateString = `${dayName} ${day} de ${monthName}, ${year}`;
            
            // Actualizar DOM
            const timeDisplay = document.getElementById('time-display');
            const dateDisplay = document.getElementById('date-display');
            
            // Solo escribir en el DOM si el contenido cambió — reduce repaints y "ticks"
            if (timeDisplay && timeDisplay.textContent !== timeString) {
                timeDisplay.textContent = timeString;
            }

            // La fecha cambia solo una vez al día; evitar reescrituras innecesarias cada segundo
            if (dateDisplay && dateDisplay.textContent !== dateString) {
                dateDisplay.textContent = dateString;
            }
        }

    // Actualizar cada segundo
    updateDateTime();
    setInterval(updateDateTime, 1000);
    // Marcar globalmente que el menú maneja la fecha/hora para evitar duplicados
    try { window.__menuHandlesDateTime = true; } catch (e) { /* ignore */ }

        // ============================================
        // MENÚ MÓVIL
        // ============================================
        function toggleMobileMenu() {
            if (window.innerWidth <= 768) {
                sidebar.classList.toggle('mobile-open');
                sidebarOverlay.classList.toggle('active');
                menuToggle.classList.toggle('active');
                // Mantener aria-expanded en el botón para accesibilidad
                const isOpen = sidebar.classList.contains('mobile-open');
                document.body.style.overflow = isOpen ? 'hidden' : '';
                if (menuToggle) menuToggle.setAttribute('aria-expanded', String(isOpen));
            }
        }

        function closeMobileMenu() {
            if (window.innerWidth <= 768) {
                sidebar.classList.remove('mobile-open');
                sidebarOverlay.classList.remove('active');
                menuToggle.classList.remove('active');
                document.body.style.overflow = '';
                if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
            }
        }

        if (menuToggle) {
            menuToggle.addEventListener('click', toggleMobileMenu);
        }

        if (sidebarOverlay) {
            sidebarOverlay.addEventListener('click', closeMobileMenu);
        }

        // ============================================
        // DROPDOWNS
        // ============================================
        function toggleDropdown(e) {
            e.preventDefault();
            
            // Abrir/cerrar dropdowns (no hay comportamiento de colapso)

            const container = this.closest('.dropdown-container');
            const isOpen = container.classList.contains('open');
            
            // Cerrar otros dropdowns
            document.querySelectorAll('.dropdown-container').forEach(item => {
                if (item !== container) {
                    item.classList.remove('open');
                    const toggle = item.querySelector('.dropdown-toggle');
                    if (toggle) toggle.setAttribute('aria-expanded', 'false');
                }
            });
            
            // Toggle del dropdown actual
            container.classList.toggle('open');
            this.setAttribute('aria-expanded', !isOpen);
        }

        dropdownToggles.forEach(toggle => {
            toggle.addEventListener('click', toggleDropdown);
        });

        // ============================================
        // PÁGINA ACTIVA
        // ============================================
        function setActivePage() {
            const currentPath = window.location.pathname;
            const currentPage = currentPath.split('/').filter(Boolean).pop()?.replace('.html', '') || 'dashboard';
            
            // Remover todas las clases activas
            navLinks.forEach(link => link.classList.remove('active'));
            
            // Encontrar y activar el link actual
            navLinks.forEach(link => {
                const href = link.getAttribute('href');
                if (href && href.includes(currentPage)) {
                    // Si está dentro de un dropdown, activar el PADRE (dropdown-toggle) en lugar del hijo
                    const dropdownContainer = link.closest('.dropdown-container');
                    if (dropdownContainer) {
                        const parentToggle = dropdownContainer.querySelector('.dropdown-toggle');
                        if (parentToggle) {
                            parentToggle.classList.add('active');
                        }
                        dropdownContainer.classList.add('open');
                        if (parentToggle) parentToggle.setAttribute('aria-expanded', 'true');
                    } else {
                        // Si no está en dropdown, activar normalmente
                        link.classList.add('active');
                    }
                }
            });

            // También buscar por data-page
            document.querySelectorAll('.nav-item[data-page]').forEach(item => {
                if (item.dataset.page === currentPage) {
                    const link = item.querySelector('.nav-link');
                    if (link) link.classList.add('active');
                }
            });
        }

        setActivePage();

        // ============================================
        // CERRAR DROPDOWNS AL HACER CLICK EN LINK
        // ============================================
        document.querySelectorAll('.dropdown-link').forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                
                // Cerrar TODOS los dropdowns con animación
                const allContainers = document.querySelectorAll('.dropdown-container');
                allContainers.forEach(container => {
                    // Force reflow para que inicie la transición
                    void container.offsetHeight;
                    container.classList.remove('open');
                    const toggle = container.querySelector('.dropdown-toggle');
                    if (toggle) toggle.setAttribute('aria-expanded', 'false');
                });
                
                console.log('✅ DROPDOWN CERRADO - Animación iniciada');
                
                // Navegar después de que termine la animación
                const href = this.getAttribute('href');
                if (href && href !== '#') {
                    setTimeout(() => {
                        window.location.href = href;
                    }, 350); // Un poco más que los 300ms de la transición
                }
                
                closeMobileMenu();
            });
        });

        // Cerrar dropdowns al hacer click fuera
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.dropdown-container')) {
                document.querySelectorAll('.dropdown-container').forEach(container => {
                    container.classList.remove('open');
                    const toggle = container.querySelector('.dropdown-toggle');
                    if (toggle) toggle.setAttribute('aria-expanded', 'false');
                });
            }
        });

        // ============================================
        // RESPONSIVE HANDLING
        // ============================================
        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                // Cerrar menú móvil si se cambia a desktop
                if (window.innerWidth > 768) {
                    closeMobileMenu();
                } else {
                    // En móvil, asegurar que no haya estado de colapso residual
                    sidebar.classList.remove('collapsed');
                }
            }, 250);
        });

        // ============================================
        // ACCESIBILIDAD - TECLADO
        // ============================================
        document.addEventListener('keydown', (e) => {
            // ESC para cerrar menú móvil
            if (e.key === 'Escape') {
                closeMobileMenu();
            }
        });

        // Focus trap en menú móvil abierto
        sidebar.addEventListener('keydown', (e) => {
            if (window.innerWidth <= 768 && sidebar.classList.contains('mobile-open')) {
                const focusableElements = sidebar.querySelectorAll(
                    'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
                );
                const firstElement = focusableElements[0];
                const lastElement = focusableElements[focusableElements.length - 1];

                if (e.key === 'Tab') {
                    if (e.shiftKey && document.activeElement === firstElement) {
                        e.preventDefault();
                        lastElement.focus();
                    } else if (!e.shiftKey && document.activeElement === lastElement) {
                        e.preventDefault();
                        firstElement.focus();
                    }
                }
            }
        });
        // ============================================
        // CARGAR NOMBRE DE USUARIO
        // ============================================
        const token = document.cookie
            .split("; ")
            .find((row) => row.startsWith("token="))
            .split("=")[1];
        const usernameDisplay = document.getElementById('user-name');
        if (usernameDisplay) {
            fetch('https://pharm-api-production.up.railway.app/api/usuarios/me', {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            .then(response => response.json())
            .then(data => {
                if (data && data.username) {
                    usernameDisplay.textContent = data.username;
                    usernameDisplay.style.textTransform = 'capitalize';
                    usernameDisplay.style.fontWeight = 'bold';
                }
            })
            .catch(error => {
                console.error('Error obteniendo nombre de usuario en el header:', error);
            });
        } else {
            console.log('Elemento para mostrar nombre de usuario no encontrado');
        }
        // ============================================
        // CERRAR SESION
        // ============================================
        const logoutLink = document.getElementById('logout-link');
        if (logoutLink) {
            logoutLink.addEventListener('click', async (e) => {
                e.preventDefault();
                
                // Mostrar modal de despedida con loading
                showLogoutModal();
                
                // Limpiar token
                document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
                
                // Redirigir después de 1 segundo
                setTimeout(() => {
                    window.location.href = '../Home/home.html';
                }, 1000);
            });
        }
    }

    // Inicializar cuando el DOM esté listo
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initNavbar);
    } else {
        // DOM ya está listo
        initNavbar();
    }

})();