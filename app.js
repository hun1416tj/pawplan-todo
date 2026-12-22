const STORAGE_SESSION_KEY = "healing_todo_demo_session_v1";
const STORAGE_PET_KEY = "healing_todo_demo_pet_v1";
const STORAGE_TODOS_KEY = "healing_todo_demo_todos_v1";
const STORAGE_THEME_KEY = "healing_todo_theme";

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    // ignore
  }
}

const FIXED_KOREAN_HOLIDAYS = {
  "01-01": "신정",
  "03-01": "삼일절",
  "05-05": "어린이날",
  "06-06": "현충일",
  "08-15": "광복절",
  "10-03": "개천절",
  "10-09": "한글날",
  "12-25": "성탄절",
};

const LUNAR_AND_SUBSTITUTE_HOLIDAYS = {
  "2024-02-09": "설날 연휴",
  "2024-02-10": "설날",
  "2024-02-11": "설날 연휴",
  "2024-02-12": "대체공휴일(설날)",
  "2024-04-10": "국회의원선거",
  "2024-05-06": "대체공휴일(어린이날)",
  "2024-05-15": "부처님오신날",
  "2024-09-16": "추석 연휴",
  "2024-09-17": "추석",
  "2024-09-18": "추석 연휴",
  "2025-01-27": "임시공휴일",
  "2025-01-28": "설날 연휴",
  "2025-01-29": "설날",
  "2025-01-30": "설날 연휴",
  "2025-03-03": "대체공휴일(삼일절)",
  "2025-05-05": "어린이날·부처님오신날",
  "2025-05-06": "대체공휴일",
  "2025-06-03": "대통령선거",
  "2025-10-05": "추석 연휴",
  "2025-10-06": "추석",
  "2025-10-07": "추석 연휴",
  "2025-10-08": "대체공휴일(추석)",
  "2026-02-16": "설날 연휴",
  "2026-02-17": "설날",
  "2026-02-18": "설날 연휴",
  "2026-03-02": "대체공휴일(삼일절)",
  "2026-05-24": "부처님오신날",
  "2026-05-25": "대체공휴일(부처님오신날)",
  "2026-06-03": "지방선거",
  "2026-08-17": "대체공휴일(광복절)",
  "2026-09-24": "추석 연휴",
  "2026-09-25": "추석",
  "2026-09-26": "추석 연휴",
  "2026-10-05": "대체공휴일(개천절)",
  "2027-02-06": "설날 연휴",
  "2027-02-07": "설날",
  "2027-02-08": "설날 연휴",
  "2027-02-09": "대체공휴일(설날)",
  "2027-03-01": "삼일절",
  "2027-05-05": "어린이날",
  "2027-05-13": "부처님오신날",
  "2027-08-16": "대체공휴일(광복절)",
  "2027-09-14": "추석 연휴",
  "2027-09-15": "추석",
  "2027-09-16": "추석 연휴",
  "2027-10-04": "대체공휴일(개천절)",
  "2027-10-11": "대체공휴일(한글날)",
};

function getKoreanHolidayName(dateKey) {
  if (LUNAR_AND_SUBSTITUTE_HOLIDAYS[dateKey]) {
    return LUNAR_AND_SUBSTITUTE_HOLIDAYS[dateKey];
  }
  const mmdd = dateKey.slice(5);
  return FIXED_KOREAN_HOLIDAYS[mmdd] || "";
}

function isKoreanHoliday(dateKey) {
  return Boolean(getKoreanHolidayName(dateKey));
}

const PET_LIST = [
  { id: "dog", label: "강아지", defaultName: "보리" },
  { id: "cat", label: "고양이", defaultName: "모모" },
  { id: "rabbit", label: "토끼", defaultName: "구름이" },
  { id: "chick", label: "병아리", defaultName: "삐약이" },
  { id: "tit", label: "흰머리오목눈이", defaultName: "눈송이" },
  { id: "fox", label: "여우", defaultName: "가을이" },
  { id: "hamster", label: "햄스터", defaultName: "톨이" },
  { id: "otter", label: "수달", defaultName: "물결이" },
];

function getPetLabel(species) {
  return PET_LIST.find((p) => p.id === species)?.label || "친구";
}

