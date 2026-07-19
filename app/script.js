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
    loginForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      const username = usernameInput?.value.trim() || "";
      const password = passwordInput?.value.trim() || "";
      const remember = rememberCheckbox?.checked || false;

      if (username === "" || password === "") {
        alert("Username dan Password tidak boleh kosong!");
        return;
      }

      try {
        const result = await SobatAPI.login(username, password);
        Session.set(result.user);

        if (remember) {
          localStorage.setItem("username", username);
        } else {
          localStorage.removeItem("username");
        }

        window.location.href = "dashboard.html";
      } catch (error) {
        alert(error.message);
      }
    });
  }

  const savedUsername = localStorage.getItem("username");

  if (savedUsername && usernameInput) {
    usernameInput.value = savedUsername;

    if (rememberCheckbox) {
      rememberCheckbox.checked = true;
    }
  }

  if (closeBtn) {
    closeBtn.addEventListener("click", function () {
      if (confirm("Apakah Anda ingin keluar dari halaman login?")) {
        window.location.href = "about:blank";
      }
    });
  }

  document.addEventListener("keypress", function (e) {
    if (e.key === "Enter" && loginForm) {
      loginForm.requestSubmit();
    }
  });

  const inputs = document.querySelectorAll(".input-box input");

  inputs.forEach((input) => {
    input.addEventListener("focus", function () {
      this.parentElement.style.boxShadow = "0 0 15px rgba(255,20,147,.6)";
    });

    input.addEventListener("blur", function () {
      this.parentElement.style.boxShadow = "none";
    });
  });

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
