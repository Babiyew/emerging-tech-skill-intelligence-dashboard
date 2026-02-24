// js/storage.js
(function () {
  const KEY = "skillintel_sessions_v1";

  function safeJsonParse(raw, fallback) {
    try {
      const parsed = JSON.parse(raw);
      return parsed ?? fallback;
    } catch {
      return fallback;
    }
  }

  function normalizeTags(tags) {
    if (Array.isArray(tags)) {
      return tags.map(t => String(t).trim()).filter(Boolean);
    }
    if (typeof tags === "string") {
      return tags
        .split(",")
        .map(t => t.trim())
        .filter(Boolean);
    }
    return [];
  }

  // Backward compatibility (if you had old objects without resource/tags)
  function normalizeSession(s) {
    const obj = s && typeof s === "object" ? s : {};
    return {
      id: String(obj.id || `${Date.now()}_${Math.random().toString(16).slice(2)}`),
      domain: String(obj.domain || obj.category || ""),
      topic: String(obj.topic || ""),
      minutes: Number(obj.minutes || 0),
      date: String(obj.date || ""),
      notes: String(obj.notes || ""),
      resourceType: String(obj.resourceType || ""),
      resourceUrl: String(obj.resourceUrl || ""),
      tags: normalizeTags(obj.tags),
      createdAt: String(obj.createdAt || new Date().toISOString()),
    };
  }

  function loadSessions() {
    const raw = localStorage.getItem(KEY);
    const arr = safeJsonParse(raw, []);
    const list = Array.isArray(arr) ? arr : [];
    const normalized = list.map(normalizeSession);

    // Save back normalized shape (keeps storage clean)
    localStorage.setItem(KEY, JSON.stringify(normalized));
    return normalized;
  }

  function saveSessions(sessions) {
    const list = Array.isArray(sessions) ? sessions.map(normalizeSession) : [];
    localStorage.setItem(KEY, JSON.stringify(list));
  }

  function addSession(session) {
    const sessions = loadSessions();
    sessions.push(normalizeSession(session));
    saveSessions(sessions);
  }

  // Expose globally
  window.SKILLINTEL_KEY = KEY;
  window.loadSessions = loadSessions;
  window.saveSessions = saveSessions;
  window.addSession = addSession;
})();