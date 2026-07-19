const calendar = document.getElementById("calendar");
const monthYear = document.getElementById("monthYear");
const prevBtn = document.getElementById("prevMonth");
const nextBtn = document.getElementById("nextMonth");
const todayBtn = document.getElementById("todayBtn");
const notificationCount = document.getElementById("notificationCount");
const saveNote = document.getElementById("saveNote");
const saveSymptoms = document.getElementById("saveSymptoms");
const waterInput = document.getElementById("water");
const waterPlus = document.getElementById("waterPlus");
const waterMinus = document.getElementById("waterMinus");
const sleepInput = document.getElementById("sleep");
const noteInput = document.getElementById("dailyNote");
const noteList = document.getElementById("noteList");
const symptomInputs = Array.from(document.querySelectorAll(".symptom-item input"));
const periodYes = document.getElementById("periodYes");
const periodNo = document.getElementById("periodNo");
const periodStatus = document.getElementById("periodStatus");
const selectedDateLabel = document.getElementById("selectedDateLabel");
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
const currentUser = Session.requireLogin();
// Real menstruation history loaded from the RDF store; each entry is
// { start, end?, length, period, istihadho? }. No dummy data is seeded.
let cycleHistory = [];
let diary = {};

// -------------------- date helpers --------------------
function formatDate(value, month, day) {
  if (value instanceof Date) {
    return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`;
  }
  return `${value}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
function parseISO(dateString) {
  const [y, m, d] = dateString.split("-").map(Number);
  return new Date(y, m - 1, d);
}
function addDays(date, amount) {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);
  return result;
}
function daysBetween(from, to) {
  return Math.round((parseISO(to) - parseISO(from)) / 86400000);
}

// -------------------- cycle statistics --------------------
function sortedCycles() {
  return cycleHistory.filter((c) => c.start).sort((a, b) => (a.start < b.start ? -1 : 1));
}
function averageCycle() {
  const cs = sortedCycles();
  const gaps = [];
  for (let i = 1; i < cs.length; i += 1) gaps.push(daysBetween(cs[i - 1].start, cs[i].start));
  if (gaps.length === 0) return 28;
  return Math.round(gaps.reduce((sum, g) => sum + g, 0) / gaps.length);
}
function averagePeriod() {
  const durations = sortedCycles()
    .filter((c) => c.end || c.period)
    .map((c) => (c.end ? daysBetween(c.start, c.end) + 1 : Number(c.period) || 5));
  if (durations.length === 0) return 5;
  return Math.round(durations.reduce((sum, d) => sum + d, 0) / durations.length);
}
function ongoingStart() {
  const cs = sortedCycles();
  const last = cs[cs.length - 1];
  return last && !last.end ? last.start : null;
}

// Build the coloured day sets from the recorded cycles + predictions.
function computeCycleData() {
  const cs = sortedCycles();
  const periodDays = new Set();
  const istihadhoDays = new Set();
  const predictionDays = new Set();
  const fertileDays = new Set();
  const ovulationDays = new Set();
  const avgCycle = averageCycle();
  const avgPeriod = averagePeriod();
  const todayStr = formatDate(today);

  let prevEnd = null;
  cs.forEach((cycle) => {
    const start = cycle.start;
    // Ongoing periods are coloured up to today so the streak keeps growing.
    const end = cycle.end || (todayStr > start ? todayStr : start);
    const duration = daysBetween(start, end) + 1;
    // Minimum suci (clean interval) is 15 days; bleeding sooner is istihadhah.
    const suciTooShort = prevEnd !== null && daysBetween(prevEnd, start) - 1 < 15;
    for (let i = 0; i < duration; i += 1) {
      const ds = formatDate(addDays(parseISO(start), i));
      // Istihadhah: suci < 15 hari, atau haid berlangsung > 15 hari.
      if (suciTooShort || i >= 15) istihadhoDays.add(ds);
      else periodDays.add(ds);
    }
    (cycle.istihadho || []).forEach((d) => istihadhoDays.add(d));
    prevEnd = cycle.end || end;
  });

  if (cs.length > 0) {
    let base = parseISO(cs[cs.length - 1].start);
    for (let k = 0; k < 6; k += 1) {
      const nextStart = addDays(base, avgCycle);
      for (let i = 0; i < avgPeriod; i += 1) predictionDays.add(formatDate(addDays(nextStart, i)));
      // Ovulasi = puncak masa subur (~14 hari sebelum haid berikutnya).
      ovulationDays.add(formatDate(addDays(nextStart, -14)));
      // Masa subur = 12-14 hari sebelum haid berikutnya.
      for (let d = 12; d <= 14; d += 1) fertileDays.add(formatDate(addDays(nextStart, -d)));
      base = nextStart;
    }
  }
  return { periodDays, istihadhoDays, predictionDays, fertileDays, ovulationDays, avgCycle, avgPeriod };
}

function getCycleDay(dateString) {
  const cs = sortedCycles();
  if (cs.length === 0) return null;
  const diff = daysBetween(cs[cs.length - 1].start, dateString);
  if (diff < 0) return null;
  return (diff % averageCycle()) + 1;
}
function getCyclePhase(dateString) {
  const data = computeCycleData();
  if (data.periodDays.has(dateString)) return { name: "Masa Haid", description: "Fokus istirahat dan hidrasi cukup." };
  if (data.istihadhoDays.has(dateString)) return { name: "Istihadho", description: "Perdarahan di luar siklus haid." };
  if (data.ovulationDays.has(dateString)) return { name: "Ovulasi", description: "Hari pelepasan sel telur." };
  if (data.fertileDays.has(dateString)) return { name: "Masa Subur", description: "Peluang hamil tinggi." };
  if (data.predictionDays.has(dateString)) return { name: "Prediksi Haid", description: "Perkiraan menstruasi berikutnya." };
  return { name: "Normal", description: "Tidak dalam fase khusus." };
}
function nextPredictionDate() {
  const cs = sortedCycles();
  if (cs.length === 0) return null;
  return addDays(parseISO(cs[cs.length - 1].start), averageCycle());
}

// -------------------- calendar rendering --------------------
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
  const data = computeCycleData();
  document.querySelectorAll(".day").forEach((dayElement) => {
    if (dayElement.classList.contains("other-month")) return;
    const date = formatDate(
      Number(dayElement.dataset.year),
      Number(dayElement.dataset.month) - 1,
      Number(dayElement.dataset.date),
    );
    dayElement.classList.remove("period", "prediction", "fertile", "ovulation", "istihadho");
    if (data.periodDays.has(date)) dayElement.classList.add("period");
    if (data.predictionDays.has(date)) dayElement.classList.add("prediction");
    if (data.fertileDays.has(date)) dayElement.classList.add("fertile");
    if (data.ovulationDays.has(date)) dayElement.classList.add("ovulation");
    if (data.istihadhoDays.has(date)) dayElement.classList.add("istihadho");
  });
}

