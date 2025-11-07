const container = document.querySelector(".container");
const registerBtn = document.querySelector(".register-btn");
const loginBtn = document.querySelector(".login-btn");
const loginForm = document.querySelector(".form-box.login");
const registerForm = document.querySelector(".form-box.register");
const errorElLogin = document.querySelector('.form-box.login .error p');
const errorElRegister = document.querySelector('.form-box.register .error p');
const loginInputs = document.querySelectorAll('#usuario, #contraseña');
const registerInputs = document.querySelectorAll('#newUsuario, #newContraseña, #email');

function showError(text, errorEl) {
  errorEl.textContent = text;
  errorEl.style.visibility = 'visible';
}

function hideError(errorEl) {
  errorEl.style.visibility = 'hidden';
}

loginInputs.forEach(i => {
  i.addEventListener('input', () => hideError(errorElLogin));
  i.addEventListener('focus', () => hideError(errorElLogin));
});

registerInputs.forEach(i => {
  i.addEventListener('input', () => hideError(errorElRegister));
  i.addEventListener('focus', () => hideError(errorElRegister));
});

if (registerBtn) {
  registerBtn.addEventListener("click", () => {
    if (container) container.classList.add("active");
    // Mostrar el registro si tiene style inline display:none o visibility:hidden
    if (registerForm) {
      registerForm.style.visibility = "";
      registerForm.style.display = "";
    }
    registerBtn.addEventListener("click", () => hideError(errorElLogin));
  });
}

if (loginBtn) {
  loginBtn.addEventListener("click", () => {
    if (container) container.classList.remove("active");
  });
  loginBtn.addEventListener("click", () => hideError(errorElRegister));
}

// Mobile toggle functionality
const showRegisterMobile = document.querySelector(".show-register-mobile");
const showLoginMobile = document.querySelector(".show-login-mobile");

if (showRegisterMobile) {
  showRegisterMobile.addEventListener("click", (e) => {
    e.preventDefault();
    // animación: fade out del login, luego mostrar register con fade in
    if (!loginForm || !registerForm) return;
    if (registerForm.classList.contains("active-mobile")) return;
    loginForm.classList.add("fade-out");
    const onLoginFadeOut = () => {
      loginForm.classList.remove("fade-out");
      loginForm.classList.remove("active-mobile");
      loginForm.removeEventListener("animationend", onLoginFadeOut);

      registerForm.classList.add("active-mobile");
      registerForm.classList.add("fade-in");
      const onRegisterFadeIn = () => {
        registerForm.classList.remove("fade-in");
        registerForm.removeEventListener("animationend", onRegisterFadeIn);
      };
      registerForm.addEventListener("animationend", onRegisterFadeIn);
    };
    loginForm.addEventListener("animationend", onLoginFadeOut);
  });
}

if (showLoginMobile) {
  showLoginMobile.addEventListener("click", (e) => {
    e.preventDefault();
    // animación: fade out del register, luego mostrar login con fade in
    if (!loginForm || !registerForm) return;
    if (loginForm.classList.contains("active-mobile")) return;
    registerForm.classList.add("fade-out");
    const onRegisterFadeOut = () => {
      registerForm.classList.remove("fade-out");
      registerForm.classList.remove("active-mobile");
      registerForm.removeEventListener("animationend", onRegisterFadeOut);

      loginForm.classList.add("active-mobile");
      loginForm.classList.add("fade-in");
      const onLoginFadeIn = () => {
        loginForm.classList.remove("fade-in");
        loginForm.removeEventListener("animationend", onLoginFadeIn);
      };
      loginForm.addEventListener("animationend", onLoginFadeIn);
    };
    registerForm.addEventListener("animationend", onRegisterFadeOut);
  });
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
