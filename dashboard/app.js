/* =========================================================
   KINETIC // Constellation, 3D Tilt, Orbital Dial & Ctrl+K
   ========================================================= */

const OWNER_STORAGE_KEY = "kinetic_routine_os_v8";
const ACCOUNTS_KEY = "kinetic_accounts_v1";
const ACTIVE_USER_KEY = "kinetic_active_user_v1";
let currentUser = localStorage.getItem(ACTIVE_USER_KEY) || "owner";
let authMode = "login";

function activeStorageKey() {
  return currentUser === "owner" ? OWNER_STORAGE_KEY : `kinetic_profile_${currentUser}`;
}

async function hashSecret(salt, password) {
  const input = `${salt}:${password}`;
  if (window.crypto?.subtle) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  return btoa(input);
}

function getAccounts() {
  try { return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || "{}"); } catch { return {}; }
}

function saveAccounts(acc) {
  try { localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(acc)); } catch {}
}

function updateAccountUI() {
  const accounts = getAccounts();
  const label = currentUser === "owner" ? "Owner" : (accounts[currentUser]?.displayName || currentUser);
  document.getElementById("account-label").textContent = label;
  document.getElementById("auth-active-name").textContent = currentUser === "owner" ? "Owner (Default)" : `${label} (@${currentUser})`;
  document.getElementById("btn-use-owner").classList.toggle("hidden", currentUser === "owner");
}

const WEEKLY_ROTATION = {
  0: { day: "Sunday", coreTitle: "Weekly Notes Review", coreSteps: ["Review Mon–Sat short notes (45m)", "Set next week's DevOps & DSA target"], practiceTitle: "Light Project / DSA Recap", practiceSteps: ["Polish 1 project detail or weak DSA pattern", "Rest & recharge for Monday"] },
  1: { day: "Monday", coreTitle: "Java Core & OOPs", coreSteps: ["OOPs, Interfaces & Collections (HashMap)", "Dry-run 2 Java snippets"], practiceTitle: "DSA Arrays/Hashing + Voice Studio", practiceSteps: ["DSA: Arrays & Hashing (2–3 problems)", "Tea break around 5:15 PM", "30m Voice: 60s Self-Intro + 1 Java answer"] },
  2: { day: "Tuesday", coreTitle: "Operating Systems", coreSteps: ["Processes, Threads & Scheduling", "Deadlocks, Mutex & Virtual Memory"], practiceTitle: "Project Synergy + Voice Studio", practiceSteps: ["Project: Apply Git/Docker/DevOps", "Tea break around 5:15 PM", "30m Voice: Project walkthrough + 1 OS answer"] },
  3: { day: "Wednesday", coreTitle: "DBMS & Normalization", coreSteps: ["1NF–BCNF, Keys & Indexing (B-Trees)", "ACID, Transactions & Concurrency"], practiceTitle: "SQL Queries + Voice Studio", practiceSteps: ["SQL: Joins, GROUP BY & Subqueries", "Tea break around 5:15 PM", "30m Voice: Explain ACID + 1 Behavioral answer"] },
  4: { day: "Thursday", coreTitle: "Computer Networks", coreSteps: ["OSI vs TCP/IP Layers & Protocols", "TCP 3-Way Handshake, HTTP/S & DNS"], practiceTitle: "DSA Strings/Two Pointers + Voice", practiceSteps: ["DSA: Strings & Two Pointers (2–3 problems)", "Tea break around 5:15 PM", "30m Voice: Self-Intro + 'How a URL loads'"] },
  5: { day: "Friday", coreTitle: "Java & Core Weak-Spot Fix", coreSteps: ["Fix tricky topics from Mon–Thu", "Write 1-page quick revision notes"], practiceTitle: "Project GitHub Push + Voice Studio", practiceSteps: ["Project: Build 1 feature + GitHub commit", "Tea break around 5:15 PM", "30m Voice: Record & review Project pitch"] },
  6: { day: "Saturday", coreTitle: "Timed Coding & CS Practice", coreSteps: ["90m Timed Coding (2 DSA + 1 SQL + CS review)", "Note mistakes cleanly"], practiceTitle: "DSA Weak Patterns + Revision", practiceSteps: ["Fix missed DSA patterns", "Tea break & wrap cleanly before 7:00 PM"] }
};

const COACH_TIPS = [
  "Focus only on the active block right now—earlier blocks passed, so drop the guilt and win this one.",
  "Use 60/40 in Tutedude DevOps: 60% watching, 40% running real commands in terminal.",
  "7:00–9:30 PM is yours for Gaming, Anime, Music & Dinner—no study rush.",
  "9:30–11:00 PM is your calm second gear: 45m DSA + 45m DevOps #2, then read & sleep.",
  "Press Ctrl + K anytime to jump views, start a focus timer, or trigger Rain ambience."
];

const BOOK_COLORS = ["#a855f7", "#38bdf8", "#34d399", "#fbbf24", "#ff4d6d"];

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function buildDailyParts(dayIndex) {
  const rot = WEEKLY_ROTATION[dayIndex] || WEEKLY_ROTATION[4];
  return [
    { id: "p1", num: 1, shortName: "Wake & Sun", title: "Morning Wake-Up & Walk", timeRange: "07:00 – 08:00 AM", startH: 7, endH: 8, summary: "Water, 20m sunlight walk + music, breakfast.", steps: [{ id: "p1s1", text: "Drink water + 20m sunlight walk with music", done: false }, { id: "p1s2", text: "Shower & breakfast", done: false }], done: false },
    { id: "p2", num: 2, shortName: "DevOps #1", title: "Tutedude DevOps (Session 1)", timeRange: "08:00 – 10:00 AM", startH: 8, endH: 10, summary: "Priority #1: watch module + practice commands hands-on.", steps: [{ id: "p2s1", text: "Watch Tutedude module + type commands live", done: false }, { id: "p2s2", text: "10m break at 9:00 AM + short bullet notes", done: false }], done: false },
    { id: "p3", num: 3, shortName: "Substack", title: "Substack & Tea Break", timeRange: "10:00 – 10:30 AM", startH: 10, endH: 10.5, summary: "Tea/coffee, music, read 1–2 Substack articles.", steps: [{ id: "p3s1", text: "Read 1–2 Substack articles over tea/coffee", done: false }], done: false },
    { id: "p4", num: 4, shortName: "Core CS", title: `Core CS: ${rot.coreTitle}`, timeRange: "10:30 – 12:00 PM", startH: 10.5, endH: 12, summary: rot.coreSteps.join(" • "), steps: rot.coreSteps.map((t, i) => ({ id: `p4s${i + 1}`, text: t, done: false })), done: false },
    { id: "p5", num: 5, shortName: "Recharge", title: "Midday Recharge", timeRange: "12:00 – 03:30 PM", startH: 12, endH: 15.5, summary: "Calm lunch, music, Anime or short nap.", steps: [{ id: "p5s1", text: "Lunch + rest / Anime / power nap", done: false }, { id: "p5s2", text: "Water & stretch around 3:20 PM", done: false }], done: false },
    { id: "p6", num: 6, shortName: "DSA + Voice", title: rot.practiceTitle, timeRange: "03:30 – 07:00 PM", startH: 15.5, endH: 19, summary: rot.practiceSteps.join(" • "), steps: rot.practiceSteps.map((t, i) => ({ id: `p6s${i + 1}`, text: t, done: false })), done: false },
    { id: "p7", num: 7, shortName: "Chill & Dinner", title: "Evening Chill & Dinner", timeRange: "07:00 – 09:30 PM", startH: 19, endH: 21.5, summary: "Gaming, Anime, Music, Walk & proper Dinner.", steps: [{ id: "p7s1", text: "07:00–08:15 PM: Gaming, Anime, Music or Walk", done: false }, { id: "p7s2", text: "08:15–09:30 PM: Proper Dinner & relax", done: false }], done: false },
    { id: "p8", num: 8, shortName: "Night Power", title: "Night DSA, DevOps #2 & Book", timeRange: "09:30 – 11:30 PM", startH: 21.5, endH: 24, summary: "45m DSA + 45m DevOps #2 -> 11:00 PM Book -> Sleep.", steps: [{ id: "p8s1", text: "09:30–10:15 PM: DSA Practice (1–2 problems)", done: false }, { id: "p8s2", text: "10:15–11:00 PM: Tutedude DevOps #2 (revision/lab)", done: false }, { id: "p8s3", text: "11:00–11:30 PM: Screen-free Book Reading -> Sleep", done: false }], done: false }
  ];
}

