(() => {
  // Use one of these keys (supports old + new)
  const SESSION_KEYS = ["si_sessions", "sessions"];
  const EDIT_KEY = "si_edit_id"; // stores the session id for editing

  const rowsEl = document.getElementById("logRows");
  const emptyEl = document.getElementById("emptyMsg");

  const filterDomainEl = document.getElementById("filterDomain");
  const searchTopicEl = document.getElementById("searchTopic");

  const totalMinutesEl = document.getElementById("totalMinutes");
  const totalHoursEl = document.getElementById("totalHours");

  function safeParse(json, fallback) {
    try { return JSON.parse(json) ?? fallback; } catch { return fallback; }
  }

  function findSessionsKey() {
    for (const k of SESSION_KEYS) {
      const v = safeParse(localStorage.getItem(k), null);
      if (Array.isArray(v)) return k;
    }
    return SESSION_KEYS[0];
  }

  function getSessions() {
    const key = findSessionsKey();
    const arr = safeParse(localStorage.getItem(key), []);
    return { key, sessions: Array.isArray(arr) ? arr : [] };
  }

  function saveSessions(key, sessions) {
    localStorage.setItem(key, JSON.stringify(sessions));
  }

  function normalizeDomain(domain) {
    // Fix old category values
    if (domain === "Cloud") return "Cloud & DevOps";
    return domain || "Other";
  }

  function normalizeSession(raw, index) {
    // Accept different shapes
    const date = raw.date || raw.sessionDate || "";
    const domain = normalizeDomain(raw.domain || raw.category || raw.skill || "Other");
    const topic = raw.topic || raw.title || raw.what || "";
    const minutes = Number(raw.minutes ?? raw.durationMinutes ?? (raw.hours ? raw.hours * 60 : 0)) || 0;
    const notes = raw.notes || "";

    // Ensure stable id for edit/delete
    const id = raw.id ?? String(index);

    return { ...raw, id, date, domain, topic, minutes, notes };
  }

  function esc(s) {
    return String(s || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function domainBadge(domain) {
    return `<span class="badge text-bg-light border">${esc(domain)}</span>`;
  }

  function render() {
    const { key, sessions } = getSessions();
    const normalized = sessions.map((s, i) => normalizeSession(s, i));

    // Build domain dropdown (from ALL sessions)
    const domains = Array.from(new Set(normalized.map(s => s.domain))).sort();
    const currentFilter = filterDomainEl.value || "All";

    // Populate filter only once (or when domains change)
    const existingOptions = Array.from(filterDomainEl.options).map(o => o.value);
    const needRebuild =
      existingOptions.length === 0 ||
      existingOptions.includes("All") === false ||
      domains.some(d => !existingOptions.includes(d));

    if (needRebuild) {
      filterDomainEl.innerHTML = `<option value="All">All</option>` + domains.map(d => (
        `<option value="${esc(d)}">${esc(d)}</option>`
      )).join("");
      filterDomainEl.value = currentFilter;
    }

    const q = (searchTopicEl.value || "").trim().toLowerCase();
    const selectedDomain = filterDomainEl.value || "All";

    let filtered = normalized;

    if (selectedDomain !== "All") {
      filtered = filtered.filter(s => s.domain === selectedDomain);
    }

    if (q) {
      filtered = filtered.filter(s => (s.topic || "").toLowerCase().includes(q));
    }

    // Totals
    const totalMinutes = filtered.reduce((sum, s) => sum + (Number(s.minutes) || 0), 0);
    totalMinutesEl.textContent = String(Math.round(totalMinutes));
    totalHoursEl.textContent = (totalMinutes / 60).toFixed(1);

    rowsEl.innerHTML = "";

    if (filtered.length === 0) {
      emptyEl.style.display = "block";
      return;
    }
    emptyEl.style.display = "none";

    filtered
      .sort((a, b) => (b.date || "").localeCompare(a.date || "")) // newest first
      .forEach(s => {
        const hours = (s.minutes / 60).toFixed(1);

        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${esc(s.date)}</td>
          <td>${domainBadge(s.domain)}</td>
          <td>${esc(s.topic)}</td>
          <td class="text-end">${esc(s.minutes)}</td>
          <td class="text-end">${esc(hours)}</td>
          <td>${esc(s.notes)}</td>
          <td class="text-end">
            <button class="btn btn-sm btn-outline-primary me-2" data-action="edit" data-id="${esc(s.id)}">Edit</button>
            <button class="btn btn-sm btn-outline-danger" data-action="delete" data-id="${esc(s.id)}">Delete</button>
          </td>
        `;
        rowsEl.appendChild(tr);
      });

    // Save normalized domains back (optional but recommended)
    // This will convert any old "Cloud" to "Cloud & DevOps"
    const normalizedToStore = normalized.map(s => {
      const copy = { ...s };
      delete copy.id; // optional: keep id if you want
      return copy;
    });
    saveSessions(key, normalizedToStore);
  }

  // Click handlers (edit/delete)
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;

    const action = btn.dataset.action;
    const id = btn.dataset.id;

    const { key, sessions } = getSessions();
    const normalized = sessions.map((s, i) => normalizeSession(s, i));

    if (action === "edit") {
      localStorage.setItem(EDIT_KEY, id);
      window.location.href = "./add.html";
      return;
    }

    if (action === "delete") {
      const ok = confirm("Delete this session?");
      if (!ok) return;

      const remaining = normalized.filter(s => String(s.id) !== String(id));
      // Remove ids before save (optional)
      const toStore = remaining.map(s => {
        const copy = { ...s };
        delete copy.id;
        return copy;
      });

      saveSessions(key, toStore);
      render();
    }
  });

  // Filter/search handlers
  filterDomainEl.addEventListener("change", render);
  searchTopicEl.addEventListener("input", render);

  render();
})();