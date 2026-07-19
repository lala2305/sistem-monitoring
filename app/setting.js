/*=====================================================
            SETTING.JS
    Sistem Monitoring Haid
    Pengaturan tersimpan di RDF store (Fuseki) via PHP.
=====================================================*/

/*=====================================================
            ELEMENT HTML
=====================================================*/

// Tombol
const btnSave = document.getElementById("saveSetting");
const btnReset = document.getElementById("resetSetting");
const btnCancel = document.getElementById("cancelSetting");

// Profil
const nama = document.getElementById("nama");
const email = document.getElementById("email");
const password = document.getElementById("password");
const confirmPassword = document.getElementById("confirmPassword");
const phone = document.getElementById("phone");
const photo = document.getElementById("photo");

// Siklus
const cycleLength = document.getElementById("cycleLength");
const periodLength = document.getElementById("periodLength");
const predictionMethod = document.getElementById("predictionMethod");
const reminderDay = document.getElementById("reminderDay");

// Toggle
const notifHaid = document.getElementById("notifHaid");
const notifOvulasi = document.getElementById("notifOvulasi");
const notifSubur = document.getElementById("notifSubur");
const notifIstihadho = document.getElementById("notifIstihadho");
const notifCatatan = document.getElementById("notifCatatan");
const notifAir = document.getElementById("notifAir");
const notifArtikel = document.getElementById("notifArtikel");
const fertilePrediction = document.getElementById("fertilePrediction");
const ovulationPrediction = document.getElementById("ovulationPrediction");
const syncRDF = document.getElementById("syncRDF");
const owlReasoning = document.getElementById("owlReasoning");
const sparqlAnalysis = document.getElementById("sparqlAnalysis");
const previewPhoto = document.getElementById("previewPhoto");

/*=====================================================
            DEFAULT SETTING
=====================================================*/

const defaultSetting = {
  nama: "Lala Marwiyah",
  email: "lala@email.com",
  phone: "081234567890",
  cycleLength: "28",
  periodLength: "5 Hari",
  predictionMethod: "Prediksi Otomatis",
  reminderDay: "3 Hari Sebelum",
  notifHaid: true,
  notifOvulasi: true,
  notifSubur: true,
  notifIstihadho: true,
  notifCatatan: false,
  notifAir: false,
  notifArtikel: true,
  fertilePrediction: true,
  ovulationPrediction: true,
  syncRDF: true,
  owlReasoning: true,
  sparqlAnalysis: true,
};

const currentUser = Session.requireLogin();
let setting = { ...defaultSetting };

/*=====================================================
            VALIDASI
=====================================================*/

function validateEmail(emailAddress) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(emailAddress);
}

function validatePassword(passwordValue) {
  return passwordValue.length >= 8;
}

function validatePhone(phoneNumber) {
  const regex = /^[0-9]{10,15}$/;
  return regex.test(phoneNumber);
}

/*=====================================================
            TAMPILKAN KE FORM
=====================================================*/

function loadSetting() {
  nama.value = setting.nama;
  email.value = setting.email;
  phone.value = setting.phone;
  cycleLength.value = setting.cycleLength;
  periodLength.value = setting.periodLength;
  predictionMethod.value = setting.predictionMethod;
  reminderDay.value = setting.reminderDay;

  notifHaid.checked = setting.notifHaid;
  notifOvulasi.checked = setting.notifOvulasi;
  notifSubur.checked = setting.notifSubur;
  notifIstihadho.checked = setting.notifIstihadho;
  notifCatatan.checked = setting.notifCatatan;
  notifAir.checked = setting.notifAir;
  notifArtikel.checked = setting.notifArtikel;
  fertilePrediction.checked = setting.fertilePrediction;
  ovulationPrediction.checked = setting.ovulationPrediction;
  syncRDF.checked = setting.syncRDF;
  owlReasoning.checked = setting.owlReasoning;
  sparqlAnalysis.checked = setting.sparqlAnalysis;
}

/*=====================================================
            LOAD PAGE (dari RDF store)
=====================================================*/