function renderPetSVG(species, size = 120) {
  const s =
    'stroke="#635147" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';
  const eyeDot = `
    <circle cx="46.5" cy="60.5" r="3.6" fill="#463832"/>
    <circle cx="73.5" cy="60.5" r="3.6" fill="#463832"/>
    <circle cx="47.8" cy="59.1" r="1.25" fill="#ffffff"/>
    <circle cx="74.8" cy="59.1" r="1.25" fill="#ffffff"/>
    <ellipse cx="36.5" cy="68.5" rx="6.8" ry="3.8" fill="#f7a8b0" opacity="0.58"/>
    <ellipse cx="83.5" cy="68.5" rx="6.8" ry="3.8" fill="#f7a8b0" opacity="0.58"/>
  `;
  const softShadow = `<ellipse cx="60" cy="96" rx="28" ry="5.5" fill="#635147" opacity="0.09"/>`;
  const mochiFace = (fillColor) =>
    `<path d="M60 35 C86 35 97 51 96 71 C95 88 81 95 60 95 C39 95 25 88 24 71 C23 51 34 35 60 35 Z" fill="${fillColor}" ${s}/>`;

  let body = "";
  switch (species) {
    case "dog":
      body = `
        ${softShadow}
        <path d="M30 46 C17 50 13 69 20 79 C25 85 33 80 35 66 Z" fill="#cfa278" ${s}/>
        <path d="M90 46 C103 50 107 69 100 79 C95 85 87 80 85 66 Z" fill="#cfa278" ${s}/>
        ${mochiFace("#f5dec4")}
        <ellipse cx="60" cy="70.5" rx="15" ry="10.5" fill="#fff8ef"/>
        <ellipse cx="60" cy="65.5" rx="4.6" ry="3.4" fill="#544139"/>
        <path d="M54 71.5 Q57 75 60 71 Q63 75 66 71.5" fill="none" stroke="#544139" stroke-width="2.2" stroke-linecap="round"/>
        ${eyeDot}
      `;
      break;
    case "cat":
      body = `
        ${softShadow}
        <path d="M31 48 L27 25 C27 21 31 19 34 22 L49 36 Z" fill="#f7f1e6" ${s}/>
        <path d="M33 43 L31 28 L43 37 Z" fill="#f6c1c4"/>
        <path d="M89 48 L93 25 C93 21 89 19 86 22 L71 36 Z" fill="#f7f1e6" ${s}/>
        <path d="M87 43 L89 28 L77 37 Z" fill="#f6c1c4"/>
        ${mochiFace("#fbf6ee")}
        <path d="M54 38 V44 M60 36 V45 M66 38 V44" stroke="#d5c6b6" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M21 63 L31 64 M21 70 L31 69 M99 63 L89 64 M99 70 L89 69" stroke="#9e8e82" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M57 66.5 L63 66.5 L60 69.5 Z" fill="#ea9ea5"/>
        <path d="M54 71.5 Q57 74.5 60 70.5 Q63 74.5 66 71.5" fill="none" stroke="#544139" stroke-width="2.1" stroke-linecap="round"/>
        ${eyeDot}
      `;
      break;
    case "rabbit":
      body = `
        ${softShadow}
        <ellipse cx="44" cy="27" rx="9.5" ry="20" transform="rotate(-8 44 27)" fill="#fcfaf7" ${s}/>
        <ellipse cx="44" cy="28" rx="4.8" ry="12" transform="rotate(-8 44 28)" fill="#f7c4c9"/>
        <ellipse cx="76" cy="27" rx="9.5" ry="20" transform="rotate(8 76 27)" fill="#fcfaf7" ${s}/>
        <ellipse cx="76" cy="28" rx="4.8" ry="12" transform="rotate(8 76 28)" fill="#f7c4c9"/>
        ${mochiFace("#ffffff")}
        <path d="M57 66 Q60 64 63 66 Q60 70 57 66 Z" fill="#f0a8b0"/>
        <path d="M54.5 71.5 Q57.2 75 60 70.8 Q62.8 75 65.5 71.5" fill="none" stroke="#544139" stroke-width="2.1" stroke-linecap="round"/>
        ${eyeDot}
      `;
      break;
    case "chick":
      body = `
        ${softShadow}
        <path d="M54 36 C55 24 61 25 60 35 C63 26 68 28 65 37" fill="#ffe67a" ${s}/>
        <ellipse cx="24" cy="70" rx="8.5" ry="12" transform="rotate(18 24 70)" fill="#ffda61" ${s}/>
        <ellipse cx="96" cy="70" rx="8.5" ry="12" transform="rotate(-18 96 70)" fill="#ffda61" ${s}/>
        ${mochiFace("#ffea8f")}
        <ellipse cx="60" cy="68.5" rx="7.2" ry="4.8" fill="#f7a94e" ${s}/>
        <path d="M55.5 68.5 Q60 70.5 64.5 68.5" fill="none" stroke="#b86b24" stroke-width="1.6" stroke-linecap="round"/>
        ${eyeDot}
      `;
      break;
    case "tit":
      body = `
        ${softShadow}
        <path d="M90 78 L111 70 L108 79 L91 84 Z" fill="#706863" ${s}/>
        <ellipse cx="24" cy="68" rx="7.5" ry="13.5" transform="rotate(16 24 68)" fill="#e4dfd9" ${s}/>
        <ellipse cx="96" cy="68" rx="7.5" ry="13.5" transform="rotate(-16 96 68)" fill="#e4dfd9" ${s}/>
        ${mochiFace("#fffefd")}
        <ellipse cx="60" cy="65.5" rx="4.2" ry="2.8" fill="#635852"/>
        ${eyeDot}
      `;
      break;
    case "fox":
      body = `
        ${softShadow}
        <path d="M30 48 L24 22 C24 18 28 16 32 19 L50 36 Z" fill="#eb9c66" ${s}/>
        <path d="M33 43 L29 26 L44 37 Z" fill="#695348"/>
        <path d="M90 48 L96 22 C96 18 92 16 88 19 L70 36 Z" fill="#eb9c66" ${s}/>
        <path d="M87 43 L91 26 L76 37 Z" fill="#695348"/>
        ${mochiFace("#f2a672")}
        <path d="M25 65 C36 62 46 68 60 72 C74 68 84 62 95 65 C94 86 80 94 60 94 C40 94 26 86 25 65 Z" fill="#fffaf2"/>
        <ellipse cx="60" cy="66" rx="4.4" ry="3.2" fill="#524038"/>
        <path d="M54.5 71.5 Q57.2 74.5 60 70.8 Q62.8 74.5 65.5 71.5" fill="none" stroke="#524038" stroke-width="2.1" stroke-linecap="round"/>
        ${eyeDot}
      `;
      break;
    case "hamster":
      body = `
        ${softShadow}
        <circle cx="33" cy="40" r="10.5" fill="#ecc79f" ${s}/>
        <circle cx="33" cy="40" r="5.2" fill="#f6c1c4"/>
        <circle cx="87" cy="40" r="10.5" fill="#ecc79f" ${s}/>
        <circle cx="87" cy="40" r="5.2" fill="#f6c1c4"/>
        <path d="M60 36 C85 36 99 52 99 72 C99 88 83 95 60 95 C37 95 21 88 21 72 C21 52 35 36 60 36 Z" fill="#f5d7b5" ${s}/>
        <ellipse cx="60" cy="77" rx="26" ry="16" fill="#fff9f0"/>
        <ellipse cx="60" cy="65.5" rx="3.8" ry="2.7" fill="#e69ca4"/>
        <path d="M54 70.5 Q57 73.5 60 69.8 Q63 73.5 66 70.5" fill="none" stroke="#544139" stroke-width="2" stroke-linecap="round"/>
        ${eyeDot}
      `;
      break;
    case "otter":
    default:
      body = `
        ${softShadow}
        <circle cx="30" cy="46" r="8.5" fill="#a88871" ${s}/>
        <circle cx="90" cy="46" r="8.5" fill="#a88871" ${s}/>
        ${mochiFace("#bd9d86")}
        <ellipse cx="60" cy="72" rx="22" ry="15.5" fill="#f2e4d5"/>
        <path d="M27 66 L36 67 M27 72 L36 71 M93 66 L84 67 M93 72 L84 71" stroke="#755d4e" stroke-width="1.7" stroke-linecap="round"/>
        <ellipse cx="60" cy="65.5" rx="5.2" ry="3.8" fill="#523f35"/>
        <path d="M54.5 71.5 Q57.2 74.5 60 71 Q62.8 74.5 65.5 71.5" fill="none" stroke="#523f35" stroke-width="2.1" stroke-linecap="round"/>
        ${eyeDot}
      `;
      break;
  }

  return `<svg viewBox="0 0 120 112" width="${size}" height="${size}" role="img" aria-label="${getPetLabel(species)}">${body}</svg>`;
}

function createHeartSVG() {
  return `<svg viewBox="0 0 24 24" width="22" height="22" fill="#e57a8a"><path d="M12 20s-7-4.4-9-9a5.2 5.2 0 0 1 9-4.5A5.2 5.2 0 0 1 21 11c-2 4.6-9 9-9 9z"/></svg>`;
}

function createStarSVG() {
  return `<svg viewBox="0 0 24 24" width="20" height="20" fill="#f0c14b"><path d="M12 2l2.6 6.8L22 10l-5.5 4.4L18 22l-6-3.7L6 22l1.5-7.6L2 10l7.4-1.2L12 2z"/></svg>`;
}

const PET_MESSAGES = {
  idle: [
    "오늘도 천천히 하나씩 해볼까요?",
    "할 일이 차근차근 정리되고 있어요.",
    "숨 한 번 크게 쉬고 시작해봐요.",
    "지금 하는 만큼만으로도 충분해요.",
  ],
  cheer: [
    "좋아요! 하나 멋지게 해냈어요.",
    "아주 잘했어요! 기분 좋은 한 걸음이에요.",
    "짝짝짝! 꾸준히 해내는 모습이 멋져요.",
    "해냈네요! 다음 일도 가볍게 해봐요.",
  ],
  allDone: [
    "오늘의 할 일을 전부 완주했어요! 정말 대단해요.",
    "모두 완료! 이제 마음 편히 쉬어도 좋아요.",
    "완벽한 하루였어요. 수고 많았어요!",
  ],
  empty: [
    "오늘은 할 일이 없는 여유로운 날이에요.",
    "가볍게 쉬어가도 좋은 하루네요.",
    "마음에 드는 휴식으로 하루를 채워봐요.",
  ],
};

