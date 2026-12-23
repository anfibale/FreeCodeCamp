// Fonte única dos projetos: array carregado por `projects-data.js`
const rawProjects = Array.isArray(window.CERT_PROJECTS_DATA)
  ? window.CERT_PROJECTS_DATA
  : [];

// Referências principais do DOM para renderização e controlo global
const sectionsContainer = document.getElementById("sections-container");
const noResults = document.getElementById("no-results");
const themeToggle = document.getElementById("theme-toggle");

// Contentor dos botões de filtro (tabs)
const filterTabsContainer = document.querySelector(".filter-tabs");

// Mapeia os botões iniciais do HTML e guarda os respetivos rótulos base (sem contadores)
const initialTabButtons = Array.from(document.querySelectorAll(".tab-btn"));
const tabLabelsByFilter = new Map();
const tabButtonsByFilter = new Map();

initialTabButtons.forEach((btn) => {
  const filter = btn.dataset.filter || "all";
  const label = (btn.dataset.label || btn.textContent || "").trim();
  btn.dataset.label = label;
  tabLabelsByFilter.set(filter, label);
  tabButtonsByFilter.set(filter, btn);
});

// Rótulos de fallback para os filtros dinâmicos de estado (`done` e `wip`)
if (!tabLabelsByFilter.has("done")) tabLabelsByFilter.set("done", "Concluídos");
if (!tabLabelsByFilter.has("wip")) tabLabelsByFilter.set("wip", "Em desenvolvimento");

// Validação estrita de `kind` e `wip` para evitar inferências implícitas
const getStrictKind = (item) =>
  item?.kind === "workshop" || item?.kind === "lab" ? item.kind : null;

const getStrictWip = (item) =>
  typeof item?.wip === "boolean" ? item.wip : null;

// Filtro atualmente ativo
let activeFilter = "all";

// Associa o evento de clique uma única vez por botão para ativar o filtro e re-renderizar
const bindTabButton = (btn) => {
  if (!btn || btn.dataset.bound === "true") return;
  btn.dataset.bound = "true";

  btn.addEventListener("click", () => {
    const currentButtons = filterTabsContainer
      ? Array.from(filterTabsContainer.querySelectorAll(".tab-btn"))
      : Array.from(tabButtonsByFilter.values());

    currentButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeFilter = btn.dataset.filter || "all";
    render();
  });
};

// Recupera ou cria um botão de filtro de estado (`done` / `wip`) para inserção dinâmica
const ensureStatusTabButton = (filter) => {
  const existing = tabButtonsByFilter.get(filter);
  if (existing) {
    bindTabButton(existing);
    return existing;
  }

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "tab-btn";
  btn.dataset.filter = filter;
  btn.dataset.label = tabLabelsByFilter.get(filter) || filter;
  bindTabButton(btn);
  tabButtonsByFilter.set(filter, btn);
  return btn;
};

// Liga os listeners aos botões já presentes no HTML (ex.: `all`, `workshop`, `lab`)
tabButtonsByFilter.forEach((btn) => bindTabButton(btn));

// Mostra ou remove os filtros `done` e `wip` consoante exista mistura real de estados
const syncStatusTabs = (counts) => {
  const showStatusTabs = counts.done > 0 && counts.wip > 0;

  ["done", "wip"].forEach((filter) => {
    const btn = tabButtonsByFilter.get(filter);

    if (!showStatusTabs) {
      if (btn) {
        btn.hidden = true;
        btn.remove();
      }
      return;
    }

    const targetBtn = ensureStatusTabButton(filter);
    targetBtn.hidden = false;
    if (filterTabsContainer && !targetBtn.isConnected) {
      filterTabsContainer.appendChild(targetBtn);
    }
  });

  if (!showStatusTabs && (activeFilter === "done" || activeFilter === "wip")) {
    activeFilter = "all";
  }

  tabButtonsByFilter.forEach((btn, filter) => {
    btn.classList.toggle("active", filter === activeFilter);
  });
};

