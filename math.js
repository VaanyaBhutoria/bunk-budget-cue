function plan(attended, held, target) {
  if (held === 0) return { safe: true, count: 0 };

  // TODO 1: am I at or above the target?
  if (100 * attended >= target * held) {
    // TODO 2: how many hours can I still skip? (round DOWN)
    return { safe: true, count: Math.floor((100 * attended - target * held) / target) };
  }

  // TODO 3: how many hours in a row must I attend? (round UP)
  return { safe: false, count: Math.ceil((target * held - 100 * attended) / (100 - target)) };
}
// Which colour band does this subject fall in?
function riskLevel(attended, held) {
  if (held === 0) return "safe";
  if (100 * attended < 75 * held) return "danger";
  if (100 * attended < 85 * held) return "warn";
  const spare = plan(attended, held, 85).count;
  return spare <= 1 ? "tight" : "safe";
}

// One number for sorting: lower = more urgent
function urgency(attended, held) {
  const r = plan(attended, held, 85);
  return r.safe ? r.count : -r.count;
}