function createInitialState() {
  const today = todayISO();
  return {
    version: 8,
    theme: "violet",
    streak: 1,
    tipIndex: 0,
    dailyDate: today,
    dailyParts: buildDailyParts(new Date().getDay()),
    customTasks: [],
    selectedPartId: null,
    showAll: false,
    showEarlier: false,
    heatRange: 28,
    dailyNote: "",
    heatmap: { [today]: 1 },
    devopsProgress: 10,
    devopsModules: [
      { id: "d1", label: "Course Setup & Intro (~10%)", done: true },
      { id: "d2", label: "Linux Commands, Permissions & Processes", done: false },
      { id: "d3", label: "Git & GitHub Branching Workflow", done: false },
      { id: "d4", label: "Networking & Cloud Basics", done: false },
      { id: "d5", label: "Docker Images, Containers & Compose", done: false },
      { id: "d6", label: "CI/CD Pipelines (GitHub Actions / Jenkins)", done: false },
      { id: "d7", label: "Terraform / AWS Deployment Basics", done: false },
      { id: "d8", label: "Kubernetes & Monitoring + Capstone", done: false }
    ],
    subjects: {
      DSA: [
        { id: "dsa1", label: "Arrays, Hashing & Sliding Window", done: false },
        { id: "dsa2", label: "Two Pointers, Strings & Binary Search", done: false },
        { id: "dsa3", label: "Linked List, Stack & Queue", done: false },
        { id: "dsa4", label: "Recursion, Trees & Basic Graphs", done: false }
      ],
      Java: [
        { id: "j1", label: "OOPs (Abstraction, Polymorphism, Interfaces)", done: false },
        { id: "j2", label: "Strings & Collections (HashMap, ArrayList)", done: false },
        { id: "j3", label: "Exception Handling & Multithreading Basics", done: false }
      ],
      "SQL & DBMS": [
        { id: "s1", label: "Joins, GROUP BY, HAVING, Subqueries", done: false },
        { id: "s2", label: "Normalization (1NF–BCNF) & Keys", done: false },
        { id: "s3", label: "ACID, Transactions & Indexing (B-Trees)", done: false }
      ],
      "Operating Systems": [
        { id: "o1", label: "Process vs Thread & CPU Scheduling", done: false },
        { id: "o2", label: "Deadlock (4 Conditions) & Semaphores", done: false },
        { id: "o3", label: "Paging, Segmentation & Virtual Memory", done: false }
      ],
      "Computer Networks": [
        { id: "n1", label: "OSI vs TCP/IP Layers & Protocols", done: false },
        { id: "n2", label: "TCP vs UDP & 3-Way Handshake", done: false },
        { id: "n3", label: "HTTP/HTTPS, DNS & Subnetting", done: false }
      ],
      "Projects & Voice": [
        { id: "p1", label: "60-sec Self-Introduction Script", done: false },
        { id: "p2", label: "2-min Project Walkthrough", done: false },
        { id: "p3", label: "30-sec Subject Intros (Java/SQL/OS/CN)", done: false },
        { id: "p4", label: "Docker / CI Pipeline on 1 Project", done: false }
      ]
    },
    sleepPhase: 1,
    sleepLogs: [],
    animeList: [
      { id: "a1", title: "Solo Leveling", watched: 0, total: 12 },
      { id: "a2", title: "Demon Slayer / Jujutsu Kaisen", watched: 0, total: 24 }
    ],
    books: [
      { id: "b1", title: "Atomic Habits", pagesRead: 0, totalPages: 320 },
      { id: "b2", title: "The Psychology of Money", pagesRead: 0, totalPages: 256 },
      { id: "b3", title: "Rich Dad Poor Dad", pagesRead: 0, totalPages: 336 },
      { id: "b4", title: "The Mountain Is You", pagesRead: 0, totalPages: 248 },
      { id: "b5", title: "Book #5 (Click to rename)", pagesRead: 0, totalPages: 250 }
    ],
    substackReads: []
  };
}

let state = createInitialState();
let serverAvailable = false;

// ==================== PERSISTENCE ====================

async function loadState() {
  state = createInitialState();
  serverAvailable = false;
  try {
    const raw = localStorage.getItem(activeStorageKey());
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.version === 8) state = mergeDefaults(parsed);
    }
  } catch {}
  if (currentUser === "owner") {
    try {
      const res = await fetch("/api/state", { cache: "no-store" });
      if (res.ok) {
        serverAvailable = true;
        const data = await res.json();
        if (data && data.version === 8) state = mergeDefaults(data);
        else await saveServer();
        setSyncUI(true);
      }
    } catch {
      setSyncUI(false);
    }
  } else {
    setSyncUI(false);
  }

  const today = todayISO();
  if (state.dailyDate !== today) {
    const prev = new Date(state.dailyDate);
    const cur = new Date(today);
    const diff = Math.round((cur - prev) / 86400000);
    const prevDone = (state.dailyParts || []).filter((p) => p.done).length;
    state.streak = diff === 1 && prevDone >= 2 ? (state.streak || 1) + 1 : diff > 1 ? 1 : state.streak;
    state.dailyDate = today;
    state.dailyParts = buildDailyParts(new Date().getDay());
    state.customTasks = [];
    state.selectedPartId = null;
    state.dailyNote = "";
    persist();
  }
}

function mergeDefaults(loaded) {
  const def = createInitialState();
  return {
    ...def,
    ...loaded,
    version: 8,
    subjects: { ...def.subjects, ...(loaded.subjects || {}) },
    heatmap: { ...def.heatmap, ...(loaded.heatmap || {}) },
    dailyParts: Array.isArray(loaded.dailyParts) && loaded.dailyParts.length === 8 ? loaded.dailyParts : def.dailyParts,
    customTasks: Array.isArray(loaded.customTasks) ? loaded.customTasks : []
  };
}

async function saveServer() {
  if (!serverAvailable) return;
  try {
    await fetch("/api/state", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(state) });
  } catch {
    setSyncUI(false);
  }
}

function persist() {
  const doneCount = state.dailyParts.filter((p) => p.done).length;
  state.heatmap[todayISO()] = doneCount === 0 ? 1 : doneCount <= 2 ? 2 : doneCount <= 5 ? 3 : 4;
  try { localStorage.setItem(activeStorageKey(), JSON.stringify(state)); } catch {}
  if (currentUser === "owner") saveServer();
}

function setSyncUI(online) {
  const el = document.getElementById("sync-chip");
  el.textContent = online ? "FILE SYNC" : "AUTO-SAVE";
  el.classList.toggle("online", online);
}

// ==================== INTERACTIVE CONSTELLATION + LIQUID GLASS + 3D TILT ====================

