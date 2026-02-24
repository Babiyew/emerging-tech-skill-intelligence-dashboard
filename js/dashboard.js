(function () {
  // Try multiple keys so it works with your add.js no matter what
  const SESSION_KEYS = ["si_sessions", "sessions", "studySessions"];
  const GOAL_KEYS = ["si_goals", "goals", "studyGoals"];

  const elTotalMinutes = document.getElementById("statTotalMinutes");
  const elTotalHours = document.getElementById("statTotalHours");

  const elWeekMinutes = document.getElementById("statWeekMinutes");
  const elWeekHours = document.getElementById("statWeekHours");
  const elWeekSessions = document.getElementById("statWeekSessions");

  const elDashEmpty = document.getElementById("dashEmpty");
  const elRows = document.getElementById("categoryRows");

  const elWeekStartSelect = document.getElementById("weekStart");
  const btnThisWeek = document.getElementById("btnTodayWeek");

  const elGoalsQuickEmpty = document.getElementById("goalsQuickEmpty");
  const elGoalsQuickList = document.getElementById("goalsQuickList");

  const btnResetSessions = document.getElementById("btnResetSessions");
  const btnSeedSessions = document.getElementById("btnSeedSessions");

  function safeJsonParse(str, fallback) {
    try { return JSON.parse(str) ?? fallback; } catch { return fallback; }
  }

  function readFirstExistingArray(keys) {
    for (const k of keys) {
      const v = safeJsonParse(localStorage.getItem(k), null);
      if (Array.isArray(v)) return { key: k, data: v };
    }
    return { key: keys[0], data: [] };
  }

  function writeArray(key, arr) {
    localStorage.setItem(key, JSON.stringify(arr));
  }

  function normalizeSession(s) {
    // Your add page uses minutes, domain/category, topic, date
    const date = s.date || s.sessionDate || s.createdAt || "";
    const category = s.domain || s.category || s.skill || "Other";

    // minutes may be stored as minutes or hours
    const minutes =
      Number(s.minutes ?? s.durationMinutes ?? 0) ||
      (Number(s.hours ?? 0) * 60);

    return {
      date,
      category: String(category || "Other"),
      minutes: Number(minutes) || 0
    };
  }

  function normalizeGoal(g) {
    // If you store goal hours, convert to minutes
    const targetHours = Number(g.targetHours ?? g.target ?? g.hours ?? 0) || 0;
    return {
      title: g.title || g.name || "Goal",
      category: g.category || g.domain || g.skill || "Other",
      targetMinutes: Math.round(targetHours * 60)
    };
  }

  // Week helpers (Monday start)
  function startOfWeekMonday(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    const day = d.getDay(); // 0 Sun - 6 Sat
    const diff = (day === 0 ? -6 : 1 - day);
    d.setDate(d.getDate() + diff);
    return d;
  }

  function endOfWeekSunday(startMonday) {
    const end = new Date(startMonday);
    end.setDate(end.getDate() + 6);
    end.setHours(23, 59, 59, 999);
    return end;
  }

  function isoDate(d) {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    return x.toISOString().slice(0, 10);
  }

  function formatWeekLabel(startMonday) {
    const end = endOfWeekSunday(startMonday);
    return `${isoDate(startMonday)} → ${isoDate(end)}`;
  }

  function sessionsInWeek(sessions, weekStartISO) {
    const start = startOfWeekMonday(new Date(weekStartISO));
    const end = endOfWeekSunday(start);

    return sessions.filter(s => {
      const sd = new Date(s.date);
      return !isNaN(sd) && sd >= start && sd <= end;
    });
  }

  function sumMinutes(list) {
    return list.reduce((sum, s) => sum + (Number(s.minutes) || 0), 0);
  }

  function groupByCategory(list) {
    const map = new Map();
    list.forEach(s => {
      const cat = (s.category || "Other").trim() || "Other";
      map.set(cat, (map.get(cat) || 0) + (Number(s.minutes) || 0));
    });
    return Array.from(map.entries())
      .map(([category, minutes]) => ({ category, minutes }))
      .sort((a, b) => b.minutes - a.minutes);
  }

  function progressBar(pct) {
    const safe = Math.max(0, Math.min(100, pct));
    return `
      <div class="d-flex align-items-center gap-2">
        <div class="progress flex-grow-1" style="height: 10px;">
          <div class="progress-bar" style="width:${safe}%"></div>
        </div>
        <div class="small text-muted" style="min-width: 3ch;">${safe}%</div>
      </div>
    `;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function buildWeekOptions(rawSessions) {
    const weekStarts = new Set();
    weekStarts.add(isoDate(startOfWeekMonday(new Date())));

    rawSessions.forEach(s => {
      if (!s.date) return;
      const w = startOfWeekMonday(new Date(s.date));
      if (!isNaN(w)) weekStarts.add(isoDate(w));
    });

    const arr = Array.from(weekStarts)
      .map(ds => new Date(ds))
      .sort((a, b) => b - a);

    elWeekStartSelect.innerHTML = "";
    arr.forEach(d => {
      const opt = document.createElement("option");
      opt.value = isoDate(d);
      opt.textContent = formatWeekLabel(d);
      elWeekStartSelect.appendChild(opt);
    });

    elWeekStartSelect.value = isoDate(startOfWeekMonday(new Date()));
  }

  function renderCategoryTable(grouped, totalWeekMinutes) {
    elRows.innerHTML = "";

    if (!grouped.length) {
      elDashEmpty.style.display = "block";
      return;
    }
    elDashEmpty.style.display = "none";

    grouped.forEach(row => {
      const hours = row.minutes / 60;
      const pct = totalWeekMinutes > 0 ? Math.round((row.minutes / totalWeekMinutes) * 100) : 0;

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${escapeHtml(row.category)}</td>
        <td class="text-end">${row.minutes.toFixed(0)}</td>
        <td class="text-end">${hours.toFixed(1)}</td>
        <td>${progressBar(pct)}</td>
      `;
      elRows.appendChild(tr);
    });
  }

  function renderGoalsQuick(goals, sessionsWeek) {
    elGoalsQuickList.innerHTML = "";

    if (!goals.length) {
      elGoalsQuickEmpty.style.display = "block";
      return;
    }
    elGoalsQuickEmpty.style.display = "none";

    const doneByCat = new Map();
    sessionsWeek.forEach(s => {
      const cat = (s.category || "Other").trim() || "Other";
      doneByCat.set(cat, (doneByCat.get(cat) || 0) + (Number(s.minutes) || 0));
    });

    goals.forEach(g => {
      const target = Number(g.targetMinutes) || 0;
      const done = doneByCat.get(g.category) || 0;
      const pct = target > 0 ? Math.min(100, Math.round((done / target) * 100)) : 0;

      const item = document.createElement("div");
      item.className = "border rounded p-2";
      item.innerHTML = `
        <div class="d-flex justify-content-between align-items-center gap-2">
          <div>
            <div class="fw-semibold">${escapeHtml(g.title)}</div>
            <div class="small text-muted">${escapeHtml(g.category)} — ${(done/60).toFixed(1)} / ${(target/60).toFixed(1)} hrs</div>
          </div>
          <div class="badge text-bg-${pct >= 100 ? "success" : pct >= 50 ? "primary" : "warning"}">${pct}%</div>
        </div>
        <div class="progress mt-2" style="height: 8px;">
          <div class="progress-bar" style="width:${pct}%"></div>
        </div>
      `;
      elGoalsQuickList.appendChild(item);
    });
  }

  function render() {
    const sessionsResult = readFirstExistingArray(SESSION_KEYS);
    const rawSessions = sessionsResult.data.map(normalizeSession).filter(s => s.date);

    // All-time
    const totalMinutes = sumMinutes(rawSessions);
    elTotalMinutes.textContent = String(Math.round(totalMinutes));
    elTotalHours.textContent = (totalMinutes / 60).toFixed(1);

    // Week selector
    buildWeekOptions(rawSessions);

    const weekStartISO = elWeekStartSelect.value || isoDate(startOfWeekMonday(new Date()));
    const weekSessions = sessionsInWeek(rawSessions, weekStartISO);

    const weekMinutes = sumMinutes(weekSessions);
    elWeekMinutes.textContent = String(Math.round(weekMinutes));
    elWeekHours.textContent = (weekMinutes / 60).toFixed(1);
    elWeekSessions.textContent = String(weekSessions.length);

    const grouped = groupByCategory(weekSessions);
    renderCategoryTable(grouped, weekMinutes);

    const goalsResult = readFirstExistingArray(GOAL_KEYS);
    const goals = goalsResult.data.map(normalizeGoal);
    renderGoalsQuick(goals, weekSessions);
  }

  elWeekStartSelect?.addEventListener("change", render);

  btnThisWeek?.addEventListener("click", () => {
    elWeekStartSelect.value = isoDate(startOfWeekMonday(new Date()));
    render();
  });

  btnResetSessions?.addEventListener("click", () => {
    if (!confirm("Reset all study sessions?")) return;
    SESSION_KEYS.forEach(k => localStorage.removeItem(k));
    render();
  });

  btnSeedSessions?.addEventListener("click", () => {
    const result = readFirstExistingArray(SESSION_KEYS);
    const keyToWrite = result.key || SESSION_KEYS[0];

    const monday = startOfWeekMonday(new Date());
    const seed = [
      { date: isoDate(monday), domain: "Cloud & DevOps", minutes: 60 },
      { date: isoDate(new Date(monday.getTime() + 1 * 86400000)), domain: "Databases", minutes: 90 },
      { date: isoDate(new Date(monday.getTime() + 2 * 86400000)), domain: "Frontend Development", minutes: 45 }
    ];

    writeArray(keyToWrite, seed);
    render();
  });

  render();
})();