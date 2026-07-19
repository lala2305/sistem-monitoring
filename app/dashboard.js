// ======================================
// DASHBOARD.JS
// Monitoring Haid
// ======================================

// ================================
// SAPAAN BERDASARKAN WAKTU
// ================================

const currentUser = Session.requireLogin();

const greetingTitle = document.querySelector("header h1");

const hour = new Date().getHours();

let greeting = "";

if (hour >= 5 && hour < 11) {
  greeting = "Selamat Pagi ☀️";
} else if (hour >= 11 && hour < 15) {
  greeting = "Selamat Siang 🌤️";
} else if (hour >= 15 && hour < 18) {
  greeting = "Selamat Sore 🌇";
} else {
  greeting = "Selamat Malam 🌙";
}

greetingTitle.innerHTML = greeting + ", " + (currentUser?.nama || "Lala");

// ================================
// TANGGAL HARI INI
// ================================

const options = {
  weekday: "long",
  year: "numeric",
  month: "long",
  day: "numeric",
};

const today = new Date().toLocaleDateString("id-ID", options);

const headerText = document.querySelector("header p");

headerText.innerHTML = today;

// ================================
// DATA DUMMY
// ================================

const historyData = [5, 6, 5, 5, 6, 5];

const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun"];

// ================================
// CHART BAR
// ================================

const ctx = document.getElementById("cycleChart").getContext("2d");

const cycleChart = new Chart(ctx, {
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
// LOAD DATA SIKLUS DARI RDF STORE
// ================================

const indoMonths = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Ags", "Sep", "Okt", "Nov", "Des"];

if (currentUser) {
  SobatAPI.getCycles(currentUser.userID)
    .then(({ cycles }) => {
      if (!cycles || cycles.length === 0) return;
      const recent = cycles.slice(-6);
      cycleChart.data.labels = recent.map((c) => {
        const month = new Date(c.start).getMonth();
        return Number.isNaN(month) ? c.start : indoMonths[month];
      });
      cycleChart.data.datasets[0].data = recent.map((c) => c.period);
      cycleChart.update();
    })
    .catch((error) => console.error("Gagal memuat siklus:", error));
}

// ================================
// CARD ANIMATION
// ================================

const cards = document.querySelectorAll(".card,.box");

cards.forEach((card) => {
  card.addEventListener("mouseenter", () => {
    card.style.transform = "translateY(-8px)";

    card.style.transition = ".3s";
  });

  card.addEventListener("mouseleave", () => {
    card.style.transform = "translateY(0px)";
  });
});

// ================================
// SIDEBAR MENU ACTIVE
// ================================

const menuItems = document.querySelectorAll(".menu li");

menuItems.forEach((item) => {
  item.addEventListener("click", function () {
    menuItems.forEach((i) => {
      i.classList.remove("active");
    });

    this.classList.add("active");
  });
});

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

logout.addEventListener("click", function () {
  const keluar = confirm("Apakah Anda yakin ingin logout?");

  if (keluar) {
    window.location.href = "index.html";
  }
});
