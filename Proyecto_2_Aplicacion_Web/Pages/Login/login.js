const container = document.querySelector(".container");
const registerBtn = document.querySelector(".register-btn");
const loginBtn = document.querySelector(".login-btn");
const loginForm = document.querySelector(".form-box.login");
const registerForm = document.querySelector(".form-box.register");

if (registerBtn) {
  registerBtn.addEventListener("click", () => {
    if (container) container.classList.add("active");
    // Mostrar el registro si tiene style inline display:none o visibility:hidden
    if (registerForm) {
      registerForm.style.visibility = "";
      registerForm.style.display = "";
    }
  });
}

if (loginBtn) {
  loginBtn.addEventListener("click", () => {
    if (container) container.classList.remove("active");
  });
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
