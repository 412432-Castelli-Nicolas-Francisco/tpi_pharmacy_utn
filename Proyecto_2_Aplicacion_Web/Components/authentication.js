(function () {
  const LOGIN_URL = "../Login/login.html";
  function getToken() {
    const tokenRow = document.cookie
      .split("; ")
      .find((row) => row.startsWith("token="));
    return tokenRow ? tokenRow.split("=")[1] : null;
  }
  if (getToken() === undefined || getToken() === null) {
    window.location.href = LOGIN_URL;
  }
})();
