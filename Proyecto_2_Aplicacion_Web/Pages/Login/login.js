const container = document.querySelector(".container");
const registerBtn = document.querySelector(".register-btn");
const loginBtn = document.querySelector(".login-btn");
const loginForm = document.querySelector("#loginForm");
const registerForm = document.querySelector("#registerForm");
const alertEl = document.getElementById('alert');
const loginInputs = document.querySelectorAll('#usuario, #contraseña');
const registerInputs = document.querySelectorAll('#newUsuario, #newContraseña, #email');

// Limpiar campos de login al cargar la página
document.addEventListener('DOMContentLoaded', () => {
  loginForm.reset();
});

// Alert helpers (accesible: role=status, aria-live=polite en el HTML)
function showAlert(type, message, timeout = 4500) {
  if (!alertEl) {
    // fallback: usar alert de navegador si no existe el contenedor
    console.warn('Contenedor #alert no encontrado, usando alert()');
    alert(message);
    return;
  }
  alertEl.className = `alert ${type}`; // añade la clase del tipo (error, server, success, info)
  alertEl.textContent = message;
  alertEl.classList.remove('hidden');
  alertEl.setAttribute('aria-hidden', 'false');

  clearTimeout(alertEl._hideTimeout);
  alertEl._hideTimeout = setTimeout(() => {
    hideAlert();
  }, timeout);
}

function hideAlert() {
  if (!alertEl) return;
  alertEl.classList.add('hiding');
  setTimeout(() => {
    alertEl.classList.add('hidden');
    alertEl.classList.remove('hiding');
    alertEl.setAttribute('aria-hidden', 'true');
    alertEl.textContent = '';
  }, 220);
  clearTimeout(alertEl._hideTimeout);
}

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const usuario = document.getElementById("usuario").value;
  const contraseña = document.getElementById("contraseña").value;
  try {
    const respuesta = await fetch("https://auth-api-production-1503.up.railway.app/api/User/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ username: usuario, password: contraseña })
    });

    if (!respuesta.ok) {
      // manejar 401/400 como credenciales inválidas
      if (respuesta.status === 401 || respuesta.status === 400) {
        showAlert('error', 'Usuario o contraseña incorrectos.');
        return;
      }
      // otros códigos -> mensaje genérico
      showAlert('error', 'Ocurrió un error. Intente nuevamente.');
      return;
    }

    const data = await respuesta.json();
    console.log("Login OK", data.token);

    // guardar token (ejemplo) y redirigir
    document.cookie = `token=${data.token}; path=/; max-age=3600; samesite=lax`;
    // Limpiar campos del formulario
    loginForm.reset();
    
    // Mostrar modal de bienvenida mientras se carga la página
    const modalPromise = showWelcomeModal(usuario);
    
    // Esperar a que el modal termine su animación antes de redirigir
    // El modal durará 2.5s de animación + 0.3s de fade-out = 2.8s
    setTimeout(() => {
      window.location.href = "../DashBoard/dashboard.html";
    }, 2900);

  } catch (error) {
    console.error("Error en la solicitud:", error);
    // network error o CORS -> servidor caído o no disponible
    showAlert('server', 'El servidor no responde. Intente más tarde.');
  }
});

registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const usuario = document.getElementById("newUsuario")?.value;
  const contraseña = document.getElementById("registerPassword")?.value;
  const email = document.getElementById("newEmail")?.value;

  if (!contraseña || contraseña.length < 3) {
    showAlert('error', 'La contraseña debe tener al menos 3 caracteres.');
    return;
  }

  try {
    const respuesta = await fetch(
      "https://auth-api-production-1503.up.railway.app/api/User/register",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: usuario,
          email: email,
          password: contraseña,
        }),
      }
    );

    if (!respuesta.ok) {
      // mostrar mensaje adecuado
      showAlert('error', 'Error al registrar el usuario.');
      return;
    }

    const data = await respuesta.json();
    console.log("Registro OK", data);
    showAlert('success', 'Usuario registrado con éxito. Ahora puedes iniciar sesión.', 3000);
    // Limpiar campos del formulario
    registerForm.reset();
    // opcional: mover a tab login
    setTimeout(() => {
      switchTab('login');
    }, 1000);

  } catch (error) {
    console.error("Error en la solicitud:", error);
    showAlert('server', 'No se pudo conectar con el servidor. Intenta más tarde.');
  }
});


function switchTab(tab) {
    const tabs = document.querySelectorAll('.tab');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const title = document.getElementById('title');
    const subtitle = document.getElementById('subtitle');

    tabs.forEach(t => t.classList.remove('active'));

    if (tab === 'login') {
        tabs[0].classList.add('active');
        loginForm.classList.remove('hidden');
        registerForm.classList.add('hidden');
        title.textContent = 'Bienvenido';
        subtitle.textContent = 'Ingresa tus credenciales para continuar';
    } else {
        tabs[1].classList.add('active');
        loginForm.classList.add('hidden');
        registerForm.classList.remove('hidden');
        title.textContent = 'Crear Cuenta';
        subtitle.textContent = 'Completa los datos para registrarte';
    }
}

function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const button = event.target.closest('.password-toggle');
    
    if (input.type === 'password') {
        input.type = 'text';
        button.classList.add('active');
    } else {
        input.type = 'password';
        button.classList.remove('active');
    }
}
