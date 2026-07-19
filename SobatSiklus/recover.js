document.addEventListener("DOMContentLoaded", () => {
  const recoverForm = document.getElementById("recoverForm");
  const closeBtn = document.querySelector(".close");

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

      if (!validateEmail(email)) {
        alert("Format email tidak valid!");
        return;
      }

      const btn = document.querySelector(".recover-btn");
      setButtonLoading(btn, "Recovering...");

      setTimeout(function () {
        alert(
          "Jika username dan email sesuai, link reset password akan dikirim ke email Anda.",
        );

        resetButton(btn, "Recover");

        recoverForm.reset();
        document.getElementById("username")?.focus();
      }, 2000);
    });

    submitFormOnEnter(recoverForm);

    document.getElementById("username")?.focus();
  }

  bindConfirmRedirect(closeBtn, "Kembali ke halaman Login?", "index.html");

  initInputGlow(".input-box input", "0 0 18px rgba(255,20,147,.6)");
});