const mouse = { x: -999, y: -999 };
window.addEventListener("mousemove", (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  // Liquid glass cursor sheen
  document.querySelectorAll(".liquid-glass").forEach((el) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  });
});

function initTiltCards() {
  document.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const rx = (-(e.clientY - r.top - r.height / 2) / (r.height / 2)) * 3.5;
      const ry = ((e.clientX - r.left - r.width / 2) / (r.width / 2)) * 3.5;
      card.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "rotateX(0deg) rotateY(0deg)";
    });
  });
}

const cCanvas = document.getElementById("constellation-canvas");
const cCtx = cCanvas.getContext("2d");
let stars = [];

function initConstellation() {
  cCanvas.width = window.innerWidth;
  cCanvas.height = window.innerHeight;
  const count = Math.min(75, Math.floor((cCanvas.width * cCanvas.height) / 18000));
  stars = Array.from({ length: count }, () => ({
    x: Math.random() * cCanvas.width,
    y: Math.random() * cCanvas.height,
    vx: (Math.random() - 0.5) * 0.45,
    vy: (Math.random() - 0.5) * 0.45,
    r: Math.random() * 1.6 + 0.6
  }));
}
window.addEventListener("resize", initConstellation);
initConstellation();

function tickConstellation() {
  cCtx.clearRect(0, 0, cCanvas.width, cCanvas.height);
  const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#a855f7";

  for (let i = 0; i < stars.length; i++) {
    const a = stars[i];
    a.x += a.vx;
    a.y += a.vy;
    if (a.x < 0 || a.x > cCanvas.width) a.vx *= -1;
    if (a.y < 0 || a.y > cCanvas.height) a.vy *= -1;

    cCtx.fillStyle = "rgba(255,255,255,0.28)";
    cCtx.beginPath();
    cCtx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
    cCtx.fill();

    for (let j = i + 1; j < stars.length; j++) {
      const b = stars[j];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (dist < 115) {
        cCtx.strokeStyle = accent;
        cCtx.globalAlpha = 0.14 * (1 - dist / 115);
        cCtx.lineWidth = 0.7;
        cCtx.beginPath();
        cCtx.moveTo(a.x, a.y);
        cCtx.lineTo(b.x, b.y);
        cCtx.stroke();
      }
    }

    const mDist = Math.hypot(a.x - mouse.x, a.y - mouse.y);
    if (mDist < 150) {
      cCtx.strokeStyle = "#ffffff";
      cCtx.globalAlpha = 0.22 * (1 - mDist / 150);
      cCtx.lineWidth = 0.8;
      cCtx.beginPath();
      cCtx.moveTo(a.x, a.y);
      cCtx.lineTo(mouse.x, mouse.y);
      cCtx.stroke();
    }
    cCtx.globalAlpha = 1;
  }
  requestAnimationFrame(tickConstellation);
}
tickConstellation();

// Burst particles
const fxCanvas = document.getElementById("fx-canvas");
const fxCtx = fxCanvas.getContext("2d");
let particles = [];
function resizeFx() { fxCanvas.width = window.innerWidth; fxCanvas.height = window.innerHeight; }
window.addEventListener("resize", resizeFx);
resizeFx();

function launchBurst(count = 30) {
  const st = getComputedStyle(document.documentElement);
  const colors = [st.getPropertyValue("--accent").trim() || "#a855f7", st.getPropertyValue("--accent-2").trim() || "#38bdf8", "#34d399", "#fbbf24"];
  for (let i = 0; i < count; i++) {
    particles.push({ x: window.innerWidth * (0.35 + Math.random() * 0.3), y: window.innerHeight * 0.35, vx: (Math.random() - 0.5) * 9, vy: (Math.random() - 0.85) * 9, size: 3 + Math.random() * 4, color: colors[i % colors.length], life: 1 });
  }
}

function tickFx() {
  fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
  particles = particles.filter((p) => p.life > 0.03);
  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.22;
    p.life *= 0.95;
    fxCtx.globalAlpha = p.life;
    fxCtx.fillStyle = p.color;
    fxCtx.fillRect(p.x, p.y, p.size, p.size);
  }
  fxCtx.globalAlpha = 1;
  requestAnimationFrame(tickFx);
}
tickFx();

let toastTimer = null;
function showToast(msg) {
  document.getElementById("toast-msg").textContent = msg;
  const el = document.getElementById("toast");
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
}

// ==================== CLOCK & ORBITAL DAY DIAL ====================

function currentHourFloat() {
  const n = new Date();
  return n.getHours() + n.getMinutes() / 60;
}

function partStatus(part, h) {
  if (h < 7) return "upcoming";
  if (h >= part.startH && h < part.endH) return "active";
  if (h >= part.endH) return "passed";
  return "upcoming";
}

function timeLeftLabel(hoursLeft) {
  const mins = Math.max(1, Math.round(hoursLeft * 60));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m}m left` : `${m}m left`;
}

function renderOrbitalDial(h) {
  const svg = document.getElementById("orbital-svg");
  const cx = 90, cy = 90, r = 70;
  const st = getComputedStyle(document.documentElement);
  const accent = st.getPropertyValue("--accent").trim() || "#a855f7";
  const segCount = state.dailyParts.length;
  const gap = 0.07;
  const span = (Math.PI * 2) / segCount;

  let html = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="11"/>`;

  state.dailyParts.forEach((p, i) => {
    const a1 = i * span - Math.PI / 2 + gap;
    const a2 = (i + 1) * span - Math.PI / 2 - gap;
    const x1 = cx + Math.cos(a1) * r, y1 = cy + Math.sin(a1) * r;
    const x2 = cx + Math.cos(a2) * r, y2 = cy + Math.sin(a2) * r;
    const status = partStatus(p, h);
    const stroke = p.done ? "#34d399" : status === "active" ? accent : status === "passed" ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.22)";
    const w = status === "active" ? 13 : status === "passed" ? 7 : 9;
    html += `<path d="M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" style="cursor:pointer" data-orb="${p.id}" />`;
  });

  // Live indicator needle on active part
  const activeIdx = state.dailyParts.findIndex((p) => partStatus(p, h) === "active");
  if (activeIdx >= 0) {
    const p = state.dailyParts[activeIdx];
    const frac = Math.min(1, Math.max(0, (h - p.startH) / (p.endH - p.startH)));
    const ang = activeIdx * span - Math.PI / 2 + gap + frac * (span - 2 * gap);
    const dx = cx + Math.cos(ang) * r, dy = cy + Math.sin(ang) * r;
    html += `<circle cx="${dx}" cy="${dy}" r="5" fill="#fff" />`;
  }

  svg.innerHTML = html;
  svg.querySelectorAll("[data-orb]").forEach((el) => {
    el.addEventListener("click", () => {
      state.selectedPartId = state.selectedPartId === el.dataset.orb ? null : el.dataset.orb;
      renderToday();
    });
  });
}

let lastMinute = -1;
function tickClock() {
  const now = new Date();
  document.getElementById("live-clock").textContent = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true });
  const hr = now.getHours();
  const word = hr < 12 ? "Morning" : hr < 17 ? "Afternoon" : "Evening";
  const accounts = getAccounts();
  const nameSuffix = currentUser === "owner" ? "" : `, ${escapeHtml(accounts[currentUser]?.displayName || currentUser)}`;
  document.getElementById("hero-greeting").innerHTML = `<span>Good</span> <span>${word}${nameSuffix}</span>`;

  const h = currentHourFloat();
  const livePart = state.dailyParts.find((p) => partStatus(p, h) === "active");
  document.getElementById("hud-chapter-label").textContent = livePart
    ? `P${livePart.num}: ${livePart.shortName} (${timeLeftLabel(livePart.endH - h)})`
    : "Sleep & Recovery";

  if (now.getMinutes() !== lastMinute) {
    lastMinute = now.getMinutes();
    renderToday();
  }
}

