<<<<<<< Updated upstream
const container = document.querySelector(".container");
const registerBtn = document.querySelector(".register-btn");
const loginBtn = document.querySelector(".login-btn");

registerBtn.addEventListener("click", () => {
  container.classList.add("active");
  // Mostrar el registro si tiene style inline display:none o visibility:hidden
  const registerForm = container.querySelector(".form-box.register");
  if (registerForm) {
    registerForm.style.visibility = "";
    registerForm.style.display = "";
  }
});

loginBtn.addEventListener("click", () => {
  container.classList.remove("active");
});
=======

const container = document.querySelector('.container');
const registerBtn = document.querySelector('.register-btn');
const loginBtn = document.querySelector('.login-btn');
const loginForm = document.getElementById('loginForm');


registerBtn.addEventListener('click', ()=> {
    container.classList.add('active');})

loginBtn.addEventListener('click', ()=>{
    container.classList.remove('active');})

loginForm.addEventListener("submit", async (e) => {
    e.preventDefault(); 

    const usuario = document.getElementById("usuario").value;
    const contraseña = document.getElementById("contraseña").value;
    
    //http://localhost:5002/api/usuarios/generate-token/admin
    try {
        const respuesta = await fetch("http://localhost:5004/api/user/login");
        
        if (!respuesta.ok) {
        alert("Usuario o contraseña incorrectos");
        return;
        }

        const data = await respuesta.json();
        console.log("Login OK", data.token);
        
        document.cookie = `token=${data.token}; path=/; max-age=3600; samesite=lax`;
        

        window.location.href = "../UserHome/userHome.html"; 
    } catch (error) {
        console.error("Error en la solicitud:", error);
    }
});



   
>>>>>>> Stashed changes