let lastMessage = "";
let cheerTimeout = null;

function pickMessage(category) {
  const pool = PET_MESSAGES[category] || PET_MESSAGES.idle;
  const candidates =
    pool.length > 1 ? pool.filter((m) => m !== lastMessage) : pool;
  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  lastMessage = chosen;
  return chosen;
}

const state = {
  user: null,
  pet: null,
  currentView: "todos",
  authMode: "login",
  selectedDate: formatDateKey(new Date()),
  selectedTodoId: null,
  calYear: new Date().getFullYear(),
  calMonth: new Date().getMonth(),
  todos: [],
  sortMode: "custom",
  searchQuery: "",
  searchWindowOpen: false,
  editingTodoId: null,
  selectedSpeciesDraft: "dog",
  draggedTodoId: null,
  openMenuTodoId: null,
  dateActionState: null,
  ymYearDraft: new Date().getFullYear(),
};

function formatDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getTodayKey() {
  return formatDateKey(new Date());
}

function getNextDayKey(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d + 1);
  return formatDateKey(dt);
}

function hasDuplicateTodo(dateKey, title, excludeId = null) {
  const normalized = title.trim().toLowerCase();
  return state.todos.some(
    (t) =>
      t.due_date === dateKey &&
      t.id !== excludeId &&
      t.title.trim().toLowerCase() === normalized,
  );
}

function formatKoreanDate(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  const days = ["일", "월", "화", "수", "목", "금", "토"];
  return `${y}년 ${m}월 ${d}일 (${days[dt.getDay()]})`;
}

function formatShortKoreanDate(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  const days = ["일", "월", "화", "수", "목", "금", "토"];
  return `${y}.${m}.${d} (${days[dt.getDay()]})`;
}

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

let toastTimer = null;
let lastDeletedTodo = null;

function showToast(msg, options = {}) {
  const el = document.getElementById("toast");
  const duration = options.duration ?? 2400;
  el.innerHTML = "";

  const textSpan = document.createElement("span");
  textSpan.textContent = msg;
  el.appendChild(textSpan);

  if (options.actionLabel && typeof options.onAction === "function") {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "toast-undo-btn";
    btn.textContent = options.actionLabel;
    btn.addEventListener("click", () => {
      clearTimeout(toastTimer);
      el.hidden = true;
      options.onAction();
    });
    el.appendChild(btn);
  }

  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, duration);
}

function shakeInput(inputEl) {
  if (!inputEl) return;
  inputEl.classList.remove("input-error");
  void inputEl.offsetWidth;
  inputEl.classList.add("input-error");
  setTimeout(() => {
    inputEl.classList.remove("input-error");
  }, 1400);
}

function seedSampleTodosIfNeeded() {
  const existing = loadJSON(STORAGE_TODOS_KEY, null);
  if (existing && Array.isArray(existing)) return existing;

  const today = getTodayKey();
  const now = new Date().toISOString();
  const sample = [
    {
      id: "demo-1",
      due_date: today,
      title: "물 한 잔 마시고 스트레칭하기",
      is_done: false,
      sort_order: 0,
      created_at: now,
    },
    {
      id: "demo-2",
      due_date: today,
      title: "드래그해서 순서 바꿔보기",
      is_done: false,
      sort_order: 1,
      created_at: now,
    },
    {
      id: "demo-3",
      due_date: today,
      title: "체크 표시를 눌러 동물 친구 반응 보기",
      is_done: true,
      sort_order: 2,
      created_at: now,
    },
  ];
  saveJSON(STORAGE_TODOS_KEY, sample);
  return sample;
}

function applyTheme(mode, persist = false) {
  const theme = mode === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem(STORAGE_THEME_KEY, theme);

  const icon = document.getElementById("themeIcon");
  if (icon) {
    icon.innerHTML =
      theme === "dark"
        ? `<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>`
        : `<path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/>`;
  }

  document.querySelectorAll("[data-theme-set]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.themeSet === theme);
  });

  if (persist && state.pet) {
    state.pet.theme_mode = theme;
    saveJSON(STORAGE_PET_KEY, state.pet);
  }
}

function showView(viewName) {
  state.currentView = viewName;
  document.getElementById("authSection").hidden = true;
  document.getElementById("mainNav").hidden = false;
  document.getElementById("todosView").hidden = viewName !== "todos";
  document.getElementById("petsView").hidden = viewName !== "pets";
  document.getElementById("profileView").hidden = viewName !== "profile";

  if (viewName !== "todos") {
    closeSearchWindow();
  }

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === viewName);
  });

  if (viewName === "pets") renderPetSelectionGrid();
  if (viewName === "profile") renderProfile();
  if (viewName === "todos") renderTodosSection();
}

function loadUserSession() {
  const session = loadJSON(STORAGE_SESSION_KEY, null);
  if (session?.email) {
    onSignedIn(session);
  } else {
    state.user = null;
    state.pet = null;
    closeSearchWindow();
    document.getElementById("authSection").hidden = false;
    document.getElementById("mainNav").hidden = true;
    document.getElementById("todosView").hidden = true;
    document.getElementById("petsView").hidden = true;
    document.getElementById("profileView").hidden = true;
  }
}

function onSignedIn(user) {
  state.user = user;
  state.todos = seedSampleTodosIfNeeded();

  const pet = loadJSON(STORAGE_PET_KEY, null);
  if (pet) {
    state.pet = pet;
    state.selectedSpeciesDraft = pet.species;
    applyTheme(
      pet.theme_mode || localStorage.getItem(STORAGE_THEME_KEY) || "light",
      false,
    );
    showView("todos");
  } else {
    state.pet = null;
    state.selectedSpeciesDraft = "dog";
    document.getElementById("petNameInput").value = PET_LIST[0].defaultName;
    showView("pets");
  }
}

function getSelectedDateTodosRaw() {
  return state.todos
    .filter((t) => t.due_date === state.selectedDate)
    .sort(
      (a, b) =>
        a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at),
    );
}

function getSelectedDateTodosSorted() {
  const items = getSelectedDateTodosRaw();
  if (state.sortMode === "incomplete_first") {
    return [...items].sort(
      (a, b) =>
        Number(a.is_done) - Number(b.is_done) || a.sort_order - b.sort_order,
    );
  }
  if (state.sortMode === "complete_first") {
    return [...items].sort(
      (a, b) =>
        Number(b.is_done) - Number(a.is_done) || a.sort_order - b.sort_order,
    );
  }
  return items;
}

