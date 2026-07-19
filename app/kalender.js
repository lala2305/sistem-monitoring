const calendar = document.getElementById("calendar");
const monthYear = document.getElementById("monthYear");
const prevBtn = document.getElementById("prevMonth");
const nextBtn = document.getElementById("nextMonth");
const todayBtn = document.getElementById("todayBtn");
const notificationCount = document.getElementById("notificationCount");
const saveNote = document.getElementById("saveNote");
const saveSymptoms = document.getElementById("saveSymptoms");
const moodInput = document.getElementById("mood");
const waterInput = document.getElementById("water");
const sleepInput = document.getElementById("sleep");
const noteInput = document.getElementById("dailyNote");
const noteList = document.getElementById("noteList");
const symptomInputs = Array.from(document.querySelectorAll(".symptom-item input"));
const summaryCycleDay = document.getElementById("summaryCycleDay");
const summaryPhase = document.getElementById("summaryPhase");
const summaryNextPeriod = document.getElementById("summaryNextPeriod");
const summaryStatus = document.getElementById("summaryStatus");
const averageCycleLabel = document.getElementById("averageCycle");
const averagePeriodLabel = document.getElementById("averagePeriod");
const monthNames = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
const today = new Date();
let currentMonth = today.getMonth();
let currentYear = today.getFullYear();
let selectedDate = formatDate(today);
const defaultCycleHistory = [
  { start: "2026-01-02", length: 28, period: 5, istihadho: ["2026-01-19", "2026-01-20"] },
  { start: "2026-01-30", length: 29, period: 5 },
  { start: "2026-02-28", length: 28, period: 5 },
  { start: "2026-03-28", length: 27, period: 5, istihadho: ["2026-04-13"] },
  { start: "2026-04-24", length: 28, period: 5 },
  { start: "2026-05-22", length: 28, period: 5, istihadho: ["2026-06-08"] },
];
const currentUser = Session.requireLogin();
let cycleHistory = defaultCycleHistory;
let diary = {};
function formatDate(value, month, day) {
  if (value instanceof Date) {
    return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`;
  }
  return `${value}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
function averageCycle() {
  const total = cycleHistory.reduce((sum, item) => sum + Number(item.length), 0);
  return Math.round(total / cycleHistory.length);
}
function averagePeriod() {
  const total = cycleHistory.reduce((sum, item) => sum + Number(item.period), 0);
  return Math.round(total / cycleHistory.length);
}
function getLastPeriodDate() {
  const last = cycleHistory[cycleHistory.length - 1];
  return new Date(last.start);
}
function getIstihadhoDays() {
  const last = cycleHistory[cycleHistory.length - 1];
  return last.istihadho || [];
}
function getCycleInformation() {
  const periodLength = averagePeriod();
  const cycleLength = averageCycle();
  const firstPeriod = getLastPeriodDate();
  const periodDays = [];
  const predictionDays = [];
  const fertileDays = [];
  const ovulationDays = [];
  const istihadho = getIstihadhoDays();
  let cycleStart = new Date(firstPeriod);
  for (let cycleIndex = 0; cycleIndex < 4; cycleIndex += 1) {
    for (let i = 0; i < periodLength; i += 1) {
      const d = new Date(cycleStart);
      d.setDate(d.getDate() + i);
      periodDays.push(formatDate(d));
    }
    const ovulation = new Date(cycleStart);
    ovulation.setDate(ovulation.getDate() + cycleLength - 14);
    ovulationDays.push(formatDate(ovulation));
    for (let i = -5; i <= 1; i += 1) {
      const d = new Date(ovulation);
      d.setDate(d.getDate() + i);
      fertileDays.push(formatDate(d));
    }
    const nextPeriodStart = new Date(cycleStart);
    nextPeriodStart.setDate(nextPeriodStart.getDate() + cycleLength);
    for (let i = 0; i < periodLength; i += 1) {
      const d = new Date(nextPeriodStart);
      d.setDate(d.getDate() + i);
      predictionDays.push(formatDate(d));
    }
    cycleStart = nextPeriodStart;
  }
  return { periodDays, predictionDays, fertileDays, ovulationDays, istihadho };
}
function getCycleDay(dateString) {
  const date = new Date(dateString);
  const begin = getLastPeriodDate();
  const diffDays = Math.round((date - begin) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return null;
  return (diffDays % averageCycle()) + 1;
}
function getCyclePhase(dateString) {
  const { periodDays, predictionDays, fertileDays, ovulationDays, istihadho } = getCycleInformation();
  if (periodDays.includes(dateString)) return { name: "Masa Haid", description: "Fokus istirahat dan hidrasi cukup." };
  if (istihadho.includes(dateString)) return { name: "Istihadho", description: "Perdarahan di luar siklus haid." };
  if (ovulationDays.includes(dateString)) return { name: "Ovulasi", description: "Hari pelepasan sel telur." };
  if (fertileDays.includes(dateString)) return { name: "Masa Subur", description: "Peluang hamil tinggi." };
  if (predictionDays.includes(dateString)) return { name: "Prediksi Haid", description: "Perkiraan menstruasi berikutnya." };
  return { name: "Normal", description: "Tidak dalam fase khusus." };
}
function nextPrediction() {
  const cycleLength = averageCycle();
  const base = getLastPeriodDate();
  const next = new Date(base);
  next.setDate(next.getDate() + cycleLength);
  return next;
}
function renderCalendar(month, year) {
  calendar.innerHTML = "";
  monthYear.textContent = `${monthNames[month]} ${year}`;
  const firstDay = new Date(year, month, 1).getDay();
  const startOffset = firstDay === 0 ? 6 : firstDay - 1;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();
  for (let i = startOffset; i > 0; i -= 1) {
    const dayElement = document.createElement("div");
    dayElement.className = "day other-month";
    dayElement.innerHTML = `<span>${prevMonthDays - i + 1}</span>`;
    calendar.appendChild(dayElement);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const dateString = formatDate(year, month, day);
    const dayElement = document.createElement("div");
    dayElement.className = "day";
    dayElement.dataset.date = day;
    dayElement.dataset.month = month + 1;
    dayElement.dataset.year = year;
    dayElement.innerHTML = `<span>${day}</span>`;
    if (dateString === formatDate(today)) dayElement.classList.add("today");
    if (dateString === selectedDate) dayElement.classList.add("selected");
    calendar.appendChild(dayElement);
  }
  const totalCells = startOffset + daysInMonth;
  const nextDays = totalCells <= 35 ? 35 - totalCells : 42 - totalCells;
  for (let i = 1; i <= nextDays; i += 1) {
    const dayElement = document.createElement("div");
    dayElement.className = "day other-month";
    dayElement.innerHTML = `<span>${i}</span>`;
    calendar.appendChild(dayElement);
  }
  colorCalendar();
}
function colorCalendar() {
  const cycleInfo = getCycleInformation();
  document.querySelectorAll(".day").forEach((dayElement) => {
    if (dayElement.classList.contains("other-month")) return;
    const date = formatDate(
      Number(dayElement.dataset.year),
      Number(dayElement.dataset.month) - 1,
      Number(dayElement.dataset.date),
    );
    dayElement.classList.remove("period", "prediction", "fertile", "ovulation", "istihadho");
    if (cycleInfo.periodDays.includes(date)) dayElement.classList.add("period");
    if (cycleInfo.predictionDays.includes(date)) dayElement.classList.add("prediction");
    if (cycleInfo.fertileDays.includes(date)) dayElement.classList.add("fertile");
    if (cycleInfo.ovulationDays.includes(date)) dayElement.classList.add("ovulation");
    if (cycleInfo.istihadho.includes(date)) dayElement.classList.add("istihadho");
  });
}
function renderHistory() {
  noteList.innerHTML = "";
  const entries = Object.keys(diary).sort((a, b) => (a < b ? 1 : -1));
  if (entries.length === 0) {
    noteList.innerHTML = '<p class="empty-history">Belum ada catatan harian.</p>';
    return;
  }
  entries.forEach((date) => {
    const item = document.createElement("div");
    item.className = "history-item";
    const entry = diary[date];
    item.innerHTML = `\n      <h4>${date}</h4>\n      <p>${entry.note || "-"}</p>\n      <small>😊 ${entry.mood || "-"} | 💧 ${entry.water || 0} Gelas | 😴 ${entry.sleep || 0} Jam</small>\n      <div class="history-actions">\n        <button type="button" data-action="edit" data-date="${date}">Edit</button>\n        <button type="button" data-action="delete" data-date="${date}">Hapus</button>\n      </div>\n    `;
    noteList.appendChild(item);
  });
}
function loadDiary(dateString) {
  const entry = diary[dateString] || {};
  moodInput.value = entry.mood || "";
  waterInput.value = entry.water || "";
  sleepInput.value = entry.sleep || "";
  noteInput.value = entry.note || "";
  symptomInputs.forEach((slider) => {
    const symptomName = slider.dataset.name;
    const value = (entry.symptoms || []).find((item) => item.name === symptomName);
    slider.value = value ? value.level : 0;
    updateSymptomLabel(slider);
  });
  selectedDate = dateString;
  document.querySelectorAll(".day").forEach((item) => {
    item.classList.toggle("selected", item.dataset.date && formatDate(Number(item.dataset.year), Number(item.dataset.month) - 1, Number(item.dataset.date)) === dateString);
  });
  updateSummary();
}
function saveDiary() {
  if (!selectedDate) selectedDate = formatDate(today);
  const entry = {
    mood: moodInput.value,
    water: waterInput.value,
    sleep: sleepInput.value,
    note: noteInput.value,
    symptoms: getSymptoms(),
    savedAt: new Date().toISOString(),
  };
  diary[selectedDate] = entry;
  renderHistory();
  persistDiary(selectedDate, entry)
    .then(() => showToast("Catatan harian berhasil disimpan."))
    .catch((error) => showToast(`Gagal menyimpan: ${error.message}`));
}

function persistDiary(date, entry) {
  return SobatAPI.saveDiary({
    userID: currentUser.userID,
    date,
    mood: entry.mood,
    water: entry.water,
    sleep: entry.sleep,
    note: entry.note,
    symptoms: entry.symptoms,
  });
}
function getSymptoms() {
  return symptomInputs.map((slider) => ({ name: slider.dataset.name, level: Number(slider.value) }));
}
function updateSymptomLabel(slider) {
  const label = slider.nextElementSibling;
  if (!label) return;
  const value = Number(slider.value);
  const text = value === 0 ? "Tidak Ada" : value <= 2 ? "Ringan" : value <= 4 ? "Sedang" : "Berat";
  label.textContent = text;
}
function updateSummary() {
  const cycleDay = getCycleDay(selectedDate) || getCycleDay(formatDate(today));
  const phase = getCyclePhase(selectedDate);
  const next = nextPrediction();
  summaryCycleDay.textContent = cycleDay ? `Hari ke-${cycleDay}` : "-";
  summaryPhase.textContent = phase.name;
  summaryStatus.textContent = phase.description;
  summaryNextPeriod.textContent = next.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  averageCycleLabel.textContent = `${averageCycle()} hari`;
  averagePeriodLabel.textContent = `${averagePeriod()} hari`;
}
function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  document.body.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add("show"));
  setTimeout(() => {
    toast.classList.remove("show");
    toast.addEventListener("transitionend", () => toast.remove(), { once: true });
  }, 2500);
}
function handleHistoryClick(event) {
  const button = event.target.closest("button");
  if (!button) return;
  const date = button.dataset.date;
  if (button.dataset.action === "edit") {
    loadDiary(date);
    showToast(`Memuat catatan ${date}`);
  }
  if (button.dataset.action === "delete") {
    delete diary[date];
    renderHistory();
    SobatAPI.deleteDiary(currentUser.userID, date)
      .then(() => showToast(`Catatan ${date} dihapus.`))
      .catch((error) => showToast(`Gagal menghapus: ${error.message}`));
  }
}
function alertPrediction() {
  const dateToday = new Date();
  const next = nextPrediction();
  const diffDays = Math.ceil((next - dateToday) / (1000 * 60 * 60 * 24));
  let count = 0;
  if (diffDays === 3) {
    showToast("🌸 Prediksi haid akan dimulai dalam 3 hari.");
    count = 1;
  }
  if (diffDays === 0) {
    showToast("🩸 Hari ini diprediksi haid dimulai.");
    count = 1;
  }
  notificationCount.textContent = count;
}
calendar.addEventListener("click", (event) => {
  const day = event.target.closest(".day");
  if (!day || day.classList.contains("other-month")) return;
  const date = formatDate(Number(day.dataset.year), Number(day.dataset.month) - 1, Number(day.dataset.date));
  loadDiary(date);
});
prevBtn.addEventListener("click", () => {
  currentMonth -= 1;
  if (currentMonth < 0) { currentMonth = 11; currentYear -= 1; }
  renderCalendar(currentMonth, currentYear);
});
nextBtn.addEventListener("click", () => {
  currentMonth += 1;
  if (currentMonth > 11) { currentMonth = 0; currentYear += 1; }
  renderCalendar(currentMonth, currentYear);
});
todayBtn.addEventListener("click", () => {
  currentMonth = today.getMonth();
  currentYear = today.getFullYear();
  selectedDate = formatDate(today);
  renderCalendar(currentMonth, currentYear);
  loadDiary(selectedDate);
});
saveNote.addEventListener("click", (event) => { event.preventDefault(); saveDiary(); });
saveSymptoms.addEventListener("click", () => {
  if (!selectedDate) selectedDate = formatDate(today);
  const entry = diary[selectedDate] || {};
  entry.symptoms = getSymptoms();
  entry.savedAt = new Date().toISOString();
  diary[selectedDate] = entry;
  renderHistory();
  persistDiary(selectedDate, entry)
    .then(() => showToast("Gejala berhasil disimpan."))
    .catch((error) => showToast(`Gagal menyimpan: ${error.message}`));
});
symptomInputs.forEach((slider) => { slider.addEventListener("input", () => updateSymptomLabel(slider)); updateSymptomLabel(slider); });
noteList.addEventListener("click", handleHistoryClick);

// Load cycle history + diary from the RDF store, then render.
async function init() {
  if (!currentUser) return;
  try {
    const cyclesResponse = await SobatAPI.getCycles(currentUser.userID);
    if (cyclesResponse.cycles && cyclesResponse.cycles.length > 0) {
      cycleHistory = cyclesResponse.cycles;
    } else {
      // Seed the default history for a new user so predictions work.
      for (const cycle of defaultCycleHistory) {
        await SobatAPI.addCycle({ userID: currentUser.userID, ...cycle });
      }
      cycleHistory = defaultCycleHistory;
    }
  } catch (error) {
    showToast(`Gagal memuat siklus: ${error.message}`);
  }

  try {
    const diaryResponse = await SobatAPI.getDiary(currentUser.userID);
    diary = diaryResponse.diary && !Array.isArray(diaryResponse.diary) ? diaryResponse.diary : {};
  } catch (error) {
    showToast(`Gagal memuat catatan: ${error.message}`);
  }

  renderCalendar(currentMonth, currentYear);
  loadDiary(selectedDate);
  renderHistory();
  updateSummary();
  alertPrediction();
}

init();
