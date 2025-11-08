const container = document.querySelector(".container");
const registerBtn = document.querySelector(".register-btn");
const loginBtn = document.querySelector(".login-btn");
const loginForm = document.querySelector(".form-box.login");
const registerForm = document.querySelector(".form-box.register");
const errorElLogin = document.querySelector('.form-box.login .error p');
const errorElRegister = document.querySelector('.form-box.register .error p');
const loginInputs = document.querySelectorAll('#usuario, #contraseña');
const registerInputs = document.querySelectorAll('#newUsuario, #newContraseña, #email');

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
      showError("Usuario o contraseña incorrectos.", errorElLogin);
      return;
    }

    const data = await respuesta.json();
    console.log("Login OK", data.token);

    document.cookie = `token=${data.token}; path=/; max-age=3600; samesite=lax`;

    window.location.href = "../DashBoard/dashboard.html";

  } catch (error) {
    console.error("Error en la solicitud:", error);
  }
});

registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  console.log("Registro enviado");
  const usuario = document.getElementById("newUsuario").value;
  const contraseña = document.getElementById("newContraseña").value;
  const email = document.getElementById("email").value;
  if (contraseña.length < 3) {
    console.log("estilo error");
    showError("La contraseña debe tener al menos 3 caracteres.", errorElRegister);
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
      showError("Error al registrar el usuario.", errorElRegister);
      return;
    }
    const data = await respuesta.json();
    console.log("Registro OK", data);
    alert("Usuario registrado con éxito. Ahora puedes iniciar sesión.");
    container.classList.remove("active");
  } catch (error) {
    console.error("Error en la solicitud:", error);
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
    input.type = input.type === 'password' ? 'text' : 'password';
}

document.getElementById('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Iniciando sesión...');
});

document.getElementById('registerForm').addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Creando cuenta...');
});