// -------------------- daily note (catatan harian) --------------------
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
    item.innerHTML = `
      <h4>${date}</h4>
      <p>${entry.note || "-"}</p>
      <small>💧 ${entry.water || 0} ml | 😴 ${entry.sleep || 0} jam</small>
      <div class="history-actions">
        <button type="button" data-action="edit" data-date="${date}">Edit</button>
        <button type="button" data-action="delete" data-date="${date}">Hapus</button>
      </div>
    `;
    noteList.appendChild(item);
  });
}
function loadDiary(dateString) {
  const entry = diary[dateString] || {};
  waterInput.value = entry.water || 0;
  sleepInput.value = entry.sleep || "";
  noteInput.value = entry.note || "";
  symptomInputs.forEach((slider) => {
    const symptomName = slider.dataset.name;
    const value = (entry.symptoms || []).find((item) => item.name === symptomName);
    slider.value = value ? value.level : 0;
    updateSymptomLabel(slider);
  });
  selectedDate = dateString;
  if (selectedDateLabel) selectedDateLabel.textContent = dateString;
  document.querySelectorAll(".day").forEach((item) => {
    item.classList.toggle("selected", item.dataset.date && formatDate(Number(item.dataset.year), Number(item.dataset.month) - 1, Number(item.dataset.date)) === dateString);
  });
  updateSummary();
}
function buildEntry() {
  return {
    water: waterInput.value,
    sleep: sleepInput.value,
    note: noteInput.value,
    symptoms: getSymptoms(),
    savedAt: new Date().toISOString(),
  };
}
// "Simpan Catatan" persists the day's diary + symptoms together.
function saveDiary() {
  if (!selectedDate) selectedDate = formatDate(today);
  const entry = buildEntry();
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
  label.textContent = value === 0 ? "Tidak Ada" : value <= 2 ? "Ringan" : value <= 4 ? "Sedang" : "Berat";
}

