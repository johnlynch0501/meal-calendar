const STORAGE_KEYS = {
  entries: "mealplan_entries_v1",
  presets: "mealplan_presets_v1",
  goal: "mealplan_goal_v1",
  theme: "mealplan_theme_v1",
  lastBackup: "mealplan_last_backup_v1",
};
const MEAL_TYPES = ["Breakfast", "Lunch", "Dinner", "Snack"];
const RING_CIRCUMFERENCE = 2 * Math.PI * 50;

function safeLoadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

const state = {
  page: "calendar", // "calendar" | "recipes"
  entries: safeLoadJSON(STORAGE_KEYS.entries, {}),
  presets: safeLoadJSON(STORAGE_KEYS.presets, []),
  goal: Number(localStorage.getItem(STORAGE_KEYS.goal)) || 2000,
  viewMode: "month", // "month" | "week"
  viewDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  selectedKey: formatDateKey(new Date()),
  selectedType: "Breakfast",
  editing: null, // { key, id } | null

  // Recipes page state
  recipeFilter: "All",
  recipeSearch: "",
  recipeFormType: "Breakfast",
  editingRecipeId: null,
  activeDetailId: null,
  pickerSearch: "",
  aldiProducts: [],
  recipeItems: [],
};

const el = {
  // Header
  pageNav: document.getElementById("pageNav"),
  pageCalendarBtn: document.getElementById("pageCalendarBtn"),
  pageRecipesBtn: document.getElementById("pageRecipesBtn"),
  navRecipesCount: document.getElementById("navRecipesCount"),
  viewToggleSlot: document.getElementById("viewToggleSlot"),
  viewModeToggle: document.getElementById("viewModeToggle"),
  viewMonthBtn: document.getElementById("viewMonthBtn"),
  viewWeekBtn: document.getElementById("viewWeekBtn"),
  goalBtn: document.getElementById("goalBtn"),
  goalBtnValue: document.getElementById("goalBtnValue"),
  themeBtn: document.getElementById("themeBtn"),
  themeIcon: document.getElementById("themeIcon"),

  // Backup Modal
  backupBtn: document.getElementById("backupBtn"),
  backupModal: document.getElementById("backupModal"),
  closeBackupModal: document.getElementById("closeBackupModal"),
  lastBackupText: document.getElementById("lastBackupText"),
  exportBackupBtn: document.getElementById("exportBackupBtn"),
  importBackupBtn: document.getElementById("importBackupBtn"),
  importBackupInput: document.getElementById("importBackupInput"),

  // Pages
  pageStage: document.getElementById("pageStage"),
  calendarPage: document.getElementById("calendarPage"),
  recipesPage: document.getElementById("recipesPage"),

  // Calendar Page
  periodLabel: document.getElementById("periodLabel"),
  prevPeriodBtn: document.getElementById("prevPeriodBtn"),
  nextPeriodBtn: document.getElementById("nextPeriodBtn"),
  todayBtn: document.getElementById("todayBtn"),
  weekdaysRow: document.getElementById("weekdaysRow"),
  calendarStage: document.getElementById("calendarStage"),
  calendarGrid: document.getElementById("calendarGrid"),

  selectedDateSub: document.getElementById("selectedDateSub"),
  selectedDateTitle: document.getElementById("selectedDateTitle"),
  mealCountBadge: document.getElementById("mealCountBadge"),
  ringProgress: document.getElementById("ringProgress"),
  ringCalories: document.getElementById("ringCalories"),
  ringRemaining: document.getElementById("ringRemaining"),
  ringStatus: document.getElementById("ringStatus"),
  ringGoalLine: document.getElementById("ringGoalLine"),
  ringPercent: document.getElementById("ringPercent"),

  mealForm: document.getElementById("mealForm"),
  formTitle: document.getElementById("formTitle"),
  openPresetPickerBtn: document.getElementById("openPresetPickerBtn"),
  cancelEditBtn: document.getElementById("cancelEditBtn"),
  mealTypePills: document.getElementById("mealTypePills"),
  mealName: document.getElementById("mealName"),
  mealCalories: document.getElementById("mealCalories"),
  submitMealBtn: document.getElementById("submitMealBtn"),
  mealGroups: document.getElementById("mealGroups"),

  // Recipes Page
  recipesCountBadge: document.getElementById("recipesCountBadge"),
  recipeLogDate: document.getElementById("recipeLogDate"),
  recipeSearch: document.getElementById("recipeSearch"),
  recipeFilterPills: document.getElementById("recipeFilterPills"),
  recipesGrid: document.getElementById("recipesGrid"),

  recipeForm: document.getElementById("recipeForm"),
  recipeFormTitle: document.getElementById("recipeFormTitle"),
  cancelRecipeEditBtn: document.getElementById("cancelRecipeEditBtn"),
  recipeTypePills: document.getElementById("recipeTypePills"),
  recipeName: document.getElementById("recipeName"),
  recipeCalories: document.getElementById("recipeCalories"),
  recipeServings: document.getElementById("recipeServings"),
  recipePrepTime: document.getElementById("recipePrepTime"),
  recipeIngredients: document.getElementById("recipeIngredients"),
  recipeInstructions: document.getElementById("recipeInstructions"),
  submitRecipeBtn: document.getElementById("submitRecipeBtn"),

  // Aldi Cost Builder
  aldiDbStatus: document.getElementById("aldiDbStatus"),
  aldiIngredientSearch: document.getElementById("aldiIngredientSearch"),
  aldiSearchResults: document.getElementById("aldiSearchResults"),
  recipeAldiList: document.getElementById("recipeAldiList"),
  recipeCostBox: document.getElementById("recipeCostBox"),
  recipeUsedCost: document.getElementById("recipeUsedCost"),
  recipePerServingRow: document.getElementById("recipePerServingRow"),
  recipePerServingCost: document.getElementById("recipePerServingCost"),
  recipePackCost: document.getElementById("recipePackCost"),
  recipeAldiKcalTotal: document.getElementById("recipeAldiKcalTotal"),

  // Goal Modal
  goalModal: document.getElementById("goalModal"),
  goalForm: document.getElementById("goalForm"),
  goalModalInput: document.getElementById("goalModalInput"),
  closeGoalModal: document.getElementById("closeGoalModal"),
  goalPresetRow: document.getElementById("goalPresetRow"),

  // Recipe Detail Modal
  recipeDetailModal: document.getElementById("recipeDetailModal"),
  closeRecipeDetailModal: document.getElementById("closeRecipeDetailModal"),
  detailCategory: document.getElementById("detailCategory"),
  detailTitle: document.getElementById("detailTitle"),
  detailMetaRow: document.getElementById("detailMetaRow"),
  detailIngredientsWrap: document.getElementById("detailIngredientsWrap"),
  detailIngredientsList: document.getElementById("detailIngredientsList"),
  detailInstructionsWrap: document.getElementById("detailInstructionsWrap"),
  detailInstructionsText: document.getElementById("detailInstructionsText"),
  detailLogBtn: document.getElementById("detailLogBtn"),
  detailEditBtn: document.getElementById("detailEditBtn"),
  detailDeleteBtn: document.getElementById("detailDeleteBtn"),

  // Preset Picker Modal
  presetPickerModal: document.getElementById("presetPickerModal"),
  closePresetPickerModal: document.getElementById("closePresetPickerModal"),
  pickerTargetLabel: document.getElementById("pickerTargetLabel"),
  pickerSearch: document.getElementById("pickerSearch"),
  pickerList: document.getElementById("pickerList"),

  // Toast
  toast: document.getElementById("toast"),
  toastText: document.getElementById("toastText"),
  toastActionBtn: document.getElementById("toastActionBtn"),
};

el.ringProgress.style.strokeDasharray = String(RING_CIRCUMFERENCE);

let toastTimer = null;
let toastAction = null;
let pageTransitionTimer = null;
let pageTransitionToken = 0;
let viewToggleTimer = null;
let calendarAnimTimer = null;
let calendarAnimToken = 0;
let lastPresetCount = state.presets.length;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function createId() {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : String(Date.now() + Math.random());
}

function formatNum(num) {
  return Math.round(Number(num) || 0).toLocaleString();
}

function formatDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseDateKey(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function formatShortTarget(key) {
  const todayKey = formatDateKey(new Date());
  if (key === todayKey) return "Today";
  return parseDateKey(key).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
  });
}

function getWeekStart(date) {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const offset = (copy.getDay() + 6) % 7; // Mon=0 ... Sun=6
  copy.setDate(copy.getDate() - offset);
  return copy;
}

function getStatusClass(total) {
  if (total > state.goal) return "over";
  if (total >= state.goal * 0.9) return "warn";
  return "";
}

function getDayTotal(key) {
  return (state.entries[key] || []).reduce((sum, item) => sum + item.calories, 0);
}

function getDayCategorySet(key) {
  return new Set((state.entries[key] || []).map((item) => item.mealType));
}

function parseIngredients(raw) {
  return String(raw || "")
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*[-*•]\s*/, "").trim())
    .filter(Boolean);
}

function saveData() {
  localStorage.setItem(STORAGE_KEYS.entries, JSON.stringify(state.entries));
  localStorage.setItem(STORAGE_KEYS.presets, JSON.stringify(state.presets));
  localStorage.setItem(STORAGE_KEYS.goal, String(state.goal));
}

/* ---------- Sliding Pill Thumbs ---------- */

