const sectionsContainer = document.getElementById("sections-container");
const searchInput = document.getElementById("search-input");
const noResults = document.getElementById("no-results");
const themeToggle = document.getElementById("theme-toggle");
const tabButtons = document.querySelectorAll(".tab-btn");

const rawProjects = Array.isArray(window.FCC_RDB_PROJECTS) ? window.FCC_RDB_PROJECTS : [];
let activeFilter = "all";

const COLLAPSED_STORAGE_KEY = "fcc-rdb-nested-collapsed-v1";
const savedCollapsed = localStorage.getItem(COLLAPSED_STORAGE_KEY);
const collapsedState = savedCollapsed ? JSON.parse(savedCollapsed) : {};

function naturalCompare(a, b) {
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
}

function formatDisplayLabel(label) {
  return String(label || "").replace(/^\d+_/, "");
}

function leadingOrder(label) {
  const match = String(label || "").match(/^(\d+)_/);
  return match ? Number(match[1]) : Number.POSITIVE_INFINITY;
}

function buildHref(relPath) {
  return `${relPath}/index.html`
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

function saveCollapsed() {
  localStorage.setItem(COLLAPSED_STORAGE_KEY, JSON.stringify(collapsedState));
}

function isLabOrBonusProject(project) {
  return (project.title || "").toLowerCase().includes("bonus project");
}

function createToggleButton(label, count, isCollapsed, onToggle) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "collapse-btn";
  btn.setAttribute("aria-expanded", String(!isCollapsed));
  btn.innerHTML = `
    <span class="collapse-arrow" aria-hidden="true">▾</span>
    <span>${label}</span>
    <span class="count-badge">${count}</span>
  `;
  btn.addEventListener("click", onToggle);
  return btn;
}

function render() {
  const query = searchInput.value.toLowerCase().trim();
  const isSearching = query.length > 0;
  sectionsContainer.innerHTML = "";
  let totalVisible = 0;

  const filtered = rawProjects.filter((p) => {
    const isLab = isLabOrBonusProject(p);
    if (activeFilter === "lab" && !isLab) return false;
    if (activeFilter === "workshop" && isLab) return false;
    if (!query) return true;
    return (
      p.title.toLowerCase().includes(query) ||
      (p.module || "").toLowerCase().includes(query) ||
      p.path.toLowerCase().includes(query)
    );
  });

  const moduleMap = new Map();
  for (const item of filtered) {
    const modName = item.module || "Projetos";
    if (!moduleMap.has(modName)) moduleMap.set(modName, []);
    moduleMap.get(modName).push(item);
  }

  const modules = Array.from(moduleMap.entries())
    .sort((a, b) => {
      const oa = leadingOrder(a[0]);
      const ob = leadingOrder(b[0]);
      if (oa !== ob) return oa - ob;
      return naturalCompare(a[0], b[0]);
    })
    .map(([moduleName, items]) => ({
      moduleName,
      items: items.slice().sort((a, b) => {
        const oa = leadingOrder(a.title);
        const ob = leadingOrder(b.title);
        if (oa !== ob) return oa - ob;
        return naturalCompare(a.title, b.title);
      })
    }));

  modules.forEach((mod) => {
    totalVisible += mod.items.length;
    const modKey = `mod:${mod.moduleName}`;
    if (!(modKey in collapsedState)) collapsedState[modKey] = true;
    const isModCollapsed = isSearching ? false : Boolean(collapsedState[modKey]);

    const section = document.createElement("section");
    section.className = "category-section";

    const heading = document.createElement("h2");
    heading.className = "category-title";

    const grid = document.createElement("div");
    grid.className = isModCollapsed ? "projects-grid collapsed" : "projects-grid";

    const modBtn = createToggleButton(
      formatDisplayLabel(mod.moduleName),
      mod.items.length,
      isModCollapsed,
      () => {
        const currentlyCollapsed = grid.classList.toggle("collapsed");
        modBtn.setAttribute("aria-expanded", String(!currentlyCollapsed));
        collapsedState[modKey] = currentlyCollapsed;
        saveCollapsed();
      }
    );

    mod.items.forEach((item) => {
      const card = document.createElement("a");
      card.className = "project-card";
      card.href = buildHref(item.path);
      card.innerHTML = `<span class="project-title">${formatDisplayLabel(item.title)}</span>`;
      grid.appendChild(card);
    });

    heading.appendChild(modBtn);
    section.appendChild(heading);
    section.appendChild(grid);
    sectionsContainer.appendChild(section);
  });

  noResults.classList.toggle("hidden", totalVisible > 0);
}

searchInput.addEventListener("input", render);

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    tabButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeFilter = btn.dataset.filter;
    render();
  });
});

function updateThemeButton() {
  const isDark = document.body.classList.contains("dark-mode");
  themeToggle.textContent = isDark ? "☀️ Modo Claro" : "🌙 Modo Escuro";
}

const savedTheme = localStorage.getItem("fcc-theme");
if (savedTheme === "light") {
  document.body.classList.remove("dark-mode");
} else {
  document.body.classList.add("dark-mode");
  if (!savedTheme) localStorage.setItem("fcc-theme", "dark");
}

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
  localStorage.setItem("fcc-theme", document.body.classList.contains("dark-mode") ? "dark" : "light");
  updateThemeButton();
});

updateThemeButton();
render();