window.addEventListener("load", async () => {
  if (!currentUser) return;
  try {
    const response = await SobatAPI.getSettings(currentUser.userID);
    if (response.setting) {
      setting = { ...defaultSetting, ...response.setting };
    }
  } catch (error) {
    showToast(`Gagal memuat pengaturan: ${error.message}`, "error");
  }
  loadSetting();
});

/*=====================================================
            SIMPAN PENGATURAN
=====================================================*/

function collectSetting() {
  return {
    nama: nama.value.trim(),
    email: email.value.trim(),
    phone: phone.value.trim(),
    cycleLength: cycleLength.value,
    periodLength: periodLength.value,
    predictionMethod: predictionMethod.value,
    reminderDay: reminderDay.value,
    notifHaid: notifHaid.checked,
    notifOvulasi: notifOvulasi.checked,
    notifSubur: notifSubur.checked,
    notifIstihadho: notifIstihadho.checked,
    notifCatatan: notifCatatan.checked,
    notifAir: notifAir.checked,
    notifArtikel: notifArtikel.checked,
    fertilePrediction: fertilePrediction.checked,
    ovulationPrediction: ovulationPrediction.checked,
    syncRDF: syncRDF.checked,
    owlReasoning: owlReasoning.checked,
    sparqlAnalysis: sparqlAnalysis.checked,
  };
}

function validateForm() {
  if (!validateEmail(email.value)) {
    showToast("Email tidak valid.", "error");
    return false;
  }
  if (!validatePhone(phone.value)) {
    showToast("Nomor HP tidak valid.", "error");
    return false;
  }
  if (password && password.value !== "") {
    if (!validatePassword(password.value)) {
      showToast("Password minimal 8 karakter.", "error");
      return false;
    }
    if (password.value !== confirmPassword.value) {
      showToast("Konfirmasi password tidak sesuai.", "error");
      return false;
    }
  }
  return true;
}

async function saveSetting() {
  if (!validateForm()) return;

  setting = collectSetting();
  loadingButton();

  try {
    await SobatAPI.saveSettings({ userID: currentUser.userID, ...setting });
    showToast("Pengaturan berhasil disimpan.");
  } catch (error) {
    showToast(`Gagal menyimpan: ${error.message}`, "error");
  }
}

btnSave.addEventListener("click", saveSetting);

/*=====================================================
            RESET PENGATURAN
=====================================================*/

async function resetSetting() {
  const konfirmasi = confirm(
    "Apakah Anda yakin ingin mengembalikan semua pengaturan ke default?",
  );
  if (!konfirmasi) return;

  setting = { ...defaultSetting };
  loadSetting();

  try {
    await SobatAPI.saveSettings({ userID: currentUser.userID, ...setting });
    showToast("Pengaturan berhasil direset.");
  } catch (error) {
    showToast(`Gagal mereset: ${error.message}`, "error");
  }
}

btnReset.addEventListener("click", resetSetting);

/*=====================================================
            BUTTON BATAL
=====================================================*/

btnCancel.addEventListener("click", function () {
  const keluar = confirm("Batalkan perubahan dan kembali ke Dashboard?");
  if (keluar) {
    window.location.href = "dashboard.html";
  }
});

/*=====================================================
            PREVIEW & SIMPAN FOTO
=====================================================*/

if (photo) {
  photo.addEventListener("change", function () {
    const file = this.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
      if (previewPhoto) previewPhoto.src = e.target.result;
      localStorage.setItem("profilePhoto", e.target.result);
    };
    reader.readAsDataURL(file);
  });
}

const savedPhoto = localStorage.getItem("profilePhoto");
if (savedPhoto && previewPhoto) {
  previewPhoto.src = savedPhoto;
}

/*=====================================================
            LOADING BUTTON
=====================================================*/

function loadingButton() {
  btnSave.disabled = true;
  btnSave.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menyimpan...';
  setTimeout(() => {
    btnSave.disabled = false;
    btnSave.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Simpan Pengaturan';
  }, 1500);
}

/*=====================================================
            TOAST
=====================================================*/

function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add("show"));
  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 500);
  }, 2500);
}
