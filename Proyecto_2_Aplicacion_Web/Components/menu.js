/**
 * ============================================
 * MENU MANAGER
 * Gestiona topbar, sidebar y sus interacciones
 * ============================================
 */

class MenuManager {
    constructor() {
        this.mobileBreakpoint = 768;
        this.sidebar = null;
        this.menuToggle = null;
        this.overlay = null;
        this.dropdowns = null;
    }

    /**
     * Cargar y renderizar el menú desde el archivo HTML
     */
    async load() {
        try {
            const response = await fetch('../../components/menu.html');
            if (!response.ok) throw new Error('No se pudo cargar el menú');
            
            const menuHTML = await response.text();
            
            // Insertar el menú al inicio del container
            const container = document.querySelector('.container');
            if (!container) {
                console.error('❌ No se encontró el contenedor .container');
                return;
            }

            // Insertar el HTML del menú
            container.insertAdjacentHTML('afterbegin', menuHTML);
            // Normalizar rutas de los enlaces del menú para evitar paths con 'Pages/Pages/..'
            this.normalizeLinks();
            
            // Inicializar referencias
            this.sidebar = document.querySelector('.sidebar');
            this.dropdowns = document.querySelectorAll('.dropdown-container');
            
            // Inicializar funcionalidades
            this.init();
            
            console.log('✅ Menú cargado correctamente');
        } catch (error) {
            console.error('❌ Error al cargar el menú:', error);
        }
    }

    /**
     * Inicializar todas las funcionalidades del menú
     */
    init() {
        this.setupMobileMenu();
        this.setupDropdowns();
        this.setupDateTime();
        this.setupResponsive();
        this.setActivePage();
    }

