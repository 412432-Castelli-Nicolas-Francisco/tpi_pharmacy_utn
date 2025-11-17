
document.addEventListener('DOMContentLoaded', function() {
    fetch("http://localhost:5002/api/usuarios/generate-token/admin")
        .then(response => response.json())
        .then(data => {
            document.cookie = `token=${data.token}; path=/; max-age=3600; samesite=lax`;
            console.log("Token almacenado en la cookie.");
        })
        .catch(error => {
            console.error("Error al obtener el token:", error);
        });
});