function renderCalendar() {
  document.getElementById("calendarTitle").textContent =
    `${state.calYear}년 ${state.calMonth + 1}월`;
  const firstWeekday = new Date(state.calYear, state.calMonth, 1).getDay();
  const daysInMonth = new Date(state.calYear, state.calMonth + 1, 0).getDate();
  const todayKey = getTodayKey();

  const dateStats = {};
  state.todos.forEach((t) => {
    if (!dateStats[t.due_date]) dateStats[t.due_date] = { open: 0, done: 0 };
    if (t.is_done) dateStats[t.due_date].done += 1;
    else dateStats[t.due_date].open += 1;
  });

  const cells = [];
  for (let i = 0; i < firstWeekday; i++) {
    cells.push('<div class="cal-day empty" aria-hidden="true"></div>');
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const key = formatDateKey(new Date(state.calYear, state.calMonth, day));
    const holidayName = getKoreanHolidayName(key);
    const stat = dateStats[key];
    const classes = ["cal-day"];
    if (holidayName) classes.push("holiday");
    if (key === todayKey) classes.push("today");
    if (key === state.selectedDate) classes.push("selected");

    let dots = "";
    if (stat) {
      dots = `<span class="cal-dots">${stat.open > 0 ? '<span class="cal-dot"></span>' : ""}${stat.done > 0 ? '<span class="cal-dot done"></span>' : ""}</span>`;
    }

    const holidayLabel = holidayName
      ? `<span class="cal-holiday-label" title="${escapeHTML(holidayName)}">${escapeHTML(holidayName)}</span>`
      : "";

    cells.push(
      `<button type="button" class="${classes.join(" ")}" data-date="${key}">` +
        `<span class="cal-day-num">${day}</span>` +
        holidayLabel +
        dots +
        `</button>`,
    );
  }

  document.getElementById("calendarGrid").innerHTML = cells.join("");
}

function openSearchWindow() {
  state.searchWindowOpen = true;
  const win = document.getElementById("searchWindow");
  win.hidden = false;
  document.getElementById("openSearchBtn").classList.add("active");
  const input = document.getElementById("todoSearchInput");
  input.value = state.searchQuery;
  renderSearchResults();
  input.focus();
}

function closeSearchWindow() {
  state.searchWindowOpen = false;
  document.getElementById("searchWindow").hidden = true;
  document.getElementById("openSearchBtn").classList.remove("active");
}

function clearSearchAll() {
  state.searchQuery = "";
  state.selectedTodoId = null;
  document.getElementById("todoSearchInput").value = "";
  renderSearchResults();
  document.getElementById("todoSearchInput").focus();
}

function renderSearchResults() {
  const baseDateEl = document.getElementById("searchBaseDateText");
  const countEl = document.getElementById("searchCountText");
  const listEl = document.getElementById("searchResultsList");

  baseDateEl.textContent = `기준: ${formatShortKoreanDate(state.selectedDate)}`;

  const query = state.searchQuery.trim().toLowerCase();
  if (!query) {
    countEl.textContent = "0건";
    listEl.innerHTML = `<li class="search-empty">검색어를 입력하면 할 일이 표시됩니다.</li>`;
    return;
  }

  const matches = state.todos
    .filter((t) => t.title.toLowerCase().includes(query))
    .sort((a, b) => {
      if (a.due_date !== b.due_date)
        return a.due_date.localeCompare(b.due_date);
      return (
        a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at)
      );
    });

  countEl.textContent = `${matches.length}건`;

  if (matches.length === 0) {
    listEl.innerHTML = `<li class="search-empty">"${escapeHTML(state.searchQuery.trim())}"와 일치하는 할 일이 없습니다.</li>`;
    return;
  }

  listEl.innerHTML = matches
    .map((todo) => {
      const isHoliday = isKoreanHoliday(todo.due_date);
      const isSelectedTodo = todo.id === state.selectedTodoId;
      return `
        <li class="search-result-item ${isSelectedTodo ? "is-selected-todo" : ""}" data-todo-id="${todo.id}" data-jump-date="${todo.due_date}">
          <span class="search-result-date ${isHoliday ? "holiday" : ""}">${formatShortKoreanDate(todo.due_date)}</span>
          <span class="search-result-title">${escapeHTML(todo.title)}</span>
        </li>
      `;
    })
    .join("");
}

function enableSearchWindowDrag() {
  const win = document.getElementById("searchWindow");
  const header = document.getElementById("searchWindowHeader");
  let dragging = false;
  let startX = 0;
  let startY = 0;
  let initLeft = 0;
  let initTop = 0;

  header.addEventListener("mousedown", (e) => {
    if (e.target.closest("button")) return;
    dragging = true;
    const rect = win.getBoundingClientRect();
    win.style.transform = "none";
    win.style.left = rect.left + "px";
    win.style.top = rect.top + "px";
    startX = e.clientX;
    startY = e.clientY;
    initLeft = rect.left;
    initTop = rect.top;
  });

  document.addEventListener("mousemove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    win.style.left = Math.max(0, initLeft + dx) + "px";
    win.style.top = Math.max(0, initTop + dy) + "px";
  });

  document.addEventListener("mouseup", () => {
    dragging = false;
  });
}

function buildTodoDropdownHTML(todo) {
  const todayKey = getTodayKey();
  if (todo.is_done) {
    const showTodayOption = todo.due_date !== todayKey;
    return `
      <div class="todo-dropdown" role="menu">
        <button type="button" class="todo-dropdown-item" role="menuitem" data-action="repeat-tomorrow">내일 또 하기</button>
        <button type="button" class="todo-dropdown-item" role="menuitem" data-action="open-copy">다른 날 또 하기</button>
        ${showTodayOption ? `<button type="button" class="todo-dropdown-item" role="menuitem" data-action="repeat-today">오늘 또 하기</button>` : ""}
        <button type="button" class="todo-dropdown-item danger" role="menuitem" data-action="delete">삭제하기</button>
      </div>
    `;
  }

  return `
    <div class="todo-dropdown" role="menu">
      <button type="button" class="todo-dropdown-item" role="menuitem" data-action="do-tomorrow">내일로 이동</button>
      <button type="button" class="todo-dropdown-item" role="menuitem" data-action="open-move">다른 날로 이동</button>
      <button type="button" class="todo-dropdown-item" role="menuitem" data-action="open-copy">다른 날 또 하기</button>
      <button type="button" class="todo-dropdown-item danger" role="menuitem" data-action="delete">삭제하기</button>
    </div>
  `;
}

function renderTodosSection() {
  renderCalendar();
  if (state.searchWindowOpen) {
    renderSearchResults();
  }
  renderTodoList();
  updatePetSidePanel("auto");
}

