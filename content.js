const CODE_RE = /[A-Z][A-Z-]*\d{2,4}-\d/;               // e.g. MAT311-4, HED-NEP181-4
const HOURS_RE = /(\d+)\s+of\s+(\d+)\s+hours?\s+attended/i;

// Layout A: the card layout (wide window)
function readCards() {
  const found = [];
  const leaves = [...document.querySelectorAll("p, span, div")].filter(
    (el) => el.children.length === 0 && HOURS_RE.test(el.textContent)
  );

  leaves.forEach((leaf) => {
    const m = leaf.textContent.match(HOURS_RE);

    // climb up until this box also contains a subject code
    let card = leaf;
    for (let i = 0; i < 8 && card.parentElement; i++) {
      card = card.parentElement;
      if (CODE_RE.test(card.textContent)) break;
    }

    const lines = card.innerText.split("\n").map((l) => l.trim()).filter(Boolean);
    const codeMatch = card.textContent.match(CODE_RE);
    const name = lines.find(
      (l) => !l.includes("%") && !CODE_RE.test(l) &&
             !/hours attended/i.test(l) && !/co-curricular/i.test(l)
    );
    if (!name || !codeMatch) return;

    found.push({
      name: name,
      code: codeMatch[0],
      attended: Number(m[1]),
      held: Number(m[2]),
    });
  });
  return found;
}

// Layout B: the table layout (narrow window)
function readTable() {
  const found = [];
  document.querySelectorAll("tbody tr").forEach((row) => {
    const header = row.querySelector("th");
    const cells = row.querySelectorAll("td");
    if (!header || cells.length === 0) return;

    const spans = header.querySelectorAll(":scope > span");
    const name = spans[0] ? spans[0].textContent.trim() : "";
    const code = spans[1] ? spans[1].textContent.trim() : "";
    const m = cells[0].textContent.match(/(\d+)\s*\/\s*(\d+)/);
    if (!name || !m) return;

    found.push({ name: name, code: code, attended: Number(m[1]), held: Number(m[2]) });
  });
  return found;
}

// Combine both layouts, removing duplicates
function readSubjects() {
  const seen = new Set();
  return readCards().concat(readTable()).filter((s) => {
    const key = s.name + "|" + s.code;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// ---------- The panel (lives inside a Shadow DOM) ----------
const host = document.createElement("div");
const shadow = host.attachShadow({ mode: "open" });

shadow.innerHTML = `
  <style>
    :host { all: initial; }
    #toggle {
      position: fixed; bottom: 16px; right: 16px; z-index: 999999;
      background: #f3d65e; color: #241f05; border: 0; cursor: pointer;
      padding: 10px 14px; border-radius: 8px; font: 600 14px system-ui;
    }
    #panel {
      position: fixed; bottom: 64px; right: 16px; z-index: 999999;
      width: 340px; max-height: 70vh; overflow-y: auto;
      background: #1d2a29; color: #f1efe6; border: 1px solid #3b4c4a;
      border-radius: 12px; padding: 14px; font: 14px/1.4 system-ui;
    }
    #panel[hidden] { display: none; }
    h2 { margin: 0 0 10px; font-size: 18px; }
        .subject { border-top: 1px dashed #3b4c4a; padding: 10px 0 10px 10px;
               border-left: 4px solid transparent; }
    .subject.danger { border-left-color: #ff6b6b; }
    .subject.warn   { border-left-color: #ffb454; }
    .subject.tight  { border-left-color: #f3d65e; }
    .subject.safe   { border-left-color: #8fd6a4; }
    .name { font-weight: 700; }
    .meta { color: #9fb0ac; font-size: 12px; margin-bottom: 4px; }
    .good { color: #8fd6a4; }
    .bad  { color: #ff9b7a; }
  </style>
  <button id="toggle">Bunk Budget</button>
  <div id="panel" hidden></div>
`;
document.body.appendChild(host);

const panel = shadow.getElementById("panel");
shadow.getElementById("toggle").addEventListener("click", () => {
  panel.hidden = !panel.hidden;
});

// Build one coloured line like "85%: can skip 3 hr"
function makeLine(subject, target) {
  const r = plan(subject.attended, subject.held, target);
  const line = document.createElement("div");
  line.className = r.safe ? "good" : "bad";

  if (r.safe && r.count === 0) line.textContent = target + "%: no spare hours";
  else if (r.safe)             line.textContent = target + "%: can skip " + r.count + " hr";
  else                         line.textContent = target + "%: attend " + r.count + " hr in a row";
  return line;
}

function render(subjects) {
  panel.replaceChildren();

  const title = document.createElement("h2");
  title.textContent = "Bunk Budget";
  panel.appendChild(title);

    [...subjects]
    .sort((x, y) => urgency(x.attended, x.held) - urgency(y.attended, y.held))
    .forEach((s) => {
    const box = document.createElement("div");
        box.className = "subject " + riskLevel(s.attended, s.held);

    const name = document.createElement("div");
    name.className = "name";
    name.textContent = s.name;

    const pct = s.held === 0 ? 100 : (100 * s.attended) / s.held;
    const meta = document.createElement("div");
    meta.className = "meta";
    meta.textContent = s.attended + " / " + s.held + " hrs  (" + pct.toFixed(1) + "%)";

    box.append(name, meta, makeLine(s, 85), makeLine(s, 75));
    panel.appendChild(box);
  });
}

// ---------- Re-check whenever the page changes ----------
let lastSeen = "";

function check() {
  const subjects = readSubjects();
  const snapshot = JSON.stringify(subjects);
  if (subjects.length > 0 && snapshot !== lastSeen) {
    lastSeen = snapshot;
    render(subjects);
  }
}

new MutationObserver(check).observe(document.body, { childList: true, subtree: true });
check();