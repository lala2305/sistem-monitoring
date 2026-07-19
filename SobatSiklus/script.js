// ============================
// LOGIN FORM
// ============================

document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  const usernameInput = document.getElementById("username");
  const passwordInput = document.getElementById("password");
  const rememberCheckbox = document.getElementById("remember");
  const closeBtn = document.querySelector(".close");
  const passwordIcon = document.querySelectorAll(".input-box i")[1];

  if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();

      const username = usernameInput?.value.trim() || "";
      const password = passwordInput?.value.trim() || "";
      const remember = rememberCheckbox?.checked || false;

      if (username === "" || password === "") {
        alert("Username dan Password tidak boleh kosong!");
        return;
      }

      if (remember) {
        localStorage.setItem("username", username);
      } else {
        localStorage.removeItem("username");
      }

      alert("Login berhasil!");
      window.location.href = "dashboard.html";
    });
  }

  const savedUsername = localStorage.getItem("username");

  if (savedUsername && usernameInput) {
    usernameInput.value = savedUsername;

    if (rememberCheckbox) {
      rememberCheckbox.checked = true;
    }
  }

  bindConfirmRedirect(
    closeBtn,
    "Apakah Anda ingin keluar dari halaman login?",
    "about:blank",
  );

  submitFormOnEnter(loginForm);

  initInputGlow(".input-box input");

  if (passwordInput && passwordIcon) {
    passwordIcon.style.cursor = "pointer";

    passwordIcon.addEventListener("click", function () {
      if (passwordInput.type === "password") {
        passwordInput.type = "text";
        this.classList.remove("fa-lock");
        this.classList.add("fa-lock-open");
      } else {
        passwordInput.type = "password";
        this.classList.remove("fa-lock-open");
        this.classList.add("fa-lock");
      }
    });
  }
});
