// ==========================================
// PROFILE.JS
// MonitorHaid
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
  const currentUser = Session.requireLogin();

  // ==========================================
  // LOAD PROFIL DARI RDF STORE
  // ==========================================

  if (currentUser) {
    SobatAPI.getProfile(currentUser.userID)
      .then(({ profile }) => {
        const fullName = document.getElementById("fullName");
        const usernameProfile = document.getElementById("usernameProfile");
        const emailProfile = document.getElementById("emailProfile");
        const phone = document.getElementById("phone");
        if (fullName) fullName.value = profile.nama || "";
        if (usernameProfile) usernameProfile.value = profile.username || "";
        if (emailProfile) emailProfile.value = profile.email || "";
        if (phone) phone.value = profile.phone || "";
      })
      .catch((error) => showToast(`Gagal memuat profil: ${error.message}`));
  }

  // ==========================================
  // PREVIEW FOTO
  // ==========================================

  const photoInput = document.getElementById("photoInput");
  const previewImage = document.getElementById("previewImage");

  if (photoInput && previewImage) {
    photoInput.addEventListener("change", function () {
      const file = this.files[0];

      if (!file) return;

      if (!file.type.startsWith("image/")) {
        alert("File harus berupa gambar.");
        this.value = "";
        return;
      }

      const reader = new FileReader();
      reader.onload = function (e) {
        previewImage.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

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

      const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!regexEmail.test(email)) {
        alert("Format email tidak valid.");
        return;
      }

      if (hp !== "" && !/^[0-9]{10,15}$/.test(hp)) {
        alert("Nomor HP tidak valid.");
        return;
      }

      const button = profileForm.querySelector("button[type='submit']");
      if (button) {
        button.disabled = true;
        button.innerHTML = "Menyimpan...";
      }

      const restoreButton = () => {
        if (button) {
          button.innerHTML = "Simpan Perubahan";
          button.disabled = false;
        }
      };

      if (!currentUser) {
        restoreButton();
        return;
      }

      SobatAPI.updateProfile({ userID: currentUser.userID, nama, username, email, phone: hp })
        .then(() => {
          Session.set({ ...currentUser, nama, username, email });
          showToast("Profil berhasil diperbarui.");
        })
        .catch((error) => showToast(error.message))
        .finally(restoreButton);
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

      if (newPass.length < 8) {
        alert("Password minimal 8 karakter.");
        return;
      }

      if (newPass !== confirmPass) {
        alert("Konfirmasi password tidak sesuai.");
        return;
      }

      const btn = passwordForm.querySelector("button[type='submit']");
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = "Mengubah...";
      }

      const restoreBtn = () => {
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = "Ganti Password";
        }
      };

      if (!currentUser) {
        restoreBtn();
        return;
      }

      SobatAPI.changePassword({ userID: currentUser.userID, oldPassword: oldPass, newPassword: newPass })
        .then(() => {
          passwordForm.reset();
          showToast("Password berhasil diperbarui.");
        })
        .catch((error) => showToast(error.message))
        .finally(restoreBtn);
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

  const cards = document.querySelectorAll(".card");

  cards.forEach((card) => {
    card.addEventListener("mouseenter", () => {
      card.style.transform = "translateY(-8px)";
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "translateY(0px)";
    });
  });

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

  const menu = document.querySelectorAll(".sidebar li");
  menu.forEach((item) => {
    item.addEventListener("click", function () {
      menu.forEach((i) => i.classList.remove("active"));
      this.classList.add("active");
    });
  });

  // ==========================================
  // LOGOUT
  // ==========================================

  const logout = document.querySelector(".fa-right-from-bracket");
  if (logout && logout.parentElement) {
    logout.parentElement.addEventListener("click", function (e) {
      e.preventDefault();
      if (confirm("Apakah Anda yakin ingin logout?")) {
        window.location.href = "index.html";
      }
    });
  }
});

// ==========================================
// TOAST
// ==========================================

function showToast(message) {
  let toast = document.createElement("div");
  toast.className = "toast";
  toast.innerText = message;
  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.add("show");
  });

  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 500);
  }, 2500);
}

// ==========================================
// AUTO FOCUS
// ==========================================

window.onload = function () {
  const first = document.querySelector("input");

  if (first) {
    first.focus();
  }
};