// ==================== TIMER + AMBIENCE ====================

let totalSec = 25 * 60;
let remSec = 25 * 60;
let timerId = null;
let audioCtx = null;
let noiseNode = null;

function renderTimer() {
  const m = String(Math.floor(remSec / 60)).padStart(2, "0");
  const s = String(remSec % 60).padStart(2, "0");
  document.getElementById("timer-display").textContent = `${m}:${s}`;
  const ring = document.getElementById("timer-ring");
  const circ = 2 * Math.PI * 38;
  ring.style.strokeDasharray = `${circ}`;
  ring.style.strokeDashoffset = `${circ * (1 - (totalSec > 0 ? remSec / totalSec : 0))}`;
}

function playTimerChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, ctx.currentTime + i * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.12 + 0.55);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.12);
      osc.stop(ctx.currentTime + i * 0.12 + 0.6);
    });
  } catch {}
}

function toggleTimer() {
  const btn = document.getElementById("btn-timer-toggle");
  const status = document.getElementById("timer-status");
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
    btn.textContent = "Resume";
    status.textContent = "Paused";
    return;
  }
  if ("Notification" in window && Notification.permission === "default") {
    Notification.requestPermission().catch(() => {});
  }
  btn.textContent = "Pause";
  status.textContent = "Focusing";
  timerId = setInterval(() => {
    remSec -= 1;
    renderTimer();
    if (remSec <= 0) {
      clearInterval(timerId);
      timerId = null;
      btn.textContent = "Start";
      status.textContent = "Done";
      playTimerChime();
      launchBurst(40);
      showToast("Focus timer complete!");
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification("KINETIC Focus Complete", { body: "Nice sprint! Take a breather or mark your block done." });
      }
    }
  }, 1000);
}

function resetTimer() {
  clearInterval(timerId);
  timerId = null;
  remSec = totalSec;
  document.getElementById("btn-timer-toggle").textContent = "Start";
  document.getElementById("timer-status").textContent = "Ready to focus";
  renderTimer();
}

function setAmbience(mode) {
  if (noiseNode) {
    try { noiseNode.stop(); } catch {}
    try { noiseNode.disconnect(); } catch {}
    noiseNode = null;
  }
  document.querySelectorAll(".pop-sound .pill-sm").forEach((b) => b.classList.toggle("active", b.dataset.sound === mode));
  document.getElementById("eq-bars").classList.toggle("playing", mode !== "off");
  if (mode === "off") return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    if (mode === "hum") {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.value = 110;
      gain.gain.value = 0.04;
      osc.connect(gain).connect(audioCtx.destination);
      osc.start();
      noiseNode = osc;
      return;
    }
    const buf = audioCtx.createBuffer(1, audioCtx.sampleRate * 2, audioCtx.sampleRate);
    const out = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < out.length; i++) {
      const w = Math.random() * 2 - 1;
      out[i] = mode === "rain" ? (last + 0.04 * w) / 1.04 : (last + 0.12 * w) / 1.12;
      last = out[i];
      if (mode === "rain") out[i] *= 1.8;
    }
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const flt = audioCtx.createBiquadFilter();
    flt.type = "lowpass";
    flt.frequency.value = mode === "rain" ? 950 : 600;
    const gain = audioCtx.createGain();
    gain.gain.value = 0.14;
    src.connect(flt).connect(gain).connect(audioCtx.destination);
    src.start();
    noiseNode = src;
  } catch {
    showToast("Click page first to enable audio");
  }
}

// ==================== RENDERERS ====================

