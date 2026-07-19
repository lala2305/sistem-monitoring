document.addEventListener("DOMContentLoaded", () => {
  const recoverForm = document.getElementById("recoverForm");
  const closeBtn = document.querySelector(".close");
  const inputs = document.querySelectorAll(".input-box input");

  if (recoverForm) {
    recoverForm.addEventListener("submit", function (e) {
      e.preventDefault();

      const username = document.getElementById("username")?.value.trim() || "";
      const email = document.getElementById("email")?.value.trim() || "";

      if (username === "") {
        alert("Username tidak boleh kosong!");
        return;
      }

      if (email === "") {
        alert("Email tidak boleh kosong!");
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        alert("Format email tidak valid!");
        return;
      }

      const btn = document.querySelector(".recover-btn");
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = "Recovering...";
      }

      setTimeout(function () {
        alert(
          "Jika username dan email sesuai, link reset password akan dikirim ke email Anda.",
        );

        if (btn) {
          btn.disabled = false;
          btn.innerHTML = "Recover";
        }

        recoverForm.reset();
        document.getElementById("username")?.focus();
      }, 2000);
    });

    document.addEventListener("keypress", function (e) {
      if (e.key === "Enter") {
        recoverForm.requestSubmit();
      }
    });

    document.getElementById("username")?.focus();
  }

  if (closeBtn) {
    closeBtn.addEventListener("click", function () {
      if (confirm("Kembali ke halaman Login?")) {
        window.location.href = "index.html";
      }
    });
  }

  inputs.forEach((input) => {
    input.addEventListener("focus", function () {
      this.parentElement.style.boxShadow = "0 0 18px rgba(255,20,147,.6)";
    });

    input.addEventListener("blur", function () {
      this.parentElement.style.boxShadow = "none";
    });
  });
});
