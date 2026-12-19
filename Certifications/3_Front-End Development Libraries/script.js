(() => {
  const rawProjects =
    (Array.isArray(window.PROJECTS_DATA) && window.PROJECTS_DATA) ||
    (Array.isArray(window.JS_PROJECTS_DATA) && window.JS_PROJECTS_DATA) ||
    (Array.isArray(window.CERT_PROJECTS_DATA) && window.CERT_PROJECTS_DATA) ||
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

  const buildSectionStatsHtml = (wipCount = 0, doneCount = 0) => {
    const parts = [];
    if (wipCount > 0) parts.push(`<span class="stat-badge stat-badge--wip">${wipCount} em desenvolvimento</span>`);
    if (doneCount > 0) parts.push(`<span class="stat-badge stat-badge--done">${doneCount} concluídos</span>`);
    return parts.length ? `<span class="section-stats">${parts.join("")}</span>` : "";
  };
  const formatDisplayLabel = (text) =>
    String(text || "").replace(/^\d+[_.-]?\s*/, "").replace(/\s*\([^)]*\)\s*$/i, "").trim();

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
    return `${clean}/index.html`.split("/").map(encodeURIComponent).join("/");
  };

  const makeSection = (title, count, wipCount = 0, doneCount = 0, levelClass, bodyClass, buildBody) => {
    const sec = document.createElement("section");
    sec.className = `category-section ${levelClass}`;

    const h2 = document.createElement("h2");
    h2.className = "category-title";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "collapse-btn";
    btn.setAttribute("aria-expanded", "false");
    btn.innerHTML = `<span class="collapse-arrow">▾</span><span>${formatDisplayLabel(title)}</span><span class="count-badge">${count}</span>${buildSectionStatsHtml(wipCount, doneCount)}`;

    const body = document.createElement("div");
    body.className = bodyClass;
        body.classList.add("collapsed");
        body.hidden = true;
    buildBody(body);

    btn.addEventListener("click", () => {
      const closed = body.classList.toggle("collapsed");
      body.hidden = closed;
      btn.setAttribute("aria-expanded", String(!closed));
    });

    h2.appendChild(btn);
    sec.append(h2, body);
    return sec;
  };

  const render = () => {
    if (typeof updateFilterCounts === "function") updateFilterCounts();
    const q = (searchInput?.value || "").toLowerCase().trim();
    const items = rawProjects.filter((item) => {
      if (activeFilter === "done" && item.wip) return false;
      if (activeFilter === "wip" && !item.wip) return false;
      if (activeFilter !== "all" && activeFilter !== "done" && activeFilter !== "wip" && getKind(item) !== activeFilter) return false;
      if (!q) return true;
      return `${item.title || ""} ${item.module || ""} ${item.track || ""} ${item.folder || ""}`.toLowerCase().includes(q);
    });

    sectionsContainer.innerHTML = "";
    if (!items.length) {
      noResults?.classList.remove("hidden");
      return;
    }
    noResults?.classList.add("hidden");

    const groups = new Map();
    for (const item of items) {
      const mod = item.module || "Projetos";
      if (!groups.has(mod)) {
        groups.set(mod, { title: mod, order: item.moduleOrder ?? leadingOrder(mod), list: [] });
      }
      groups.get(mod).list.push(item);
    }

    const mods = Array.from(groups.values()).sort((a, b) =>
      a.order !== b.order ? a.order - b.order : a.title.localeCompare(b.title, "en", { numeric: true })
    );

    for (const mod of mods) {
      const sec = makeSection(mod.title, mod.list.length, mod.list.filter((i) => Boolean(i.wip)).length, mod.list.filter((i) => !i.wip).length, "module-section", "projects-grid", (body) => {
        const sorted = mod.list.slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        for (const item of sorted) {
          const kind = getKind(item);
          const label = kind === "workshop" ? "Workshop" : "Lab";
          const a = document.createElement("a");
          a.className = "project-card";
          a.href = encodePath(item.path || item.folder || "");
          a.innerHTML = `<span class="project-title">${formatDisplayLabel(item.title)}</span><span class="project-badges"><span class="project-badge project-badge--${kind}">${label}</span>${item.wip ? `<span class="project-badge project-badge--wip">Em desenvolvimento</span>` : `<span class="project-badge project-badge--done">Concluído</span>`}</span>`;
          body.appendChild(a);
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

  const syncThemeLabel = () => {
    if (!themeToggle) return;
    themeToggle.textContent = document.body.classList.contains("dark-mode") ? "☀️ Modo Claro" : "🌙 Modo Escuro";
  };
  themeToggle?.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    syncThemeLabel();
  });

  syncThemeLabel();
  render();
})();
