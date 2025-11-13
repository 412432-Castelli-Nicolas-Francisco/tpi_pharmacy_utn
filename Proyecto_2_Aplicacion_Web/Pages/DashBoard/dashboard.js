// ============================================
// DASHBOARD JAVASCRIPT - SISTEMA COMPLETO
// ============================================

class Dashboard {
  constructor() {
    this.sidebar = document.querySelector(".sidebar");
    this.main = document.querySelector(".main");
    this.dropdowns = document.querySelectorAll(".dropdown-container");
    this.mobileBreakpoint = 768;
    this.init();
  }

  init() {
    this.setupMobileMenu();
    this.setupDropdowns();
    this.setupSearchFocus();
    this.setupCardAnimations();
    this.setupResponsive();
    console.log("✅ Dashboard inicializado correctamente");
  }

  // ============================================
  // MENÚ MÓVIL
  // ============================================
  setupMobileMenu() {
    // Crear botón hamburguesa si no existe
    if (!document.querySelector(".menu-toggle")) {
      this.createMenuToggle();
    }

    const menuToggle = document.querySelector(".menu-toggle");
    const overlay = this.createOverlay();

    // Toggle del menú
    menuToggle?.addEventListener("click", () => {
      this.toggleMobileMenu();
    });

    // Cerrar al hacer click en el overlay
    overlay.addEventListener("click", () => {
      this.closeMobileMenu();
    });

    // Cerrar al hacer click en un link (excepto dropdowns)
    const navLinks = document.querySelectorAll(
      ".sidebar .nav-link:not(.dropdown-toggle)"
    );
    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        if (window.innerWidth <= this.mobileBreakpoint) {
          this.closeMobileMenu();
        }
      });
    });

    // Cerrar con tecla ESC
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.sidebar.classList.contains("active")) {
        this.closeMobileMenu();
      }
    });
  }

  createMenuToggle() {
    const toggle = document.createElement("button");
    toggle.className = "menu-toggle";
    toggle.innerHTML = `
            <span></span>
            <span></span>
            <span></span>
        `;
    toggle.setAttribute("aria-label", "Toggle menu");
    toggle.setAttribute("aria-expanded", "false");

    // Insertar antes del logo
    const logo = document.querySelector(".logo");
    logo.parentNode.insertBefore(toggle, logo);
  }

  createOverlay() {
    let overlay = document.querySelector(".sidebar-overlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.className = "sidebar-overlay";
      document.body.appendChild(overlay);
    }
    return overlay;
  }

  toggleMobileMenu() {
    const isActive = this.sidebar.classList.toggle("active");
    const overlay = document.querySelector(".sidebar-overlay");
    const menuToggle = document.querySelector(".menu-toggle");

    overlay.classList.toggle("active", isActive);
    menuToggle?.classList.toggle("active", isActive);
    menuToggle?.setAttribute("aria-expanded", isActive);

    // Prevenir scroll del body cuando el menú está abierto
    document.body.style.overflow = isActive ? "hidden" : "";
  }

  closeMobileMenu() {
    this.sidebar.classList.remove("active");
    document.querySelector(".sidebar-overlay")?.classList.remove("active");
    document.querySelector(".menu-toggle")?.classList.remove("active");
    document
      .querySelector(".menu-toggle")
      ?.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  // ============================================
  // SKELETONS
  // ============================================
  mostrarSkeletons() {
    // Ocultar datos reales
    document.querySelectorAll(".data-item .number").forEach((item) => {
      item.classList.add("hidden");
    });

    // Mostrar skeletons
    document.querySelectorAll(".skeleton-item").forEach((item) => {
      item.classList.remove("hidden");
    });
    // Ocultar datos de charts
    document.querySelectorAll(".chart-data-item").forEach((item) => {
      item.classList.add("hidden");
      item.classList.remove("fade-in");
    });

    // Mostrar skeletons de charts
    document.querySelectorAll(".skeleton-chart-item").forEach((item) => {
      item.classList.remove("hidden");
    });
  }
  mostrarDatos() {
    // Ocultar skeletons
    document.querySelectorAll(".skeleton-item").forEach((item) => {
      item.classList.add("hidden");
    });

    // Mostrar datos reales con animación
    document.querySelectorAll(".data-item .number").forEach((item, index) => {
      setTimeout(() => {
        item.classList.remove("hidden");
        item.classList.add("fade-in");
      }, index * 100); // Aparecen escalonados
    });
    // Ocultar skeletons de charts
    document.querySelectorAll(".skeleton-chart-item").forEach((item) => {
      item.classList.add("hidden");
    });

    // Mostrar charts reales con animación escalonada
    // Los charts aparecen después de las cards (400ms delay base)
    document.querySelectorAll(".chart-data-item").forEach((item, index) => {
      setTimeout(() => {
        item.classList.remove("hidden");
        item.classList.add("fade-in");
      }, 400 + index * 150); // Espera a que terminen las cards
    });
  }
  // ============================================
  // DROPDOWNS
  // ============================================
  setupDropdowns() {
    this.dropdowns.forEach((dropdown) => {
      const toggle = dropdown.querySelector(".dropdown-toggle");
      const menu = dropdown.querySelector(".dropdown-menu");

      if (!toggle || !menu) return;

      // Click en el toggle
      toggle.addEventListener("click", (e) => {
        e.preventDefault();
        this.toggleDropdown(dropdown);
      });

      // Cerrar otros dropdowns al abrir uno
      dropdown.addEventListener("click", (e) => {
        if (e.target.closest(".dropdown-toggle")) {
          this.closeOtherDropdowns(dropdown);
        }
      });
    });

    // Cerrar dropdowns al hacer click fuera
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".dropdown-container")) {
        this.closeAllDropdowns();
      }
    });
  }

  toggleDropdown(dropdown) {
    const isOpen = dropdown.classList.contains("open");
    const menu = dropdown.querySelector(".dropdown-menu");

    if (isOpen) {
      this.closeDropdown(dropdown);
    } else {
      this.openDropdown(dropdown);
    }
  }

  openDropdown(dropdown) {
    const menu = dropdown.querySelector(".dropdown-menu");
    dropdown.classList.add("open");

    // Calcular altura para animación suave
    const height = menu.scrollHeight;
    menu.style.maxHeight = height + "px";

    // Accesibilidad
    dropdown
      .querySelector(".dropdown-toggle")
      ?.setAttribute("aria-expanded", "true");
  }

  closeDropdown(dropdown) {
    const menu = dropdown.querySelector(".dropdown-menu");
    dropdown.classList.remove("open");
    menu.style.maxHeight = "0";

    // Accesibilidad
    dropdown
      .querySelector(".dropdown-toggle")
      ?.setAttribute("aria-expanded", "false");
  }

  closeOtherDropdowns(currentDropdown) {
    this.dropdowns.forEach((dropdown) => {
      if (dropdown !== currentDropdown) {
        this.closeDropdown(dropdown);
      }
    });
  }

  closeAllDropdowns() {
    this.dropdowns.forEach((dropdown) => {
      this.closeDropdown(dropdown);
    });
  }

  // ============================================
  // BÚSQUEDA
  // ============================================
  setupSearchFocus() {
    const searchInput = document.querySelector(".search input");
    const searchIcon = document.querySelector(".search i");

    // Focus al hacer click en el ícono
    searchIcon?.addEventListener("click", () => {
      searchInput?.focus();
    });

    // Atajo de teclado: Ctrl/Cmd + K para enfocar búsqueda
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        searchInput?.focus();
      }
    });

    // Placeholder animado (opcional)
    if (searchInput) {
      const placeholders = [
        "Buscar productos...",
        "Buscar clientes...",
        "Buscar ventas...",
        "Buscar empleados...",
      ];
      let currentIndex = 0;

      // Cambiar placeholder cada 3 segundos cuando no tiene focus
      setInterval(() => {
        if (document.activeElement !== searchInput) {
          currentIndex = (currentIndex + 1) % placeholders.length;
          searchInput.placeholder = placeholders[currentIndex];
        }
      }, 3000);
    }
  }

  // ============================================
  // ANIMACIONES DE CARDS
  // ============================================
  setupCardAnimations() {
    const cards = document.querySelectorAll(".card");

    // Intersection Observer para animación al scroll
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, index) => {
          if (entry.isIntersecting) {
            setTimeout(() => {
              entry.target.style.opacity = "1";
              entry.target.style.transform = "translateY(0)";
            }, index * 100);
          }
        });
      },
      {
        threshold: 0.1,
      }
    );

    cards.forEach((card) => {
      card.style.opacity = "0";
      card.style.transform = "translateY(20px)";
      card.style.transition = "opacity 0.5s ease, transform 0.5s ease";
      observer.observe(card);
    });
  }

  // ============================================
  // RESPONSIVE
  // ============================================
  setupResponsive() {
    let resizeTimer;

    window.addEventListener("resize", () => {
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
  // UTILIDADES
  // ============================================

  // Marcar item activo en la navegación
  setActiveNavItem(itemSelector) {
    // Remover active de todos
    document.querySelectorAll(".nav-item").forEach((item) => {
      item.classList.remove("active");
    });

    // Agregar active al seleccionado
    const activeItem = document.querySelector(itemSelector);
    if (activeItem) {
      activeItem.classList.add("active");
    }
  }

  // Mostrar notificación (opcional)
  showNotification(message, type = "info") {
    const notification = document.createElement("div");
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            background: ${type === "success" ? "#299b63" : "#333"};
            color: white;
            padding: 16px 24px;
            border-radius: 12px;
            box-shadow: 0 4px 16px rgba(0,0,0,0.2);
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;

    document.body.appendChild(notification);

    setTimeout(() => {
      notification.style.animation = "slideOut 0.3s ease";
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }
}

// ============================================
// INICIALIZAR DASHBOARD
// ============================================
document.addEventListener("DOMContentLoaded", () => {
  const dashboard = new Dashboard();

  // Exponer globalmente para uso externo (opcional)
  window.dashboard = dashboard;

  // Ejemplo de uso: marcar Dashboard como activo
  // dashboard.setActiveNavItem('.nav-item:first-child');

  // Ejemplo de notificación
  // dashboard.showNotification('¡Bienvenido al Dashboard!', 'success');
});

// ============================================
// ANIMACIONES CSS ADICIONALES
// ============================================
const style = document.createElement("style");
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

function updateDateTime() {
  const now = new Date();

  // Formato de hora: HH:MM:SS
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const seconds = String(now.getSeconds()).padStart(2, "0");
  const timeString = `${hours}:${minutes}:${seconds}`;

  // Formato de fecha: Día, DD de Mes de YYYY
  const options = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  };
  const dateString = now.toLocaleDateString("es-AR", options);

  // Actualizar el DOM
  //document.getElementById("time-display").textContent = timeString;
  //document.getElementById("date-display").textContent = dateString;
}

// Actualizar inmediatamente
updateDateTime();

// Actualizar cada segundo
setInterval(updateDateTime, 1000);

// ============================================
// LOGICA DE DATOS
// ============================================

const token = document.cookie
   .split("; ")
   .find((row) => row.startsWith("token="))
   .split("=")[1];

document.addEventListener("DOMContentLoaded", async () => {
  //const dashboard = new Dashboard();
  console.log("working");
  window.dashboard = dashboard;
  window.dashboard.mostrarSkeletons();
  try {
    const respuesta = await fetch(
      "https://pharm-api-production.up.railway.app/api/Empleados/mis-sucursales",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    const data = await respuesta.json();

    const facturas = await fetch(
      "https://pharm-api-production.up.railway.app/api/Facturas/mis-facturas",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    const facturasData = await facturas.json();
    console.log("fac",facturasData);
    

    const facturasDiarias = facturasData.filter((factura) => {
      const fechaFactura = new Date(factura.fecha);
      const fechaHoy = new Date();
      
      // Comparar solo año, mes y día para evitar problemas con hora/zona horaria
      const diaFactura = fechaFactura.getDate();
      const mesFactura = fechaFactura.getMonth();
      const añoFactura = fechaFactura.getFullYear();
      
      const diaHoy = fechaHoy.getDate();
      const mesHoy = fechaHoy.getMonth();
      const añoHoy = fechaHoy.getFullYear();
      
      return diaFactura === diaHoy && mesFactura === mesHoy && añoFactura === añoHoy;
    });

    const totalDiario = facturasDiarias.reduce(
      (acc, factura) => acc + (factura.total || 0),
      0
    );
    console.log("📊 Facturas Diarias:", facturasDiarias.length, "Total:", totalDiario);
    
    const ingresosDiarios = document.getElementById("ingresos");
    if (ingresosDiarios) {
      ingresosDiarios.innerHTML = `$ ${totalDiario.toFixed(2)}`;
    }

    const FacturasUltimos7Dias = facturasData.filter((factura) => {
      const fechaFactura = new Date(factura.fecha);
      const fechaHace7Dias = new Date();
      fechaHace7Dias.setDate(fechaHace7Dias.getDate() - 7);
      return fechaFactura >= fechaHace7Dias;
    });

    const totalUltimos7Dias = FacturasUltimos7Dias.reduce(
      (acc, factura) => acc + (factura.total || 0),
      0
    );
    console.log("📊 Facturas Últimos 7 días:", FacturasUltimos7Dias.length, "Total:", totalUltimos7Dias);

    const ingresosSemanales = document.getElementById("ingresosSemanales");
    if (ingresosSemanales) {
      ingresosSemanales.innerText = `$ ${totalUltimos7Dias.toFixed(2)}`;
    }
    /////////////////////////////
    //  STOCK BAJO /////////
    ////////////////////////

    const medicamentos = await fetch(
      "https://pharm-api-production.up.railway.app/api/medicamentos/stock-bajo?cantidadMinima=10",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    const medicamentosData = await medicamentos.json();

    
    // esta validacion es para que no se rompa el js en cuando
    // usamos este js en una paginaque no existe el nodo a donde hace referencia
    const stock = document.getElementById("stockBajo");
    if (stock) {
      console.log("medicamentosData.length", medicamentosData.length);
      stock.innerHTML = `${medicamentosData.length}`;
    }

    /////////////////////////////
    //  PROXIMOS VENCIMIENTOS  /////////
    ////////////////////////

    const medicamentosTodos = await fetch(
      "https://pharm-api-production.up.railway.app/api/medicamentos",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const medicamentosTodosData = await medicamentosTodos.json();

    const hoy = new Date();

    const treintaDiasDespues = new Date();
    treintaDiasDespues.setDate(hoy.getDate() + 30);

    const medicamentosFiltrados = medicamentosTodosData.filter((m) => {
      const fechaVenc = new Date(m.fechaVencimiento);
      return fechaVenc >= hoy && fechaVenc <= treintaDiasDespues;
    });

    

    const vencimientos = document.getElementById("vencimiento");
    if (vencimientos) {
      vencimientos.innerHTML = `${medicamentosFiltrados.length}`;
    }
    window.dashboard.mostrarDatos();
  } catch (error) {
    console.error("Error:", error);
  }
});
