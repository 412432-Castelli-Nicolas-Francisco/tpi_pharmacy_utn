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
        const collapseToggle = document.querySelector('.sidebar-collapse-toggle');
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
            
            if (timeDisplay) timeDisplay.textContent = timeString;
            if (dateDisplay) dateDisplay.textContent = dateString;
        }

        // Actualizar cada segundo
        updateDateTime();
        setInterval(updateDateTime, 1000);

        // ============================================
        // MENÚ MÓVIL
        // ============================================
        function toggleMobileMenu() {
            if (window.innerWidth <= 768) {
                sidebar.classList.toggle('mobile-open');
                sidebarOverlay.classList.toggle('active');
                menuToggle.classList.toggle('active');
                document.body.style.overflow = sidebar.classList.contains('mobile-open') ? 'hidden' : '';
            }
        }

        function closeMobileMenu() {
            if (window.innerWidth <= 768) {
                sidebar.classList.remove('mobile-open');
                sidebarOverlay.classList.remove('active');
                menuToggle.classList.remove('active');
                document.body.style.overflow = '';
            }
        }

        if (menuToggle) {
            menuToggle.addEventListener('click', toggleMobileMenu);
        }

        if (sidebarOverlay) {
            sidebarOverlay.addEventListener('click', closeMobileMenu);
        }

        // ============================================
        // SIDEBAR COLAPSO (DESKTOP)
        // ============================================
        function toggleSidebarCollapse() {
            if (window.innerWidth > 768) {
                sidebar.classList.toggle('collapsed');
                
                // Guardar estado en localStorage
                const isCollapsed = sidebar.classList.contains('collapsed');
                localStorage.setItem('sidebarCollapsed', isCollapsed);
                
                // Cerrar dropdowns al colapsar
                if (isCollapsed) {
                    document.querySelectorAll('.dropdown-container').forEach(container => {
                        container.classList.remove('open');
                        const toggle = container.querySelector('.dropdown-toggle');
                        if (toggle) toggle.setAttribute('aria-expanded', 'false');
                    });
                }
            }
        }

        if (collapseToggle) {
            collapseToggle.addEventListener('click', toggleSidebarCollapse);
        }

        // Restaurar estado del sidebar desde localStorage
        function restoreSidebarState() {
            if (window.innerWidth > 768) {
                const isCollapsed = localStorage.getItem('sidebarCollapsed') === 'true';
                if (isCollapsed) {
                    sidebar.classList.add('collapsed');
                }
            }
        }

        restoreSidebarState();

        // ============================================
        // DROPDOWNS
        // ============================================
        function toggleDropdown(e) {
            e.preventDefault();
            
            // No permitir dropdowns en sidebar colapsado
            if (sidebar.classList.contains('collapsed')) {
                return;
            }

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
                    link.classList.add('active');
                    
                    // Si está dentro de un dropdown, abrirlo
                    const dropdownContainer = link.closest('.dropdown-container');
                    if (dropdownContainer && !sidebar.classList.contains('collapsed')) {
                        dropdownContainer.classList.add('open');
                        const toggle = dropdownContainer.querySelector('.dropdown-toggle');
                        if (toggle) toggle.setAttribute('aria-expanded', 'true');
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
            link.addEventListener('click', () => {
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
                    restoreSidebarState();
                } else {
                    // En móvil, remover clase collapsed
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
    }

    // Inicializar cuando el DOM esté listo
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initNavbar);
    } else {
        // DOM ya está listo
        initNavbar();
    }

})();