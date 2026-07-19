/*==================================================
            ARTIKEL.JS
==================================================*/

// ==========================================
// ELEMENT
// ==========================================

const articleContainer = document.getElementById("articleContainer");
const template = document.getElementById("articleTemplate");
const searchInput = document.getElementById("searchInput");
const filterButtons = document.querySelectorAll(".filter");
const paginationButtons = document.querySelectorAll(".page-number");
const prevPageBtn = document.getElementById("prevPage");
const nextPageBtn = document.getElementById("nextPage");

// ==========================================
// DATA ARTIKEL (Dummy)
// Nanti diganti dari PHP
// ==========================================

let articles = [
  {
    id: 1,
    judul: "Memahami Siklus Menstruasi",
    genre: "Edukasi",
    kategori: "Menstruasi",
    penulis: "Admin",
    tanggal: "27 Juni 2026",
    durasi: "5 Menit",
    thumbnail: "assets/artikel/artikel1.jpg",
    ringkasan:
      "Menstruasi merupakan proses alami yang dialami wanita setiap bulan. Artikel ini menjelaskan siklus menstruasi secara lengkap.",
  },
  {
    id: 2,
    judul: "Makanan Sehat Saat Haid",
    genre: "Nutrisi",
    kategori: "Kesehatan",
    penulis: "Admin",
    tanggal: "28 Juni 2026",
    durasi: "4 Menit",
    thumbnail: "assets/artikel/artikel2.jpg",
    ringkasan:
      "Ketahui makanan yang baik dikonsumsi selama menstruasi agar tubuh tetap sehat.",
  },
  {
    id: 3,
    judul: "Cara Mengurangi Nyeri Haid",
    genre: "Tips",
    kategori: "Menstruasi",
    penulis: "Admin",
    tanggal: "30 Juni 2026",
    durasi: "6 Menit",
    thumbnail: "assets/artikel/artikel3.jpg",
    ringkasan:
      "Beberapa cara sederhana untuk membantu mengurangi nyeri menstruasi.",
  },
  {
    id: 4,
    judul: "Kehamilan dan Perubahan Tubuh",
    genre: "Edukasi",
    kategori: "Kehamilan",
    penulis: "Admin",
    tanggal: "01 Juli 2026",
    durasi: "7 Menit",
    thumbnail: "assets/artikel/artikel4.jpg",
    ringkasan:
      "Pelajari perubahan fisik dan emosional yang terjadi selama kehamilan.",
  },
  {
    id: 5,
    judul: "Tips Meningkatkan Kesuburan",
    genre: "Tips",
    kategori: "Kesuburan",
    penulis: "Admin",
    tanggal: "02 Juli 2026",
    durasi: "5 Menit",
    thumbnail: "assets/artikel/artikel5.jpg",
    ringkasan: "Beberapa cara alami untuk meningkatkan tingkat kesuburan Anda.",
  },
];

// ==========================================
// STATE
// ==========================================

let currentFilter = "Semua";
let currentPage = 1;
let itemsPerPage = 6;

// ==========================================
// RENDER ARTICLES
// ==========================================

