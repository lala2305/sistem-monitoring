// ==========================================
// PROFILE.JS
// MonitorHaid
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
  // ==========================================
  // PREVIEW FOTO
  // ==========================================

  const photoInput = document.getElementById("photoInput");
  const previewImage = document.getElementById("previewImage");

  bindImagePreview(photoInput, previewImage, { requireImage: true });

  // ==========================================
  // EDIT PROFIL
  // ==========================================

  const profileForm = document.getElementById("profileForm");

  if (profileForm) {
    profileForm.addEventListener("submit", function (e) {
      e.preventDefault();

      const nama = document.getElementById("fullName")?.value.trim() || "";
      const username =
        document.getElementById("usernameProfile")?.value.trim() || "";
      const email = document.getElementById("emailProfile")?.value.trim() || "";
      const hp = document.getElementById("phone")?.value.trim() || "";

      if (nama === "") {
        alert("Nama lengkap wajib diisi.");
        return;
      }

      if (username === "") {
        alert("Username wajib diisi.");
        return;
      }

      if (!validateEmail(email)) {
        alert("Format email tidak valid.");
        return;
      }

      if (hp !== "" && !validatePhone(hp)) {
        alert("Nomor HP tidak valid.");
        return;
      }

      const button = profileForm.querySelector("button[type='submit']");
      setButtonLoading(button, "Menyimpan...");

      setTimeout(() => {
        resetButton(button, "Simpan Perubahan");
        showToast("Profil berhasil diperbarui.");
      }, 1800);
    });
  }

  // ==========================================
  // PASSWORD
  // ==========================================

  const passwordForm = document.getElementById("passwordForm");

  if (passwordForm) {
    passwordForm.addEventListener("submit", function (e) {
      e.preventDefault();

      const oldPass = document.getElementById("oldPassword")?.value || "";
      const newPass = document.getElementById("newPassword")?.value || "";
      const confirmPass =
        document.getElementById("confirmPassword")?.value || "";

      if (oldPass === "") {
        alert("Masukkan password lama.");
        return;
      }

      if (!validatePassword(newPass)) {
        alert("Password minimal 8 karakter.");
        return;
      }

      if (newPass !== confirmPass) {
        alert("Konfirmasi password tidak sesuai.");
        return;
      }

      const btn = passwordForm.querySelector("button[type='submit']");
      setButtonLoading(btn, "Mengubah...");

      setTimeout(() => {
        resetButton(btn, "Ganti Password");
        passwordForm.reset();
        showToast("Password berhasil diperbarui.");
      }, 2000);
    });
  }

  // ==========================================
  // SHOW PASSWORD
  // ==========================================

  const passwordInputs = document.querySelectorAll(
    "#oldPassword,#newPassword,#confirmPassword",
  );

  passwordInputs.forEach((input) => {
    input.addEventListener("dblclick", () => {
      input.type = input.type === "password" ? "text" : "password";
    });
  });

  // ==========================================
  // HOVER CARD
  // ==========================================

  initCardHover(".card");

  // ==========================================
  // COUNTER STATISTIK
  // ==========================================

  const numbers = document.querySelectorAll(".stat h3");

  numbers.forEach((item) => {
    const text = item.innerText;
    const target = parseInt(text);
    if (isNaN(target)) return;

    let value = 0;
    const interval = setInterval(() => {
      value++;
      item.innerText = value;
      if (value >= target) {
        clearInterval(interval);
        item.innerText = text;
      }
    }, 30);
  });

  // ==========================================
  // SIDEBAR ACTIVE
  // ==========================================

  initActiveMenu(".sidebar li");

  // ==========================================
  // LOGOUT
  // ==========================================

  const logout = document.querySelector(".fa-right-from-bracket");
  if (logout) {
    bindConfirmRedirect(
      logout.parentElement,
      "Apakah Anda yakin ingin logout?",
      "index.html",
    );
  }
});

// ==========================================
// AUTO FOCUS
// ==========================================

window.onload = function () {
  const first = document.querySelector("input");

  if (first) {
    first.focus();
  }
};