function syncThumb(container, instant = false) {
  if (!container) return;
  const thumb = container.querySelector(":scope > .sliding-thumb");
  const activeBtn = container.querySelector(".seg-btn.active, .cat-pill.active");
  if (!thumb || !activeBtn) return;

  const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = activeBtn;
  if (offsetWidth === 0 || offsetHeight === 0) return;

  const isFirstPlacement = !thumb.classList.contains("is-ready");
  const shouldSnap = instant || isFirstPlacement || prefersReducedMotion();

  if (shouldSnap) {
    thumb.classList.add("is-instant");
  }

  thumb.style.width = `${offsetWidth}px`;
  thumb.style.height = `${offsetHeight}px`;
  thumb.style.transform = `translate3d(${offsetLeft}px, ${offsetTop}px, 0)`;

  if (isFirstPlacement) {
    thumb.classList.add("is-ready");
  }

  if (shouldSnap) {
    void thumb.offsetWidth;
    thumb.classList.remove("is-instant");
  }
}

function syncThumbsWithin(rootEl, instant = false) {
  if (!rootEl) return;
  rootEl.querySelectorAll(".has-thumb").forEach((container) => syncThumb(container, instant));
}

function syncAllThumbs(instant = false) {
  syncThumbsWithin(document, instant);
}

/* ---------- Toast ---------- */

function showToast(message, actionLabel = null, onAction = null) {
  if (toastTimer) clearTimeout(toastTimer);
  el.toastText.textContent = message;
  toastAction = onAction;
  if (actionLabel && typeof onAction === "function") {
    el.toastActionBtn.textContent = actionLabel;
    el.toastActionBtn.hidden = false;
  } else {
    el.toastActionBtn.hidden = true;
  }
  el.toast.hidden = false;
  toastTimer = setTimeout(() => {
    el.toast.hidden = true;
    toastAction = null;
  }, 3800);
}

/* ---------- Theme ---------- */

function getEffectiveTheme() {
  const saved = localStorage.getItem(STORAGE_KEYS.theme);
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme) {
  if (theme) {
    document.documentElement.setAttribute("data-theme", theme);
  }
  const active = getEffectiveTheme();

  if (active === "dark") {
    el.themeIcon.innerHTML =
      '<circle cx="12" cy="12" r="4"></circle>' +
      '<path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"></path>';
  } else {
    el.themeIcon.innerHTML =
      '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>';
  }

  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) {
    themeMeta.setAttribute("content", active === "dark" ? "#0c0615" : "#f6effc");
  }
}

/* ---------- Page Navigation & View Toggle Animation ---------- */

function setViewToggleVisible(visible, instant = false) {
  if (viewToggleTimer) {
    clearTimeout(viewToggleTimer);
    viewToggleTimer = null;
  }

  el.viewModeToggle.inert = !visible;
  el.viewModeToggle.setAttribute("aria-hidden", String(!visible));
  el.viewModeToggle.querySelectorAll("button").forEach((btn) => {
    btn.tabIndex = visible ? 0 : -1;
  });

  if (instant || prefersReducedMotion()) {
    el.viewToggleSlot.classList.toggle("is-collapsed", !visible);
    el.viewToggleSlot.classList.toggle("is-clipping", !visible);
    if (visible) syncThumb(el.viewModeToggle, true);
    return;
  }

  el.viewToggleSlot.classList.add("is-clipping");
  if (visible) {
    syncThumb(el.viewModeToggle, true);
    requestAnimationFrame(() => {
      el.viewToggleSlot.classList.remove("is-collapsed");
    });
    viewToggleTimer = setTimeout(() => {
      el.viewToggleSlot.classList.remove("is-clipping");
      viewToggleTimer = null;
    }, 340);
  } else {
    el.viewToggleSlot.classList.add("is-collapsed");
  }
}

function resetPageClasses(node) {
  node.classList.remove(
    "page-entering-left",
    "page-entering-right",
    "page-exiting-left",
    "page-exiting-right"
  );
}

function setPage(page, { instant = false } = {}) {
  const prevPage = state.page;
  const changed = page !== prevPage;
  state.page = page;
  const isCalendar = page === "calendar";

  el.pageCalendarBtn.classList.toggle("active", isCalendar);
  el.pageCalendarBtn.setAttribute("aria-pressed", String(isCalendar));
  el.pageRecipesBtn.classList.toggle("active", !isCalendar);
  el.pageRecipesBtn.setAttribute("aria-pressed", String(!isCalendar));

  syncThumb(el.pageNav, instant);
  setViewToggleVisible(isCalendar, instant);

  if (!changed && !instant) return;

  if (!isCalendar) {
    el.recipeLogDate.value = state.selectedKey;
    renderRecipesPage();
  } else {
    renderCalendar();
    renderDayPanel();
  }

  const incoming = isCalendar ? el.calendarPage : el.recipesPage;
  const outgoing = isCalendar ? el.recipesPage : el.calendarPage;

  if (pageTransitionTimer) {
    clearTimeout(pageTransitionTimer);
    pageTransitionTimer = null;
  }
  const token = ++pageTransitionToken;

  resetPageClasses(el.calendarPage);
  resetPageClasses(el.recipesPage);

  if (instant || !changed || prefersReducedMotion()) {
    incoming.hidden = false;
    outgoing.hidden = true;
    syncThumbsWithin(incoming, true);
    return;
  }

  const forward = !isCalendar; // Calendar -> Recipes slides left-to-right

  outgoing.hidden = false;
  incoming.hidden = false;
  syncThumbsWithin(incoming, true);

  void outgoing.offsetWidth;
  void incoming.offsetWidth;

  outgoing.classList.add(forward ? "page-exiting-left" : "page-exiting-right");
  incoming.classList.add(forward ? "page-entering-right" : "page-entering-left");

  pageTransitionTimer = setTimeout(() => {
    if (token !== pageTransitionToken) return;
    outgoing.hidden = true;
    resetPageClasses(outgoing);
    resetPageClasses(incoming);
    pageTransitionTimer = null;
  }, 430);
}

/* ---------- Calendar Rendering ---------- */

function clearCalendarGhosts() {
  el.calendarStage.querySelectorAll(".cal-ghost").forEach((node) => node.remove());
  el.calendarGrid.classList.remove("cal-enter-left", "cal-enter-right");
  el.periodLabel.classList.remove("label-enter-left", "label-enter-right");
}

function renderMonthView() {
  const year = state.viewDate.getFullYear();
  const month = state.viewDate.getMonth();
  const todayKey = formatDateKey(new Date());

  el.weekdaysRow.classList.remove("is-hidden");
  el.calendarGrid.classList.remove("is-week");
  el.periodLabel.textContent = state.viewDate.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });

  const firstOfMonth = new Date(year, month, 1);
  const startOffset = (firstOfMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

  el.calendarGrid.innerHTML = "";

  for (let i = 0; i < totalCells; i++) {
    const cellDate = new Date(year, month, 1 - startOffset + i);
    const key = formatDateKey(cellDate);
    const isOutside = cellDate.getMonth() !== month;
    const total = getDayTotal(key);
    const cats = getDayCategorySet(key);
    const status = getStatusClass(total);

    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "day-cell";
    if (isOutside) cell.classList.add("outside");
    if (key === todayKey) cell.classList.add("today");
    if (key === state.selectedKey) cell.classList.add("selected");

    const top = document.createElement("div");
    top.className = "cell-top";

    const num = document.createElement("span");
    num.className = "day-num tabular";
    num.textContent = cellDate.getDate();
    top.appendChild(num);

    if (cats.size > 0) {
      const dots = document.createElement("div");
      dots.className = "day-dots";
      MEAL_TYPES.forEach((type) => {
        if (cats.has(type)) {
          const dot = document.createElement("span");
          dot.className = `dot ${type.toLowerCase()}`;
          dots.appendChild(dot);
        }
      });
      top.appendChild(dots);
    }

    cell.appendChild(top);

    if (total > 0) {
      const bottom = document.createElement("div");
      bottom.className = "cell-bottom";

      const calText = document.createElement("span");
      calText.className = `day-cals tabular ${status}`.trim();
      calText.textContent = `${formatNum(total)}`;

      const bar = document.createElement("div");
      bar.className = "cell-bar";
      const fill = document.createElement("div");
      fill.className = `cell-bar-fill ${status}`.trim();
      fill.style.width = `${Math.min(100, (total / state.goal) * 100)}%`;
      bar.appendChild(fill);

      bottom.append(calText, bar);
      cell.appendChild(bottom);
    }

    cell.addEventListener("click", () => {
      if (key !== state.selectedKey) clearEditing();
      let calendarAnimate = 0;
      if (isOutside) {
        const curYm = state.viewDate.getFullYear() * 12 + state.viewDate.getMonth();
        const nextYm = cellDate.getFullYear() * 12 + cellDate.getMonth();
        calendarAnimate = nextYm > curYm ? 1 : -1;
        state.viewDate = new Date(cellDate.getFullYear(), cellDate.getMonth(), 1);
      }
      state.selectedKey = key;
      render({ calendarAnimate });
    });

    el.calendarGrid.appendChild(cell);
  }
}

