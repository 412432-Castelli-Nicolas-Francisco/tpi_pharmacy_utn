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
      const fetchUrl = "../../Pages/Login/login.html";
      fetch(fetchUrl)
        .then((response) => response.text())
        .then((html) => {
          // Extraer solo el contenido del <body> de login.html
          const bodyContent = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
          const modalContainer = document.getElementById("modal-container");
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

        // Evitar duplicados
        const existingScript = document.querySelector(
          `script[src="${scriptUrl}"]`
        );
        if (existingScript) existingScript.remove();

        const scriptEl = document.createElement("script");
        scriptEl.src = scriptUrl;
        scriptEl.defer = true;
        document.body.appendChild(scriptEl);
          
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
        }
      });
  });
>>>>>>> 0c38b1e80dff5620d838cc546f94fccbe53052de