function renderArticles(data) {
  articleContainer.innerHTML = "";

  if (data.length === 0) {
    const emptyState = document.getElementById("emptyArticle");
    if (emptyState) {
      emptyState.classList.add("show");
    }
    return;
  }

  const emptyState = document.getElementById("emptyArticle");
  if (emptyState) {
    emptyState.classList.remove("show");
  }

  // Hitung pagination
  const totalPages = Math.ceil(data.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedData = data.slice(startIndex, endIndex);

  paginatedData.forEach((article) => {
    const clone = template.content.cloneNode(true);

    // Set data
    clone.querySelector(".thumbnail").src = article.thumbnail;
    clone.querySelector(".article-title").textContent = article.judul;
    clone.querySelector(".article-summary").textContent = article.ringkasan;
    clone.querySelector(".genre").textContent = article.genre;
    clone.querySelector(".category").textContent = article.kategori;
    clone.querySelector(".badge-category").textContent = article.kategori;
    clone.querySelector(".author").textContent = article.penulis;
    clone.querySelector(".date").textContent = article.tanggal;
    clone.querySelector(".reading-time").textContent = article.durasi;

    // Set IDs for buttons
    clone.querySelector(".read-btn").dataset.id = article.id;
    clone.querySelector(".favorite-btn").dataset.id = article.id;
    clone.querySelector(".bookmark-btn").dataset.id = article.id;

    // Add event listeners
    const readBtn = clone.querySelector(".read-btn");
    const favoriteBtn = clone.querySelector(".favorite-btn");
    const bookmarkBtn = clone.querySelector(".bookmark-btn");

    readBtn.addEventListener("click", () => {
      console.log("Membaca artikel ID:", article.id);
    });

    favoriteBtn.addEventListener("click", (e) => {
      e.target.closest("button").classList.toggle("active");
    });

    bookmarkBtn.addEventListener("click", (e) => {
      e.target.closest("button").classList.toggle("active");
    });

    readBtn.addEventListener("click", () => {
      openModal(article);
    });

    articleContainer.appendChild(clone);
  });

  // Update pagination buttons
  updatePagination(totalPages);
}

// ==========================================
// UPDATE PAGINATION
// ==========================================

function updatePagination(totalPages) {
  // Update page numbers
  paginationButtons.forEach((btn, index) => {
    if (index + 1 <= totalPages) {
      btn.style.display = "block";
      btn.classList.remove("active");
      btn.textContent = index + 1;
      if (index + 1 === currentPage) {
        btn.classList.add("active");
      }
      btn.onclick = () => {
        currentPage = index + 1;
        const filtered =
          currentFilter === "Semua"
            ? articles
            : articles.filter((a) => a.kategori === currentFilter);
        renderArticles(filtered);
        window.scrollTo({ top: 0, behavior: "smooth" });
      };
    } else {
      btn.style.display = "none";
    }
  });

  // Update prev/next buttons
  prevPageBtn.disabled = currentPage === 1;
  nextPageBtn.disabled = currentPage === totalPages;

  prevPageBtn.onclick = () => {
    if (currentPage > 1) {
      currentPage--;
      const filtered =
        currentFilter === "Semua"
          ? articles
          : articles.filter((a) => a.kategori === currentFilter);
      renderArticles(filtered);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  nextPageBtn.onclick = () => {
    if (currentPage < totalPages) {
      currentPage++;
      const filtered =
        currentFilter === "Semua"
          ? articles
          : articles.filter((a) => a.kategori === currentFilter);
      renderArticles(filtered);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };
}

// Initial render — load articles from the RDF store, fall back to dummy data.
(async function loadArticles() {
  try {
    const response = await SobatAPI.getArticles();
    if (response.articles && response.articles.length > 0) {
      articles = response.articles;
    }
  } catch (error) {
    console.error("Gagal memuat artikel dari server:", error);
  }
  renderArticles(articles);
})();

// ==========================================
// SEARCH
// ==========================================

searchInput.addEventListener("keyup", (e) => {
  const keyword = e.target.value.toLowerCase().trim();
  currentPage = 1;

  let filtered = articles;

  // Apply filter kategori
  if (currentFilter !== "Semua") {
    filtered = filtered.filter((a) => a.kategori === currentFilter);
  }

  // Apply search
  if (keyword) {
    filtered = filtered.filter(
      (a) =>
        a.judul.toLowerCase().includes(keyword) ||
        a.kategori.toLowerCase().includes(keyword) ||
        a.genre.toLowerCase().includes(keyword) ||
        a.penulis.toLowerCase().includes(keyword) ||
        a.ringkasan.toLowerCase().includes(keyword),
    );
  }

  renderArticles(filtered);
});

// ==========================================
// FILTER
// ==========================================

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    // Remove active class from all buttons
    filterButtons.forEach((b) => b.classList.remove("active"));

    // Add active class to clicked button
    btn.classList.add("active");

    // Get filter category
    currentFilter = btn.textContent.trim();
    currentPage = 1;

    // Filter articles
    let filtered = articles;
    if (currentFilter !== "Semua") {
      filtered = articles.filter((a) => a.kategori === currentFilter);
    }

    // Apply search if there's any
    const keyword = searchInput.value.toLowerCase().trim();
    if (keyword) {
      filtered = filtered.filter(
        (a) =>
          a.judul.toLowerCase().includes(keyword) ||
          a.kategori.toLowerCase().includes(keyword) ||
          a.genre.toLowerCase().includes(keyword) ||
          a.penulis.toLowerCase().includes(keyword) ||
          a.ringkasan.toLowerCase().includes(keyword),
      );
    }

    renderArticles(filtered);
  });
});

