// =====================================================
// api.js
// Thin client for the PHP/SPARQL backend + session helper.
// Loaded before every page script.
// =====================================================

const API_BASE = "php/";

async function apiRequest(path, { method = "GET", body, params } = {}) {
  let url = API_BASE + path;
  if (params) {
    const qs = new URLSearchParams(params).toString();
    url += (url.includes("?") ? "&" : "?") + qs;
  }
  const options = { method, headers: {} };
  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }
  const response = await fetch(url, options);
  let data = null;
  try {
    data = await response.json();
  } catch (e) {
    data = null;
  }
  if (!response.ok || (data && data.success === false)) {
    const message = (data && data.error) || `Request gagal (${response.status})`;
    throw new Error(message);
  }
  return data;
}

const Session = {
  get() {
    try {
      return JSON.parse(localStorage.getItem("currentUser") || "null");
    } catch (e) {
      return null;
    }
  },
  set(user) {
    localStorage.setItem("currentUser", JSON.stringify(user));
  },
  clear() {
    localStorage.removeItem("currentUser");
  },
  // Redirect to login when there is no authenticated user.
  requireLogin() {
    const user = this.get();
    if (!user || !user.userID) {
      window.location.href = "index.html";
      return null;
    }
    return user;
  },
};

const SobatAPI = {
  login: (username, password) =>
    apiRequest("auth.php", { method: "POST", body: { action: "login", username, password } }),
  register: (payload) =>
    apiRequest("auth.php", { method: "POST", body: { action: "register", ...payload } }),

  getCycles: (userID) => apiRequest("cycles.php", { params: { user: userID } }),
  addCycle: (payload) => apiRequest("cycles.php", { method: "POST", body: payload }),
  startPeriod: (userID, date) =>
    apiRequest("cycles.php", { method: "POST", body: { action: "start", userID, date } }),
  endPeriod: (userID, date) =>
    apiRequest("cycles.php", { method: "POST", body: { action: "end", userID, date } }),

  getDiary: (userID) => apiRequest("diary.php", { params: { user: userID } }),
  saveDiary: (payload) => apiRequest("diary.php", { method: "POST", body: payload }),
  deleteDiary: (userID, date) =>
    apiRequest("diary.php", { method: "DELETE", params: { user: userID, date } }),

  getSettings: (userID) => apiRequest("settings.php", { params: { user: userID } }),
  saveSettings: (payload) => apiRequest("settings.php", { method: "POST", body: payload }),

  getArticles: () => apiRequest("articles.php"),

  getProfile: (userID) => apiRequest("profile.php", { params: { user: userID } }),
  updateProfile: (payload) =>
    apiRequest("profile.php", { method: "POST", body: { action: "updateProfile", ...payload } }),
  changePassword: (payload) =>
    apiRequest("profile.php", { method: "POST", body: { action: "changePassword", ...payload } }),
};