function renderToday() {
  const h = currentHourFloat();
  const rot = WEEKLY_ROTATION[new Date().getDay()];
  const doneCount = state.dailyParts.filter((p) => p.done).length;

  document.getElementById("today-kicker").textContent = `${rot.day.toUpperCase()} • 8-PART DYNAMIC FLOW`;
  document.getElementById("today-sub").textContent = `${rot.coreTitle} • ${rot.practiceTitle}`;
  document.getElementById("streak-val").textContent = `${state.streak}d`;
  document.getElementById("devops-hero-val").textContent = `${state.devopsProgress}%`;
  const phaseTargets = { 1: "12:30 AM", 2: "12:00 AM", 3: "11:30 PM" };
  document.getElementById("sleep-hero-val").textContent = phaseTargets[state.sleepPhase] || "12:30 AM";
  document.getElementById("kpi-done").textContent = `${doneCount}/8`;
  renderOrbitalDial(h);

  document.getElementById("btn-toggle-all").textContent = state.showAll ? "Remaining Only" : "Show All 8";

  const livePart = state.dailyParts.find((p) => partStatus(p, h) === "active");
  const visibleNodes = state.showAll
    ? state.dailyParts
    : state.dailyParts.filter((p) => partStatus(p, h) !== "passed");

  const hrsToSleep = Math.max(0, 23.5 - h);
  const labelEl = document.getElementById("scrubber-label");
  if (labelEl) {
    labelEl.textContent = state.showAll
      ? "ALL 8 BLOCKS TODAY (CLICK ANY TO PREVIEW)"
      : visibleNodes.length
        ? `MOVING WITH CLOCK • ${visibleNodes.length} REMAINING (${timeLeftLabel(hrsToSleep).replace(" left", "")} UNTIL SLEEP)`
        : "ALL DAYTIME BLOCKS PASSED • WIND DOWN FOR SLEEP";
  }

  const track = document.getElementById("timeline-track");
  track.innerHTML = "";
  visibleNodes.forEach((p, idx) => {
    const st = partStatus(p, h);
    const isSel = state.selectedPartId === p.id;
    const btn = document.createElement("button");
    btn.className = `t-node ${st === "active" ? "live" : st === "passed" ? "past" : ""} ${p.done ? "done" : ""} ${isSel ? "selected" : ""}`;
    const tag = p.done ? "DONE" : st === "active" ? "LIVE NOW" : !state.showAll && idx === 1 ? "UP NEXT" : `P${p.num}`;
    btn.innerHTML = `
      <div class="t-node-top"><span class="mono">${tag}</span><span>${p.done ? "✓" : ""}</span></div>
      <div class="t-node-name">${escapeHtml(p.shortName)}</div>
      <div class="t-node-time mono">${escapeHtml(p.timeRange)}</div>
    `;
    btn.addEventListener("click", () => {
      state.selectedPartId = state.selectedPartId === p.id ? null : p.id;
      renderToday();
    });
    track.appendChild(btn);
  });

  const spotlightPart = state.selectedPartId
    ? state.dailyParts.find((p) => p.id === state.selectedPartId)
    : livePart;

  const nowEl = document.getElementById("now-container");
  if (spotlightPart) {
    const st = partStatus(spotlightPart, h);
    const isLive = st === "active";
    const timePct = isLive
      ? Math.min(100, Math.round(((h - spotlightPart.startH) / Math.max(0.5, spotlightPart.endH - spotlightPart.startH)) * 100))
      : spotlightPart.done ? 100 : 0;

    nowEl.innerHTML = `
      <div class="liquid-glass now-card ${spotlightPart.done ? "done" : ""}">
        <div class="now-top">
          <div>
            <div class="live-badge">${isLive ? '<span class="dot-live"></span> LIVE NOW' : "PREVIEW"} &bull; PART ${spotlightPart.num}/8</div>
            <h2 class="now-title">${escapeHtml(spotlightPart.title)}</h2>
          </div>
          <div style="text-align:right">
            <div class="mono accent-txt" style="font-size:0.9rem;font-weight:700">${escapeHtml(spotlightPart.timeRange)}</div>
            <div class="small muted">${isLive ? timeLeftLabel(spotlightPart.endH - h) : st === "passed" ? "Earlier window" : "Upcoming"}</div>
          </div>
        </div>
        <div class="session-prog"><div class="session-prog-fill" style="width:${timePct}%"></div></div>
        <div id="inline-ctx-slot"></div>
        <div class="steps-stack" id="now-steps"></div>
        <div class="now-foot">
          <span class="small muted">${escapeHtml(spotlightPart.summary)}</span>
          <div style="display:flex;gap:8px">
            ${state.selectedPartId ? '<button id="btn-back-live" class="btn-glass btn-sm">Back to Live</button>' : ""}
            <button id="btn-complete-now" class="${spotlightPart.done ? "btn-glass" : "btn-glow"}">
              ${spotlightPart.done ? "Completed ✓" : "Complete Block"}
            </button>
          </div>
        </div>
      </div>
    `;

    const stepsBox = document.getElementById("now-steps");
    spotlightPart.steps.forEach((step) => {
      const row = document.createElement("div");
      row.className = `step-row ${step.done ? "done" : ""}`;
      row.innerHTML = `<div class="cbox">${step.done ? "✓" : ""}</div><span>${escapeHtml(step.text)}</span>`;
      row.addEventListener("click", () => {
        step.done = !step.done;
        if (spotlightPart.steps.every((x) => x.done)) {
          spotlightPart.done = true;
          launchBurst(28);
        } else {
          spotlightPart.done = false;
        }
        persist();
        renderToday();
      });
      stepsBox.appendChild(row);
    });

    document.getElementById("btn-complete-now").addEventListener("click", () => {
      spotlightPart.done = !spotlightPart.done;
      if (spotlightPart.done) {
        spotlightPart.steps.forEach((s) => { s.done = true; });
        launchBurst(35);
        showToast(`Part ${spotlightPart.num} completed!`);
      }
      persist();
      renderToday();
    });

    const backBtn = document.getElementById("btn-back-live");
    if (backBtn) {
      backBtn.addEventListener("click", () => {
        state.selectedPartId = null;
        renderToday();
      });
    }
    renderInlineContext(spotlightPart);
  } else {
    nowEl.innerHTML = `
      <div class="liquid-glass now-card">
        <div class="live-badge"><span class="dot-live"></span> SLEEP WINDOW</div>
        <h2 class="now-title">11:30 PM – 07:00 AM &bull; Recovery</h2>
        <p class="small muted" style="margin-top:6px">Click any block in the 8-Part Timeline or Orbital Dial to preview it.</p>
      </div>
    `;
  }

  const upcomingParts = state.showAll
    ? state.dailyParts.filter((p) => !spotlightPart || p.id !== spotlightPart.id)
    : state.dailyParts.filter((p) => partStatus(p, h) === "upcoming" && (!spotlightPart || p.id !== spotlightPart.id));
  const passedParts = state.showAll
    ? []
    : state.dailyParts.filter((p) => partStatus(p, h) === "passed" && (!spotlightPart || p.id !== spotlightPart.id));

  const upSec = document.getElementById("upcoming-section");
  const upList = document.getElementById("upcoming-list");
  if (!upcomingParts.length) {
    upSec.classList.add("hidden");
  } else {
    upSec.classList.remove("hidden");
    upList.innerHTML = "";
    upcomingParts.forEach((p) => upList.appendChild(makeRowCard(p)));
  }

  const customSec = document.getElementById("custom-tasks-section");
  const customList = document.getElementById("custom-tasks-list");
  if (!state.customTasks.length) {
    customSec.classList.add("hidden");
  } else {
    customSec.classList.remove("hidden");
    customList.innerHTML = "";
    state.customTasks.forEach((ct) => {
      const card = document.createElement("div");
      card.className = `liquid-glass row-card ${ct.done ? "done" : ""}`;
      card.innerHTML = `
        <div class="row-left"><div class="cbox">${ct.done ? "✓" : ""}</div><div class="row-title">${escapeHtml(ct.title)}</div></div>
        <div style="display:flex;align-items:center;gap:8px">
          <span class="row-time mono">${escapeHtml(ct.time)}</span>
          <button class="btn-glass btn-xs" title="Delete">&times;</button>
        </div>
      `;
      card.querySelector("button").addEventListener("click", (e) => {
        e.stopPropagation();
        state.customTasks = state.customTasks.filter((x) => x.id !== ct.id);
        persist();
        renderToday();
      });
      card.addEventListener("click", () => { ct.done = !ct.done; persist(); renderToday(); });
      customList.appendChild(card);
    });
  }

  const earlySec = document.getElementById("earlier-section");
  const earlyList = document.getElementById("earlier-list");
  if (!passedParts.length) {
    earlySec.classList.add("hidden");
  } else {
    earlySec.classList.remove("hidden");
    const pDone = passedParts.filter((p) => p.done).length;
    document.getElementById("earlier-label").textContent = `Earlier today (${passedParts.length} passed • ${pDone} done)`;
    earlyList.classList.toggle("hidden", !state.showEarlier);
    earlyList.innerHTML = "";
    passedParts.forEach((p) => earlyList.appendChild(makeRowCard(p)));
  }

  renderMiniHeatmap();
  document.getElementById("coach-tip").textContent = COACH_TIPS[state.tipIndex % COACH_TIPS.length];
}

function startBlockFocus(mins, label) {
  clearInterval(timerId);
  timerId = null;
  totalSec = mins * 60;
  remSec = totalSec;
  document.querySelectorAll(".timer-popover .pill[data-mins]").forEach((p) => {
    p.classList.toggle("active", Number(p.dataset.mins) === mins);
  });
  renderTimer();
  document.getElementById("timer-popover").classList.remove("hidden");
  toggleTimer();
  showToast(`Started ${mins}m focus: ${label}`);
}

function renderInlineContext(part) {
  const slot = document.getElementById("inline-ctx-slot");
  if (!slot) return;

  if (part.id === "p7") {
    const anime = state.animeList[0];
    if (!anime) { slot.innerHTML = ""; return; }
    slot.innerHTML = `
      <div class="inline-ctx-bar">
        <span><strong>Chill Quick-Track:</strong> ${escapeHtml(anime.title)} (Ep ${anime.watched}/${anime.total})</span>
        <button id="btn-ctx-anime" class="btn-glass btn-sm">+1 Episode</button>
      </div>
    `;
    document.getElementById("btn-ctx-anime").addEventListener("click", () => {
      if (anime.watched < anime.total) anime.watched += 1;
      persist();
      renderToday();
      renderLounge();
      showToast(`${anime.title} Ep ${anime.watched} logged!`);
    });
    return;
  }

  if (part.id === "p2" || part.id === "p8") {
    slot.innerHTML = `
      <div class="inline-ctx-bar">
        <span><strong>Tutedude DevOps:</strong> ${state.devopsProgress}% complete</span>
        <div style="display:flex;gap:8px">
          <button id="btn-ctx-devops" class="btn-glass btn-sm">+5% Progress</button>
          <button id="btn-ctx-focus" class="btn-glow btn-sm">▶ 45m Focus</button>
        </div>
      </div>
    `;
    document.getElementById("btn-ctx-devops").addEventListener("click", () => {
      state.devopsProgress = Math.min(100, state.devopsProgress + 5);
      persist();
      renderToday();
      renderRoadmap();
      showToast(`DevOps updated to ${state.devopsProgress}%`);
    });
    document.getElementById("btn-ctx-focus").addEventListener("click", () => startBlockFocus(45, part.shortName));
    return;
  }

  if (part.id === "p4" || part.id === "p6") {
    slot.innerHTML = `
      <div class="inline-ctx-bar">
        <span><strong>Focus Sprint:</strong> Lock in for this block without distractions</span>
        <button id="btn-ctx-focus" class="btn-glow btn-sm">▶ Start 45m Timer</button>
      </div>
    `;
    document.getElementById("btn-ctx-focus").addEventListener("click", () => startBlockFocus(45, part.shortName));
    return;
  }

  slot.innerHTML = "";
}

