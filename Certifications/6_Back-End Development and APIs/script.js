(() => {
  const rawProjects =
    (Array.isArray(window.PROJECTS_DATA) && window.PROJECTS_DATA) ||
    (Array.isArray(window.JS_PROJECTS_DATA) && window.JS_PROJECTS_DATA) ||
    [];

  const sectionsContainer = document.getElementById("sections-container");
  const searchInput = document.getElementById("search-input");
  const noResults = document.getElementById("no-results");
  const themeToggle = document.getElementById("theme-toggle");
  if (!sectionsContainer) return;

  const tabButtons = Array.from(document.querySelectorAll(".tab-btn"));
  let activeFilter = "all";

  const STORAGE_KEY = `fcc-cert-collapsed:${location.pathname}`;
  let collapsedState = {};
  try {
    collapsedState = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    collapsedState = {};
  }

  const saveCollapsed = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(collapsedState));
    } catch {}
  };

  const formatLabel = (text) => String(text || "").replace(/^\d+[_.-]?\s*/, "");
  const leadingOrder = (text) => {
    const m = String(text || "").match(/^\s*(\d+)/);
    return m ? Number(m[1]) : Number.POSITIVE_INFINITY;
  };

  const getKind = (item) => {
    if (item && (item.kind === "workshop" || item.kind === "lab")) return item.kind;
    const hay = `${item.title || ""} ${item.folder || ""} ${item.path || ""}`.toLowerCase();
    return hay.includes("workshop") ? "workshop" : "lab";
  };

  const encodePath = (relPath) => {
    const clean = String(relPath || "").replace(/^\/+|\/+$/g, "");
    if (!clean) return "#";
    return `${clean}/index.html`
      .split("/")
      .map((seg) => encodeURIComponent(seg))
      .join("/");
  };

  const createSection = ({ key, title, count, defaultCollapsed, levelClass, bodyClass, buildContent }) => {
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
      <span>${formatLabel(title)}</span>
      <span class="count-badge">${count}</span>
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
    const q = (searchInput?.value || "").toLowerCase().trim();
    const shouldExpand = q.length > 0 || activeFilter !== "all";

    const filtered = rawProjects.filter((item) => {
      const kind = getKind(item);
      if (activeFilter !== "all" && kind !== activeFilter) return false;
      if (!q) return true;
      const hay = `${item.title || ""} ${item.module || ""} ${item.folder || ""} ${item.path || ""}`.toLowerCase();
      return hay.includes(q);
    });

    sectionsContainer.innerHTML = "";
    if (!filtered.length) {
      noResults?.classList.remove("hidden");
      return;
    }
    noResults?.classList.add("hidden");

    const groups = new Map();
    for (const item of filtered) {
      const mod = item.module || "Projetos";
      if (!groups.has(mod)) {
        groups.set(mod, {
          title: mod,
          order: typeof item.moduleOrder === "number" ? item.moduleOrder : leadingOrder(mod),
          items: []
        });
      }
      groups.get(mod).items.push(item);
    }

    const modules = Array.from(groups.values()).sort((a, b) =>
      a.order !== b.order ? a.order - b.order : a.title.localeCompare(b.title, "en", { numeric: true })
    );

    for (const mod of modules) {
      const sorted = mod.items.slice().sort((a, b) => {
        const oa = a.order ?? leadingOrder(a.folder || a.title);
        const ob = b.order ?? leadingOrder(b.folder || b.title);
        return oa !== ob ? oa - ob : String(a.title || "").localeCompare(String(b.title || ""), "en", { numeric: true });
      });

      const sec = createSection({
        key: `mod:${mod.title}`,
        title: mod.title,
        count: sorted.length,
        defaultCollapsed: !shouldExpand,
        levelClass: "module-section",
        bodyClass: "projects-grid",
        buildContent: (body) => {
          for (const item of sorted) {
            const kind = getKind(item);
            const label = kind === "workshop" ? "Workshop" : "Lab";
            const a = document.createElement("a");
            a.className = "project-card";
            a.href = encodePath(item.path || item.folder || "");
            a.innerHTML = `<span class="project-title">${formatLabel(item.title)}</span><span class="project-badge project-badge--${kind}">${label}</span>`;
            body.appendChild(a);
          }
        }
      });
      sectionsContainer.appendChild(sec);
    }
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

  const updateTheme = () => {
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
    updateTheme();
  });

  updateTheme();
  render();
})();
