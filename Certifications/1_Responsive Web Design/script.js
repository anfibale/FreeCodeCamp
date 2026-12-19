(() => {
  const rawProjects =
    (Array.isArray(window.CERT_1_PROJECTS_DATA) && window.CERT_1_PROJECTS_DATA.length ? window.CERT_1_PROJECTS_DATA : null) ||
    (Array.isArray(window.FCC_RWD_PROJECTS) && window.FCC_RWD_PROJECTS.length ? window.FCC_RWD_PROJECTS : null) ||
    (Array.isArray(window.PROJECTS_DATA) && window.PROJECTS_DATA.length ? window.PROJECTS_DATA : null) ||
    (Array.isArray(window.FCC_PROJECTS) && window.FCC_PROJECTS.length ? window.FCC_PROJECTS : null) ||
    [];

  const sectionsContainer = document.getElementById("sections-container");
  const searchInput = document.getElementById("search-input");
  const noResults = document.getElementById("no-results");
  const themeToggle = document.getElementById("theme-toggle");
  if (!sectionsContainer) return;

  const tabButtons = Array.from(document.querySelectorAll(".tab-btn"));
  const tabLabels = new Map();
  tabButtons.forEach((btn) => {
    const label = (btn.dataset.label || btn.textContent || "").trim();
    btn.dataset.label = label;
    tabLabels.set(btn, label);
  });
  const getKindSafe = (item) => {
    if (item && (item.kind === "workshop" || item.kind === "lab")) return item.kind;
    const hay = `${item.title || ""} ${item.folder || ""} ${item.path || ""}`.toLowerCase();
    return hay.includes("workshop") ? "workshop" : "lab";
  };
  const updateFilterCounts = () => {
    const q = (searchInput?.value || "").toLowerCase().trim();
    const baseList = rawProjects.filter((item) => {
      if (!q) return true;
      const hay = `${item.title || ""} ${item.module || ""} ${item.track || ""} ${item.folder || ""} ${item.path || ""}`.toLowerCase();
      return hay.includes(q);
    });
    const counts = { all: baseList.length, workshop: 0, lab: 0, done: 0, wip: 0 };
    for (const item of baseList) {
      const k = getKindSafe(item);
      if (k === "workshop") counts.workshop += 1; else counts.lab += 1;
      if (item.wip) counts.wip += 1; else counts.done += 1;
    }
    tabButtons.forEach((btn) => {
      const filter = btn.dataset.filter || "all";
      const label = tabLabels.get(btn) || btn.textContent.trim();
      const total = counts[filter] ?? 0;
      btn.innerHTML = `<span>${label}</span><span class="tab-count">${total}</span>`;
    });
  };
  let activeFilter = "all";

  const STORAGE_KEY = "fcc-rwd-collapsed-v9";
  let collapsedState = {};
  try {
    collapsedState = {};
  } catch {
    collapsedState = {};
  }

  const saveCollapsed = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(collapsedState));
    } catch {}
  };

  const buildSectionStatsHtml = (wipCount = 0, doneCount = 0) => {
    const parts = [];
    if (wipCount > 0) parts.push(`<span class="stat-badge stat-badge--wip">${wipCount} em desenvolvimento</span>`);
    if (doneCount > 0) parts.push(`<span class="stat-badge stat-badge--done">${doneCount} concluídos</span>`);
    return parts.length ? `<span class="section-stats">${parts.join("")}</span>` : "";
  };
  const formatDisplayLabel = (label) =>
    String(label || "")
      .replace(/^\d+[_.-]?\s*/, "")
      .replace(/\s*\([^)]*\)\s*$/i, "")
      .trim();

  const leadingOrder = (text) => {
    const m = String(text || "").match(/^\s*(\d+)/);
    return m ? Number(m[1]) : Number.POSITIVE_INFINITY;
  };

  const normalizeName = (text) =>
    formatDisplayLabel(text).toLowerCase().replace(/\s+/g, " ").trim();

  const encodePath = (relPath) => {
    const clean = String(relPath || "").replace(/^\/+|\/+$/g, "");
    if (!clean) return "#";
    return `${clean}/index.html`
      .split("/")
      .map((seg) => encodeURIComponent(seg))
      .join("/");
  };

  const getProjectKind = (item) => {
    if (item && (item.kind === "workshop" || item.kind === "lab")) return item.kind;
    const hay = `${item.module || ""} ${item.title || ""} ${item.folder || ""} ${item.path || ""}`.toLowerCase();
    return hay.includes("workshop") ? "workshop" : "lab";
  };

  const tracks = [
    { id: "html", key: "track:html", title: "HTML", trackFolder: "1_HTML" },
    { id: "css", key: "track:css", title: "CSS", trackFolder: "2_CSS" }
  ];

  const createCollapsibleSection = ({ key, title, count, wipCount = 0, doneCount = 0, defaultCollapsed, levelClass, bodyClass, buildContent }) => {
    if (!(key in collapsedState)) collapsedState[key] = defaultCollapsed;
    const isCollapsed = Boolean(collapsedState[key]);

    const section = document.createElement("section");
    section.className = `category-section ${levelClass}`;

    const heading = document.createElement("h2");
    heading.className = "category-title";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "collapse-btn";
    btn.setAttribute("aria-expanded", String(!isCollapsed));
    btn.innerHTML = `
      <span class="collapse-arrow" aria-hidden="true">▾</span>
      <span>${formatDisplayLabel(title)}</span>
      <span class="count-badge">${count}</span>${buildSectionStatsHtml(wipCount, doneCount)}
    `;

    const body = document.createElement("div");
    body.className = isCollapsed ? `${bodyClass} collapsed` : bodyClass;
    body.hidden = isCollapsed;

    btn.addEventListener("click", () => {
      const nowCollapsed = body.classList.toggle("collapsed");
      body.hidden = nowCollapsed;
      btn.setAttribute("aria-expanded", String(!nowCollapsed));
      collapsedState[key] = nowCollapsed;
      saveCollapsed();
      if (!nowCollapsed && body.childElementCount === 0 && typeof buildContent === "function") {
        buildContent(body);
      }
    });

    if (!isCollapsed && typeof buildContent === "function") buildContent(body);

    heading.appendChild(btn);
    section.append(heading, body);
    return section;
  };

  const render = () => {
    if (typeof updateFilterCounts === "function") updateFilterCounts();
    const q = (searchInput?.value || "").toLowerCase().trim();
    const shouldExpand = Boolean(q || activeFilter !== "all");
    sectionsContainer.innerHTML = "";
    let totalVisible = 0;

    tracks.forEach((track) => {
      const items = rawProjects.filter((item) => {
        if (item.track && item.track !== track.trackFolder) return false;
        if (!item.track && !String(item.path || item.folder || "").startsWith(track.trackFolder + "/")) return false;
        if (activeFilter === "done" && item.wip) return false;
        if (activeFilter === "wip" && !item.wip) return false;
        if (activeFilter !== "all" && activeFilter !== "done" && activeFilter !== "wip" && getProjectKind(item) !== activeFilter) return false;
        if (!q) return true;
        return `${item.title || ""} ${item.module || ""} ${item.folder || ""} ${item.path || ""}`.toLowerCase().includes(q);
      });

      if (!items.length) return;
      totalVisible += items.length;

      const modMap = new Map();
      items.forEach((item) => {
        const rel = String(item.path || item.folder || "").replace(/^\/+|\/+$/g, "");
        const parts = rel.split("/").filter(Boolean);
        const modSeg = parts[1] || item.module || "Projetos";
        const key = `${track.id}:${normalizeName(modSeg)}`;
        if (!modMap.has(key)) {
          modMap.set(key, {
            key,
            title: formatDisplayLabel(modSeg) || item.module || "Projetos",
            order: typeof item.moduleOrder === "number" ? item.moduleOrder : leadingOrder(modSeg),
            items: []
          });
        }
        modMap.get(key).items.push(item);
      });

      const modules = Array.from(modMap.values()).sort((a, b) =>
        a.order !== b.order ? a.order - b.order : a.title.localeCompare(b.title, "en", { numeric: true })
      );

      const trackSection = createCollapsibleSection({
        key: track.key,
        title: track.title,
        count: items.length,
        wipCount: items.filter((i) => Boolean(i.wip)).length,
        doneCount: items.filter((i) => !i.wip).length,
        defaultCollapsed: true,
        levelClass: "track-section",
        bodyClass: "modules-list",
        buildContent: (trackBody) => {
          modules.forEach((mod) => {
            const modSection = createCollapsibleSection({
              key: `mod:${mod.key}`,
              title: mod.title,
              count: mod.items.length,
              wipCount: mod.items.filter((i) => Boolean(i.wip)).length,
              doneCount: mod.items.filter((i) => !i.wip).length,
              defaultCollapsed: true,
              levelClass: "module-section",
              bodyClass: "projects-grid",
              buildContent: (modBody) => {
                const sorted = mod.items.slice().sort((a, b) => {
                  const oa = leadingOrder((a.path || a.folder || "").split("/").pop() || a.title);
                  const ob = leadingOrder((b.path || b.folder || "").split("/").pop() || b.title);
                  return oa !== ob ? oa - ob : String(a.title || "").localeCompare(String(b.title || ""), "en", { numeric: true });
                });
                sorted.forEach((item) => {
                  const kind = getProjectKind(item);
                  const label = kind === "workshop" ? "Workshop" : "Lab";
                  const card = document.createElement("a");
                  card.className = "project-card";
                  card.href = encodePath(item.path || item.folder || "");
                  card.innerHTML = `<span class="project-title">${formatDisplayLabel(item.title)}</span><span class="project-badges"><span class="project-badge project-badge--${kind}">${label}</span>${item.wip ? `<span class="project-badge project-badge--wip">Em desenvolvimento</span>` : `<span class="project-badge project-badge--done">Concluído</span>`}</span>`;
                  modBody.appendChild(card);
                });
              }
            });
            trackBody.appendChild(modSection);
          });
        }
      });

      sectionsContainer.appendChild(trackSection);
    });

    noResults?.classList.toggle("hidden", totalVisible > 0);
  };

  searchInput?.addEventListener("input", render);
  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.dataset.filter || "all";
      render();
    });
  });

  const updateThemeButton = () => {
    if (!themeToggle) return;
    themeToggle.textContent = document.body.classList.contains("dark-mode") ? "☀️ Modo Claro" : "🌙 Modo Escuro";
  };

  let savedTheme = null;
  try { savedTheme = localStorage.getItem("fcc-theme"); } catch {}
  if (savedTheme === "light") document.body.classList.remove("dark-mode");
  else document.body.classList.add("dark-mode");

  themeToggle?.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    try { localStorage.setItem("fcc-theme", document.body.classList.contains("dark-mode") ? "dark" : "light"); } catch {}
    updateThemeButton();
  });

  updateThemeButton();
  render();
})();

