// Temporarily disabled for local front-end work.
// To re-enable: remove the surrounding `if (false) { ... }` wrapper or restore from `backups/js/Pages/Login/login.js`.
if (false) {
// //const container = document.querySelector('.container');
// const registerBtn = document.querySelector('.register-btn');
// const loginBtn = document.querySelector('.login-btn');
// const loginForm = document.getElementById('loginForm');


// registerBtn.addEventListener('click', () => {
//     container.classList.add('active');
// })

// loginBtn.addEventListener('click', () => {
//     container.classList.remove('active');
// })

// loginForm.addEventListener("submit", async (e) => {
//     e.preventDefault();

//     // const usuario = document.getElementById("usuario").value;
//     //const contraseña = document.getElementById("contraseña").value;

//     const usuario = "admin";
//     const contraseña = "admin123";

//     try {
//         const respuesta = await fetch("https://auth-api-production-1503.up.railway.app/api/User/login", {
//             method: "POST",
//             headers: {
//                 "Content-Type": "application/json"
//             },
//             body: JSON.stringify({ username: usuario, password: contraseña })
//         });

//         if (!respuesta.ok) {
//             alert("Usuario o contraseña incorrectos");
//             window.location.href = "/login.html";
//             return;
//         }

//         const data = await respuesta.json();
//         console.log("Login OK", data.token);

//         document.cookie = `token=${data.token}; path=/; max-age=3600; samesite=lax`;

//         window.location.href = "../UserHome/userHome.html";

//     } catch (error) {
//         console.error("Error en la solicitud:", error);
//     }
// });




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

} // end disabled wrapper
