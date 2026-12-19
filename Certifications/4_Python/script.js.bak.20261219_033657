/* FCC_NUMERIC_SORT_PATCH */
function fccModuleOrder(mod) {
  if (typeof mod.order === "number" && Number.isFinite(mod.order) && mod.order !== 999999) {
    return mod.order;
  }
  const first = (mod.items && mod.items[0]) || {};
  if (typeof first.moduleOrder === "number" && Number.isFinite(first.moduleOrder)) {
    return first.moduleOrder;
  }
  const seg = String(first.path || first.folder || "").split("/")[0] || "";
  const m = seg.match(/^(\d+)/);
  return m ? parseInt(m[1], 10) : 999999;
}
function fccItemOrder(item) {
  const seg = String((item && (item.path || item.folder)) || "").split("/").pop() || "";
  const m = seg.match(/^(\d+)/);
  return m ? parseInt(m[1], 10) : 999999;
}

const rawProjects = Array.isArray(window.CERT_4_PROJECTS_DATA)
  ? window.CERT_4_PROJECTS_DATA
  : Array.isArray(window.PROJECTS_DATA)
    ? window.PROJECTS_DATA
    : Array.isArray(window.FCC_PROJECTS)
      ? window.FCC_PROJECTS
      : [];

const CERT_ID = "4";
const sectionsContainer = document.getElementById("sections-container");
const searchInput = document.getElementById("search-input");
const noResults = document.getElementById("no-results");
const themeToggle = document.getElementById("theme-toggle");

function ensureFilterButtons() {
  const container =
    document.querySelector(".tabs, .filters, .filter-tabs") ||
    document.querySelector(".tab-btn")?.parentElement;

  const desired = [
    { filter: "all", label: "Todas" },
    { filter: "workshop", label: "Workshops" },
    { filter: "lab", label: "Labs" },
    { filter: "bonus", label: "Bonus Projects" }
  ];

  let buttons = Array.from(document.querySelectorAll(".tab-btn"));

  if (container && buttons.length !== desired.length) {
    container.innerHTML = "";
    buttons = desired.map((cfg, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = idx === 0 ? "tab-btn active" : "tab-btn";
      btn.dataset.filter = cfg.filter;
      btn.textContent = cfg.label;
      container.appendChild(btn);
      return btn;
    });
  } else {
    buttons.forEach((btn, idx) => {
      const cfg = desired[idx];
      if (!cfg) return;
      btn.dataset.filter = cfg.filter;
      btn.textContent = cfg.label;
      btn.classList.toggle("active", idx === 0);
    });
  }

  return buttons;
}

const tabButtons = ensureFilterButtons();
let activeFilter = "all";

const COLLAPSED_STORAGE_KEY = `fcc-cert-${CERT_ID}-collapsed-v3`;
let collapsedState = {};
try {
  const savedCollapsed = localStorage.getItem(COLLAPSED_STORAGE_KEY);
  collapsedState = savedCollapsed ? JSON.parse(savedCollapsed) : {};
} catch {
  collapsedState = {};
}

function saveCollapsedState() {
  try {
    localStorage.setItem(COLLAPSED_STORAGE_KEY, JSON.stringify(collapsedState));
  } catch {}
}

function formatDisplayLabel(label) {
  return String(label || "").replace(/^\d+[_.-]?\s*/, "");
}

function leadingOrderNum(text) {
  const match = String(text || "").match(/^\s*(\d+)/);
  return match ? Number(match[1]) : Number.POSITIVE_INFINITY;
}

function normalizeName(text) {
  return formatDisplayLabel(text).toLowerCase().replace(/\s+/g, " ").trim();
}

function encodePath(relPath) {
  const clean = String(relPath || "").replace(/^\/+|\/+$/g, "");
  if (!clean) return "#";
  return `${clean}/index.html`
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

function getProjectCategory(item) {
  if (item && (item.kind === "workshop" || item.kind === "lab" || item.kind === "bonus")) return item.kind;
  const text = `${item.module || ""} ${item.title || ""} ${item.folder || ""} ${item.path || ""}`.toLowerCase();
  if (/\(bonus project\)|\(certification project\)/.test(text) || (text.includes("bonus") && /\(lab\)/.test(text))) return "bonus";
  if (/\(lab\)|\blabs?\b/.test(text)) return "lab";
  if (/\(workshop\)|\bworkshops?\b/.test(text)) return "workshop";
  if (text.includes("bonus")) return "bonus";
  return "other";
}

function matchesFilter(item, filter) {
  if (filter === "all") return true;
  return getProjectCategory(item) === filter;
}

function sortItems(items) {
  return items.slice().sort((a, b) => {
    const oa = leadingOrderNum((a.path || a.folder || "").split("/").pop() || a.title);
    const ob = leadingOrderNum((b.path || b.folder || "").split("/").pop() || b.title);
    if (oa !== ob) return oa - ob;
    return String(a.title || "").localeCompare(String(b.title || ""), "en", { numeric: true });
  });
}

function buildCardsGrid(items) {
  const grid = document.createElement("div");
  grid.className = "projects-grid";
  sortItems(items).forEach((item) => {
    const card = document.createElement("a");
    card.className = "project-card";
    card.href = encodePath(item.path || item.folder || "");
    card.innerHTML = `<span class="project-title">${formatDisplayLabel(item.title)}</span>`;
    grid.appendChild(card);
  });
  return grid;
}

function createCollapsibleSection({ key, title, count, defaultCollapsed, levelClass, bodyClass, buildContent }) {
  if (!(key in collapsedState)) {
    collapsedState[key] = defaultCollapsed;
  }
  const isCollapsed = Boolean(collapsedState[key]);

  const section = document.createElement("section");
  section.className = `category-section ${levelClass}`;

  const heading = document.createElement("h2");
  heading.className = "category-title";

  const toggleBtn = document.createElement("button");
  toggleBtn.type = "button";
  toggleBtn.className = "collapse-btn";
  toggleBtn.setAttribute("aria-expanded", String(!isCollapsed));
  toggleBtn.innerHTML = `
    <span class="collapse-arrow" aria-hidden="true">▾</span>
    <span>${formatDisplayLabel(title)}</span>
    <span class="count-badge">${count}</span>
  `;

  const body = document.createElement("div");
  body.className = isCollapsed ? `${bodyClass} collapsed` : bodyClass;

  toggleBtn.addEventListener("click", () => {
    const currentlyCollapsed = body.classList.toggle("collapsed");
    toggleBtn.setAttribute("aria-expanded", String(!currentlyCollapsed));
    collapsedState[key] = currentlyCollapsed;
    saveCollapsedState();

    if (!currentlyCollapsed && body.childElementCount === 0 && typeof buildContent === "function") {
      buildContent(body);
    }
  });

  if (!isCollapsed && typeof buildContent === "function") {
    buildContent(body);
  }

  heading.appendChild(toggleBtn);
  section.appendChild(heading);
  section.appendChild(body);
  return section;
}

function buildTracks() {
  const map = new Map();
  rawProjects.forEach((p) => {
    const trackKey = String(p.track || "0_Geral");
    if (!map.has(trackKey)) {
      map.set(trackKey, {
        key: trackKey,
        title: formatDisplayLabel(trackKey) || trackKey,
        order: leadingOrderNum(trackKey),
        items: []
      });
    }
    map.get(trackKey).items.push(p);
  });
  return Array.from(map.values()).sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order;
    return a.title.localeCompare(b.title, "en", { numeric: true });
  });
}