// Recalcula contadores, sincroniza tabs de estado e atualiza o conteúdo de cada botão
const updateFilterCounts = () => {
  const counts = {
    all: rawProjects.length,
    workshop: 0,
    lab: 0,
    done: 0,
    wip: 0
  };

  for (const item of rawProjects) {
    const kind = getStrictKind(item);
    if (kind) counts[kind] += 1;

    const wip = getStrictWip(item);
    if (wip === true) counts.wip += 1;
    else if (wip === false) counts.done += 1;
  }

  syncStatusTabs(counts);

  tabButtonsByFilter.forEach((btn, filter) => {
    if (!btn.isConnected) return;
    const label = tabLabelsByFilter.get(filter) || "";
    const total = counts[filter] ?? 0;
    btn.innerHTML = `<span>${label}</span><span class="tab-count">${total}</span>`;
  });
};

// Chave de persistência do estado de colapso das faixas e módulos
const STORAGE_KEY = "fcc-rwd-collapsed-v9";

const loadCollapsed = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
};

const collapsedState = loadCollapsed();

const saveCollapsed = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(collapsedState));
  } catch {
    // Ignora falhas de modo privado ou quota excedida
  }
};

// Constrói os badges de resumo (em desenvolvimento / concluídos) para o título da secção
const buildSectionStatsHtml = (wipCount = 0, doneCount = 0) => {
  const badges = [];
  if (wipCount > 0) {
    badges.push(`<span class="stat-badge stat-badge--wip">${wipCount} em desenvolvimento</span>`);
  }
  if (doneCount > 0) {
    badges.push(`<span class="stat-badge stat-badge--done">${doneCount} concluídos</span>`);
  }
  return badges.length ? `<span class="section-stats">${badges.join("")}</span>` : "";
};

const formatDisplayLabel = (label) =>
  String(label || "")
    .replace(/^\d+[_.-]?\s*/, "")
    .replace(/\s*\([^)]*\)\s*$/i, "")
    .trim();

const leadingOrder = (text) => {
  const match = String(text || "").match(/^\s*(\d+)/);
  return match ? Number(match[1]) : Number.POSITIVE_INFINITY;
};

const normalizeName = (text) =>
  formatDisplayLabel(text).toLowerCase().replace(/\s+/g, " ").trim();

const encodePath = (relPath) => {
  const clean = String(relPath || "").replace(/^\/+|\/+$/g, "");
  if (!clean) return "#";
  return `${clean}/index.html`
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
};

// Cria uma secção recolhível com lazy build e atualização atómica
const createCollapsibleSection = ({
  key,
  title,
  count,
  wipCount = 0,
  doneCount = 0,
  defaultCollapsed,
  levelClass,
  bodyClass,
  buildContent
}) => {
  if (!(key in collapsedState)) {
    collapsedState[key] = Boolean(defaultCollapsed);
  }
  const initialCollapsed = Boolean(collapsedState[key]);

  const section = document.createElement("section");
  section.className = `category-section ${levelClass}`;
  if (count > 0 && doneCount === count) {
    section.classList.add("all-complete");
  }

  const heading = document.createElement("h2");
  heading.className = "category-title";

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "collapse-btn";
  btn.innerHTML = `
    <span class="collapse-arrow" aria-hidden="true">▾</span>
    <span>${formatDisplayLabel(title)}</span>
    <span class="count-badge">${count}</span>${buildSectionStatsHtml(wipCount, doneCount)}
  `;

  const body = document.createElement("div");
  body.className = bodyClass;

  const applyState = (collapsed, persist = false) => {
    const isCollapsed = Boolean(collapsed);
    btn.setAttribute("aria-expanded", String(!isCollapsed));
    body.classList.toggle("collapsed", isCollapsed);
    body.hidden = isCollapsed;

    if (persist) {
      collapsedState[key] = isCollapsed;
      saveCollapsed();
    }

    if (!isCollapsed && body.childElementCount === 0 && typeof buildContent === "function") {
      buildContent(body);
    }
  };

  applyState(initialCollapsed, false);

  btn.addEventListener("click", () => {
    const currentlyExpanded = btn.getAttribute("aria-expanded") === "true";
    applyState(currentlyExpanded, true);
  });

  heading.appendChild(btn);
  section.append(heading, body);
  return section;
};

const matchesActiveFilter = (item) => {
  const wip = getStrictWip(item);
  const kind = getStrictKind(item);

  if (activeFilter === "done") return wip === false;
  if (activeFilter === "wip") return wip === true;
  if (activeFilter === "all") return true;
  return kind === activeFilter;
};

