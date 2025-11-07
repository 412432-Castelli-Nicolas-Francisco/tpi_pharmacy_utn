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

   // const usuario = document.getElementById("usuario").value;
    //const contraseña = document.getElementById("contraseña").value;

    const usuario = "admin";
    const contraseña = "admin123";
    
    try {
        const respuesta = await fetch("https://auth-api-production-1503.up.railway.app/api/User/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ username: usuario, password: contraseña })});
        
        if (!respuesta.ok) {
            alert("Usuario o contraseña incorrectos");
            window.location.href = "/login.html";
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



   

