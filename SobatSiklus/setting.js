/*=====================================================
            SETTING.JS
    Sistem Monitoring Haid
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

// Semantic

const endpoint = document.getElementById("endpoint");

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
/*=====================================================
        LOAD DATA LOCAL STORAGE
=====================================================*/

let setting = JSON.parse(localStorage.getItem("setting")) || defaultSetting;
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
            LOAD PAGE
=====================================================*/

window.onload = function () {
  loadSetting();
};
const savedPhoto = localStorage.getItem("profilePhoto");

if (savedPhoto) {
  previewPhoto.src = savedPhoto;
}
/*=====================================================
            SIMPAN PENGATURAN
=====================================================*/

function saveSetting() {
  setting.nama = nama.value.trim();

  setting.email = email.value.trim();

  setting.phone = phone.value.trim();

  setting.cycleLength = cycleLength.value;

  setting.periodLength = periodLength.value;

  setting.predictionMethod = predictionMethod.value;

  setting.reminderDay = reminderDay.value;

  // ============================
  // NOTIFIKASI
  // ============================

  setting.notifHaid = notifHaid.checked;

  setting.notifOvulasi = notifOvulasi.checked;

  setting.notifSubur = notifSubur.checked;

  setting.notifIstihadho = notifIstihadho.checked;

  setting.notifCatatan = notifCatatan.checked;

  setting.notifAir = notifAir.checked;

  setting.notifArtikel = notifArtikel.checked;

  // ============================
  // SIKLUS
  // ============================

  setting.fertilePrediction = fertilePrediction.checked;

  setting.ovulationPrediction = ovulationPrediction.checked;

  // ============================
  // SEMANTIC WEB
  // ============================

  setting.syncRDF = syncRDF.checked;

  setting.owlReasoning = owlReasoning.checked;

  setting.sparqlAnalysis = sparqlAnalysis.checked;

  // ============================
  // SIMPAN
  // ============================

  localStorage.setItem(
    "setting",

    JSON.stringify(setting),
  );

  showSuccess();
}
/*=====================================================
        BUTTON SIMPAN
=====================================================*/
/*=====================================================
        VALIDASI FORM
=====================================================*/

if (!validateEmail(email.value)) {
  showToast("Email tidak valid.", "error");

  return;
}

if (!validatePhone(phone.value)) {
  showToast("Nomor HP tidak valid.", "error");

  return;
}

if (password.value !== "") {
  if (!validatePassword(password.value)) {
    showToast("Password minimal 8 karakter.", "error");

    return;
  }

  if (password.value !== confirmPassword.value) {
    showToast("Konfirmasi password tidak sesuai.", "error");

    return;
  }
}
btnSave.addEventListener(
  "click",

  function () {
    saveSetting();
  },
);
/*=====================================================
        SUCCESS MESSAGE
=====================================================*/
loadingButton();

function showSuccess() {
  showToast("Pengaturan berhasil disimpan.");
}
/*=====================================================
            RESET PENGATURAN
=====================================================*/

function resetSetting() {
  const konfirmasi = confirm(
    "Apakah Anda yakin ingin mengembalikan semua pengaturan ke default?",
  );

  if (!konfirmasi) return;

  // kembalikan object ke default
  setting = { ...defaultSetting };

  // simpan kembali
  localStorage.setItem("setting", JSON.stringify(setting));

  // tampilkan kembali ke form
  loadSetting();

  showToast("Pengaturan berhasil direset.");
}
/*=====================================================
            BUTTON RESET
=====================================================*/

btnReset.addEventListener("click", function () {
  resetSetting();
});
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
            PREVIEW FOTO PROFIL
=====================================================*/

const previewPhoto = document.getElementById("previewPhoto");

if (photo) {
  photo.addEventListener("change", function () {
    const file = this.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = function (e) {
      previewPhoto.src = e.target.result;
    };

    reader.readAsDataURL(file);
  });
}
/*=====================================================
        SIMPAN FOTO
=====================================================*/

function savePhoto(file) {
  const reader = new FileReader();

  reader.onload = function (e) {
    localStorage.setItem("profilePhoto", e.target.result);
  };

  reader.readAsDataURL(file);
}
photo.addEventListener("change", function () {
  const file = this.files[0];

  if (!file) return;

  savePhoto(file);

  const reader = new FileReader();

  reader.onload = function (e) {
    previewPhoto.src = e.target.result;
  };

  reader.readAsDataURL(file);
});
/*=====================================================
        VALIDASI EMAIL
=====================================================*/

function validateEmail(emailAddress) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  return regex.test(emailAddress);
}

/*=====================================================
        VALIDASI PASSWORD
=====================================================*/

function validatePassword(passwordValue) {
  return passwordValue.length >= 8;
}

/*=====================================================
        VALIDASI NOMOR HP
=====================================================*/

function validatePhone(phoneNumber) {
  const regex = /^[0-9]{10,15}$/;

  return regex.test(phoneNumber);
}
/*=====================================================
        VALIDASI FORM
=====================================================*/

if (!validateEmail(email.value)) {
  showToast("Email tidak valid.", "error");

  return;
}

if (!validatePhone(phone.value)) {
  showToast("Nomor HP tidak valid.", "error");

  return;
}

if (password.value !== "") {
  if (!validatePassword(password.value)) {
    showToast("Password minimal 8 karakter.", "error");

    return;
  }

  if (password.value !== confirmPassword.value) {
    showToast("Konfirmasi password tidak sesuai.", "error");

    return;
  }
}
/*=====================================================
        VALIDASI FORM
=====================================================*/

if (!validateEmail(email.value)) {
  showToast("Email tidak valid.", "error");

  return;
}

if (!validatePhone(phone.value)) {
  showToast("Nomor HP tidak valid.", "error");

  return;
}

if (password.value !== "") {
  if (!validatePassword(password.value)) {
    showToast("Password minimal 8 karakter.", "error");

    return;
  }

  if (password.value !== confirmPassword.value) {
    showToast("Konfirmasi password tidak sesuai.", "error");

    return;
  }
}
/*=====================================================
            LOADING BUTTON
=====================================================*/

function loadingButton() {
  btnSave.disabled = true;

  btnSave.innerHTML =
    '<i class="fa-solid fa-spinner fa-spin"></i> Menyimpan...';

  setTimeout(() => {
    btnSave.disabled = false;

    btnSave.innerHTML =
      '<i class="fa-solid fa-floppy-disk"></i> Simpan Pengaturan';
  }, 1500);
}