const tracks = buildTracks();

function render() {
  if (!sectionsContainer) return;

  const query = (searchInput ? searchInput.value : "").toLowerCase().trim();
  const isSearching = query.length > 0;
  const shouldExpand = isSearching || activeFilter !== "all";
  sectionsContainer.innerHTML = "";
  let totalVisible = 0;

  tracks.forEach((track) => {
    const filteredItems = track.items.filter((item) => {
      if (!matchesFilter(item, activeFilter)) return false;
      if (!query) return true;
      const hay = `${item.title || ""} ${item.module || ""} ${item.folder || ""} ${item.path || ""}`.toLowerCase();
      return hay.includes(query);
    });

    if (filteredItems.length === 0) return;
    totalVisible += filteredItems.length;

    const moduleMap = new Map();
    filteredItems.forEach((item) => {
      const modTitle = formatDisplayLabel(item.module || "") || track.title;
      const key = normalizeName(modTitle);
      if (!moduleMap.has(key)) {
        moduleMap.set(key, {
          title: modTitle,
          order: typeof item.moduleOrder === "number" ? item.moduleOrder : leadingOrderNum(item.module || ""),
          items: []
        });
      }
      moduleMap.get(key).items.push(item);
    });

    const modules = Array.from(moduleMap.values()).sort((a, b) => {
      const diff = fccModuleOrder(a) - fccModuleOrder(b);
      if (diff !== 0) return diff;
      return String(a.title || "").localeCompare(String(b.title || ""));
    });

    const isSingleSameModule =
      modules.length === 1 && normalizeName(modules[0].title) === normalizeName(track.title);

    const trackSection = createCollapsibleSection({
      key: `track:${track.key}`,
      title: track.title,
      count: filteredItems.length,
      defaultCollapsed: !shouldExpand,
      levelClass: "track-section",
      bodyClass: isSingleSameModule ? "projects-grid" : "modules-list",
      buildContent: (trackBody) => {
        if (isSingleSameModule) {
          const grid = buildCardsGrid(modules[0].items);
          while (grid.firstChild) {
            trackBody.appendChild(grid.firstChild);
          }
          return;
        }

        modules.forEach((mod) => {
          const modSection = createCollapsibleSection({
            key: `mod:${track.key}:${normalizeName(mod.title)}`,
            title: mod.title,
            count: mod.items.length,
            defaultCollapsed: !shouldExpand,
            levelClass: "module-section",
            bodyClass: "projects-grid",
            buildContent: (modBody) => {
              const grid = buildCardsGrid(mod.items);
              while (grid.firstChild) {
                modBody.appendChild(grid.firstChild);
              }
            }
          });
          trackBody.appendChild(modSection);
        });
      }
    });

    sectionsContainer.appendChild(trackSection);
  });

  if (noResults) {
    noResults.classList.toggle("hidden", totalVisible > 0);
  }
}

if (searchInput) {
  searchInput.addEventListener("input", render);
}

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    tabButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeFilter = btn.dataset.filter || "all";
    render();
  });
});

function updateThemeButton() {
  if (!themeToggle) return;
  const isDark = document.body.classList.contains("dark-mode");
  themeToggle.textContent = isDark ? "☀️ Modo Claro" : "🌙 Modo Escuro";
}

let savedTheme = null;
try {
  savedTheme = localStorage.getItem("fcc-theme");
} catch {}

if (savedTheme === "light") {
  document.body.classList.remove("dark-mode");
} else {
  document.body.classList.add("dark-mode");
  if (!savedTheme) {
    try { localStorage.setItem("fcc-theme", "dark"); } catch {}
  }
}

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    try {
      localStorage.setItem("fcc-theme", document.body.classList.contains("dark-mode") ? "dark" : "light");
    } catch {}
    updateThemeButton();
  });
}

updateThemeButton();
render();