    // ============================================
    // MENÚ MÓVIL
    // ============================================
    setupMobileMenu() {
        this.createMenuToggle();
        this.createOverlay();

        this.menuToggle = document.querySelector('.menu-toggle');
        this.overlay = document.querySelector('.sidebar-overlay');

        // Toggle del menú
        this.menuToggle?.addEventListener('click', () => {
            this.toggleMobileMenu();
        });

        // Cerrar al hacer click en el overlay
        this.overlay?.addEventListener('click', () => {
            this.closeMobileMenu();
        });

        // Cerrar al hacer click en un link (excepto dropdowns)
        const navLinks = document.querySelectorAll('.sidebar .nav-link:not(.dropdown-toggle)');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                if (window.innerWidth <= this.mobileBreakpoint) {
                    this.closeMobileMenu();
                }
            });
        });

        // Cerrar con tecla ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.sidebar?.classList.contains('active')) {
                this.closeMobileMenu();
            }
        });
    }

    createMenuToggle() {
        const toggle = document.createElement('button');
        toggle.className = 'menu-toggle';
        toggle.innerHTML = `
            <span></span>
            <span></span>
            <span></span>
        `;
        toggle.setAttribute('aria-label', 'Toggle menu');
        toggle.setAttribute('aria-expanded', 'false');
        
        const logo = document.querySelector('.logo');
        logo?.parentNode.insertBefore(toggle, logo);
    }

    createOverlay() {
        let overlay = document.querySelector('.sidebar-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.className = 'sidebar-overlay';
            document.body.appendChild(overlay);
        }
    }

    toggleMobileMenu() {
        const isActive = this.sidebar?.classList.toggle('active');
        this.overlay?.classList.toggle('active', isActive);
        this.menuToggle?.classList.toggle('active', isActive);
        this.menuToggle?.setAttribute('aria-expanded', isActive);
        document.body.style.overflow = isActive ? 'hidden' : '';
    }

    closeMobileMenu() {
        this.sidebar?.classList.remove('active');
        this.overlay?.classList.remove('active');
        this.menuToggle?.classList.remove('active');
        this.menuToggle?.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    }

    // ============================================
    // DROPDOWNS
    // ============================================
    setupDropdowns() {
        this.dropdowns?.forEach(dropdown => {
            const toggle = dropdown.querySelector('.dropdown-toggle');
            const menu = dropdown.querySelector('.dropdown-menu');
            
            if (!toggle || !menu) return;

            // Click en el toggle
            toggle.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleDropdown(dropdown);
            });
        });

        // Cerrar dropdowns al hacer click fuera
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.dropdown-container')) {
                this.closeAllDropdowns();
            }
        });
    }

    toggleDropdown(dropdown) {
        const isOpen = dropdown.classList.contains('open');
        
        // Cerrar otros dropdowns
        this.dropdowns?.forEach(dd => {
            if (dd !== dropdown) {
                this.closeDropdown(dd);
            }
        });
        
        // Toggle el actual
        if (isOpen) {
            this.closeDropdown(dropdown);
        } else {
            this.openDropdown(dropdown);
        }
    }

    openDropdown(dropdown) {
        const menu = dropdown.querySelector('.dropdown-menu');
        dropdown.classList.add('open');
        
        const height = menu.scrollHeight;
        menu.style.maxHeight = height + 'px';
        
        dropdown.querySelector('.dropdown-toggle')?.setAttribute('aria-expanded', 'true');
    }

    closeDropdown(dropdown) {
        const menu = dropdown.querySelector('.dropdown-menu');
        dropdown.classList.remove('open');
        menu.style.maxHeight = '0';
        
        dropdown.querySelector('.dropdown-toggle')?.setAttribute('aria-expanded', 'false');
    }

    closeAllDropdowns() {
        this.dropdowns?.forEach(dropdown => {
            this.closeDropdown(dropdown);
        });
    }

    // ============================================
    // FECHA Y HORA EN TIEMPO REAL
    // ============================================
    setupDateTime() {
        const updateDateTime = () => {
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
        };

        // Actualizar inmediatamente
        updateDateTime();
        
        // Actualizar cada segundo
        setInterval(updateDateTime, 1000);
    }

    // ============================================
    // RESPONSIVE
    // ============================================
    setupResponsive() {
        let resizeTimer;
        
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                this.handleResize();
            }, 250);
        });

        // Ejecutar al cargar
        this.handleResize();
    }

    handleResize() {
        const width = window.innerWidth;

        // Cerrar menú móvil al cambiar a desktop
        if (width > this.mobileBreakpoint) {
            this.closeMobileMenu();
            this.closeAllDropdowns();
        }

        // Cerrar dropdowns en modo colapsado (tablet)
        if (width > this.mobileBreakpoint && width <= 992) {
            this.closeAllDropdowns();
        }
    }

    // ============================================
    // PÁGINA ACTIVA
    // ============================================
    setActivePage() {
        const currentPath = window.location.pathname;
        const navItems = document.querySelectorAll('.sidebar .nav-item');
        
        navItems.forEach(item => {
            const link = item.querySelector('.nav-link');
            const href = link?.getAttribute('href');
            
            // Si el href coincide con la ruta actual
            if (href && currentPath.includes(href.split('/').pop().split('.')[0])) {
                item.classList.add('active');
                
                // Si está dentro de un dropdown, abrirlo
                const parentDropdown = item.closest('.dropdown-container');
                if (parentDropdown && !parentDropdown.querySelector('.dropdown-toggle')) {
                    // Es un item hijo del dropdown
                    const mainDropdown = parentDropdown.parentElement.closest('.dropdown-container');
                    if (mainDropdown) {
                        mainDropdown.classList.add('active');
                        this.openDropdown(mainDropdown);
                    }
                }
            } else {
                item.classList.remove('active');
            }
        });
    }

    // ============================================
    // NORMALIZAR ENLACES
    // ============================================
    /**
     * Convierte rutas relativas como "../Pages/Informe/informe.html" en rutas
     * relativas al root del sitio, evitando duplicar "Pages/Pages/..." cuando
     * el menú se inserta en páginas dentro de la carpeta `Pages/`.
     */
    normalizeLinks() {
        try {
            const links = document.querySelectorAll('.sidebar a.nav-link, .sidebar a.dropdown-link');

            // Determinar la parte de ruta hasta (pero sin) /Pages/ si existe
            const path = window.location.pathname || '';
            const idx = path.indexOf('/Pages/');
            const rootBase = idx !== -1 ? path.slice(0, idx) : '';

            links.forEach(a => {
                const href = a.getAttribute('href');
                if (!href) return;

                // Normalizar: eliminar prefijos ../ repetidos
                const normalized = href.replace(/^(\.\.\/)+/, '');

                // Si la ruta resultante comienza con 'Pages/' o 'pages/' (según convención),
                // la haremos relativa al rootBase para evitar duplicados: rootBase + '/' + normalized
                if (/^pages\//i.test(normalized) || /^Pages\//.test(normalized)) {
                    const newHref = (rootBase + '/' + normalized).replace(/\/+/g, '/');
                    a.setAttribute('href', newHref);
                }

                // Si la ruta original empezaba con './' o '/', la dejamos tal cual.
            });
        } catch (error) {
            console.warn('No se pudieron normalizar enlaces del menú:', error);
        }
    }

    // ============================================
    // UTILIDADES PÚBLICAS
    // ============================================
    
    /**
     * Marcar manualmente una página como activa
     * @param {string} pageName - Nombre de la página (data-page)
     */
    setActiveByName(pageName) {
        const navItems = document.querySelectorAll('.sidebar .nav-item');
        
        navItems.forEach(item => {
            if (item.dataset.page === pageName) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
    }
}

// ============================================
// AUTO-INICIALIZACIÓN
// ============================================
const menuManager = new MenuManager();

document.addEventListener('DOMContentLoaded', async () => {
    await menuManager.load();
});

// Exportar para uso externo
window.menuManager = menuManager;