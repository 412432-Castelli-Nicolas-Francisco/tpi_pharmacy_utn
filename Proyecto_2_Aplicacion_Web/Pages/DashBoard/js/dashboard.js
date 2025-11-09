/**
 * ============================================
 * DASHBOARD MANAGER
 * Lógica específica del dashboard
 * ============================================
 */

class Dashboard {
    constructor() {
        this.cards = [];
        this.init();
    }

    async init() {
        // Esperar a que el menú esté cargado
        await this.waitForMenu();
        
        // Inicializar funcionalidades del dashboard
        this.setupCardAnimations();
        this.setupCardInteractions();
        this.loadDashboardData();
        
        console.log('✅ Dashboard inicializado correctamente');
    }

    /**
     * Esperar a que el menú esté cargado
     */
    waitForMenu() {
        return new Promise((resolve) => {
            const checkMenu = () => {
                const sidebar = document.querySelector('.sidebar');
                const topbar = document.querySelector('.topbar');
                
                if (sidebar && topbar) {
                    resolve();
                } else {
                    setTimeout(checkMenu, 50);
                }
            };
            checkMenu();
        });
    }

    // ============================================
    // ANIMACIONES DE CARDS
    // ============================================
    setupCardAnimations() {
        this.cards = document.querySelectorAll('.card');
        
        if (this.cards.length === 0) {
            console.log('ℹ️ No se encontraron cards para animar');
            return;
        }
        
        // Intersection Observer para animación al scroll
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry, index) => {
                if (entry.isIntersecting) {
                    setTimeout(() => {
                        entry.target.style.opacity = '1';
                        entry.target.style.transform = 'translateY(0)';
                    }, index * 100);
                    
                    // Dejar de observar una vez animado
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        // Preparar cards para animación
        this.cards.forEach(card => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            observer.observe(card);
        });
    }

    // ============================================
    // INTERACCIONES DE CARDS
    // ============================================
    setupCardInteractions() {
        this.cards.forEach(card => {
            // Efecto hover
            card.addEventListener('mouseenter', () => {
                card.style.transform = 'translateY(-5px)';
                card.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.12)';
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = 'translateY(0)';
                card.style.boxShadow = '';
            });

            // Click en card (opcional)
            card.addEventListener('click', () => {
                this.handleCardClick(card);
            });
        });
    }

    handleCardClick(card) {
        // Aquí puedes agregar lógica cuando se hace click en una card
        console.log('Card clickeada:', card);
        
        // Ejemplo: agregar efecto de "pulso"
        card.style.animation = 'pulse 0.3s ease';
        setTimeout(() => {
            card.style.animation = '';
        }, 300);
    }

    // ============================================
    // CARGA DE DATOS DEL DASHBOARD
    // ============================================
    async loadDashboardData() {
        try {
            // Aquí puedes cargar datos desde una API
            // const response = await fetch('/api/dashboard');
            // const data = await response.json();
            
            // Por ahora, datos de ejemplo
            const data = {
                totalVentas: 15420,
                totalClientes: 342,
                totalProductos: 128,
                ventasHoy: 45
            };

            this.updateDashboardStats(data);
        } catch (error) {
            console.error('Error al cargar datos del dashboard:', error);
        }
    }

    updateDashboardStats(data) {
        // Actualizar estadísticas en el DOM
        const stats = {
            'total-ventas': data.totalVentas,
            'total-clientes': data.totalClientes,
            'total-productos': data.totalProductos,
            'ventas-hoy': data.ventasHoy
        };

        Object.keys(stats).forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                this.animateNumber(element, stats[id]);
            }
        });
    }

    // ============================================
    // UTILIDADES
    // ============================================
    
    /**
     * Animar números (contador)
     */
    animateNumber(element, targetValue, duration = 1000) {
        const startValue = 0;
        const increment = targetValue / (duration / 16); // 60 FPS
        let currentValue = startValue;

        const timer = setInterval(() => {
            currentValue += increment;
            
            if (currentValue >= targetValue) {
                element.textContent = targetValue.toLocaleString('es-AR');
                clearInterval(timer);
            } else {
                element.textContent = Math.floor(currentValue).toLocaleString('es-AR');
            }
        }, 16);
    }

    /**
     * Mostrar notificación
     */
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            background: ${type === 'success' ? '#299b63' : type === 'error' ? '#dc3545' : '#333'};
            color: white;
            padding: 16px 24px;
            border-radius: 12px;
            box-shadow: 0 4px 16px rgba(0,0,0,0.2);
            z-index: 10000;
            animation: slideInRight 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    /**
     * Recargar datos
     */
    refresh() {
        console.log('🔄 Recargando datos del dashboard...');
        this.loadDashboardData();
        this.showNotification('Dashboard actualizado', 'success');
    }
}

// ============================================
// ANIMACIONES CSS
// ============================================
const style = document.createElement('style');
style.textContent = `
    @keyframes pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.05); }
    }
    
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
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

// ============================================
// AUTO-INICIALIZACIÓN
// ============================================
let dashboard;

document.addEventListener('DOMContentLoaded', () => {
    dashboard = new Dashboard();
    
    // Exponer globalmente para uso externo
    window.dashboard = dashboard;
});

// Exponer clase para poder crear instancias
window.Dashboard = Dashboard;