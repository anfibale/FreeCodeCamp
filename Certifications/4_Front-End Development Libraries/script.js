const sectionsContainer = document.getElementById("sections-container");
const searchInput = document.getElementById("search-input");
const noResults = document.getElementById("no-results");
const themeToggle = document.getElementById("theme-toggle");
const tabButtons = document.querySelectorAll(".tab-btn");

const rawProjects = Array.isArray(window.FCC_RWD_PROJECTS) ? window.FCC_RWD_PROJECTS : [];
let activeFilter = "all";

const COLLAPSED_STORAGE_KEY = "fcc-rwd-nested-collapsed-v3";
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

function moduleOrderKey(moduleName, items) {
  const modNum = leadingOrder(moduleName);
  if (Number.isFinite(modNum)) return [0, modNum, moduleName];
  const firstTitle = (items && items[0] && items[0].title) || "";
  const itemNum = leadingOrder(firstTitle);
  if (Number.isFinite(itemNum)) return [0, itemNum, firstTitle];
  return [1, Number.POSITIVE_INFINITY, moduleName];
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

function isCertificationProject(project) {
  const hay = `${project.title || ""} ${project.module || ""} ${project.path || ""}`.toLowerCase();
  return (
    hay.includes("certification") ||
    /\b(survey form|tribute page|technical documentation|product landing|personal portfolio)\b/.test(hay)
  );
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

  const tracks = [
    {
      id: "html",
      key: "1_HTML",
      title: "HTML",
      items: rawProjects.filter((p) => p.track === "1_HTML")
    },
    {
      id: "css",
      key: "2_CSS",
      title: "CSS",
      items: rawProjects.filter((p) => p.track === "2_CSS")
    }
  ];

  tracks.forEach((track) => {
    if (activeFilter === "html" && track.id !== "html") return;
    if (activeFilter === "css" && track.id !== "css") return;

    const trackItems = track.items.filter((p) => {
      if (activeFilter === "cert" && !isCertificationProject(p)) return false;
      if (!query) return true;
      return (
        p.title.toLowerCase().includes(query) ||
        (p.module || "").toLowerCase().includes(query) ||
        p.path.toLowerCase().includes(query)
      );
    });

    if (trackItems.length === 0) return;
    totalVisible += trackItems.length;

    const trackKey = `track:${track.key}`;
    if (!(trackKey in collapsedState)) collapsedState[trackKey] = true;
    const isTrackCollapsed = isSearching || activeFilter === "cert" ? false : Boolean(collapsedState[trackKey]);

    const section = document.createElement("section");
    section.className = "category-section";

    const heading = document.createElement("h2");
    heading.className = "category-title";

    const trackBtn = createToggleButton(track.title, trackItems.length, isTrackCollapsed, () => {
      collapsedState[trackKey] = !collapsedState[trackKey];
      saveCollapsed();
      render();
    });

    heading.appendChild(trackBtn);
    section.appendChild(heading);

    const moduleMap = new Map();
    for (const item of trackItems) {
      const modName = item.module || "Projetos";
      if (!moduleMap.has(modName)) moduleMap.set(modName, []);
      moduleMap.get(modName).push(item);
    }

    const modules = Array.from(moduleMap.entries())
      .flatMap(([moduleName, items]) => {
        if (moduleName === "Certification Projects") {
          return items.map((item) => ({ moduleName: item.title, items: [item], isCert: true }));
        }
        return [{ moduleName, items, isCert: false }];
      })
      .sort((a, b) => {
        const ka = moduleOrderKey(a.moduleName, a.items);
        const kb = moduleOrderKey(b.moduleName, b.items);
        if (ka[0] !== kb[0]) return ka[0] - kb[0];
        if (ka[1] !== kb[1]) return ka[1] - kb[1];
        return naturalCompare(ka[2], kb[2]);
      })
      .map((mod) => ({
        ...mod,
        items: mod.items.slice().sort((a, b) => naturalCompare(a.title, b.title))
      }));

    const submodulesWrap = document.createElement("div");
    submodulesWrap.className = isTrackCollapsed
      ? "submodules-container collapsed"
      : "submodules-container";
    if (isTrackCollapsed) submodulesWrap.style.display = "none";

    modules.forEach((mod) => {
      const modKey = `mod:${track.key}/${mod.moduleName}`;
      if (!(modKey in collapsedState)) collapsedState[modKey] = true;
      const isModCollapsed = isSearching || activeFilter === "cert" ? false : Boolean(collapsedState[modKey]);

      const subSection = document.createElement("div");
      subSection.className = "submodule-section";

      const subHeading = document.createElement("h3");
      subHeading.className = "submodule-title";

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

      subHeading.appendChild(modBtn);
      subSection.appendChild(subHeading);
      subSection.appendChild(grid);
      submodulesWrap.appendChild(subSection);
    });

    section.appendChild(submodulesWrap);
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
