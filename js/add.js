(() => {
  const SESSION_KEYS = ["si_sessions", "sessions"];
  const EDIT_KEY = "si_edit_id";

  const form = document.getElementById("sessionForm");
  const msg = document.getElementById("formMsg");

  const domainEl = document.getElementById("domain");
  const topicEl = document.getElementById("topic");
  const minutesEl = document.getElementById("minutes");
  const dateEl = document.getElementById("date");
  const notesEl = document.getElementById("notes");

  const resourceTypeEl = document.getElementById("resourceType");
  const resourceUrlEl = document.getElementById("resourceUrl");
  const tagsEl = document.getElementById("tags");

  function safeParse(json, fallback) {
    try { return JSON.parse(json) ?? fallback; } catch { return fallback; }
  }

  function findSessionsKey() {
    for (const k of SESSION_KEYS) {
      const v = safeParse(localStorage.getItem(k), null);
      if (Array.isArray(v)) return k;
    }
    return SESSION_KEYS[0]; // default: si_sessions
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
    if (domain === "Cloud") return "Cloud & DevOps";
    return domain || "Other";
  }

  function setMessage(text, type = "success") {
    if (!msg) return;
    msg.className = `small mt-2 text-${type === "success" ? "success" : "danger"}`;
    msg.textContent = text;
  }

  function todayISO() {
    return new Date().toISOString().slice(0, 10);
  }

  // Default date to today
  if (dateEl && !dateEl.value) dateEl.value = todayISO();

  // Prefill if editing
  const editId = localStorage.getItem(EDIT_KEY);
  if (editId) {
    const { sessions } = getSessions();
    const index = sessions.findIndex((s, i) => String(s.id ?? i) === String(editId));
    const s = sessions[index];

    if (s) {
      domainEl.value = normalizeDomain(s.domain || s.category || "Other");
      topicEl.value = s.topic || "";
      minutesEl.value = s.minutes ?? "";
      dateEl.value = s.date || todayISO();
      notesEl.value = s.notes || "";
      if (resourceTypeEl) resourceTypeEl.value = s.resourceType || "";
      if (resourceUrlEl) resourceUrlEl.value = s.resourceUrl || "";
      if (tagsEl) tagsEl.value = s.tags || "";

      setMessage("Editing session — update and click Save Session.", "success");
    } else {
      localStorage.removeItem(EDIT_KEY);
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    // Basic validation
    const domain = normalizeDomain(domainEl.value.trim());
    const topic = topicEl.value.trim();
    const minutes = Number(minutesEl.value);
    const date = dateEl.value;

    if (!domain || domain === "Select...") {
      setMessage("Please choose a category.", "danger");
      return;
    }
    if (!topic) {
      setMessage("Topic is required.", "danger");
      return;
    }
    if (!minutes || minutes < 1) {
      setMessage("Minutes must be greater than 0.", "danger");
      return;
    }
    if (!date) {
      setMessage("Date is required.", "danger");
      return;
    }

    const session = {
      domain,
      topic,
      minutes,
      date,
      notes: (notesEl?.value || "").trim(),
      resourceType: (resourceTypeEl?.value || "").trim(),
      resourceUrl: (resourceUrlEl?.value || "").trim(),
      tags: (tagsEl?.value || "").trim(),
    };

    const { key, sessions } = getSessions();

    const currentEditId = localStorage.getItem(EDIT_KEY);

    if (currentEditId) {
      // Update existing
      const index = sessions.findIndex((s, i) => String(s.id ?? i) === String(currentEditId));
      if (index >= 0) {
        // preserve any id if present
        const existing = sessions[index];
        sessions[index] = { ...existing, ...session };
        saveSessions(key, sessions);
        localStorage.removeItem(EDIT_KEY);
        setMessage("Session updated successfully.", "success");
        window.location.href = "./log.html";
        return;
      } else {
        // If not found, fall back to add new
        localStorage.removeItem(EDIT_KEY);
      }
    }

    // Add new
    sessions.push(session);
    saveSessions(key, sessions);

    setMessage("Session saved successfully.", "success");
    window.location.href = "./log.html";
  });
})();