// -------------------- summary + period input --------------------
function updateSummary() {
  const cycleDay = getCycleDay(selectedDate) || getCycleDay(formatDate(today));
  const phase = getCyclePhase(selectedDate);
  const next = nextPredictionDate();
  summaryCycleDay.textContent = cycleDay ? `Hari ke-${cycleDay}` : "-";
  summaryPhase.textContent = phase.name;
  summaryStatus.textContent = phase.description;
  summaryNextPeriod.textContent = next
    ? next.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })
    : "-";
  averageCycleLabel.textContent = `${averageCycle()} hari`;
  averagePeriodLabel.textContent = `${averagePeriod()} hari`;
}
function updatePeriodStatus() {
  const os = ongoingStart();
  if (os) {
    periodStatus.textContent = `Haid berlangsung sejak ${os}. Pilih tanggal selesai lalu klik "Tidak".`;
    periodYes.disabled = true;
    periodNo.disabled = false;
  } else {
    periodStatus.textContent = 'Belum ada haid berlangsung. Pilih tanggal mulai lalu klik "Ya".';
    periodYes.disabled = false;
    periodNo.disabled = true;
  }
}
async function refreshCycles() {
  try {
    const response = await SobatAPI.getCycles(currentUser.userID);
    cycleHistory = response.cycles || [];
  } catch (error) {
    showToast(`Gagal memuat siklus: ${error.message}`);
  }
  renderCalendar(currentMonth, currentYear);
  updateSummary();
  updatePeriodStatus();
  alertPrediction();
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
  const next = nextPredictionDate();
  let count = 0;
  if (next) {
    const diffDays = Math.ceil((next - new Date()) / 86400000);
    if (diffDays === 3) {
      showToast("🌸 Prediksi haid akan dimulai dalam 3 hari.");
      count = 1;
    }
    if (diffDays === 0) {
      showToast("🩸 Hari ini diprediksi haid dimulai.");
      count = 1;
    }
  }
  notificationCount.textContent = count;
}

// -------------------- event wiring --------------------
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
periodYes.addEventListener("click", async () => {
  const date = selectedDate || formatDate(today);
  try {
    await SobatAPI.startPeriod(currentUser.userID, date);
    showToast(`Haid dimulai ${date}.`);
    await refreshCycles();
  } catch (error) {
    showToast(error.message);
  }
});
periodNo.addEventListener("click", async () => {
  const date = selectedDate || formatDate(today);
  try {
    const result = await SobatAPI.endPeriod(currentUser.userID, date);
    showToast(`Haid selesai — ${result.period} hari.`);
    await refreshCycles();
  } catch (error) {
    showToast(error.message);
  }
});
function stepWater(delta) {
  const current = Number(waterInput.value) || 0;
  waterInput.value = Math.max(0, current + delta);
}
waterPlus.addEventListener("click", () => stepWater(100));
waterMinus.addEventListener("click", () => stepWater(-100));
saveNote.addEventListener("click", (event) => { event.preventDefault(); saveDiary(); });
saveSymptoms.addEventListener("click", () => {
  if (!selectedDate) selectedDate = formatDate(today);
  const entry = buildEntry();
  diary[selectedDate] = entry;
  renderHistory();
  persistDiary(selectedDate, entry)
    .then(() => showToast("Gejala berhasil disimpan."))
    .catch((error) => showToast(`Gagal menyimpan: ${error.message}`));
});
symptomInputs.forEach((slider) => { slider.addEventListener("input", () => updateSymptomLabel(slider)); updateSymptomLabel(slider); });
noteList.addEventListener("click", handleHistoryClick);

// -------------------- init --------------------
async function init() {
  if (!currentUser) return;
  try {
    const cyclesResponse = await SobatAPI.getCycles(currentUser.userID);
    cycleHistory = cyclesResponse.cycles || [];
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
  updatePeriodStatus();
  alertPrediction();
}

init();