function renderTodoList() {
  const dateLabelEl = document.getElementById("selectedDateLabel");
  const holidayBadgeEl = document.getElementById("selectedHolidayBadge");
  const holidayName = getKoreanHolidayName(state.selectedDate);

  dateLabelEl.textContent = formatKoreanDate(state.selectedDate);
  dateLabelEl.classList.toggle("holiday", Boolean(holidayName));

  if (holidayName) {
    holidayBadgeEl.textContent = `공휴일 · ${holidayName}`;
    holidayBadgeEl.hidden = false;
  } else {
    holidayBadgeEl.textContent = "";
    holidayBadgeEl.hidden = true;
  }

  document.getElementById("sortModeSelect").value = state.sortMode;

  const raw = getSelectedDateTodosRaw();
  const doneCount = raw.filter((t) => t.is_done).length;
  const remainCount = raw.length - doneCount;
  document.getElementById("todoSummaryText").textContent =
    raw.length === 0
      ? "등록된 할 일이 없습니다"
      : `남은 할 일 ${remainCount}개 · 완료 ${doneCount}개`;

  const displayList = getSelectedDateTodosSorted();
  const ul = document.getElementById("todoList");

  if (displayList.length === 0) {
    ul.innerHTML = `<li class="todo-empty">이 날짜에는 아직 할 일이 없어요. 가볍게 하나 추가해볼까요?</li>`;
    return;
  }

  ul.innerHTML = displayList
    .map((todo) => {
      const isEditing = state.editingTodoId === todo.id;
      return `
        <li class="todo-item ${todo.is_done ? "done" : ""}" data-id="${todo.id}" draggable="${!isEditing}">
          <span class="drag-handle" title="드래그해서 순서 변경" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
              <circle cx="9" cy="6" r="1.5"/><circle cx="15" cy="6" r="1.5"/>
              <circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/>
              <circle cx="9" cy="18" r="1.5"/><circle cx="15" cy="18" r="1.5"/>
            </svg>
          </span>
          <button type="button" class="todo-check-btn" data-action="toggle" aria-label="${todo.is_done ? "완료 취소" : "완료 표시"}">
            ${todo.is_done ? '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l4.5 4.5L19 7"/></svg>' : ""}
          </button>
          ${
            isEditing
              ? `<input type="text" class="todo-edit-input" data-edit-input value="${escapeHTML(todo.title)}" maxlength="120" />`
              : `<span class="todo-title-text">${escapeHTML(todo.title)}</span>`
          }
          <div class="todo-actions">
            ${
              isEditing
                ? `<button type="button" class="mini-btn" data-action="save-edit" aria-label="저장">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12l4.5 4.5L19 7"/></svg>
                  </button>`
                : `
                  <button type="button" class="mini-btn" data-action="edit" aria-label="수정">
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
                  </button>
                  <div class="todo-menu-wrap">
                    <button type="button" class="mini-btn" data-action="toggle-menu" aria-label="더보기 메뉴" aria-haspopup="true" aria-expanded="${state.openMenuTodoId === todo.id}">
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                        <circle cx="12" cy="5.5" r="1.9"/>
                        <circle cx="12" cy="12" r="1.9"/>
                        <circle cx="12" cy="18.5" r="1.9"/>
                      </svg>
                    </button>
                    ${state.openMenuTodoId === todo.id ? buildTodoDropdownHTML(todo) : ""}
                  </div>
                `
            }
          </div>
        </li>
      `;
    })
    .join("");
}

function addTodo(title) {
  const trimmed = title.trim();
  if (!trimmed) return false;

  if (hasDuplicateTodo(state.selectedDate, trimmed)) {
    const input = document.getElementById("newTodoInput");
    showToast("🐾 이미 있는 할 일이에요!");
    shakeInput(input);
    return false;
  }

  const dayTodos = getSelectedDateTodosRaw();
  const minOrder =
    dayTodos.length > 0 ? Math.min(...dayTodos.map((t) => t.sort_order)) : 0;
  const newOrder = dayTodos.length > 0 ? minOrder - 1 : 0;

  const item = {
    id: "todo-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
    due_date: state.selectedDate,
    title: trimmed,
    is_done: false,
    sort_order: newOrder,
    created_at: new Date().toISOString(),
  };

  state.todos.push(item);
  saveJSON(STORAGE_TODOS_KEY, state.todos);
  renderTodosSection();
  return true;
}

function toggleTodoDone(todoId) {
  const todo = state.todos.find((t) => t.id === todoId);
  if (!todo) return;
  todo.is_done = !todo.is_done;
  saveJSON(STORAGE_TODOS_KEY, state.todos);

  renderCalendar();
  if (state.searchWindowOpen) renderSearchResults();
  renderTodoList();

  if (todo.is_done) {
    const dayTodos = getSelectedDateTodosRaw();
    const allDone = dayTodos.length > 0 && dayTodos.every((t) => t.is_done);
    updatePetSidePanel(allDone ? "allDone" : "cheer");
  } else {
    updatePetSidePanel("auto");
  }
}

function updateTodoTitle(todoId, newTitle) {
  const trimmed = newTitle.trim();
  if (!trimmed) {
    state.editingTodoId = null;
    renderTodoList();
    return;
  }
  const target = state.todos.find((t) => t.id === todoId);
  if (target && hasDuplicateTodo(target.due_date, trimmed, todoId)) {
    const editInput = document.querySelector(
      `[data-id="${todoId}"] [data-edit-input]`,
    );
    showToast("🐾 이미 있는 할 일이에요!");
    shakeInput(editInput);
    return;
  }
  state.editingTodoId = null;
  if (target) {
    target.title = trimmed;
    saveJSON(STORAGE_TODOS_KEY, state.todos);
  }
  if (state.searchWindowOpen) renderSearchResults();
  renderTodoList();
}

function moveTodoToTomorrow(todoId) {
  const todo = state.todos.find((t) => t.id === todoId);
  if (!todo) return;
  const tomorrowKey = getNextDayKey(todo.due_date);
  state.openMenuTodoId = null;

  if (hasDuplicateTodo(tomorrowKey, todo.title, todo.id)) {
    showToast("🐾 이미 있는 할 일이에요!");
    renderTodoList();
    return;
  }

  const tomorrowTodos = state.todos.filter((t) => t.due_date === tomorrowKey);
  const minOrder =
    tomorrowTodos.length > 0
      ? Math.min(...tomorrowTodos.map((t) => t.sort_order))
      : 0;
  todo.due_date = tomorrowKey;
  todo.sort_order = tomorrowTodos.length > 0 ? minOrder - 1 : 0;

  saveJSON(STORAGE_TODOS_KEY, state.todos);
  renderTodosSection();
  showToast(`내일(${formatKoreanDate(tomorrowKey)})로 이동했어요.`);
}

function duplicateTodoToDate(todoId, targetDate, toastLabel) {
  const todo = state.todos.find((t) => t.id === todoId);
  if (!todo || !targetDate) return false;
  state.openMenuTodoId = null;

  if (hasDuplicateTodo(targetDate, todo.title)) {
    showToast("🐾 이미 있는 할 일이에요!");
    renderTodoList();
    return false;
  }

  const targetDayTodos = state.todos.filter((t) => t.due_date === targetDate);
  const minOrder =
    targetDayTodos.length > 0
      ? Math.min(...targetDayTodos.map((t) => t.sort_order))
      : 0;

  const copyItem = {
    id: "todo-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
    due_date: targetDate,
    title: todo.title,
    is_done: false,
    sort_order: targetDayTodos.length > 0 ? minOrder - 1 : 0,
    created_at: new Date().toISOString(),
  };

  state.todos.push(copyItem);
  saveJSON(STORAGE_TODOS_KEY, state.todos);
  renderTodosSection();
  showToast(
    toastLabel || `${formatKoreanDate(targetDate)}에 미완료로 복제했어요.`,
  );
  return true;
}

function repeatTodoTomorrow(todoId) {
  const todo = state.todos.find((t) => t.id === todoId);
  if (!todo) return;
  const tomorrowKey = getNextDayKey(todo.due_date);
  duplicateTodoToDate(
    todoId,
    tomorrowKey,
    `내일(${formatKoreanDate(tomorrowKey)})에 또 하기 등록했어요.`,
  );
}

function repeatTodoToday(todoId) {
  const todo = state.todos.find((t) => t.id === todoId);
  if (!todo) return;
  const todayKey = getTodayKey();
  if (todo.due_date === todayKey) return;
  duplicateTodoToDate(todoId, todayKey, "오늘에 또 하기 등록했어요.");
}

