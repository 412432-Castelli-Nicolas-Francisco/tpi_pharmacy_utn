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