function renderWeekView() {
  const todayKey = formatDateKey(new Date());
  const weekStart = getWeekStart(parseDateKey(state.selectedKey));
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);

  el.weekdaysRow.classList.add("is-hidden");
  el.calendarGrid.classList.add("is-week");

  const startLabel = weekStart.toLocaleDateString(undefined, { day: "numeric", month: "short" });
  const endLabel = weekEnd.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  el.periodLabel.textContent = `${startLabel} – ${endLabel}`;

  el.calendarGrid.innerHTML = "";

  for (let i = 0; i < 7; i++) {
    const dayDate = new Date(weekStart);
    dayDate.setDate(weekStart.getDate() + i);
    const key = formatDateKey(dayDate);
    const meals = state.entries[key] || [];
    const total = getDayTotal(key);
    const status = getStatusClass(total);

    const card = document.createElement("button");
    card.type = "button";
    card.className = "week-card";
    if (key === todayKey) card.classList.add("today");
    if (key === state.selectedKey) card.classList.add("selected");

    const head = document.createElement("div");
    head.className = "week-card-head";

    const dayName = document.createElement("span");
    dayName.className = "week-day-name";
    dayName.textContent = dayDate.toLocaleDateString(undefined, { weekday: "short" });

    const num = document.createElement("span");
    num.className = "day-num tabular";
    num.textContent = dayDate.getDate();

    head.append(dayName, num);
    card.appendChild(head);

    const totalBlock = document.createElement("div");
    totalBlock.className = "week-total-block";

    const totalText = document.createElement("span");
    totalText.className = `week-total-text tabular ${status}`.trim();
    totalText.textContent = total > 0 ? `${formatNum(total)} kcal` : "0 kcal";

    const bar = document.createElement("div");
    bar.className = "cell-bar";
    const fill = document.createElement("div");
    fill.className = `cell-bar-fill ${status}`.trim();
    fill.style.width = `${Math.min(100, (total / state.goal) * 100)}%`;
    bar.appendChild(fill);

    totalBlock.append(totalText, bar);
    card.appendChild(totalBlock);

    if (meals.length > 0) {
      const list = document.createElement("ul");
      list.className = "week-meal-previews";
      meals.slice(0, 4).forEach((meal) => {
        const li = document.createElement("li");
        li.className = "week-preview-item";
        const dot = document.createElement("span");
        dot.className = `dot ${meal.mealType.toLowerCase()}`;
        const name = document.createElement("span");
        name.className = "week-preview-name";
        name.textContent = meal.name;
        li.append(dot, name);
        list.appendChild(li);
      });
      if (meals.length > 4) {
        const more = document.createElement("li");
        more.className = "week-empty";
        more.textContent = `+${meals.length - 4} more`;
        list.appendChild(more);
      }
      card.appendChild(list);
    } else {
      const empty = document.createElement("span");
      empty.className = "week-empty";
      empty.textContent = "No meals planned";
      card.appendChild(empty);
    }

    card.addEventListener("click", () => {
      if (key !== state.selectedKey) clearEditing();
      state.selectedKey = key;
      state.viewDate = new Date(dayDate.getFullYear(), dayDate.getMonth(), 1);
      render();
    });

    el.calendarGrid.appendChild(card);
  }
}

/* ---------- Day Panel Rendering ---------- */

function getRelativeDayLabel(key) {
  const today = new Date();
  const todayKey = formatDateKey(today);
  const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);

  if (key === todayKey) return "Today";
  if (key === formatDateKey(tomorrow)) return "Tomorrow";
  if (key === formatDateKey(yesterday)) return "Yesterday";
  return parseDateKey(key).toLocaleDateString(undefined, { weekday: "long" });
}