function openDateActionModal(mode, todoId) {
  const todo = state.todos.find((t) => t.id === todoId);
  if (!todo) return;
  state.openMenuTodoId = null;
  state.dateActionState = { mode, todoId };
  renderTodoList();

  const isMove = mode === "move";
  document.getElementById("dateActionModalTitle").textContent = isMove
    ? "다른 날로 이동"
    : "다른 날 또 하기";
  document.getElementById("dateActionModalDesc").textContent = isMove
    ? `"${todo.title}" 할 일을 선택한 날짜로 옮깁니다.`
    : `"${todo.title}" 할 일은 그대로 두고 선택한 날짜에 미완료로 복제합니다.`;
  document.getElementById("dateActionConfirmBtn").textContent = isMove
    ? "이동하기"
    : "복제하기";
  document.getElementById("dateActionInput").value = getNextDayKey(
    todo.due_date,
  );
  document.getElementById("dateActionModal").hidden = false;
}

function closeDateActionModal() {
  state.dateActionState = null;
  document.getElementById("dateActionModal").hidden = true;
}

function applyDateAction(todoId, mode, targetDate) {
  const todo = state.todos.find((t) => t.id === todoId);
  if (!todo || !targetDate) return;

  if (mode === "move") {
    if (hasDuplicateTodo(targetDate, todo.title, todo.id)) {
      const dateInput = document.getElementById("dateActionInput");
      showToast("🐾 이미 있는 할 일이에요!");
      shakeInput(dateInput);
      return;
    }
    const targetDayTodos = state.todos.filter(
      (t) => t.due_date === targetDate && t.id !== todo.id,
    );
    const minOrder =
      targetDayTodos.length > 0
        ? Math.min(...targetDayTodos.map((t) => t.sort_order))
        : 0;
    todo.due_date = targetDate;
    todo.sort_order = targetDayTodos.length > 0 ? minOrder - 1 : 0;
    saveJSON(STORAGE_TODOS_KEY, state.todos);
    closeDateActionModal();
    renderTodosSection();
    showToast(`${formatKoreanDate(targetDate)}로 이동했어요.`);
    return;
  }

  if (
    duplicateTodoToDate(
      todoId,
      targetDate,
      `${formatKoreanDate(targetDate)}에 미완료로 복제했어요.`,
    )
  ) {
    closeDateActionModal();
  }
}

function deleteTodo(todoId) {
  const idx = state.todos.findIndex((t) => t.id === todoId);
  if (idx === -1) return;

  const removed = state.todos[idx];
  lastDeletedTodo = { item: { ...removed }, index: idx };

  if (state.selectedTodoId === todoId) {
    state.selectedTodoId = null;
  }
  state.todos.splice(idx, 1);
  saveJSON(STORAGE_TODOS_KEY, state.todos);
  renderTodosSection();

  showToast("🐾 할 일을 정리했어요!", {
    duration: 4000,
    actionLabel: "되돌리기",
    onAction: () => {
      if (!lastDeletedTodo) return;
      const insertAt = Math.min(lastDeletedTodo.index, state.todos.length);
      state.todos.splice(insertAt, 0, lastDeletedTodo.item);
      lastDeletedTodo = null;
      saveJSON(STORAGE_TODOS_KEY, state.todos);
      renderTodosSection();
      showToast("🐾 다시 되돌렸어요!");
    },
  });
}

function persistNewOrder(orderedIds) {
  state.sortMode = "custom";
  orderedIds.forEach((id, index) => {
    const todo = state.todos.find((t) => t.id === id);
    if (todo) todo.sort_order = index;
  });
  saveJSON(STORAGE_TODOS_KEY, state.todos);
  renderTodoList();
  showToast("사용자 지정 순서로 저장되었습니다.");
}

function updatePetSidePanel(trigger = "auto") {
  const species = state.pet?.species || "dog";
  const petName = state.pet?.pet_name || "친구";

  document.getElementById("sidePetAvatar").innerHTML = renderPetSVG(
    species,
    150,
  );
  document.getElementById("sidePetName").textContent = petName;
  document.getElementById("sidePetSpecies").textContent = getPetLabel(species);

  const card = document.getElementById("petSideCard");
  const bubble = document.getElementById("petSpeechBubble");
  const fx = document.getElementById("petEffectLayer");

  clearTimeout(cheerTimeout);
  card.classList.remove(
    "state-idle",
    "state-empty",
    "state-cheer",
    "state-all-done",
  );
  fx.innerHTML = "";

  const dayTodos = getSelectedDateTodosRaw();
  const isAllDone = dayTodos.length > 0 && dayTodos.every((t) => t.is_done);

  if (trigger === "cheer") {
    card.classList.add("state-cheer");
    bubble.textContent = pickMessage("cheer");
    fx.innerHTML = `
      <span class="effect-svg effect-pop" style="top:18px; left:22px;">${createHeartSVG()}</span>
      <span class="effect-svg effect-pop" style="top:10px; right:26px; animation-delay:0.15s;">${createStarSVG()}</span>
    `;
    cheerTimeout = setTimeout(() => updatePetSidePanel("auto"), 3000);
    return;
  }

  if (trigger === "allDone" || isAllDone) {
    card.classList.add("state-all-done");
    bubble.textContent = pickMessage("allDone");
    fx.innerHTML = `
      <span class="effect-svg effect-sparkle" style="top:10px; left:18px;">${createStarSVG()}</span>
      <span class="effect-svg effect-sparkle" style="top:20px; right:16px; animation-delay:0.4s;">${createStarSVG()}</span>
      <span class="effect-svg effect-sparkle" style="bottom:28px; left:14px; animation-delay:0.8s;">${createHeartSVG()}</span>
    `;
    return;
  }

  if (dayTodos.length === 0) {
    card.classList.add("state-empty");
    bubble.textContent = pickMessage("empty");
    return;
  }

  card.classList.add("state-idle");
  bubble.textContent = pickMessage("idle");
}

function renderPetSelectionGrid() {
  const grid = document.getElementById("petGrid");
  grid.innerHTML = PET_LIST.map(
    (p) => `
      <button type="button" class="pet-option ${state.selectedSpeciesDraft === p.id ? "selected" : ""}" data-species="${p.id}" role="radio" aria-checked="${state.selectedSpeciesDraft === p.id}">
        <span class="pet-option-svg">${renderPetSVG(p.id, 84)}</span>
        <span class="pet-option-label">${p.label}</span>
      </button>
    `,
  ).join("");

  if (state.pet && !document.getElementById("petNameInput").value) {
    document.getElementById("petNameInput").value = state.pet.pet_name;
  }
}

function saveSelectedPet(petName) {
  const trimmedName = petName.trim() || getPetLabel(state.selectedSpeciesDraft);
  const currentTheme =
    document.documentElement.getAttribute("data-theme") || "light";

  state.pet = {
    species: state.selectedSpeciesDraft,
    pet_name: trimmedName,
    theme_mode: currentTheme,
    updated_at: new Date().toISOString(),
  };
  saveJSON(STORAGE_PET_KEY, state.pet);

  showToast(`${trimmedName}(${getPetLabel(state.pet.species)})와 함께합니다.`);
  showView("todos");
}

