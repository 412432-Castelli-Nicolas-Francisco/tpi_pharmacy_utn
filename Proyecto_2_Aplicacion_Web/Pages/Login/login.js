//import { fetchPost } from "../Utils/fetch.js";

const container = document.querySelector(".container");
const registerBtn = document.querySelector(".register-btn");
const loginBtn = document.querySelector(".login-btn");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

registerBtn.addEventListener("click", () => {
  container.classList.add("active");
});

loginBtn.addEventListener("click", () => {
  container.classList.remove("active");
});

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const usuario = document.getElementById("usuario").value;
  const contraseña = document.getElementById("contraseña").value;

  try {
   // const response = fetchPost("https://auth-api-production-1503.up.railway.app/api/User/login", {username: usuario, password: contraseña});

    const respuesta = await fetch(
      "https://auth-api-production-1503.up.railway.app/api/User/login",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username: usuario, password: contraseña }),
      }
    );

    if (!respuesta.ok) {
      alert("Usuario o contraseña incorrectos");
      return;
    }

    const data = await respuesta.json();

    document.cookie = `token=${data.token}; path=/; max-age=3600; samesite=lax; secure; `;

    window.location.href = "../UserHome/userHome.html";
  } catch (error) {
    console.error("Error en la solicitud:", error);
  }
});

registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const usuario = document.getElementById("newUsuario").value;
  const contraseña = document.getElementById("newContraseña").value;
  const email = document.getElementById("email").value;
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
      alert("Error al registrar el usuario");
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