function renderMealTypePills() {
  const buttons = el.mealTypePills.querySelectorAll(".cat-pill");
  buttons.forEach((btn) => {
    const active = btn.dataset.type === state.selectedType;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
  syncThumb(el.mealTypePills, false);
}

function renderDayPanel() {
  const selectedDate = parseDateKey(state.selectedKey);
  const meals = state.entries[state.selectedKey] || [];
  const total = getDayTotal(state.selectedKey);
  const remaining = state.goal - total;
  const pct = Math.round((total / state.goal) * 100);
  const clampedFraction = Math.min(1, total / state.goal);
  const status = getStatusClass(total);

  el.selectedDateSub.textContent = getRelativeDayLabel(state.selectedKey);
  el.selectedDateTitle.textContent = selectedDate.toLocaleDateString(undefined, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  el.mealCountBadge.textContent = meals.length === 1 ? "1 meal" : `${meals.length} meals`;

  // SVG calorie ring
  el.ringProgress.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - clampedFraction));
  el.ringProgress.style.opacity = total === 0 ? "0" : "1";
  el.ringProgress.setAttribute("class", `ring-fill ${status}`.trim());
  el.ringCalories.textContent = formatNum(total);

  el.ringRemaining.className = `stat-big tabular ${status}`.trim();
  if (remaining >= 0) {
    el.ringRemaining.textContent = `${formatNum(remaining)} kcal`;
    el.ringStatus.textContent = "remaining today";
  } else {
    el.ringRemaining.textContent = `${formatNum(Math.abs(remaining))} kcal`;
    el.ringStatus.textContent = "over daily goal";
  }

  el.ringGoalLine.textContent = formatNum(state.goal);
  el.ringPercent.textContent = `${pct}%`;

  renderMealTypePills();

  // Grouped meal sections
  el.mealGroups.innerHTML = "";

  if (meals.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    const strong = document.createElement("strong");
    strong.textContent = "No meals logged for this day";
    const copy = document.createElement("span");
    copy.textContent = "Pick a category above or add from saved recipes.";
    empty.append(strong, copy);
    el.mealGroups.appendChild(empty);
    return;
  }

  MEAL_TYPES.forEach((type) => {
    const groupMeals = meals.filter((m) => m.mealType === type);
    const groupTotal = groupMeals.reduce((sum, m) => sum + m.calories, 0);

    const group = document.createElement("section");
    group.className = "meal-group";

    const head = document.createElement("div");
    head.className = groupMeals.length === 0 ? "group-head is-empty" : "group-head";

    const label = document.createElement("div");
    label.className = "group-label";
    const dot = document.createElement("span");
    dot.className = `dot ${type.toLowerCase()}`;
    const labelText = document.createElement("span");
    labelText.textContent = type;
    label.append(dot, labelText);

    const right = document.createElement("div");
    right.className = "group-right";
    if (groupTotal > 0) {
      const totalSpan = document.createElement("span");
      totalSpan.className = "group-total tabular";
      totalSpan.textContent = `${formatNum(groupTotal)} kcal`;
      right.appendChild(totalSpan);
    }

    const quickAddBtn = document.createElement("button");
    quickAddBtn.type = "button";
    quickAddBtn.className = "group-add-btn";
    quickAddBtn.setAttribute("aria-label", `Add ${type}`);
    quickAddBtn.textContent = "+";
    quickAddBtn.addEventListener("click", () => {
      clearEditing();
      state.selectedType = type;
      renderMealTypePills();
      el.mealName.focus();
    });
    right.appendChild(quickAddBtn);

    head.append(label, right);
    group.appendChild(head);

    if (groupMeals.length > 0) {
      const list = document.createElement("ul");
      list.className = "group-list";

      groupMeals.forEach((meal) => {
        const li = document.createElement("li");
        li.className = "meal-item";
        if (state.editing && state.editing.id === meal.id && state.editing.key === state.selectedKey) {
          li.classList.add("is-editing");
        }

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "meal-edit-trigger";
        editBtn.setAttribute("aria-label", `Edit ${meal.name}`);

        const nameEl = document.createElement("span");
        nameEl.className = "meal-name";
        nameEl.textContent = meal.name;
        const hintEl = document.createElement("span");
        hintEl.className = "meal-hint";
        hintEl.textContent = meal.recipeId ? "From saved · Tap to edit" : "Tap to edit";
        editBtn.append(nameEl, hintEl);
        editBtn.addEventListener("click", () => startEditing(meal));

        const itemRight = document.createElement("div");
        itemRight.className = "meal-right";

        const calsEl = document.createElement("span");
        calsEl.className = "meal-cals tabular";
        calsEl.textContent = `${formatNum(meal.calories)}`;

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "delete-btn";
        delBtn.setAttribute("aria-label", `Delete ${meal.name}`);
        delBtn.innerHTML =
          '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"></path></svg>';
        delBtn.addEventListener("click", () => deleteMeal(meal.id));

        itemRight.append(calsEl, delBtn);
        li.append(editBtn, itemRight);
        list.appendChild(li);
      });

      group.appendChild(list);
    }

    el.mealGroups.appendChild(group);
  });
}

/* ---------- Recipes Page Rendering ---------- */

function renderRecipeTypePills() {
  el.recipeTypePills.querySelectorAll(".cat-pill").forEach((btn) => {
    const active = btn.dataset.type === state.recipeFormType;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
  syncThumb(el.recipeTypePills, false);
}

function renderRecipeFilterPills() {
  el.recipeFilterPills.querySelectorAll(".cat-pill").forEach((btn) => {
    const active = btn.dataset.filter === state.recipeFilter;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
  syncThumb(el.recipeFilterPills, false);
}

function getFilteredPresets(query, category = "All") {
  const needle = query.trim().toLowerCase();
  return state.presets.filter((preset) => {
    if (category !== "All" && preset.mealType !== category) return false;
    if (!needle) return true;
    const aldiNames = Array.isArray(preset.items)
      ? preset.items.map((item) => item.name).join(" ")
      : "";
    const haystack = `${preset.name} ${preset.ingredients || ""} ${aldiNames} ${preset.instructions || ""}`.toLowerCase();
    return haystack.includes(needle);
  });
}

function buildMetaSummary(preset) {
  const parts = [];
  const linkedCount = Array.isArray(preset.items) ? preset.items.length : 0;
  const textCount = parseIngredients(preset.ingredients).length;
  const totalIng = linkedCount + textCount;
  if (totalIng > 0) {
    parts.push(totalIng === 1 ? "1 ingredient" : `${totalIng} ingredients`);
  }
  if (typeof preset.totalCost === "number" && preset.totalCost > 0) {
    const costLabel = preset.servings && preset.servings > 1
      ? `${formatGBP(preset.totalCost)} (${formatGBP(preset.totalCost / preset.servings)}/serv)`
      : formatGBP(preset.totalCost);
    parts.push(costLabel);
  }
  if (preset.prepTime) parts.push(preset.prepTime);
  if (preset.servings && preset.servings > 1) parts.push(`${preset.servings} servings`);
  return parts.join(" · ");
}

function renderRecipesLibrary() {
  const totalCount = state.presets.length;
  el.recipesCountBadge.textContent = `${totalCount} saved`;
  el.recipeLogDate.value = state.selectedKey;

  renderRecipeFilterPills();

  const filtered = getFilteredPresets(state.recipeSearch, state.recipeFilter);
  const targetShort = formatShortTarget(state.selectedKey);

  el.recipesGrid.innerHTML = "";

  if (filtered.length === 0) {
    el.recipesGrid.classList.add("is-empty");
    const empty = document.createElement("div");
    empty.className = "empty-state";
    const strong = document.createElement("strong");
    const span = document.createElement("span");

    if (totalCount === 0) {
      strong.textContent = "No saved meals or recipes yet";
      span.textContent = "Create your first preset on the right to log meals in one tap.";
    } else {
      strong.textContent = "No matching meals found";
      span.textContent = "Try clearing the search box or switching category filters.";
    }

    empty.append(strong, span);
    el.recipesGrid.appendChild(empty);
    return;
  }

  el.recipesGrid.classList.remove("is-empty");

  filtered.forEach((preset) => {
    const card = document.createElement("article");
    card.className = "recipe-card";
    if (state.editingRecipeId === preset.id) card.classList.add("is-editing");

    const mainBtn = document.createElement("button");
    mainBtn.type = "button";
    mainBtn.className = "recipe-card-main";
    mainBtn.setAttribute("aria-label", `View ${preset.name}`);
    mainBtn.addEventListener("click", () => openRecipeDetail(preset.id));

    const top = document.createElement("div");
    top.className = "recipe-card-top";

    const catTag = document.createElement("span");
    catTag.className = "recipe-cat-tag";
    const dot = document.createElement("span");
    dot.className = `dot ${preset.mealType.toLowerCase()}`;
    const catText = document.createElement("span");
    catText.textContent = preset.mealType;
    catTag.append(dot, catText);

    const calTag = document.createElement("span");
    calTag.className = "recipe-card-cals tabular";
    calTag.textContent = `${formatNum(preset.calories)} kcal`;

    top.append(catTag, calTag);

    const title = document.createElement("h3");
    title.className = "recipe-card-title";
    title.textContent = preset.name;

    mainBtn.append(top, title);

    const metaText = buildMetaSummary(preset);
    if (metaText) {
      const meta = document.createElement("div");
      meta.className = "recipe-card-meta";
      meta.textContent = metaText;
      mainBtn.appendChild(meta);
    }

    const snippetText = (preset.instructions || "").trim() || parseIngredients(preset.ingredients).join(", ");
    if (snippetText) {
      const snippet = document.createElement("p");
      snippet.className = "recipe-card-snippet";
      snippet.textContent = snippetText;
      mainBtn.appendChild(snippet);
    }

    const actions = document.createElement("div");
    actions.className = "recipe-card-actions";

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "primary-btn compact";
    addBtn.textContent = `+ Add (${targetShort})`;
    addBtn.addEventListener("click", () => logPresetToDate(preset, state.selectedKey, true));

    const iconActions = document.createElement("div");
    iconActions.className = "recipe-icon-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "small-icon-btn";
    editBtn.setAttribute("aria-label", `Edit ${preset.name}`);
    editBtn.title = "Edit recipe";
    editBtn.innerHTML =
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"></path></svg>';
    editBtn.addEventListener("click", () => startEditingRecipe(preset));

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "small-icon-btn danger";
    delBtn.setAttribute("aria-label", `Delete ${preset.name}`);
    delBtn.title = "Delete recipe";
    delBtn.innerHTML =
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M8 6V4h8v2"></path><path d="M19 6l-1 14H6L5 6"></path></svg>';
    delBtn.addEventListener("click", () => deleteRecipe(preset.id));

    iconActions.append(editBtn, delBtn);
    actions.append(addBtn, iconActions);

    card.append(mainBtn, actions);
    el.recipesGrid.appendChild(card);
  });
}

function renderRecipesPage() {
  renderRecipeTypePills();
  renderRecipesLibrary();
}

/* ---------- Calendar Meal Actions ---------- */

function startEditing(meal) {
  state.editing = { key: state.selectedKey, id: meal.id };
  state.selectedType = meal.mealType;
  el.formTitle.textContent = "Edit Meal";
  el.submitMealBtn.textContent = "Save Changes";
  el.cancelEditBtn.hidden = false;
  el.mealName.value = meal.name;
  el.mealCalories.value = meal.calories;
  renderMealTypePills();
  renderDayPanel();
  el.mealName.focus();
}

function clearEditing() {
  state.editing = null;
  el.formTitle.textContent = "Quick Add Meal";
  el.submitMealBtn.textContent = "Add Meal";
  el.cancelEditBtn.hidden = true;
  el.mealForm.reset();
}

function handleMealSubmit(event) {
  event.preventDefault();
  const name = el.mealName.value.trim();
  const calories = Math.round(Number(el.mealCalories.value));
  if (!name || Number.isNaN(calories) || calories < 0) return;

  if (state.editing) {
    const list = state.entries[state.editing.key] || [];
    const target = list.find((item) => item.id === state.editing.id);
    if (target) {
      target.name = name;
      target.calories = calories;
      target.mealType = state.selectedType;
    }
    clearEditing();
  } else {
    if (!state.entries[state.selectedKey]) {
      state.entries[state.selectedKey] = [];
    }
    state.entries[state.selectedKey].push({
      id: createId(),
      name,
      mealType: state.selectedType,
      calories,
    });
    el.mealForm.reset();
  }

  saveData();
  el.mealName.focus();
  render();
}

function deleteMeal(id) {
  if (state.editing && state.editing.id === id) {
    clearEditing();
  }
  const list = state.entries[state.selectedKey] || [];
  state.entries[state.selectedKey] = list.filter((item) => item.id !== id);
  if (state.entries[state.selectedKey].length === 0) {
    delete state.entries[state.selectedKey];
  }
  saveData();
  render();
}

/* ---------- Recipe / Preset Actions ---------- */

function startEditingRecipe(preset) {
  state.editingRecipeId = preset.id;
  state.recipeFormType = preset.mealType;
  state.recipeItems = Array.isArray(preset.items)
    ? preset.items.map((item) => ({ ...item }))
    : [];

  el.recipeFormTitle.textContent = "Edit Meal / Recipe";
  el.submitRecipeBtn.textContent = "Save Changes";
  el.cancelRecipeEditBtn.hidden = false;

  el.recipeName.value = preset.name;
  el.recipeCalories.value = preset.calories;
  el.recipeServings.value = preset.servings || "";
  el.recipePrepTime.value = preset.prepTime || "";
  el.recipeIngredients.value = preset.ingredients || "";
  el.recipeInstructions.value = preset.instructions || "";
  el.aldiIngredientSearch.value = "";
  el.aldiSearchResults.hidden = true;

  renderRecipeAldiItems();
  syncRecipeCostSummaryAndCalories(false);
  renderRecipesPage();
  if (window.innerWidth < 960) {
    el.recipeForm.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  el.recipeName.focus();
}

function clearRecipeEditing() {
  state.editingRecipeId = null;
  state.recipeItems = [];
  el.recipeFormTitle.textContent = "New Meal / Recipe";
  el.submitRecipeBtn.textContent = "Save Meal / Recipe";
  el.cancelRecipeEditBtn.hidden = true;
  el.recipeForm.reset();
  el.aldiIngredientSearch.value = "";
  el.aldiSearchResults.hidden = true;
  renderRecipeAldiItems();
  syncRecipeCostSummaryAndCalories(false);
}

function handleRecipeSubmit(event) {
  event.preventDefault();
  const name = el.recipeName.value.trim();
  const calories = Math.round(Number(el.recipeCalories.value));
  if (!name || Number.isNaN(calories) || calories < 0) return;

  const rawServings = Number(el.recipeServings.value);
  const servings = el.recipeServings.value.trim() && !Number.isNaN(rawServings) && rawServings >= 1
    ? Math.round(rawServings)
    : null;

  const hasAldiItems = state.recipeItems.length > 0;
  const aldiTotals = hasAldiItems ? getRecipeAldiTotals(state.recipeItems) : null;

  const payload = {
    name,
    mealType: state.recipeFormType,
    calories,
    servings,
    prepTime: el.recipePrepTime.value.trim(),
    ingredients: el.recipeIngredients.value.trim(),
    instructions: el.recipeInstructions.value.trim(),
    items: state.recipeItems.map((item) => ({ ...item })),
    totalCost: aldiTotals ? aldiTotals.usedCost : null,
    packCost: aldiTotals ? aldiTotals.packCost : null,
  };

  if (state.editingRecipeId) {
    const idx = state.presets.findIndex((p) => p.id === state.editingRecipeId);
    if (idx !== -1) {
      state.presets[idx] = { ...state.presets[idx], ...payload };
    }
    clearRecipeEditing();
    showToast(`Updated "${payload.name}"`);
  } else {
    state.presets.unshift({
      id: createId(),
      ...payload,
      createdAt: Date.now(),
    });
    el.recipeForm.reset();
    state.recipeItems = [];
    el.aldiIngredientSearch.value = "";
    el.aldiSearchResults.hidden = true;
    renderRecipeAldiItems();
    syncRecipeCostSummaryAndCalories(false);
    showToast(`Saved "${payload.name}"`);
  }

  saveData();
  el.recipeName.focus();
  render();
}

function deleteRecipe(id) {
  const target = state.presets.find((p) => p.id === id);
  state.presets = state.presets.filter((p) => p.id !== id);
  if (state.editingRecipeId === id) {
    clearRecipeEditing();
  }
  if (state.activeDetailId === id) {
    closeRecipeDetail();
  }
  saveData();
  render();
  if (target) {
    showToast(`Removed "${target.name}"`);
  }
}

function logPresetToDate(preset, dateKey, offerJump = false) {
  if (!state.entries[dateKey]) {
    state.entries[dateKey] = [];
  }
  state.entries[dateKey].push({
    id: createId(),
    name: preset.name,
    mealType: preset.mealType,
    calories: preset.calories,
    recipeId: preset.id,
  });

  saveData();
  render();

  const label = formatShortTarget(dateKey);
  if (offerJump && state.page !== "calendar") {
    showToast(`Added "${preset.name}" to ${label}`, "View", () => {
      const d = parseDateKey(dateKey);
      state.selectedKey = dateKey;
      state.viewDate = new Date(d.getFullYear(), d.getMonth(), 1);
      setPage("calendar");
    });
  } else {
    showToast(`Added "${preset.name}" to ${label}`);
  }
}

/* ---------- Recipe Detail Modal ---------- */

function openRecipeDetail(id) {
  const preset = state.presets.find((p) => p.id === id);
  if (!preset) return;
  state.activeDetailId = id;

  el.detailCategory.innerHTML = "";
  const dot = document.createElement("span");
  dot.className = `dot ${preset.mealType.toLowerCase()}`;
  const catText = document.createElement("span");
  catText.textContent = preset.mealType;
  el.detailCategory.append(dot, catText);

  el.detailTitle.textContent = preset.name;

  el.detailMetaRow.innerHTML = "";
  const calChip = document.createElement("span");
  calChip.className = "detail-chip accent tabular";
  calChip.textContent =
    preset.servings && preset.servings > 1
      ? `${formatNum(preset.calories)} kcal / serving`
      : `${formatNum(preset.calories)} kcal`;
  el.detailMetaRow.appendChild(calChip);

  if (preset.servings && preset.servings > 1) {
    const servChip = document.createElement("span");
    servChip.className = "detail-chip tabular";
    servChip.textContent = `${preset.servings} servings (${formatNum(preset.calories * preset.servings)} kcal total)`;
    el.detailMetaRow.appendChild(servChip);
  }

  if (typeof preset.totalCost === "number" && preset.totalCost > 0) {
    const costChip = document.createElement("span");
    costChip.className = "detail-chip tabular";
    costChip.textContent =
      preset.servings && preset.servings > 1
        ? `${formatGBP(preset.totalCost)} total (${formatGBP(preset.totalCost / preset.servings)} / serving)`
        : `${formatGBP(preset.totalCost)} recipe cost`;
    el.detailMetaRow.appendChild(costChip);
  }

  if (preset.prepTime) {
    const timeChip = document.createElement("span");
    timeChip.className = "detail-chip";
    timeChip.textContent = preset.prepTime;
    el.detailMetaRow.appendChild(timeChip);
  }

  const ingredients = parseIngredients(preset.ingredients);
  const linkedItems = Array.isArray(preset.items) ? preset.items : [];
  if (ingredients.length > 0 || linkedItems.length > 0) {
    el.detailIngredientsWrap.hidden = false;
    el.detailIngredientsList.innerHTML = "";
    linkedItems.forEach((item) => {
      const li = document.createElement("li");
      const kcal = Math.round(calcItemKcal(item));
      const cost = formatGBP(calcItemUsedCost(item));
      const qtyUnit = item.unit === "g" || item.unit === "ml" ? item.unit : ` ${item.unit}`;
      li.textContent = `${item.qty}${qtyUnit} ${item.name} — ${cost}${kcal > 0 ? ` · ${formatNum(kcal)} kcal` : ""}`;
      el.detailIngredientsList.appendChild(li);
    });
    ingredients.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      el.detailIngredientsList.appendChild(li);
    });
  } else {
    el.detailIngredientsWrap.hidden = true;
  }

  const instructions = (preset.instructions || "").trim();
  if (instructions) {
    el.detailInstructionsWrap.hidden = false;
    el.detailInstructionsText.textContent = instructions;
  } else {
    el.detailInstructionsWrap.hidden = true;
  }

  el.detailLogBtn.textContent = `Add to ${formatShortTarget(state.selectedKey)}`;
  el.recipeDetailModal.hidden = false;
}

function closeRecipeDetail() {
  state.activeDetailId = null;
  el.recipeDetailModal.hidden = true;
}

/* ---------- Preset Picker Modal (Calendar Page) ---------- */

function renderPickerList() {
  el.pickerTargetLabel.textContent = formatShortTarget(state.selectedKey);
  el.pickerList.innerHTML = "";

  if (state.presets.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    const strong = document.createElement("strong");
    strong.textContent = "No saved meals yet";
    const copy = document.createElement("span");
    copy.textContent = "Save preset meals and recipes on the Recipes page for one-tap logging.";
    const goBtn = document.createElement("button");
    goBtn.type = "button";
    goBtn.className = "primary-btn compact";
    goBtn.textContent = "Go to Recipes";
    goBtn.addEventListener("click", () => {
      closePresetPicker();
      setPage("recipes");
      el.recipeName.focus();
    });
    empty.append(strong, copy, goBtn);
    el.pickerList.appendChild(empty);
    return;
  }

  const filtered = getFilteredPresets(state.pickerSearch, "All");
  if (filtered.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    const strong = document.createElement("strong");
    strong.textContent = "No matching meals";
    const copy = document.createElement("span");
    copy.textContent = "Try a different keyword.";
    empty.append(strong, copy);
    el.pickerList.appendChild(empty);
    return;
  }

  filtered.forEach((preset) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "picker-item";

    const left = document.createElement("div");
    left.className = "picker-item-left";
    const dot = document.createElement("span");
    dot.className = `dot ${preset.mealType.toLowerCase()}`;
    const textWrap = document.createElement("div");
    textWrap.className = "picker-item-text";
    const nameEl = document.createElement("span");
    nameEl.className = "picker-item-name";
    nameEl.textContent = preset.name;
    const catEl = document.createElement("span");
    catEl.className = "picker-item-cat";
    const extra = buildMetaSummary(preset);
    catEl.textContent = extra ? `${preset.mealType} · ${extra}` : preset.mealType;
    textWrap.append(nameEl, catEl);
    left.append(dot, textWrap);

    const cals = document.createElement("span");
    cals.className = "picker-item-cals tabular";
    cals.textContent = `${formatNum(preset.calories)} kcal`;

    btn.append(left, cals);
    btn.addEventListener("click", () => {
      logPresetToDate(preset, state.selectedKey, false);
      closePresetPicker();
    });

    el.pickerList.appendChild(btn);
  });
}

function openPresetPicker() {
  state.pickerSearch = "";
  el.pickerSearch.value = "";
  renderPickerList();
  el.presetPickerModal.hidden = false;
}

function closePresetPicker() {
  el.presetPickerModal.hidden = true;
}

/* ---------- View & Goal Helpers ---------- */

function setViewMode(mode) {
  if (mode === state.viewMode) return;
  const direction = mode === "week" ? 1 : -1;
  state.viewMode = mode;

  const isMonth = mode === "month";
  el.viewMonthBtn.classList.toggle("active", isMonth);
  el.viewMonthBtn.setAttribute("aria-pressed", String(isMonth));
  el.viewWeekBtn.classList.toggle("active", !isMonth);
  el.viewWeekBtn.setAttribute("aria-pressed", String(!isMonth));

  syncThumb(el.viewModeToggle, false);
  renderCalendar({ animate: direction });
}

function shiftPeriod(direction) {
  if (state.viewMode === "month") {
    state.viewDate = new Date(state.viewDate.getFullYear(), state.viewDate.getMonth() + direction, 1);
  } else {
    clearEditing();
    const d = parseDateKey(state.selectedKey);
    d.setDate(d.getDate() + direction * 7);
    state.selectedKey = formatDateKey(d);
    state.viewDate = new Date(d.getFullYear(), d.getMonth(), 1);
  }
  render({ calendarAnimate: direction });
}

function openGoalModal() {
  el.goalModalInput.value = state.goal;
  el.goalModal.hidden = false;
  el.goalModalInput.focus();
  el.goalModalInput.select();
}

function closeGoalModal() {
  el.goalModal.hidden = true;
}

function renderCalendar({ animate = 0 } = {}) {
  const shouldAnimate = animate !== 0 && !prefersReducedMotion() && !el.calendarPage.hidden;

  if (calendarAnimTimer) {
    clearTimeout(calendarAnimTimer);
    calendarAnimTimer = null;
  }
  clearCalendarGhosts();

  if (shouldAnimate) {
    const ghost = el.calendarGrid.cloneNode(true);
    ghost.removeAttribute("id");
    ghost.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));
    ghost.setAttribute("aria-hidden", "true");
    ghost.inert = true;
    ghost.style.top = `${el.calendarGrid.offsetTop}px`;
    ghost.style.left = `${el.calendarGrid.offsetLeft}px`;
    ghost.style.width = `${el.calendarGrid.offsetWidth}px`;
    ghost.style.height = `${el.calendarGrid.offsetHeight}px`;
    ghost.classList.add("cal-ghost", animate > 0 ? "ghost-exit-left" : "ghost-exit-right");
    el.calendarStage.appendChild(ghost);
  }

  if (state.viewMode === "month") {
    renderMonthView();
  } else {
    renderWeekView();
  }

  if (shouldAnimate) {
    const token = ++calendarAnimToken;
    void el.calendarGrid.offsetWidth;
    void el.periodLabel.offsetWidth;
    el.calendarGrid.classList.add(animate > 0 ? "cal-enter-right" : "cal-enter-left");
    el.periodLabel.classList.add(animate > 0 ? "label-enter-right" : "label-enter-left");

    calendarAnimTimer = setTimeout(() => {
      if (token !== calendarAnimToken) return;
      clearCalendarGhosts();
      calendarAnimTimer = null;
    }, 380);
  }
}

function render({ calendarAnimate = 0 } = {}) {
  el.goalBtnValue.textContent = formatNum(state.goal);
  const presetCount = state.presets.length;
  el.navRecipesCount.textContent = String(presetCount);
  el.navRecipesCount.hidden = presetCount === 0;

  if (presetCount !== lastPresetCount) {
    lastPresetCount = presetCount;
    requestAnimationFrame(() => syncThumb(el.pageNav, false));
  }

  renderCalendar({ animate: calendarAnimate });
  renderDayPanel();
  renderRecipesPage();
}

/* ---------- Events ---------- */

// Page navigation
el.pageCalendarBtn.addEventListener("click", () => setPage("calendar"));
el.pageRecipesBtn.addEventListener("click", () => setPage("recipes"));

// Calendar controls
el.viewMonthBtn.addEventListener("click", () => setViewMode("month"));
el.viewWeekBtn.addEventListener("click", () => setViewMode("week"));
el.prevPeriodBtn.addEventListener("click", () => shiftPeriod(-1));
el.nextPeriodBtn.addEventListener("click", () => shiftPeriod(1));

el.todayBtn.addEventListener("click", () => {
  clearEditing();
  const now = new Date();
  const nextKey = formatDateKey(now);
  const nextViewDate = new Date(now.getFullYear(), now.getMonth(), 1);
  let calendarAnimate = 0;

  if (state.viewMode === "month") {
    const curYm = state.viewDate.getFullYear() * 12 + state.viewDate.getMonth();
    const nextYm = nextViewDate.getFullYear() * 12 + nextViewDate.getMonth();
    if (nextYm !== curYm) calendarAnimate = nextYm > curYm ? 1 : -1;
  } else {
    const curStart = getWeekStart(parseDateKey(state.selectedKey)).getTime();
    const nextStart = getWeekStart(now).getTime();
    if (nextStart !== curStart) calendarAnimate = nextStart > curStart ? 1 : -1;
  }

  state.selectedKey = nextKey;
  state.viewDate = nextViewDate;
  render({ calendarAnimate });
});

// Calendar meal form
el.mealTypePills.addEventListener("click", (event) => {
  const btn = event.target.closest(".cat-pill");
  if (!btn) return;
  state.selectedType = btn.dataset.type;
  renderMealTypePills();
});

el.openPresetPickerBtn.addEventListener("click", openPresetPicker);

el.cancelEditBtn.addEventListener("click", () => {
  clearEditing();
  renderDayPanel();
});

el.mealForm.addEventListener("submit", handleMealSubmit);

// Recipes page controls
el.recipeLogDate.addEventListener("change", () => {
  const val = el.recipeLogDate.value;
  if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
    state.selectedKey = val;
    const d = parseDateKey(val);
    state.viewDate = new Date(d.getFullYear(), d.getMonth(), 1);
    render();
  }
});