function renderProfile() {
  const species = state.pet?.species || "dog";
  const petName = state.pet?.pet_name || "친구";
  document.getElementById("profilePetAvatar").innerHTML = renderPetSVG(
    species,
    72,
  );
  document.getElementById("profilePetInfo").textContent =
    `${petName} (${getPetLabel(species)})`;
  document.getElementById("profileEmail").textContent =
    state.user?.email || "-";
}

/* 커스텀 유효성 검사 (브라우저 기본 말풍선 미사용, 입력창 아래 빨간 메시지 표시) */
function setFieldError(inputEl, errorEl, message, animate = false) {
  if (!inputEl || !errorEl) return;
  if (message) {
    errorEl.textContent = `🐾 ${message}`;
    errorEl.hidden = false;
    inputEl.setAttribute("aria-invalid", "true");
    if (animate) {
      shakeInput(inputEl);
    } else {
      inputEl.classList.add("input-error");
    }
  } else {
    errorEl.textContent = "";
    errorEl.hidden = true;
    inputEl.removeAttribute("aria-invalid");
    inputEl.classList.remove("input-error");
  }
}

function validateEmailField(animate = false) {
  const emailInput = document.getElementById("authEmail");
  const emailError = document.getElementById("emailError");
  const value = emailInput.value.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!value) {
    setFieldError(emailInput, emailError, "이메일을 입력해주세요.", animate);
    return false;
  }
  if (!emailRegex.test(value)) {
    setFieldError(
      emailInput,
      emailError,
      "이메일 형식을 다시 확인해주세요.",
      animate,
    );
    return false;
  }
  setFieldError(emailInput, emailError, "");
  return true;
}

function validatePasswordField(animate = false) {
  const pwInput = document.getElementById("authPassword");
  const pwError = document.getElementById("passwordError");
  const value = pwInput.value;

  if (!value) {
    setFieldError(pwInput, pwError, "비밀번호를 입력해주세요.", animate);
    return false;
  }
  if (!/^[A-Za-z0-9]+$/.test(value)) {
    setFieldError(
      pwInput,
      pwError,
      "비밀번호는 영어 대소문자와 숫자만 사용할 수 있어요.",
      animate,
    );
    return false;
  }
  if (value.length < 8) {
    setFieldError(
      pwInput,
      pwError,
      "비밀번호는 8자 이상 입력해주세요.",
      animate,
    );
    return false;
  }
  setFieldError(pwInput, pwError, "");
  return true;
}