function makeRowCard(p) {
  const card = document.createElement("div");
  card.className = `liquid-glass row-card ${p.done ? "done" : ""}`;
  card.innerHTML = `
    <div class="row-left">
      <div class="cbox">${p.done ? "✓" : ""}</div>
      <div>
        <div class="row-title">${escapeHtml(p.title)}</div>
        <div class="row-sub">${escapeHtml(p.summary)}</div>
      </div>
    </div>
    <span class="row-time mono">${escapeHtml(p.timeRange)}</span>
  `;
  card.addEventListener("click", () => {
    p.done = !p.done;
    if (p.done) { p.steps.forEach((s) => { s.done = true; }); launchBurst(22); }
    persist();
    renderToday();
  });
  return card;
}

function renderMiniHeatmap() {
  const days = state.heatRange === 90 ? 90 : 28;
  const grid = document.getElementById("mini-heatmap");
  grid.classList.toggle("grid-90", days === 90);
  document.getElementById("btn-heat-range").textContent = days === 90 ? "28D" : "90D";
  document.getElementById("heatmap-title").textContent = `${days}-DAY STREAK PULSE`;
  document.getElementById("streak-goal-text").textContent = `${state.streak} / 90 days`;
  document.getElementById("streak-goal-fill").style.width = `${Math.min(100, Math.max(2, Math.round((state.streak / 90) * 100)))}%`;

  grid.innerHTML = "";
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const lv = state.heatmap[iso] || 0;
    const cell = document.createElement("div");
    cell.className = `h-cell ${lv ? "lv" + lv : ""}`;
    cell.title = `${iso}: ${lv}/4`;
    grid.appendChild(cell);
  }
}

function renderRoadmap() {
  document.getElementById("devops-pct").textContent = `${state.devopsProgress}%`;
  document.getElementById("devops-slider").value = state.devopsProgress;
  const ring = document.getElementById("devops-ring-fg");
  const circ = 2 * Math.PI * 50;
  ring.style.strokeDasharray = `${circ}`;
  ring.style.strokeDashoffset = `${circ * (1 - state.devopsProgress / 100)}`;

  const devList = document.getElementById("devops-list");
  devList.innerHTML = "";
  state.devopsModules.forEach((m) => {
    const row = document.createElement("div");
    row.className = `topic-row ${m.done ? "done" : ""}`;
    row.innerHTML = `<div class="cbox">${m.done ? "✓" : ""}</div><span>${escapeHtml(m.label)}</span>`;
    row.addEventListener("click", () => {
      m.done = !m.done;
      const done = state.devopsModules.filter((x) => x.done).length;
      state.devopsProgress = Math.max(10, Math.round((done / state.devopsModules.length) * 100));
      persist();
      renderRoadmap();
      renderToday();
    });
    devList.appendChild(row);
  });

  const grid = document.getElementById("subjects-grid");
  grid.innerHTML = "";
  let totalTopics = state.devopsModules.length;
  let doneTopics = state.devopsModules.filter((m) => m.done).length;

  Object.entries(state.subjects).forEach(([name, items]) => {
    const done = items.filter((x) => x.done).length;
    totalTopics += items.length;
    doneTopics += done;
    const pct = items.length ? Math.round((done / items.length) * 100) : 0;

    const card = document.createElement("div");
    card.className = "liquid-glass pad-box";
    card.innerHTML = `
      <div class="card-top-row"><h2>${escapeHtml(name)}</h2><span class="mono accent-txt">${pct}%</span></div>
      <div class="prog-thin"><div class="prog-thin-fill" style="width:${pct}%"></div></div>
      <div class="cards-col"></div>
    `;
    const list = card.querySelector(".cards-col");
    items.forEach((it) => {
      const row = document.createElement("div");
      row.className = `topic-row ${it.done ? "done" : ""}`;
      row.innerHTML = `<div class="cbox">${it.done ? "✓" : ""}</div><span>${escapeHtml(it.label)}</span>`;
      row.addEventListener("click", () => { it.done = !it.done; persist(); renderRoadmap(); });
      list.appendChild(row);
    });
    grid.appendChild(card);
  });

  const readyPct = `${Math.round((doneTopics / Math.max(1, totalTopics)) * 100)}%`;
  document.getElementById("overall-readiness").textContent = readyPct;
  document.getElementById("readiness-mini").textContent = `${readyPct} Ready`;
}

function renderLounge() {
  const animeEl = document.getElementById("anime-list");
  animeEl.innerHTML = "";
  state.animeList.forEach((a) => {
    const pct = a.total > 0 ? Math.min(100, Math.round((a.watched / a.total) * 100)) : 0;
    const card = document.createElement("div");
    card.className = "media-card";
    card.innerHTML = `
      <div class="media-top">
        <div><strong>${escapeHtml(a.title)}</strong><div class="small muted mono">Ep ${a.watched} / ${a.total} (${pct}%)</div></div>
        <div style="display:flex;gap:6px">
          <button class="btn-glass btn-sm" data-act="minus">-</button>
          <button class="btn-glow btn-sm" data-act="plus">+1 Ep</button>
          <button class="btn-glass btn-sm" data-act="del">&times;</button>
        </div>
      </div>
      <div class="prog-thin" style="margin-bottom:0"><div class="prog-thin-fill" style="width:${pct}%"></div></div>
    `;
    card.querySelector('[data-act="plus"]').addEventListener("click", () => { if (a.watched < a.total) a.watched += 1; persist(); renderLounge(); showToast(`${a.title} Ep ${a.watched}`); });
    card.querySelector('[data-act="minus"]').addEventListener("click", () => { if (a.watched > 0) a.watched -= 1; persist(); renderLounge(); });
    card.querySelector('[data-act="del"]').addEventListener("click", () => { state.animeList = state.animeList.filter((x) => x.id !== a.id); persist(); renderLounge(); });
    animeEl.appendChild(card);
  });

  const booksEl = document.getElementById("books-list");
  booksEl.innerHTML = "";
  state.books.forEach((b, idx) => {
    const pct = b.totalPages > 0 ? Math.min(100, Math.round((b.pagesRead / b.totalPages) * 100)) : 0;
    const card = document.createElement("div");
    card.className = "media-card";
    card.style.borderLeftColor = BOOK_COLORS[idx % BOOK_COLORS.length];
    card.innerHTML = `
      <div class="media-top">
        <div><strong style="cursor:pointer" title="Click to rename">${escapeHtml(b.title)}</strong><div class="small muted mono">${b.pagesRead} / ${b.totalPages} pages (${pct}%)</div></div>
        <button class="btn-glass btn-sm">+10 pages</button>
      </div>
      <div class="prog-thin" style="margin-bottom:0"><div class="prog-thin-fill" style="width:${pct}%"></div></div>
    `;
    card.querySelector("button").addEventListener("click", () => { b.pagesRead = Math.min(b.totalPages, b.pagesRead + 10); persist(); renderLounge(); });
    card.querySelector("strong").addEventListener("click", () => { const n = prompt("Book title:", b.title); if (n && n.trim()) { b.title = n.trim(); persist(); renderLounge(); } });
    booksEl.appendChild(card);
  });

  document.querySelectorAll("#sleep-phases .pill").forEach((c) => c.classList.toggle("active", Number(c.dataset.phase) === state.sleepPhase));
  document.getElementById("sleep-logs").innerHTML = state.sleepLogs.slice(-4).reverse().map((s) => `<div class="log-item mono"><span>${escapeHtml(s.date)}</span><span>${escapeHtml(s.bed)} &rarr; ${escapeHtml(s.wake)}</span></div>`).join("");
  document.getElementById("substack-list").innerHTML = state.substackReads.slice(-4).reverse().map((s) => `<div class="log-item"><span>${escapeHtml(s.title)}</span><span class="mono muted">${escapeHtml(s.date)}</span></div>`).join("");
  document.getElementById("daily-note").value = state.dailyNote || "";
}