el.recipeSearch.addEventListener("input", () => {
  state.recipeSearch = el.recipeSearch.value;
  renderRecipesLibrary();
});

el.recipeFilterPills.addEventListener("click", (event) => {
  const btn = event.target.closest(".cat-pill");
  if (!btn) return;
  state.recipeFilter = btn.dataset.filter;
  renderRecipesLibrary();
});

el.recipeTypePills.addEventListener("click", (event) => {
  const btn = event.target.closest(".cat-pill");
  if (!btn) return;
  state.recipeFormType = btn.dataset.type;
  renderRecipeTypePills();
});

el.cancelRecipeEditBtn.addEventListener("click", () => {
  clearRecipeEditing();
  renderRecipesPage();
});

el.recipeForm.addEventListener("submit", handleRecipeSubmit);

// Goal modal
el.goalBtn.addEventListener("click", openGoalModal);
el.closeGoalModal.addEventListener("click", closeGoalModal);
el.goalModal.addEventListener("click", (event) => {
  if (event.target === el.goalModal) closeGoalModal();
});

el.goalPresetRow.addEventListener("click", (event) => {
  const btn = event.target.closest(".preset-pill");
  if (!btn) return;
  el.goalModalInput.value = btn.dataset.goal;
});

el.goalForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const nextGoal = Math.round(Number(el.goalModalInput.value));
  if (nextGoal >= 500 && nextGoal <= 10000) {
    state.goal = nextGoal;
    saveData();
    closeGoalModal();
    render();
  }
});

