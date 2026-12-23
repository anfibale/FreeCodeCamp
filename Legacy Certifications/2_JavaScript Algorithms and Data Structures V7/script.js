// ==========================================================================
// Dashboard legada — adaptação compatível com `projects-data.js` e `Global_theme.css`
// ==========================================================================

// Chave de persistência no localStorage para o tema.
const STORAGE = {
  theme: "fcc-theme"
};

// Referências principais do DOM.
const sectionsContainer = document.getElementById("sections-container");
const noResults = document.getElementById("no-results");
const themeToggle = document.getElementById("theme-toggle");

// Lê a fonte de dados disponível (prioriza `LEGACY_PROJECTS` e `PROJECTS_DATA` das páginas legadas,
// mantendo compatibilidade com `CERT_PROJECTS_DATA`).
const getRawProjects = () => {
  const candidates = [
    window.LEGACY_PROJECTS,
    window.FCC_LEGACY_PROJECTS,
    window.PROJECTS_DATA,
    window.CERT_PROJECTS_DATA,
    window.ALL_PROJECTS_DATA
  ];
  for (const src of candidates) {
    if (Array.isArray(src)) return src;
  }
  return [];
};

// Helpers seguros de localStorage.
const storage = {
  getRaw(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setRaw(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {}
  }
};

// Normaliza barras e limpa prefixos numéricos tipo "1_", "12 - " e sufixos entre parênteses.
const normalizePath = (value) =>
  String(value || "").replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");

const formatDisplayLabel = (text) =>
  String(text || "")
    .replace(/^\d+[_.-]?\s*/, "")
    .replace(/\s*\([^)]*\)\s*$/i, "")
    .trim();

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// Descobre dinamicamente o nome da pasta atual da certificação.
const getCurrentFolderName = () => {
  try {
    const pathname = decodeURIComponent(window.location.pathname || "");
    const parts = normalizePath(pathname).split("/").filter(Boolean);
    const last = parts.at(-1) || "";
    const folder = /\.html?$/i.test(last) ? parts.at(-2) || "" : last;
    if (folder) return folder;
  } catch {}

  const titleText = (document.title || "").trim();
  if (titleText) return titleText;

  return document.body?.dataset?.certKey || "Certificação";
};

const currentFolderName = getCurrentFolderName();

// Remove projetos duplicados mantendo a primeira ocorrência.
const deduplicateProjects = (items) => {
  const seen = new Set();
  const unique = [];

  for (const item of items) {
    if (!item || typeof item !== "object") continue;
    const key = [
      normalizePath(item.path || item.folder).toLowerCase(),
      formatDisplayLabel(item.title || "").toLowerCase()
    ].join("::");
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(item);
  }

  return unique;
};

const leadingOrder = (text) => {
  const m = String(text || "").match(/^\s*(\d+)/);
  return m ? Number(m[1]) : Number.POSITIVE_INFINITY;
};

const encodePath = (relPath) => {
  const clean = normalizePath(relPath);
  if (!clean) return "index.html";
  const target = clean.endsWith("/index.html") || clean === "index.html" ? clean : `${clean}/index.html`;
  return target.split("/").filter(Boolean).map(encodeURIComponent).join("/");
};

