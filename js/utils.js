function makeId() {
  return `${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function parseIntSafe(value) {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) ? n : 0;
}