// Recipe detail modal
el.closeRecipeDetailModal.addEventListener("click", closeRecipeDetail);
el.recipeDetailModal.addEventListener("click", (event) => {
  if (event.target === el.recipeDetailModal) closeRecipeDetail();
});

el.detailLogBtn.addEventListener("click", () => {
  const preset = state.presets.find((p) => p.id === state.activeDetailId);
  if (!preset) return;
  logPresetToDate(preset, state.selectedKey, true);
  closeRecipeDetail();
});

el.detailEditBtn.addEventListener("click", () => {
  const preset = state.presets.find((p) => p.id === state.activeDetailId);
  if (!preset) return;
  closeRecipeDetail();
  startEditingRecipe(preset);
});

el.detailDeleteBtn.addEventListener("click", () => {
  if (!state.activeDetailId) return;
  deleteRecipe(state.activeDetailId);
});

// Preset picker modal
el.closePresetPickerModal.addEventListener("click", closePresetPicker);
el.presetPickerModal.addEventListener("click", (event) => {
  if (event.target === el.presetPickerModal) closePresetPicker();
});

el.pickerSearch.addEventListener("input", () => {
  state.pickerSearch = el.pickerSearch.value;
  renderPickerList();
});

// Toast action button
el.toastActionBtn.addEventListener("click", () => {
  if (typeof toastAction === "function") {
    toastAction();
  }
  el.toast.hidden = true;
  toastAction = null;
});

// Theme toggle
el.themeBtn.addEventListener("click", () => {
  const next = getEffectiveTheme() === "dark" ? "light" : "dark";
  localStorage.setItem(STORAGE_KEYS.theme, next);
  applyTheme(next);
});

// Escape closes open modals
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (!el.goalModal.hidden) closeGoalModal();
  if (!el.recipeDetailModal.hidden) closeRecipeDetail();
  if (!el.presetPickerModal.hidden) closePresetPicker();
  if (!el.backupModal.hidden) closeBackupModal();
});

// Keep sliding pill indicators aligned on resize / font settle
window.addEventListener("resize", () => syncAllThumbs(true));
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => syncAllThumbs(true));
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      console.info("Service worker registration skipped (needs localhost or HTTPS).");
    });
  });
}

/* ---------- Backup & Restore ---------- */

function formatLastBackup() {
  const iso = localStorage.getItem(STORAGE_KEYS.lastBackup);
  if (!iso) return "No backup saved yet on this device.";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "No backup saved yet on this device.";
  return `Last backup: ${d.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  })}`;
}

function openBackupModal() {
  el.lastBackupText.textContent = formatLastBackup();
  el.backupModal.hidden = false;
}

function closeBackupModal() {
  el.backupModal.hidden = true;
}