// ==================== VIEW SWITCHING + CTRL+K COMMAND PALETTE ====================

function switchView(viewName) {
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  document.getElementById(`view-${viewName}`).classList.add("active");
  document.querySelectorAll(".dock-item[data-view]").forEach((d) => d.classList.toggle("active", d.dataset.view === viewName));
}

const COMMANDS = [
  { label: "Go to Today's Flow", hint: "View 01", run: () => switchView("today") },
  { label: "Go to DevOps & Skills Matrix", hint: "View 02", run: () => switchView("roadmap") },
  { label: "Go to Anime, Books & Sleep", hint: "View 03", run: () => switchView("lounge") },
  { label: "Open / Close Focus Timer", hint: "Timer", run: () => document.getElementById("timer-popover").classList.toggle("hidden") },
  { label: "Start / Pause Focus Timer", hint: "Chrono", run: () => toggleTimer() },
  { label: "Ambience: Rain", hint: "Audio", run: () => setAmbience("rain") },
  { label: "Ambience: Cafe Noise", hint: "Audio", run: () => setAmbience("cafe") },
  { label: "Ambience: Off", hint: "Mute", run: () => setAmbience("off") },
  { label: "Theme: Hyper Violet", hint: "Vibe", run: () => { state.theme = "violet"; applyTheme("violet"); persist(); renderToday(); } },
  { label: "Theme: Electric Cyan", hint: "Vibe", run: () => { state.theme = "cyan"; applyTheme("cyan"); persist(); renderToday(); } },
  { label: "Theme: Tokyo Sunset", hint: "Vibe", run: () => { state.theme = "sunset"; applyTheme("sunset"); persist(); renderToday(); } },
  { label: "Copy PA Check-In Summary", hint: "Export", run: () => copyPASummary() },
  { label: "Switch Account / Sign Up", hint: "Profile", run: () => openAuthModal("login") },
  { label: "Download JSON Backup", hint: "Backup", run: () => exportBackupJSON() },
  { label: "Restore JSON Backup", hint: "Import", run: () => document.getElementById("backup-file-input").click() }
];

function openAuthModal(mode = "login") {
  authMode = mode;
  document.getElementById("auth-error").textContent = "";
  document.getElementById("tab-auth-login").classList.toggle("active", mode === "login");
  document.getElementById("tab-auth-signup").classList.toggle("active", mode === "signup");
  document.getElementById("auth-name-wrap").classList.toggle("hidden", mode === "login");
  document.getElementById("btn-auth-submit").textContent = mode === "login" ? "Sign In" : "Create Account";
  document.getElementById("auth-overlay").classList.remove("hidden");
}

function closeAuthModal() {
  document.getElementById("auth-overlay").classList.add("hidden");
}

async function switchProfile(userKey) {
  currentUser = userKey;
  try { localStorage.setItem(ACTIVE_USER_KEY, userKey); } catch {}
  updateAccountUI();
  await loadState();
  applyTheme(state.theme);
  tickClock();
  renderToday();
  renderRoadmap();
  renderLounge();
}

function openCmdPalette() {
  const ov = document.getElementById("cmd-overlay");
  ov.classList.remove("hidden");
  const inp = document.getElementById("cmd-input");
  inp.value = "";
  renderCmdResults("");
  setTimeout(() => inp.focus(), 20);
}

function closeCmdPalette() {
  document.getElementById("cmd-overlay").classList.add("hidden");
}

function renderCmdResults(query) {
  const q = query.trim().toLowerCase();
  const list = document.getElementById("cmd-results");
  const matches = COMMANDS.filter((c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q));
  list.innerHTML = "";
  matches.forEach((c, idx) => {
    const btn = document.createElement("button");
    btn.className = `cmd-item ${idx === 0 ? "active" : ""}`;
    btn.innerHTML = `<span>${escapeHtml(c.label)}</span><span class="mono small muted">${escapeHtml(c.hint)}</span>`;
    btn.addEventListener("click", () => {
      closeCmdPalette();
      c.run();
    });
    list.appendChild(btn);
  });
}

