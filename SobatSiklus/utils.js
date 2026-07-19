/*=====================================================
            UTILS.JS
    Shared frontend utilities for SobatSiklus.
    Loaded before every page script; exposes helpers
    as globals so the page scripts can call them
    directly (the project uses plain <script> tags).
=====================================================*/

// ==========================================
// VALIDATION
// ==========================================

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9]{10,15}$/;
const MIN_PASSWORD_LENGTH = 8;

function validateEmail(value) {
  return EMAIL_REGEX.test((value || "").trim());
}

function validatePhone(value) {
  return PHONE_REGEX.test((value || "").trim());
}

function validatePassword(value) {
  return (value || "").length >= MIN_PASSWORD_LENGTH;
}

// ==========================================
// LOCAL STORAGE (JSON)
// ==========================================

function getStoredJSON(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}

function setStoredJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// ==========================================
// TOAST
// ==========================================

function showToast(message, type) {
  const toast = document.createElement("div");
  toast.className = "toast";
  if (type) toast.classList.add(type);
  toast.textContent = message;
  document.body.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add("show"));

  setTimeout(() => {
    toast.classList.remove("show");
    toast.addEventListener("transitionend", () => toast.remove(), {
      once: true,
    });
  }, 2500);
}

// ==========================================
// IMAGE PREVIEW
// ==========================================

function readImageAsDataURL(file, callback) {
  const reader = new FileReader();
  reader.onload = (e) => callback(e.target.result);
  reader.readAsDataURL(file);
}

function bindImagePreview(input, imageElement, { requireImage = false } = {}) {
  if (!input || !imageElement) return;

  input.addEventListener("change", function () {
    const file = this.files[0];
    if (!file) return;

    if (requireImage && !file.type.startsWith("image/")) {
      alert("File harus berupa gambar.");
      this.value = "";
      return;
    }

    readImageAsDataURL(file, (src) => {
      imageElement.src = src;
    });
  });
}

// ==========================================
// BUTTON LOADING STATE
// ==========================================

function setButtonLoading(button, loadingHTML) {
  if (!button) return "";
  const original = button.innerHTML;
  button.disabled = true;
  button.innerHTML = loadingHTML;
  return original;
}

function resetButton(button, html) {
  if (!button) return;
  button.disabled = false;
  button.innerHTML = html;
}

// ==========================================
// DATE / GREETING
// ==========================================

function formatIndonesianDate(
  date = new Date(),
  options = { weekday: "long", year: "numeric", month: "long", day: "numeric" },
) {
  return date.toLocaleDateString("id-ID", options);
}

function getTimeGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour >= 5 && hour < 11) return "Selamat Pagi ☀️";
  if (hour >= 11 && hour < 15) return "Selamat Siang 🌤️";
  if (hour >= 15 && hour < 18) return "Selamat Sore 🌇";
  return "Selamat Malam 🌙";
}

// ==========================================
// UI BEHAVIOURS
// ==========================================

function initCardHover(selector = ".card", offset = "-8px") {
  document.querySelectorAll(selector).forEach((card) => {
    card.addEventListener("mouseenter", () => {
      card.style.transform = `translateY(${offset})`;
      card.style.transition = ".3s";
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "translateY(0px)";
    });
  });
}

function initActiveMenu(selector) {
  const items = document.querySelectorAll(selector);
  items.forEach((item) => {
    item.addEventListener("click", function () {
      items.forEach((i) => i.classList.remove("active"));
      this.classList.add("active");
    });
  });
}

function initInputGlow(
  selector = ".input-box input",
  shadow = "0 0 15px rgba(255,20,147,.6)",
) {
  document.querySelectorAll(selector).forEach((input) => {
    input.addEventListener("focus", function () {
      this.parentElement.style.boxShadow = shadow;
    });
    input.addEventListener("blur", function () {
      this.parentElement.style.boxShadow = "none";
    });
  });
}

function submitFormOnEnter(form) {
  if (!form) return;
  document.addEventListener("keypress", (e) => {
    if (e.key === "Enter") form.requestSubmit();
  });
}

function bindConfirmRedirect(element, message, target) {
  if (!element) return;
  element.addEventListener("click", (e) => {
    if (e && typeof e.preventDefault === "function") e.preventDefault();
    if (confirm(message)) window.location.href = target;
  });
}