function exportBackup() {
  const payload = {
    app: "meal-calendar",
    version: 1,
    exportedAt: new Date().toISOString(),
    goal: state.goal,
    theme: localStorage.getItem(STORAGE_KEYS.theme) || null,
    presets: state.presets,
    entries: state.entries,
  };

  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const dateStamp = formatDateKey(new Date());

  const link = document.createElement("a");
  link.href = url;
  link.download = `meal-calendar-backup-${dateStamp}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1500);

  localStorage.setItem(STORAGE_KEYS.lastBackup, payload.exportedAt);
  el.lastBackupText.textContent = formatLastBackup();
  showToast("Backup downloaded — save it to Files / iCloud Drive");
}

function importBackupFile(file) {
  if (!file) return;
  const reader = new FileReader();

  reader.onload = () => {
    try {
      const data = JSON.parse(String(reader.result || ""));
      if (!data || typeof data !== "object" || (!Array.isArray(data.presets) && !data.entries)) {
        throw new Error("Invalid backup format");
      }

      const incomingPresets = Array.isArray(data.presets) ? data.presets : [];
      const incomingEntries = data.entries && typeof data.entries === "object" && !Array.isArray(data.entries)
        ? data.entries
        : {};

      const wasEmpty = state.presets.length === 0 && Object.keys(state.entries).length === 0;
      let addedPresets = 0;
      let addedMeals = 0;

      // Safely merge recipes by id so newer items are never overwritten
      const existingPresetIds = new Set(state.presets.map((p) => p.id));
      incomingPresets.forEach((preset) => {
        if (!preset || typeof preset !== "object" || !preset.name) return;
        const pid = preset.id || createId();
        if (!existingPresetIds.has(pid)) {
          state.presets.push({ ...preset, id: pid });
          existingPresetIds.add(pid);
          addedPresets++;
        }
      });

      // Safely merge logged meals by date key and meal id
      Object.entries(incomingEntries).forEach(([dateKey, list]) => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || !Array.isArray(list)) return;
        if (!state.entries[dateKey]) state.entries[dateKey] = [];
        const existingMealIds = new Set(state.entries[dateKey].map((m) => m.id));
        list.forEach((meal) => {
          if (!meal || typeof meal !== "object" || !meal.name) return;
          const mid = meal.id || createId();
          if (!existingMealIds.has(mid)) {
            state.entries[dateKey].push({
              ...meal,
              id: mid,
              calories: Number(meal.calories) || 0,
            });
            existingMealIds.add(mid);
            addedMeals++;
          }
        });
        if (state.entries[dateKey].length === 0) {
          delete state.entries[dateKey];
        }
      });

      const incomingGoal = Number(data.goal);
      if (wasEmpty && incomingGoal >= 500 && incomingGoal <= 10000) {
        state.goal = Math.round(incomingGoal);
      }

      saveData();
      render();
      closeBackupModal();
      if (addedPresets === 0 && addedMeals === 0) {
        showToast("Everything in that backup is already saved");
      } else {
        showToast(`Restored ${addedPresets} recipe(s) and ${addedMeals} meal(s)`);
      }
    } catch {
      showToast("Couldn't read that file — pick a Meal Calendar backup .json");
    }
  };

  reader.onerror = () => {
    showToast("Couldn't open that backup file");
  };

  reader.readAsText(file);
}

el.backupBtn.addEventListener("click", openBackupModal);
el.closeBackupModal.addEventListener("click", closeBackupModal);
el.backupModal.addEventListener("click", (event) => {
  if (event.target === el.backupModal) closeBackupModal();
});
el.exportBackupBtn.addEventListener("click", exportBackup);
el.importBackupBtn.addEventListener("click", () => el.importBackupInput.click());
el.importBackupInput.addEventListener("change", () => {
  const file = el.importBackupInput.files && el.importBackupInput.files[0];
  importBackupFile(file);
  el.importBackupInput.value = "";
});

applyTheme(localStorage.getItem(STORAGE_KEYS.theme));
render();
setPage("calendar", { instant: true });
requestAnimationFrame(() => syncAllThumbs(true));

/* ---------- Aldi Database, Search & Recipe Cost Calculator ---------- */

function formatGBP(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return "£0.00";
  return `£${num.toFixed(2)}`;
}

function roundQty(val) {
  return Math.round(val * 100) / 100;
}

function parseAldiSize(rawSize) {
  const text = String(rawSize || "").trim();
  if (!text) {
    return { mode: "pack", packTotal: 1, unit: "pack", label: "1 pack" };
  }

  // Multipack weight/volume (e.g., "4 x 125 g", "6x330ml")
  const multi = text.match(/(\d+)\s*[x×]\s*(\d+(?:\.\d+)?)\s*(kg|g|ml|cl|ltr|litres?|l)\b/i);
  if (multi) {
    const count = Number(multi[1]);
    const eachVal = Number(multi[2]);
    const unitRaw = multi[3].toLowerCase();
    if (unitRaw === "kg") return { mode: "weight", packTotal: roundQty(count * eachVal * 1000), unit: "g", label: text };
    if (unitRaw === "g") return { mode: "weight", packTotal: roundQty(count * eachVal), unit: "g", label: text };
    if (unitRaw === "l" || unitRaw === "ltr" || unitRaw.startsWith("litre")) {
      return { mode: "volume", packTotal: roundQty(count * eachVal * 1000), unit: "ml", label: text };
    }
    if (unitRaw === "cl") return { mode: "volume", packTotal: roundQty(count * eachVal * 10), unit: "ml", label: text };
    return { mode: "volume", packTotal: roundQty(count * eachVal), unit: "ml", label: text };
  }

  // Single weight/volume (e.g., "500 g", "1 kg", "750 ml", "1.5 L")
  const single = text.match(/(\d+(?:\.\d+)?)\s*(kg|g|ml|cl|ltr|litres?|l)\b/i);
  if (single) {
    const val = Number(single[1]);
    const unitRaw = single[2].toLowerCase();
    if (unitRaw === "kg") return { mode: "weight", packTotal: roundQty(val * 1000), unit: "g", label: text };
    if (unitRaw === "g") return { mode: "weight", packTotal: roundQty(val), unit: "g", label: text };
    if (unitRaw === "l" || unitRaw === "ltr" || unitRaw.startsWith("litre")) {
      return { mode: "volume", packTotal: roundQty(val * 1000), unit: "ml", label: text };
    }
    if (unitRaw === "cl") return { mode: "volume", packTotal: roundQty(val * 10), unit: "ml", label: text };
    return { mode: "volume", packTotal: roundQty(val), unit: "ml", label: text };
  }

  // Count pack (e.g., "4 Each", "6 Pack")
  const countMatch = text.match(/(\d+)\s*(each|pack|pk|pcs?|pieces?|rolls?|slices?|eggs?|bars?)\b/i);
  if (countMatch) {
    const count = Number(countMatch[1]) || 1;
    return {
      mode: "count",
      packTotal: count,
      unit: count === 1 ? "item" : "each",
      label: text,
    };
  }

  return { mode: "pack", packTotal: 1, unit: "pack", label: text };
}

function parseKcalBasis(rawBasis) {
  const text = String(rawBasis || "").trim().toLowerCase();
  if (!text) return null;

  const numMatch = text.match(/(\d+(?:\.\d+)?)\s*(g|ml)\b/);
  if (numMatch) {
    const qty = Number(numMatch[1]);
    return { basisQty: qty, basisUnit: numMatch[2], isPer100: qty === 100 };
  }
  return { basisQty: 1, basisUnit: "serving", isPer100: false };
}

function buildAldiItemFromProduct(product) {
  const parsedSize = parseAldiSize(product.size);
  const parsedBasis = parseKcalBasis(product.kcalBasis);
  const hasKcal = product.kcal !== null && product.kcal !== undefined && Number.isFinite(Number(product.kcal));

  const canAutoKcal = Boolean(
    hasKcal &&
    parsedBasis &&
    (
      ((parsedSize.mode === "weight" || parsedSize.mode === "volume") &&
        (parsedBasis.basisUnit === "g" || parsedBasis.basisUnit === "ml")) ||
      (parsedSize.mode === "pack" && !parsedBasis.isPer100) ||
      (parsedSize.mode === "count" && parsedSize.packTotal === 1 && !parsedBasis.isPer100)
    )
  );

  return {
    rowId: createId(),
    productId: product.id || "",
    name: product.name || "Aldi product",
    brand: product.brand || "",
    sizeLabel: parsedSize.label,
    mode: parsedSize.mode,
    packTotal: parsedSize.packTotal > 0 ? parsedSize.packTotal : 1,
    unit: parsedSize.unit,
    qty: parsedSize.packTotal > 0 ? parsedSize.packTotal : 1,
    packPrice: product.price !== null && product.price !== undefined && Number.isFinite(Number(product.price))
      ? Number(product.price)
      : 0,
    kcalValue: hasKcal ? Number(product.kcal) : null,
    kcalBasisText: product.kcalBasis || null,
    kcalBasisQty: parsedBasis ? parsedBasis.basisQty : null,
    canAutoKcal,
    manualKcal: null,
  };
}

function calcItemUsedCost(item) {
  if (!item.packPrice || !item.packTotal) return 0;
  return item.packPrice * (Math.max(0, Number(item.qty) || 0) / item.packTotal);
}

function calcItemKcal(item) {
  if (item.manualKcal !== null && item.manualKcal !== undefined && item.manualKcal !== "") {
    return Math.max(0, Number(item.manualKcal) || 0);
  }
  if (item.canAutoKcal && item.kcalValue !== null && item.kcalBasisQty > 0) {
    return Math.max(0, item.kcalValue * ((Number(item.qty) || 0) / item.kcalBasisQty));
  }
  return 0;
}

function getRecipeAldiTotals(items = state.recipeItems) {
  let usedCost = 0;
  let packCost = 0;
  let totalKcal = 0;
  (items || []).forEach((item) => {
    usedCost += calcItemUsedCost(item);
    packCost += Number(item.packPrice) || 0;
    totalKcal += calcItemKcal(item);
  });
  return {
    usedCost: Math.round(usedCost * 100) / 100,
    packCost: Math.round(packCost * 100) / 100,
    totalKcal: Math.round(totalKcal),
  };
}

function getActiveRecipeServings() {
  const val = Number(el.recipeServings.value);
  return Number.isFinite(val) && val >= 1 ? Math.round(val) : 1;
}

function syncRecipeCostSummaryAndCalories(updateCaloriesInput = false) {
  const items = state.recipeItems;
  if (!items || items.length === 0) {
    el.recipeCostBox.hidden = true;
    if (updateCaloriesInput) {
      el.recipeCalories.value = "";
    }
    return;
  }

  const totals = getRecipeAldiTotals(items);
  const servings = getActiveRecipeServings();

  el.recipeCostBox.hidden = false;
  el.recipeUsedCost.textContent = formatGBP(totals.usedCost);
  el.recipePackCost.textContent = formatGBP(totals.packCost);
  el.recipeAldiKcalTotal.textContent = `${formatNum(totals.totalKcal)} kcal`;

  if (servings > 1) {
    el.recipePerServingRow.hidden = false;
    el.recipePerServingCost.textContent = formatGBP(totals.usedCost / servings);
  } else {
    el.recipePerServingRow.hidden = true;
  }

  if (updateCaloriesInput) {
    el.recipeCalories.value = String(Math.round(totals.totalKcal / servings));
  }
}

function searchAldiProducts(query, limit = 10) {
  const words = String(query || "")
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return [];

  const matches = [];
  for (let i = 0; i < state.aldiProducts.length; i++) {
    const p = state.aldiProducts[i];
    const nameLower = String(p.name || "").toLowerCase();
    const haystack = `${nameLower} ${String(p.brand || "").toLowerCase()} ${String(p.category || "").toLowerCase()}`;
    if (!words.every((w) => haystack.includes(w))) continue;

    let score = 0;
    if (words.every((w) => nameLower.includes(w))) score += 10;
    if (nameLower.startsWith(words[0])) score += 5;
    if (p.kcal !== null && p.kcal !== undefined) score += 2;
    matches.push({ product: p, score });
  }

  matches.sort((a, b) => b.score - a.score || a.product.name.localeCompare(b.product.name));
  return matches.slice(0, limit).map((m) => m.product);
}

function renderAldiSearchResults() {
  const query = el.aldiIngredientSearch.value.trim();
  if (query.length < 2) {
    el.aldiSearchResults.hidden = true;
    el.aldiSearchResults.innerHTML = "";
    return;
  }

  el.aldiSearchResults.hidden = false;
  el.aldiSearchResults.innerHTML = "";

  if (state.aldiProducts.length === 0) {
    const msg = document.createElement("div");
    msg.className = "aldi-empty-msg";
    msg.textContent = "Aldi database is still loading...";
    el.aldiSearchResults.appendChild(msg);
    return;
  }

  const results = searchAldiProducts(query, 10);
  if (results.length === 0) {
    const msg = document.createElement("div");
    msg.className = "aldi-empty-msg";
    msg.textContent = "No matching Aldi products found.";
    el.aldiSearchResults.appendChild(msg);
    return;
  }

  results.forEach((product) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "aldi-result-btn";

    const info = document.createElement("div");
    info.className = "aldi-result-info";

    const nameEl = document.createElement("span");
    nameEl.className = "aldi-result-name";
    nameEl.textContent = product.name;

    const metaParts = [];
    if (product.brand) metaParts.push(product.brand);
    if (product.size) metaParts.push(product.size);
    if (product.kcal !== null && product.kcal !== undefined) {
      metaParts.push(`${Math.round(product.kcal)} kcal${product.kcalBasis ? ` ${product.kcalBasis}` : ""}`);
    } else {
      metaParts.push("No kcal in DB");
    }

    const metaEl = document.createElement("span");
    metaEl.className = "aldi-result-meta";
    metaEl.textContent = metaParts.join(" · ");

    info.append(nameEl, metaEl);

    const right = document.createElement("div");
    right.className = "aldi-result-right";

    const priceEl = document.createElement("span");
    priceEl.className = "aldi-result-price tabular";
    priceEl.textContent = product.price !== null && product.price !== undefined
      ? formatGBP(product.price)
      : "—";

    const addTag = document.createElement("span");
    addTag.className = "aldi-result-add";
    addTag.textContent = "+ Add";

    right.append(priceEl, addTag);
    btn.append(info, right);

    btn.addEventListener("click", () => {
      state.recipeItems.push(buildAldiItemFromProduct(product));
      el.aldiIngredientSearch.value = "";
      el.aldiSearchResults.hidden = true;
      el.aldiSearchResults.innerHTML = "";
      renderRecipeAldiItems();
      syncRecipeCostSummaryAndCalories(true);
      el.aldiIngredientSearch.focus();
    });

    el.aldiSearchResults.appendChild(btn);
  });
}

function renderRecipeAldiItems() {
  el.recipeAldiList.innerHTML = "";

  state.recipeItems.forEach((item) => {
    const row = document.createElement("div");
    row.className = "aldi-item-row";

    const head = document.createElement("div");
    head.className = "aldi-item-head";

    const titleWrap = document.createElement("div");
    const nameEl = document.createElement("div");
    nameEl.className = "aldi-item-name";
    nameEl.textContent = item.name;

    const subParts = [`Pack: ${item.sizeLabel} (${formatGBP(item.packPrice)})`];
    if (item.kcalValue !== null) {
      subParts.push(`${Math.round(item.kcalValue)} kcal${item.kcalBasisText ? ` ${item.kcalBasisText}` : ""}`);
    } else {
      subParts.push("No kcal in DB");
    }

    const subEl = document.createElement("div");
    subEl.className = "aldi-item-sub";
    subEl.textContent = subParts.join(" · ");

    titleWrap.append(nameEl, subEl);

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "aldi-item-remove";
    removeBtn.setAttribute("aria-label", `Remove ${item.name}`);
    removeBtn.innerHTML =
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"></path></svg>';
    removeBtn.addEventListener("click", () => {
      state.recipeItems = state.recipeItems.filter((x) => x.rowId !== item.rowId);
      renderRecipeAldiItems();
      syncRecipeCostSummaryAndCalories(true);
    });

    head.append(titleWrap, removeBtn);

    const controls = document.createElement("div");
    controls.className = "aldi-item-controls";

    const qtyWrap = document.createElement("div");
    qtyWrap.className = "aldi-qty-wrap";

    const qtyInput = document.createElement("input");
    qtyInput.type = "number";
    qtyInput.inputMode = "decimal";
    qtyInput.min = "0";
    qtyInput.step = "any";
    qtyInput.className = "aldi-qty-input tabular";
    qtyInput.value = String(item.qty);
    qtyInput.setAttribute("aria-label", `Amount of ${item.name}`);

    const qtyUnit = document.createElement("span");
    qtyUnit.className = "aldi-qty-unit";
    qtyUnit.textContent = item.unit;

    qtyWrap.append(qtyInput, qtyUnit);

    const stats = document.createElement("div");
    stats.className = "aldi-row-stats";

    const costEl = document.createElement("span");
    costEl.className = "aldi-row-cost tabular";
    costEl.textContent = formatGBP(calcItemUsedCost(item));
    stats.appendChild(costEl);

    let kcalEl = null;
    if (item.canAutoKcal) {
      kcalEl = document.createElement("span");
      kcalEl.className = "aldi-row-kcal tabular";
      kcalEl.textContent = `${formatNum(calcItemKcal(item))} kcal`;
      stats.appendChild(kcalEl);
    } else {
      const manualWrap = document.createElement("div");
      manualWrap.className = "aldi-manual-kcal-wrap";

      const manualInput = document.createElement("input");
      manualInput.type = "number";
      manualInput.inputMode = "numeric";
      manualInput.min = "0";
      manualInput.step = "1";
      manualInput.placeholder = "kcal";
      manualInput.className = "aldi-kcal-input tabular";
      manualInput.value = item.manualKcal !== null && item.manualKcal !== undefined ? String(item.manualKcal) : "";
      manualInput.setAttribute("aria-label", `Manual calories for ${item.name}`);

      const unitHint = document.createElement("span");
      unitHint.className = "aldi-qty-unit";
      unitHint.textContent = "kcal";

      manualInput.addEventListener("input", () => {
        item.manualKcal = manualInput.value.trim() === "" ? null : Math.max(0, Number(manualInput.value) || 0);
        syncRecipeCostSummaryAndCalories(true);
      });

      manualWrap.append(manualInput, unitHint);
      stats.appendChild(manualWrap);
    }

    qtyInput.addEventListener("input", () => {
      item.qty = Math.max(0, Number(qtyInput.value) || 0);
      costEl.textContent = formatGBP(calcItemUsedCost(item));
      if (kcalEl) {
        kcalEl.textContent = `${formatNum(calcItemKcal(item))} kcal`;
      }
      syncRecipeCostSummaryAndCalories(true);
    });

    controls.append(qtyWrap, stats);
    row.append(head, controls);

    if (!item.canAutoKcal) {
      const hint = document.createElement("div");
      hint.className = "aldi-kcal-hint";
      hint.textContent = item.kcalValue !== null
        ? "Pack isn't in grams/ml — enter total calories you used above."
        : "No calories listed in Aldi database — enter total kcal if needed.";
      row.appendChild(hint);
    }

    el.recipeAldiList.appendChild(row);
  });
}

el.aldiIngredientSearch.addEventListener("input", renderAldiSearchResults);
el.recipeServings.addEventListener("input", () => {
  if (state.recipeItems.length > 0) {
    syncRecipeCostSummaryAndCalories(true);
  }
});

async function loadAldiDatabase() {
  try {
    const res = await fetch("./data/aldi-products.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    state.aldiProducts = await res.json();
    el.aldiDbStatus.textContent = `${state.aldiProducts.length.toLocaleString()} items`;
    if (el.aldiIngredientSearch.value.trim().length >= 2) {
      renderAldiSearchResults();
    }
    console.info(`Loaded ${state.aldiProducts.length} Aldi products`);
  } catch (err) {
    el.aldiDbStatus.textContent = "DB not loaded";
    console.warn("Could not load Aldi database:", err);
  }
}

loadAldiDatabase();