const createProjectCard = (item) => {
  const kind = getStrictKind(item);
  const wip = getStrictWip(item);
  const badges = [];

  if (kind === "workshop") {
    badges.push(`<span class="project-badge project-badge--workshop">Workshop</span>`);
  } else if (kind === "lab") {
    badges.push(`<span class="project-badge project-badge--lab">Lab</span>`);
  }

  if (wip === true) {
    badges.push(`<span class="project-badge project-badge--wip">Em desenvolvimento</span>`);
  } else if (wip === false) {
    badges.push(`<span class="project-badge project-badge--done">Concluído</span>`);
  }

  const card = document.createElement("a");
  card.className = wip === false ? "project-card project-card--complete" : "project-card";
  card.href = encodePath(item.path || item.folder || "");
  card.innerHTML = `
    <span class="project-title">${formatDisplayLabel(item.title)}</span>
    <span class="project-badges">${badges.join("")}</span>
  `;
  return card;
};

// Renderiza toda a hierarquia: faixas (`modules-list`), módulos (`projects-grid`) e cartões
const render = () => {
  if (!sectionsContainer) return;

  updateFilterCounts();
  sectionsContainer.innerHTML = "";
  let totalVisible = 0;

  const tracks = [
    { id: "html", key: "track:html", title: "HTML", trackFolder: "1_HTML" },
    { id: "css", key: "track:css", title: "CSS", trackFolder: "2_CSS" }
  ];

  tracks.forEach((track) => {
    const items = rawProjects.filter((item) => {
      const rel = String(item.path || item.folder || "");
      const inTrack = item.track
        ? item.track === track.trackFolder
        : rel.startsWith(`${track.trackFolder}/`);
      return inTrack && matchesActiveFilter(item);
    });

    if (!items.length) return;
    totalVisible += items.length;

    const modMap = new Map();
    items.forEach((item) => {
      const parts = String(item.path || item.folder || "")
        .replace(/^\/+|\/+$/g, "")
        .split("/")
        .filter(Boolean);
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
      a.order !== b.order
        ? a.order - b.order
        : a.title.localeCompare(b.title, "en", { numeric: true })
    );

    const trackWipCount = items.filter((i) => getStrictWip(i) === true).length;
    const trackDoneCount = items.filter((i) => getStrictWip(i) === false).length;

    const trackSection = createCollapsibleSection({
      key: track.key,
      title: track.title,
      count: items.length,
      wipCount: trackWipCount,
      doneCount: trackDoneCount,
      defaultCollapsed: false,
      levelClass: "track-section",
      bodyClass: "modules-list",
      buildContent: (trackBody) => {
        modules.forEach((mod) => {
          const modWipCount = mod.items.filter((i) => getStrictWip(i) === true).length;
          const modDoneCount = mod.items.filter((i) => getStrictWip(i) === false).length;

          const modSection = createCollapsibleSection({
            key: `mod:${mod.key}`,
            title: mod.title,
            count: mod.items.length,
            wipCount: modWipCount,
            doneCount: modDoneCount,
            defaultCollapsed: true,
            levelClass: "module-section",
            bodyClass: "projects-grid",
            buildContent: (modBody) => {
              const sorted = [...mod.items].sort((a, b) => {
                const segA = (a.path || a.folder || "").split("/").pop() || a.title;
                const segB = (b.path || b.folder || "").split("/").pop() || b.title;
                const orderDiff = leadingOrder(segA) - leadingOrder(segB);
                return orderDiff !== 0
                  ? orderDiff
                  : String(a.title || "").localeCompare(String(b.title || ""), "en", { numeric: true });
              });

              sorted.forEach((item) => modBody.appendChild(createProjectCard(item)));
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

// Atualiza o texto do botão de tema de acordo com o modo atual
const updateThemeButton = () => {
  if (!themeToggle) return;
  themeToggle.textContent = document.body.classList.contains("dark-mode")
    ? "☀️ Modo Claro"
    : "🌙 Modo Escuro";
};

// Restaura o tema guardado (modo escuro por defeito se não houver preferência "light")
let savedTheme = null;
try {
  savedTheme = localStorage.getItem("fcc-theme");
} catch {
  savedTheme = null;
}
document.body.classList.toggle("dark-mode", savedTheme !== "light");

themeToggle?.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark-mode");
  try {
    localStorage.setItem("fcc-theme", isDark ? "dark" : "light");
  } catch {
    // Ignora falhas de modo privado ou quota excedida
  }
  updateThemeButton();
});

// Inicialização da UI e da árvore de projetos
if (sectionsContainer) {
  updateThemeButton();
  render();
}


