// ======================================
// DASHBOARD.JS
// Monitoring Haid
// ======================================

// ================================
// SAPAAN BERDASARKAN WAKTU
// ================================

const greetingTitle = document.querySelector("header h1");

greetingTitle.innerHTML = getTimeGreeting() + ", Lala";

// ================================
// TANGGAL HARI INI
// ================================

const headerText = document.querySelector("header p");

headerText.innerHTML = formatIndonesianDate();

// ================================
// DATA DUMMY
// ================================

const historyData = [5, 6, 5, 5, 6, 5];

const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun"];

// ================================
// CHART BAR
// ================================

const ctx = document.getElementById("cycleChart").getContext("2d");

new Chart(ctx, {
  type: "bar",

  data: {
    labels: months,

    datasets: [
      {
        label: "Durasi Haid (Hari)",

        data: historyData,

        backgroundColor: [
          "#F8BBD0",
          "#F48FB1",
          "#EC407A",
          "#E91E63",
          "#D81B60",
          "#C2185B",
        ],

        borderRadius: 10,

        borderSkipped: false,
      },
    ],
  },

  options: {
    responsive: true,

    plugins: {
      legend: {
        display: false,
      },
    },

    scales: {
      y: {
        beginAtZero: true,

        max: 10,

        ticks: {
          stepSize: 1,
        },
      },
    },
  },
});

// ================================
// CARD ANIMATION
// ================================

initCardHover(".card,.box");

// ================================
// SIDEBAR MENU ACTIVE
// ================================

initActiveMenu(".menu li");

// ================================
// BUTTON EDIT PROFILE
// ================================

const editBtn = document.querySelector(".profile-box button");

if (editBtn) {
  editBtn.addEventListener("click", () => {
    alert("Menu Edit Profil akan segera tersedia.");
  });
}

// ================================
// BUTTON ARTIKEL
// ================================

const articleBtn = document.querySelector(".article-box button");

if (articleBtn) {
  articleBtn.addEventListener("click", () => {
    alert("Membuka artikel edukasi...");
  });
}

// ================================
// NOTIFIKASI
// ================================

const bell = document.querySelector(".notification");

bell.addEventListener("click", () => {
  alert("Tidak ada notifikasi baru.");
});

// ================================
// PROGRESS OVULATION
// ================================

const percent = 80;

document.querySelector(".percent span").innerHTML = percent + "%";

// ================================
// AUTO REFRESH JAM
// ================================

setInterval(() => {
  const now = new Date();

  console.log(now.toLocaleTimeString());
}, 1000);

// ================================
// LOGOUT
// ================================

const logout = document.querySelectorAll(".menu li")[5];

bindConfirmRedirect(
  logout,
  "Apakah Anda yakin ingin logout?",
  "index.html",
);
