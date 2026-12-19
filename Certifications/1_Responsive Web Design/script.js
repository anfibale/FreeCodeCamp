(() => {
  const rawProjects =
    (Array.isArray(window.CERT_1_PROJECTS_DATA) && window.CERT_1_PROJECTS_DATA) ||
    (Array.isArray(window.FCC_RWD_PROJECTS) && window.FCC_RWD_PROJECTS) ||
    (Array.isArray(window.PROJECTS_DATA) && window.PROJECTS_DATA) ||
    (Array.isArray(window.FCC_PROJECTS) && window.FCC_PROJECTS) ||
    [];

  const sectionsContainer = document.getElementById("sections-container");
  const searchInput = document.getElementById("search-input");
  const noResults = document.getElementById("no-results");
  const themeToggle = document.getElementById("theme-toggle");

  if (!sectionsContainer) return;

  const CSS_ORDER_MAP = new Map([
    ["basic css", 1],
    ["absolute and relative units", 2],
    ["pseudo classes and elements", 3],
    ["colors", 4],
    ["styling forms", 5],
    ["the box model", 6],
    ["flexbox", 7],
    ["bonus project - build a page of playing cards", 8],
    ["typography", 9],
    ["accessibility", 10],
    ["positioning", 11],
    ["attribute selectors", 12],
    ["bonus project - build a book inventory app", 13],
    ["responsive design", 14],
    ["bonus project - build a technical documentation page", 15],
    ["variables", 16],
    ["grid", 17],
    ["bonus project - build a product landing page", 18],
    ["animations", 19]
  ]);

  const tracks = [
    { id: "html", key: "track:html", title: "HTML", trackFolder: "1_HTML" },
    { id: "css", key: "track:css", title: "CSS", trackFolder: "2_CSS" }
  ];

  const tabButtons = Array.from(document.querySelectorAll(".tab-btn"));
  let activeFilter = "all";

  const COLLAPSED_STORAGE_KEY = "fcc-rwd-collapsed-v7";
  let collapsedState = {};
  try {
    collapsedState = JSON.parse(localStorage.getItem(COLLAPSED_STORAGE_KEY) || "{}");
  } catch {
    collapsedState = {};
  }

  const saveCollapsedState = () => {
    try {
      localStorage.setItem(COLLAPSED_STORAGE_KEY, JSON.stringify(collapsedState));
    } catch {}
  };

  const formatDisplayLabel = (label) => String(label || "").replace(/^\d+[_.-]?\s*/, "");
  const leadingOrder = (text) => {
    const m = String(text || "").match(/^\s*(\d+)/);
    return m ? Number(m[1]) : Number.POSITIVE_INFINITY;
  };
  const normalizeName = (text) => formatDisplayLabel(text).toLowerCase().replace(/\s+/g, " ").trim();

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
    const text = `${item.module || ""} ${item.title || ""} ${item.folder || ""} ${item.path || ""}`.toLowerCase();
    if (text.includes("workshop")) return "workshop";
    return "lab";
  };

  const matchesFilter = (item, filter) => {
    if (!filter || filter === "all") return true;
    return getProjectKind(item) === filter;
  };

  const resolveSectionInfo = (trackId, item) => {
    const rel = String(item.path || item.folder || "").replace(/^\/+|\/+$/g, "");
    const parts = rel.split("/").filter(Boolean);
    const secondSegment = parts[1] || "";
    const segOrder = leadingOrder(secondSegment);
    const rawModule = String(item.module || "").trim();

    if (trackId === "css" && Number.isFinite(segOrder) && secondSegment) {
      const cleanSeg = formatDisplayLabel(secondSegment);
      const mapped = CSS_ORDER_MAP.get(normalizeName(cleanSeg));
      return {
        key: `sec:css:${segOrder}:${normalizeName(cleanSeg)}`,
        title: cleanSeg,
        order: mapped ?? segOrder
      };
    }

    const modName = rawModule || "Projetos";
    return {
      key: `sec:${trackId}:${normalizeName(modName)}`,
      title: modName,
      order: typeof item.moduleOrder === "number" ? item.moduleOrder : segOrder
    };
  };

  const createCollapsibleSection = ({ key, title, count, defaultCollapsed, levelClass, bodyClass, buildContent }) => {
    if (!(key in collapsedState)) collapsedState[key] = defaultCollapsed;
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
    body.hidden = isCollapsed;

    toggleBtn.addEventListener("click", () => {
      const currentlyCollapsed = body.classList.toggle("collapsed");
      body.hidden = currentlyCollapsed;
      toggleBtn.setAttribute("aria-expanded", String(!currentlyCollapsed));
      collapsedState[key] = currentlyCollapsed;
      saveCollapsedState();
      if (!currentlyCollapsed && body.childElementCount === 0 && typeof buildContent === "function") {
        buildContent(body);
      }
    });

    if (!isCollapsed && typeof buildContent === "function") buildContent(body);

    heading.appendChild(toggleBtn);
    section.append(heading, body);
    return section;
  };

  const render = () => {
    const query = (searchInput?.value || "").toLowerCase().trim();
    const shouldExpandModules = query.length > 0 || activeFilter !== "all";
    sectionsContainer.innerHTML = "";
    let totalVisible = 0;

    tracks.forEach((track) => {
      const trackItems = rawProjects.filter((p) => p.track === track.trackFolder);
      const filteredItems = trackItems.filter((item) => {
        if (!matchesFilter(item, activeFilter)) return false;
        if (!query) return true;
        const hay = `${item.title || ""} ${item.module || ""} ${item.folder || ""} ${item.path || ""}`.toLowerCase();
        return hay.includes(query);
      });

      if (!filteredItems.length) return;
      totalVisible += filteredItems.length;

      const sectionMap = new Map();
      filteredItems.forEach((item) => {
        const info = resolveSectionInfo(track.id, item);
        if (!sectionMap.has(info.key)) {
          sectionMap.set(info.key, { ...info, items: [] });
        }
        sectionMap.get(info.key).items.push(item);
      });

      const modules = Array.from(sectionMap.values())
        .map((sec) => ({
          ...sec,
          items: sec.items.slice().sort((a, b) => {
            const oa = leadingOrder((a.path || a.folder || "").split("/").pop() || a.title);
            const ob = leadingOrder((b.path || b.folder || "").split("/").pop() || b.title);
            return oa !== ob ? oa - ob : String(a.title || "").localeCompare(String(b.title || ""), "en", { numeric: true });
          })
        }))
        .sort((a, b) => (a.order !== b.order ? a.order - b.order : a.title.localeCompare(b.title, "en", { numeric: true })));

      const trackSection = createCollapsibleSection({
        key: track.key,
        title: track.title,
        count: filteredItems.length,
        defaultCollapsed: false,
        levelClass: "track-section",
        bodyClass: "modules-list",
        buildContent: (trackBody) => {
          modules.forEach((mod) => {
            const modSection = createCollapsibleSection({
              key: `mod:${track.id}:${mod.key}`,
              title: mod.title,
              count: mod.items.length,
              defaultCollapsed: !shouldExpandModules,
              levelClass: "module-section",
              bodyClass: "projects-grid",
              buildContent: (modBody) => {
                mod.items.forEach((item) => {
                  const kind = getProjectKind(item);
                  const badgeLabel = kind === "workshop" ? "Workshop" : "Lab";
                  const card = document.createElement("a");
                  card.className = "project-card";
                  card.href = encodePath(item.path || item.folder || "");
                  card.innerHTML = `<span class="project-title">${formatDisplayLabel(item.title)}</span><span class="project-badge project-badge--${kind}">${badgeLabel}</span>`;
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

    if (noResults) noResults.classList.toggle("hidden", totalVisible > 0);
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
