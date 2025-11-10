<<<<<<< HEAD
function handleLoginButton() {
  const btn = document.getElementById("btn-iniciar-sesion");
  if (!btn) return;
  btn.onclick = null;
  // Si el modal está abierto y la ventana pasa a tamaño mobile, cerrarlo y redirigir
  try {
    if (window.matchMedia("(max-width: 900px)").matches) {
      const modalContainerNow = document.getElementById("modal-container");
      if (
        modalContainerNow &&
        modalContainerNow.querySelector(".modal-overlay")
      ) {
        // cerrar modal al cambiar a mobile (no redirigir)
        modalContainerNow.innerHTML = "";
      }
    }
  } catch (e) {
    // ignore
  }
  if (window.matchMedia("(max-width: 900px)").matches) {
    btn.onclick = function () {
      window.location.href = "../../Pages/Login/login.html";
    };
  } else {
    // usar asignación directa a onclick para evitar múltiples listeners acumulados
    btn.onclick = function () {
=======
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
>>>>>>> fc35c8f609436a372f50366550711f672b1232d3
      const fetchUrl = "../../Pages/Login/login.html";
      fetch(fetchUrl)
        .then((response) => response.text())
        .then((html) => {
          // Extraer solo el contenido del <body> de login.html
          const bodyContent = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
          const modalContainer = document.getElementById("modal-container");
<<<<<<< HEAD
=======

          // Inyectar solo la card del login, sin fondo blanco extra ni botón X
          // Inyectar solo la card del login, sin fondo blanco extra ni botón X
>>>>>>> fc35c8f609436a372f50366550711f672b1232d3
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
          
          const scriptUrl = new URL("login.js", baseResolved).href;

<<<<<<< HEAD
        // Evitar duplicados
        const existingScript = document.querySelector(
          `script[src="${scriptUrl}"]`
        );
        if (existingScript) existingScript.remove();

        const scriptEl = document.createElement("script");
        scriptEl.src = scriptUrl;
        scriptEl.defer = true;
        document.body.appendChild(scriptEl);
          
=======
          // Resolver rutas relativas del HTML recuperado para recurso base
          const basePath = fetchUrl.substring(0, fetchUrl.lastIndexOf("/") + 1); // e.g. ../../Pages/Login/
          const baseResolved = new URL(basePath, window.location.href).href;

>>>>>>> fc35c8f609436a372f50366550711f672b1232d3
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
<<<<<<< HEAD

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
    };
  }
}
handleLoginButton();
window.addEventListener("resize", handleLoginButton);

=======
>>>>>>> fc35c8f609436a372f50366550711f672b1232d3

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

  const closeBtn = document.createElement('button');
  closeBtn.className = 'features-modal-close';
  closeBtn.textContent = 'Cerrar';
  content.appendChild(closeBtn);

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