let favoriteArticles =
  JSON.parse(localStorage.getItem("favoriteArticles")) || [];
let bookmarkArticles =
  JSON.parse(localStorage.getItem("bookmarkArticles")) || [];
/*==================================================
        SAVE LOCAL STORAGE
==================================================*/

function saveFavorite() {
  localStorage.setItem(
    "favoriteArticles",

    JSON.stringify(favoriteArticles),
  );
}

function saveBookmark() {
  localStorage.setItem(
    "bookmarkArticles",

    JSON.stringify(bookmarkArticles),
  );
}
/*==================================================
        FAVORITE
==================================================*/

function toggleFavorite(id) {
  const index = favoriteArticles.indexOf(id);

  if (index === -1) {
    favoriteArticles.push(id);
  } else {
    favoriteArticles.splice(index, 1);
  }

  saveFavorite();

  renderArticles(articles);
}
/*==================================================
        BOOKMARK
==================================================*/

function toggleBookmark(id) {
  const index = bookmarkArticles.indexOf(id);

  if (index === -1) {
    bookmarkArticles.push(id);
  } else {
    bookmarkArticles.splice(index, 1);
  }

  saveBookmark();

  renderArticles(articles);
}
/*==================================================
            BAGIAN 5
          MODAL PREVIEW
==================================================*/

// ==========================================
// ELEMENT MODAL
// ==========================================

const articleModal = document.getElementById("articleModal");

const modalImage = document.getElementById("modalImage");

const modalTitle = document.getElementById("modalTitle");

const modalGenre = document.getElementById("modalGenre");

const modalCategory = document.getElementById("modalCategory");

const modalAuthor = document.getElementById("modalAuthor");

const modalDate = document.getElementById("modalDate");

const modalSummary = document.getElementById("modalSummary");

const openArticle = document.getElementById("openArticle");

const closeModal = document.querySelector(".close-modal");
/*==================================================
            OPEN MODAL
==================================================*/

function openModal(article) {
  modalImage.src = article.thumbnail;

  modalTitle.innerHTML = article.judul;

  modalGenre.innerHTML = "📚 " + article.genre;

  modalCategory.innerHTML = "🏷 " + article.kategori;

  modalAuthor.innerHTML = "👤 " + article.penulis;

  modalDate.innerHTML = "📅 " + article.tanggal;

  modalSummary.innerHTML = article.ringkasan;

  articleModal.style.display = "flex";

  // id artikel

  openArticle.dataset.id = article.id;
} /*==================================================
            CLOSE MODAL
==================================================*/

closeModal.addEventListener("click", () => {
  articleModal.style.display = "none";
});

window.addEventListener("click", (e) => {
  if (e.target == articleModal) {
    articleModal.style.display = "none";
  }
});
/*==================================================
        OPEN DETAIL ARTICLE
==================================================*/

openArticle.addEventListener(
  "click",

  () => {
    const id = openArticle.dataset.id;

    window.location.href = "detail-artikel.html?id=" + id;
  },
);
