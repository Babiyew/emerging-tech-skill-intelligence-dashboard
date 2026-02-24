(() => {
  const GOAL_KEYS = ["si_goals", "goals"];

  const form = document.getElementById("goalForm");
  const msg = document.getElementById("goalMsg");

  const titleEl = document.getElementById("goalTitle");
  const domainEl = document.getElementById("goalDomain");
  const hoursEl = document.getElementById("goalHours");

  const rowsEl = document.getElementById("goalRows");
  const emptyEl = document.getElementById("goalsEmpty");

  const btnReset = document.getElementById("btnResetGoals");

  function safeParse(json, fallback) {
    try { return JSON.parse(json) ?? fallback; } catch { return fallback; }
  }

  function findGoalsKey() {
    for (const k of GOAL_KEYS) {
      const v = safeParse(localStorage.getItem(k), null);
      if (Array.isArray(v)) return k;
    }
    return GOAL_KEYS[0];
  }

  function getGoals() {
    const key = findGoalsKey();
    const arr = safeParse(localStorage.getItem(key), []);
    return { key, goals: Array.isArray(arr) ? arr : [] };
  }

  function saveGoals(key, goals) {
    localStorage.setItem(key, JSON.stringify(goals));
  }

  function setMessage(text, type = "success") {
    if (!msg) return;
    msg.className = `small mt-2 text-${type === "success" ? "success" : "danger"}`;
    msg.textContent = text;
  }

  function esc(s) {
    return String(s || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function normalizeDomain(domain) {
    // Convert old values if any
    if (domain === "Cloud") return "Cloud & DevOps";
    return domain || "Other";
  }

  function normalizeGoal(raw, index) {
    const id = raw.id ?? String(index);
    const title = raw.title || raw.name || "Goal";
    const domain = normalizeDomain(raw.domain || raw.category || raw.skill || "Other");
    const targetHours = Number(raw.targetHours ?? raw.hours ?? raw.target ?? 0) || 0;

    return { ...raw, id, title, domain, targetHours };
  }

  function domainBadge(domain) {
    return `<span class="badge text-bg-light border">${esc(domain)}</span>`;
  }

  function render() {
    const { key, goals } = getGoals();
    const normalized = goals.map((g, i) => normalizeGoal(g, i));

    rowsEl.innerHTML = "";

    if (normalized.length === 0) {
      emptyEl.style.display = "block";
      return;
    }
    emptyEl.style.display = "none";

    normalized.forEach(g => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${esc(g.title)}</td>
        <td>${domainBadge(g.domain)}</td>
        <td class="text-end">${esc(g.targetHours.toFixed(1))}</td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-danger" data-action="delete" data-id="${esc(g.id)}">Delete</button>
        </td>
      `;
      rowsEl.appendChild(tr);
    });

    // Save normalized back (optional)
    const toStore = normalized.map(g => {
      const copy = { ...g };
      // keep id to support stable deletion
      return copy;
    });
    saveGoals(key, toStore);
  }

  // Delete
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action='delete']");
    if (!btn) return;

    const id = btn.dataset.id;
    const ok = confirm("Delete this goal?");
    if (!ok) return;

    const { key, goals } = getGoals();
    const normalized = goals.map((g, i) => normalizeGoal(g, i));
    const remaining = normalized.filter(g => String(g.id) !== String(id));

    saveGoals(key, remaining);
    render();
  });

  // Reset goals
  btnReset?.addEventListener("click", () => {
    const ok = confirm("Reset all goals?");
    if (!ok) return;

    GOAL_KEYS.forEach(k => localStorage.removeItem(k));
    render();
    setMessage("Goals reset.", "success");
  });

  // Add goal
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const title = titleEl.value.trim();
    const domain = normalizeDomain(domainEl.value.trim());
    const hours = Number(hoursEl.value);

    if (!title) {
      setMessage("Goal title is required.", "danger");
      return;
    }
    if (!domain || domain === "Select...") {
      setMessage("Please choose a domain.", "danger");
      return;
    }
    if (!hours || hours < 0.5) {
      setMessage("Target hours must be 0.5 or more.", "danger");
      return;
    }

    const goal = {
      id: crypto?.randomUUID ? crypto.randomUUID() : String(Date.now()),
      title,
      domain,
      targetHours: hours,
    };

    const { key, goals } = getGoals();
    goals.push(goal);
    saveGoals(key, goals);

    // reset form
    titleEl.value = "";
    domainEl.value = "";
    hoursEl.value = "";

    setMessage("Goal saved successfully.", "success");
    render();
  });

  render();
})();