if (sectionsContainer) {
  const rawProjects = deduplicateProjects(getRawProjects());
  const tabsContainer = document.querySelector(".filter-tabs");
  const tabButtons = Array.from(document.querySelectorAll(".tab-btn"));
  const tabLabels = new Map();

  tabButtons.forEach((btn) => {
    const label = (btn.dataset.label || btn.textContent || "").trim();
    btn.dataset.label = label;
    tabLabels.set(btn, label);
  });

  // Atualiza contadores por estado mantendo o rótulo original de cada tab.
  const updateFilterCounts = () => {
    const counts = { all: rawProjects.length, done: 0, wip: 0 };
    for (const item of rawProjects) {
      if (item?.wip) counts.wip += 1;
      else counts.done += 1;
    }

    tabButtons.forEach((btn) => {
      const filter = btn.dataset.filter || "all";
      const label = tabLabels.get(btn) || btn.textContent.trim();
      const total = counts[filter] ?? 0;

      const labelEl = btn.querySelector(".tab-label");
      const countEl = btn.querySelector(".tab-count");
      if (!labelEl || !countEl) {
        btn.innerHTML = `<span class="tab-label">${escapeHtml(label)}</span><span class="tab-count">${total}</span>`;
      } else {
        labelEl.textContent = label;
        countEl.textContent = String(total);
      }
    });
  };

  let activeFilter = "all";

  // Cria secções sempre abertas, sem comportamento de colapso nem atributo `hidden`.
  const makeSection = (title, count, doneCount = 0, levelClass, bodyClass, buildBody) => {
    const isComplete = count > 0 && doneCount === count;

    const sec = document.createElement("section");
    sec.className = [
      "category-section",
      levelClass,
      isComplete && "is-complete",
      isComplete && "category-section--complete",
      isComplete && "all-complete"
    ].filter(Boolean).join(" ");

    const h2 = document.createElement("h2");
    h2.className = "category-title";

    const headerLabel = document.createElement("div");
    headerLabel.className = "collapse-btn section-heading-static";
    headerLabel.innerHTML = `<span>${escapeHtml(formatDisplayLabel(title))}</span><span class="count-badge">${count}</span>`;

    const body = document.createElement("div");
    body.className = bodyClass;
    buildBody(body);

    h2.appendChild(headerLabel);
    sec.append(h2, body);
    return sec;
  };

  const render = () => {
    updateFilterCounts();

    const items = rawProjects.filter((item) => {
      if (activeFilter === "done" && item?.wip) return false;
      if (activeFilter === "wip" && !item?.wip) return false;
      return true;
    });

    sectionsContainer.innerHTML = "";
    if (!items.length) {
      noResults?.classList.remove("hidden");
      return;
    }
    noResults?.classList.add("hidden");

    // Agrupa por `module` se existir; caso contrário, usa o nome dinâmico da pasta atual.
    const groups = new Map();
    for (const item of items) {
      const mod = item?.module || currentFolderName;
      if (!groups.has(mod)) {
        groups.set(mod, {
          title: mod,
          order: item?.moduleOrder ?? leadingOrder(mod),
          list: []
        });
      }
      groups.get(mod).list.push(item);
    }

    const mods = Array.from(groups.values()).sort((a, b) =>
      a.order !== b.order
        ? a.order - b.order
        : a.title.localeCompare(b.title, undefined, { numeric: true, sensitivity: "base" })
    );

    for (const mod of mods) {
      const sec = makeSection(
        mod.title,
        mod.list.length,
        mod.list.filter((i) => !i?.wip).length,
        "module-section",
        "projects-grid",
        (body) => {
          const sorted = mod.list.slice().sort((a, b) => {
            const orderA = a?.order ?? leadingOrder(a?.folder || a?.path || a?.title);
            const orderB = b?.order ?? leadingOrder(b?.folder || b?.path || b?.title);
            if (orderA !== orderB) return orderA - orderB;
            return String(a?.title || "").localeCompare(String(b?.title || ""), undefined, {
              numeric: true,
              sensitivity: "base"
            });
          });

          for (const item of sorted) {
            const isDone = !item?.wip;

            const a = document.createElement("a");
            a.className = isDone
              ? "project-card project-card--with-metrics project-card--done project-card--complete"
              : "project-card project-card--with-metrics project-card--wip";
            a.href = encodePath(item?.path || item?.folder || "");
            a.dataset.wip = String(!isDone);
            a.innerHTML = `<span class="project-title">${escapeHtml(
              formatDisplayLabel(item?.title || item?.folder || item?.path || "")
            )}</span><span class="project-badge ${
              isDone ? "project-badge--done" : "project-badge--wip"
            }">${isDone ? "Concluído" : "Em desenvolvimento"}</span>`;
            body.appendChild(a);
          }
        }
      );
      sectionsContainer.appendChild(sec);
    }
  };

  tabsContainer?.addEventListener("click", (event) => {
    const btn = event.target.closest(".tab-btn");
    if (!btn) return;
    tabButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeFilter = btn.dataset.filter || "all";
    render();
  });

  // Sincronização do tema com persistência e respeito pelo sistema.
  const systemThemeQuery = window.matchMedia("(prefers-color-scheme: dark)");

  const getEffectiveTheme = () => {
    const saved = storage.getRaw(STORAGE.theme);
    if (saved === "dark" || saved === "light") return saved;
    return systemThemeQuery.matches ? "dark" : "light";
  };

  const syncTheme = () => {
    const isDark = getEffectiveTheme() === "dark";
    document.body.classList.toggle("dark-mode", isDark);
    if (themeToggle) {
      themeToggle.textContent = isDark ? "☀️ Modo Claro" : "🌙 Modo Escuro";
    }
  };

  themeToggle?.addEventListener("click", () => {
    const nextTheme = document.body.classList.contains("dark-mode") ? "light" : "dark";
    storage.setRaw(STORAGE.theme, nextTheme);
    syncTheme();
  });

  systemThemeQuery.addEventListener("change", () => {
    const saved = storage.getRaw(STORAGE.theme);
    if (saved !== "dark" && saved !== "light") {
      syncTheme();
    }
  });

  syncTheme();
  render();
}