function bindEvents() {
  const savedTheme = localStorage.getItem(STORAGE_THEME_KEY) || "light";
  applyTheme(savedTheme, false);
  document.getElementById("authPetPreview").innerHTML = renderPetSVG(
    "tit",
    112,
  );

  const emailInput = document.getElementById("authEmail");
  const pwInput = document.getElementById("authPassword");

  emailInput.addEventListener("input", () => {
    if (!document.getElementById("emailError").hidden) {
      validateEmailField(false);
    }
  });
  pwInput.addEventListener("input", () => {
    if (!document.getElementById("passwordError").hidden) {
      validatePasswordField(false);
    }
  });

  document.getElementById("themeToggleBtn").addEventListener("click", () => {
    const current =
      document.documentElement.getAttribute("data-theme") === "dark"
        ? "light"
        : "dark";
    applyTheme(current, true);
  });

  document.querySelectorAll("[data-theme-set]").forEach((btn) => {
    btn.addEventListener("click", () => applyTheme(btn.dataset.themeSet, true));
  });

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => showView(btn.dataset.view));
  });

  document.getElementById("quickChangePetBtn").addEventListener("click", () => {
    document.getElementById("petNameInput").value = state.pet?.pet_name || "";
    showView("pets");
  });
  document
    .getElementById("profileChangePetBtn")
    .addEventListener("click", () => {
      document.getElementById("petNameInput").value = state.pet?.pet_name || "";
      showView("pets");
    });

  const loginTab = document.getElementById("authLoginTab");
  const signupTab = document.getElementById("authSignupTab");
  const submitBtn = document.getElementById("authSubmitBtn");
  loginTab.addEventListener("click", () => {
    state.authMode = "login";
    loginTab.classList.add("active");
    signupTab.classList.remove("active");
    submitBtn.textContent = "로그인";
  });
  signupTab.addEventListener("click", () => {
    state.authMode = "signup";
    signupTab.classList.add("active");
    loginTab.classList.remove("active");
    submitBtn.textContent = "회원가입";
  });

  document.getElementById("authForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const isEmailValid = validateEmailField(true);
    const isPasswordValid = validatePasswordField(true);

    if (!isEmailValid || !isPasswordValid) {
      if (!isEmailValid) emailInput.focus();
      else pwInput.focus();
      return;
    }

    const session = { email: emailInput.value.trim() };
    saveJSON(STORAGE_SESSION_KEY, session);
    showToast(
      state.authMode === "signup"
        ? "회원가입 완료! 환영합니다."
        : "로그인되었습니다.",
    );
    onSignedIn(session);
  });

  document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_SESSION_KEY);
    emailInput.value = "";
    pwInput.value = "";
    setFieldError(emailInput, document.getElementById("emailError"), "");
    setFieldError(pwInput, document.getElementById("passwordError"), "");
    showToast("로그아웃되었습니다.");
    loadUserSession();
  });

  document.getElementById("prevMonthBtn").addEventListener("click", () => {
    state.calMonth -= 1;
    if (state.calMonth < 0) {
      state.calMonth = 11;
      state.calYear -= 1;
    }
    renderCalendar();
  });
  document.getElementById("nextMonthBtn").addEventListener("click", () => {
    state.calMonth += 1;
    if (state.calMonth > 11) {
      state.calMonth = 0;
      state.calYear += 1;
    }
    renderCalendar();
  });
  document.getElementById("todayBtn").addEventListener("click", () => {
    const now = new Date();
    state.calYear = now.getFullYear();
    state.calMonth = now.getMonth();
    state.selectedDate = formatDateKey(now);
    renderTodosSection();
  });
  document.getElementById("calendarGrid").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-date]");
    if (!btn) return;
    state.selectedDate = btn.dataset.date;
    state.editingTodoId = null;
    renderTodosSection();
  });

  document.getElementById("openSearchBtn").addEventListener("click", () => {
    if (state.searchWindowOpen) closeSearchWindow();
    else openSearchWindow();
  });
  document
    .getElementById("closeSearchWindowBtn")
    .addEventListener("click", closeSearchWindow);

  const searchInput = document.getElementById("todoSearchInput");
  searchInput.addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    renderSearchResults();
  });
  document
    .getElementById("clearSearchBtn")
    .addEventListener("click", clearSearchAll);

  document
    .getElementById("searchResultsList")
    .addEventListener("click", (e) => {
      const item = e.target.closest("[data-jump-date]");
      if (!item) return;
      const targetDate = item.dataset.jumpDate;
      const clickedTodoId = item.dataset.todoId || null;
      const [y, m] = targetDate.split("-").map(Number);
      state.selectedTodoId = clickedTodoId;
      state.selectedDate = targetDate;
      state.calYear = y;
      state.calMonth = m - 1;
      state.editingTodoId = null;
      renderTodosSection();
      closeSearchWindow();
    });

  document.getElementById("sortModeSelect").addEventListener("change", (e) => {
    state.sortMode = e.target.value;
    renderTodoList();
  });

  document.getElementById("addTodoForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("newTodoInput");
    const ok = addTodo(input.value);
    if (ok) {
      input.value = "";
    }
    input.focus();
  });

  const todoListEl = document.getElementById("todoList");
  todoListEl.addEventListener("click", (e) => {
    const itemEl = e.target.closest(".todo-item");
    const actionBtn = e.target.closest("[data-action]");
    if (!itemEl || !actionBtn) return;

    const id = itemEl.dataset.id;
    const action = actionBtn.dataset.action;

    if (action === "toggle") return toggleTodoDone(id);
    if (action === "delete") {
      state.openMenuTodoId = null;
      return deleteTodo(id);
    }
    if (action === "toggle-menu") {
      state.openMenuTodoId = state.openMenuTodoId === id ? null : id;
      return renderTodoList();
    }
    if (action === "do-tomorrow") return moveTodoToTomorrow(id);
    if (action === "repeat-tomorrow") return repeatTodoTomorrow(id);
    if (action === "repeat-today") return repeatTodoToday(id);
    if (action === "open-move") return openDateActionModal("move", id);
    if (action === "open-copy") return openDateActionModal("copy", id);
    if (action === "edit") {
      state.editingTodoId = id;
      renderTodoList();
      const input = todoListEl.querySelector("[data-edit-input]");
      if (input) input.focus();
      return;
    }
    if (action === "save-edit") {
      const input = itemEl.querySelector("[data-edit-input]");
      return updateTodoTitle(id, input ? input.value : "");
    }
  });

  todoListEl.addEventListener("dragstart", (e) => {
    const item = e.target.closest(".todo-item");
    if (!item) return;
    state.draggedTodoId = item.dataset.id;
    item.classList.add("dragging");
  });
  todoListEl.addEventListener("dragend", (e) => {
    const item = e.target.closest(".todo-item");
    if (item) item.classList.remove("dragging");
    todoListEl
      .querySelectorAll(".drag-over")
      .forEach((el) => el.classList.remove("drag-over"));
  });
  todoListEl.addEventListener("dragover", (e) => {
    e.preventDefault();
    const item = e.target.closest(".todo-item");
    todoListEl
      .querySelectorAll(".drag-over")
      .forEach((el) => el.classList.remove("drag-over"));
    if (item && item.dataset.id !== state.draggedTodoId) {
      item.classList.add("drag-over");
    }
  });
  todoListEl.addEventListener("drop", (e) => {
    e.preventDefault();
    const targetItem = e.target.closest(".todo-item");
    if (
      !targetItem ||
      !state.draggedTodoId ||
      targetItem.dataset.id === state.draggedTodoId
    )
      return;

    const currentOrder = getSelectedDateTodosSorted().map((t) => t.id);
    const fromIdx = currentOrder.indexOf(state.draggedTodoId);
    const toIdx = currentOrder.indexOf(targetItem.dataset.id);
    if (fromIdx === -1 || toIdx === -1) return;

    const [moved] = currentOrder.splice(fromIdx, 1);
    currentOrder.splice(toIdx, 0, moved);
    state.draggedTodoId = null;
    persistNewOrder(currentOrder);
  });

  document.getElementById("petGrid").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-species]");
    if (!btn) return;
    state.selectedSpeciesDraft = btn.dataset.species;
    const petMeta = PET_LIST.find((p) => p.id === state.selectedSpeciesDraft);
    const nameInput = document.getElementById("petNameInput");
    if (!state.pet || !nameInput.value.trim()) {
      nameInput.value = petMeta?.defaultName || "";
    }
    renderPetSelectionGrid();
  });

  document.getElementById("petSelectForm").addEventListener("submit", (e) => {
    e.preventDefault();
    saveSelectedPet(document.getElementById("petNameInput").value);
  });

  const ymPopover = document.getElementById("ymPopover");
  const calTitleBtn = document.getElementById("calendarTitleBtn");
  const ymYearSelect = document.getElementById("ymYearSelect");
  const ymMonthGrid = document.getElementById("ymMonthGrid");

  function renderYMPopover() {
    const currentYear = new Date().getFullYear();
    const startYear = Math.min(currentYear - 10, state.ymYearDraft - 2);
    const endYear = Math.max(currentYear + 5, state.ymYearDraft + 2);
    const options = [];
    for (let y = endYear; y >= startYear; y--) {
      options.push(
        `<option value="${y}" ${y === state.ymYearDraft ? "selected" : ""}>${y}년</option>`,
      );
    }
    ymYearSelect.innerHTML = options.join("");

    const months = [];
    for (let m = 0; m < 12; m++) {
      const isActive =
        state.ymYearDraft === state.calYear && m === state.calMonth;
      months.push(
        `<button type="button" class="ym-month-btn ${isActive ? "active" : ""}" data-ym-month="${m}">${m + 1}월</button>`,
      );
    }
    ymMonthGrid.innerHTML = months.join("");
  }

  calTitleBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const willOpen = ymPopover.hidden;
    if (willOpen) {
      state.ymYearDraft = state.calYear;
      renderYMPopover();
    }
    ymPopover.hidden = !willOpen;
    calTitleBtn.setAttribute("aria-expanded", String(willOpen));
  });

  document.getElementById("ymPrevYearBtn").addEventListener("click", (e) => {
    e.stopPropagation();
    state.ymYearDraft -= 1;
    renderYMPopover();
  });

  document.getElementById("ymNextYearBtn").addEventListener("click", (e) => {
    e.stopPropagation();
    state.ymYearDraft += 1;
    renderYMPopover();
  });

  ymYearSelect.addEventListener("change", (e) => {
    state.ymYearDraft = Number(e.target.value);
    renderYMPopover();
  });

  ymMonthGrid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-ym-month]");
    if (!btn) return;
    state.calYear = state.ymYearDraft;
    state.calMonth = Number(btn.dataset.ymMonth);
    ymPopover.hidden = true;
    calTitleBtn.setAttribute("aria-expanded", "false");
    renderCalendar();
  });

  ymPopover.addEventListener("click", (e) => e.stopPropagation());

  document
    .getElementById("dateActionCancelBtn")
    .addEventListener("click", closeDateActionModal);
  document
    .getElementById("dateActionConfirmBtn")
    .addEventListener("click", () => {
      if (!state.dateActionState) return;
      const targetDate = document.getElementById("dateActionInput").value;
      if (!targetDate) return;
      applyDateAction(
        state.dateActionState.todoId,
        state.dateActionState.mode,
        targetDate,
      );
    });
  document.getElementById("dateActionModal").addEventListener("click", (e) => {
    if (e.target.id === "dateActionModal") closeDateActionModal();
  });

  document.addEventListener("click", (e) => {
    if (state.openMenuTodoId && !e.target.closest(".todo-menu-wrap")) {
      state.openMenuTodoId = null;
      renderTodoList();
    }
    if (!ymPopover.hidden && !e.target.closest(".calendar-title-wrap")) {
      ymPopover.hidden = true;
      calTitleBtn.setAttribute("aria-expanded", "false");
    }
  });
}

enableSearchWindowDrag();
bindEvents();
loadUserSession();
