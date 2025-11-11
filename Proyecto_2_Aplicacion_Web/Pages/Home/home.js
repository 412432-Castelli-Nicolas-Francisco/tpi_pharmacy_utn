// Temporarily disabled for local front-end work.
// To re-enable: remove the surrounding `if (false) { ... }` wrapper or restore from `backups/js/Pages/Home/home.js`.
if (false) {
  // Inicializar la lógica de los botones de login y registro directamente aquí
  setTimeout(() => {
    const container = modalContainer.querySelector(".container");
    const registerBtn = modalContainer.querySelector(".register-btn");
    const loginBtn = modalContainer.querySelector(".login-btn");
    if (container && registerBtn && loginBtn) {
      registerBtn.onclick = function () {
        container.classList.add("active");
        const registerForm = container.querySelector(".form-box.register");
        if (registerForm) {
          registerForm.style.visibility = "";
          registerForm.style.display = "";
        }
      };
      loginBtn.onclick = function () {
        container.classList.remove("active");
      };
    }
  }, 50); // Espera breve para asegurar que el DOM esté listo
  document
    .getElementById("btn-iniciar-sesion")
    .addEventListener("click", function () {
      const fetchUrl = "../../Pages/Login/login.html";
      fetch(fetchUrl)
        .then((response) => response.text())
        .then((html) => {
          // Extraer solo el contenido del <body> de login.html
          const bodyContent = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
          const modalContainer = document.getElementById("modal-container");

          // Inyectar solo la card del login, sin fondo blanco extra ni botón X
          // Inyectar solo la card del login, sin fondo blanco extra ni botón X
          // Además, ocultar el formulario de registro con un estilo inline para evitar el bug visual inicial
          let loginHtml = bodyContent ? bodyContent[1] : html;
          // Ocultar el form-box.register con un estilo inline
          loginHtml = loginHtml.replace(
            /(<div[^>]*class=["'][^"']*form-box register[^"']*["'][^>]*)(>)/,
            '$1 style="visibility:hidden"$2'
          );
          modalContainer.innerHTML = `
			<div class="modal-overlay" style="
				position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
				background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 9999;">
				${loginHtml}
			</div>
		`;

          // Resolver rutas relativas del HTML recuperado para recurso base
          const basePath = fetchUrl.substring(0, fetchUrl.lastIndexOf("/") + 1); // e.g. ../../Pages/Login/
          const baseResolved = new URL(basePath, window.location.href).href;

          // Extraer y añadir <link rel="stylesheet"> del HTML recuperado (si los hay)
          const linkMatches =
            html.match(/<link[^>]*rel=["']stylesheet["'][^>]*>/gi) || [];
          linkMatches.forEach((linkHtml) => {
            const hrefMatch = linkHtml.match(/href=["']([^"']+)["']/i);
            if (hrefMatch && hrefMatch[1]) {
              const href = hrefMatch[1];
              try {
                const resolvedHref = new URL(href, baseResolved).href;
                if (!document.querySelector(`link[href="${resolvedHref}"]`)) {
                  const linkEl = document.createElement("link");
                  linkEl.rel = "stylesheet";
                  linkEl.href = resolvedHref;
                  document.head.appendChild(linkEl);
                }
              } catch (e) {
                // en caso de paths inválidos, ignorar
              }
            }
          });

          // No cargar login.js dinámicamente, inicializar la lógica aquí
          setTimeout(() => {
            const container = modalContainer.querySelector(".container");
            const registerBtn = modalContainer.querySelector(".register-btn");
            const loginBtn = modalContainer.querySelector(".login-btn");
            if (container && registerBtn && loginBtn) {
              registerBtn.onclick = function () {
                container.classList.add("active");
                const registerForm =
                  container.querySelector(".form-box.register");
                if (registerForm) {
                  registerForm.style.visibility = "";
                  registerForm.style.display = "";
                }
              };
              loginBtn.onclick = function () {
                container.classList.remove("active");
              };
            }
          }, 50);

          // Cerrar modal al hacer click fuera de la card/modal (overlay)
          const overlay = modalContainer.querySelector(".modal-overlay");
          if (overlay) {
            overlay.addEventListener("click", function (e) {
              // Solo cerrar si el click es directamente en el overlay, no en la card/login
              if (e.target === overlay) {
                modalContainer.innerHTML = "";
              }
            });
          }
        });
    });

} // end disabled wrapper



// Animación suave al hacer scroll
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    document.querySelector(this.getAttribute('href')).scrollIntoView({
      behavior: 'smooth'
    });
  });
});

// Animación de entrada para las tarjetas de características
const observerOptions = {
  threshold: 0.2,
  rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry, index) => {
    if (entry.isIntersecting) {
      setTimeout(() => {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }, index * 100);
    }
  });
}, observerOptions);

document.querySelectorAll('.feature-card').forEach(card => {
  card.style.opacity = '0';
  card.style.transform = 'translateY(30px)';
  card.style.transition = 'all 0.6s ease';
  observer.observe(card);
});


// Modal para mostrar las funcionalidades en una vista compacta
function openFeaturesModal() {
  // Try to find existing .features in DOM, otherwise fall back to template
  const features = document.querySelector('.features');
  let clone;
  if (features) {
    clone = features.cloneNode(true);
  } else {
    const tpl = document.getElementById('features-template');
    if (!tpl) return;
    clone = tpl.content.cloneNode(true);
  }

  const overlay = document.createElement('div');
  overlay.className = 'features-modal-overlay';

  const content = document.createElement('div');
  content.className = 'features-modal-content';
  // Append cloned content (DocumentFragment or Element)
  content.appendChild(clone);

  // Crear contenedor de botones
  const buttonContainer = document.createElement('div');
  buttonContainer.style.cssText = 'display: flex; gap: 12px; justify-content: flex-end; padding-top: 24px; border-top: 1px solid #e9ecef;';
  
  const closeBtn = document.createElement('button');
  closeBtn.className = 'features-modal-close';
  closeBtn.textContent = 'Cerrar';
  closeBtn.style.cssText = 'padding: 12px 24px; border: none; background: #f3f4f6; color: #374151; border-radius: 8px; font-weight: 600; cursor: pointer; transition: all 0.3s;';
  
  const startBtn = document.createElement('button');
  startBtn.textContent = 'Comenzar ahora';
  startBtn.style.cssText = 'padding: 12px 24px; border: none; background: linear-gradient(135deg, #299b63 0%, #1f7a4d 100%); color: white; border-radius: 8px; font-weight: 600; cursor: pointer; transition: all 0.3s; box-shadow: 0 4px 15px rgba(41, 155, 99, 0.3);';
  startBtn.onmouseover = () => startBtn.style.transform = 'translateY(-2px)';
  startBtn.onmouseout = () => startBtn.style.transform = 'translateY(0)';
  startBtn.onclick = () => window.location.href = '../Login/login.html';
  
  buttonContainer.appendChild(closeBtn);
  buttonContainer.appendChild(startBtn);
  content.appendChild(buttonContainer);

  overlay.appendChild(content);
  document.body.appendChild(overlay);

  // Desactivar scroll de fondo
  const prevOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';

  function removeModal() {
    if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
    document.body.style.overflow = prevOverflow || '';
  }

  closeBtn.addEventListener('click', removeModal);
  overlay.addEventListener('click', function (e) {
    if (e.target === overlay) removeModal();
  });
}