function exportBackupJSON() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `kinetic-routine-backup-${todayISO()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("Backup downloaded!");
}

function copyPASummary() {
  const done = state.dailyParts.filter((p) => p.done).map((p) => `- [x] ${p.title} (${p.timeRange})`);
  const left = state.dailyParts.filter((p) => !p.done).map((p) => `- [ ] ${p.title} (${p.timeRange})`);
  const text = [
    `PA Check-In (${todayISO()}) | Streak: ${state.streak}d | Done: ${done.length}/8 | DevOps: ${state.devopsProgress}%`,
    ...done,
    left.length ? `Remaining:\n${left.join("\n")}` : "All 8 blocks complete!",
    state.dailyNote ? `Note: ${state.dailyNote}` : ""
  ].filter(Boolean).join("\n");
  navigator.clipboard?.writeText(text).then(() => showToast("PA check-in copied!")).catch(() => prompt("Copy summary:", text));
}

function escapeHtml(s) {
  return String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function applyTheme(t) {
  document.documentElement.setAttribute("data-theme", t || "violet");
  document.querySelectorAll(".t-dot").forEach((d) => d.classList.toggle("active", d.dataset.themePick === t));
}

// ==================== EVENTS ====================

function bindEvents() {
  document.querySelectorAll(".dock-item[data-view]").forEach((d) => {
    d.addEventListener("click", () => switchView(d.dataset.view));
  });

  document.getElementById("dock-timer-btn").addEventListener("click", () => {
    document.getElementById("timer-popover").classList.toggle("hidden");
  });
  document.getElementById("btn-close-timer").addEventListener("click", () => {
    document.getElementById("timer-popover").classList.add("hidden");
  });

  document.getElementById("dock-cmd-btn").addEventListener("click", openCmdPalette);
  document.getElementById("btn-spotlight").addEventListener("click", openCmdPalette);
  document.getElementById("cmd-overlay").addEventListener("click", (e) => {
    if (e.target.id === "cmd-overlay") closeCmdPalette();
  });
  document.getElementById("cmd-input").addEventListener("input", (e) => renderCmdResults(e.target.value));
  document.getElementById("cmd-input").addEventListener("keydown", (e) => {
    const items = [...document.querySelectorAll("#cmd-results .cmd-item")];
    if (!items.length) return;
    const curIdx = items.findIndex((x) => x.classList.contains("active"));
    if (e.key === "ArrowDown") {
      e.preventDefault();
      items.forEach((x) => x.classList.remove("active"));
      items[(curIdx + 1) % items.length].classList.add("active");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      items.forEach((x) => x.classList.remove("active"));
      items[(curIdx - 1 + items.length) % items.length].classList.add("active");
    } else if (e.key === "Enter") {
      const target = items[curIdx >= 0 ? curIdx : 0];
      if (target) target.click();
    }
  });
  window.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      const ov = document.getElementById("cmd-overlay");
      if (ov.classList.contains("hidden")) openCmdPalette();
      else closeCmdPalette();
    } else if (e.key === "Escape") {
      closeCmdPalette();
      closeAuthModal();
    }
  });

  // Auth Modal Events
  document.getElementById("btn-account").addEventListener("click", () => openAuthModal("login"));
  document.getElementById("btn-close-auth").addEventListener("click", closeAuthModal);
  document.getElementById("auth-overlay").addEventListener("click", (e) => {
    if (e.target.id === "auth-overlay") closeAuthModal();
  });
  document.getElementById("tab-auth-login").addEventListener("click", () => openAuthModal("login"));
  document.getElementById("tab-auth-signup").addEventListener("click", () => openAuthModal("signup"));
  document.getElementById("btn-use-owner").addEventListener("click", async () => {
    await switchProfile("owner");
    closeAuthModal();
    showToast("Switched back to Owner profile");
  });
  document.getElementById("auth-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const errEl = document.getElementById("auth-error");
    const username = document.getElementById("auth-username").value.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
    const password = document.getElementById("auth-password").value;
    const displayName = document.getElementById("auth-display-name").value.trim();

    if (!username || username === "owner") {
      errEl.textContent = "Choose a valid username (letters/numbers, not 'owner').";
      return;
    }
    if (password.length < 4) {
      errEl.textContent = "Password must be at least 4 characters.";
      return;
    }
    const accounts = getAccounts();
    if (authMode === "signup") {
      if (accounts[username]) {
        errEl.textContent = "Username already exists. Sign in instead.";
        return;
      }
      const salt = `${username}-${Date.now()}`;
      const hash = await hashSecret(salt, password);
      accounts[username] = { displayName: displayName || username, salt, hash };
      saveAccounts(accounts);
      await switchProfile(username);
      closeAuthModal();
      showToast(`Account created! Welcome, ${accounts[username].displayName}`);
    } else {
      const record = accounts[username];
      if (!record) {
        errEl.textContent = "Account not found. Switch to Create Account.";
        return;
      }
      const hash = await hashSecret(record.salt, password);
      if (hash !== record.hash) {
        errEl.textContent = "Incorrect password.";
        return;
      }
      await switchProfile(username);
      closeAuthModal();
      showToast(`Signed in as ${record.displayName}`);
    }
    document.getElementById("auth-password").value = "";
  });

  document.getElementById("btn-heat-range").addEventListener("click", () => {
    state.heatRange = state.heatRange === 90 ? 28 : 90;
    persist();
    renderMiniHeatmap();
  });

  document.querySelectorAll(".t-dot").forEach((d) => {
    d.addEventListener("click", () => {
      state.theme = d.dataset.themePick;
      applyTheme(state.theme);
      persist();
      renderToday();
    });
  });

  document.getElementById("btn-timer-toggle").addEventListener("click", toggleTimer);
  document.getElementById("btn-timer-reset").addEventListener("click", resetTimer);
  document.querySelectorAll(".timer-popover .pill[data-mins]").forEach((p) => {
    p.addEventListener("click", () => {
      document.querySelectorAll(".timer-popover .pill[data-mins]").forEach((x) => x.classList.remove("active"));
      p.classList.add("active");
      totalSec = Number(p.dataset.mins) * 60;
      resetTimer();
    });
  });
  document.querySelectorAll(".pop-sound .pill-sm").forEach((b) => {
    b.addEventListener("click", () => setAmbience(b.dataset.sound));
  });

  document.getElementById("btn-toggle-all").addEventListener("click", () => {
    state.showAll = !state.showAll;
    persist();
    renderToday();
  });
  document.getElementById("btn-toggle-earlier").addEventListener("click", () => {
    state.showEarlier = !state.showEarlier;
    persist();
    renderToday();
  });

  document.getElementById("btn-add-task").addEventListener("click", () => {
    document.getElementById("custom-task-form").classList.toggle("hidden");
  });
  document.getElementById("btn-save-task").addEventListener("click", () => {
    const title = document.getElementById("new-task-title").value.trim();
    const time = document.getElementById("new-task-time").value.trim() || "Today";
    if (!title) return;
    state.customTasks.push({ id: `t-${Date.now()}`, title, time, done: false });
    document.getElementById("new-task-title").value = "";
    document.getElementById("custom-task-form").classList.add("hidden");
    persist();
    renderToday();
  });

  document.getElementById("btn-next-tip").addEventListener("click", () => {
    state.tipIndex = (state.tipIndex + 1) % COACH_TIPS.length;
    persist();
    renderToday();
  });

  document.getElementById("devops-slider").addEventListener("input", (e) => {
    state.devopsProgress = Number(e.target.value);
    document.getElementById("devops-pct").textContent = `${state.devopsProgress}%`;
    document.getElementById("devops-hero-val").textContent = `${state.devopsProgress}%`;
    const ring = document.getElementById("devops-ring-fg");
    const circ = 2 * Math.PI * 50;
    ring.style.strokeDashoffset = `${circ * (1 - state.devopsProgress / 100)}`;
  });
  document.getElementById("devops-slider").addEventListener("change", () => { persist(); renderRoadmap(); });

  document.getElementById("btn-toggle-anime").addEventListener("click", () => document.getElementById("anime-form").classList.toggle("hidden"));
  document.getElementById("btn-save-anime").addEventListener("click", () => {
    const title = document.getElementById("new-anime-title").value.trim();
    const total = Number(document.getElementById("new-anime-total").value) || 12;
    if (!title) return;
    state.animeList.push({ id: `a-${Date.now()}`, title, watched: 0, total });
    document.getElementById("new-anime-title").value = "";
    document.getElementById("anime-form").classList.add("hidden");
    persist();
    renderLounge();
  });

  document.querySelectorAll("#sleep-phases .pill").forEach((c) => {
    c.addEventListener("click", () => { state.sleepPhase = Number(c.dataset.phase); persist(); renderLounge(); renderToday(); });
  });
  document.getElementById("btn-log-sleep").addEventListener("click", () => {
    const bed = document.getElementById("sleep-bed").value || "00:30";
    const wake = document.getElementById("sleep-wake").value || "07:30";
    state.sleepLogs.push({ date: todayISO(), bed, wake });
    persist();
    renderLounge();
    showToast("Sleep logged");
  });

  document.getElementById("btn-save-substack").addEventListener("click", () => {
    const title = document.getElementById("new-substack-title").value.trim();
    if (!title) return;
    state.substackReads.push({ title, date: todayISO() });
    document.getElementById("new-substack-title").value = "";
    persist();
    renderLounge();
    showToast("Substack note saved");
  });

  document.getElementById("daily-note").addEventListener("input", (e) => { state.dailyNote = e.target.value; persist(); });
  document.getElementById("btn-export-pa").addEventListener("click", copyPASummary);
  document.getElementById("btn-backup-export").addEventListener("click", exportBackupJSON);
  document.getElementById("btn-backup-import").addEventListener("click", () => document.getElementById("backup-file-input").click());
  document.getElementById("backup-file-input").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      state = mergeDefaults(parsed);
      persist();
      applyTheme(state.theme);
      renderToday();
      renderRoadmap();
      renderLounge();
      showToast("Backup restored!");
    } catch {
      showToast("Invalid backup JSON file");
    }
    e.target.value = "";
  });
}

(async function init() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }
  await loadState();
  updateAccountUI();
  applyTheme(state.theme);
  bindEvents();
  initTiltCards();
  tickClock();
  setInterval(tickClock, 1000);
  renderTimer();
  renderToday();
  renderRoadmap();
  renderLounge();
})();
