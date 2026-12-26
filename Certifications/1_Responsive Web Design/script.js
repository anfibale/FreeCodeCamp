// Fonte única dos projetos: array carregado externamente por `projects-data.js`
const rawProjects = Array.isArray(window.CERT_PROJECTS_DATA)
  ? window.CERT_PROJECTS_DATA
  : [];

// Referências principais do DOM para renderização, estado vazio e alternância de tema
const sectionsContainer = document.getElementById("sections-container");
const noResults = document.getElementById("no-results");
const themeToggle = document.getElementById("theme-toggle");

// Contentor que acolhe os botões de filtro (tabs)
const filterTabsContainer = document.querySelector(".filter-tabs");

// Mapeia os botões iniciais do HTML e guarda os rótulos base (sem contadores)
const initialTabButtons = Array.from(document.querySelectorAll(".tab-btn"));
const tabLabelsByFilter = new Map();
const tabButtonsByFilter = new Map();

initialTabButtons.forEach((btn) => {
  // Usa "all" como filtro predefinido se `data-filter` não estiver definido
  const filter = btn.dataset.filter || "all";
  // Guarda o rótulo limpo para reconstruir o botão com o contador sem duplicar texto
  const label = (btn.dataset.label || btn.textContent || "").trim();
  btn.dataset.label = label;
  tabLabelsByFilter.set(filter, label);
  tabButtonsByFilter.set(filter, btn);
});

// Rótulos de fallback para os filtros dinâmicos de estado (`done` e `wip`)
if (!tabLabelsByFilter.has("done")) tabLabelsByFilter.set("done", "Concluídos");
if (!tabLabelsByFilter.has("wip")) tabLabelsByFilter.set("wip", "Em desenvolvimento");

// Valida estritamente o tipo do projeto para evitar inferências implícitas
const getStrictKind = (item) =>
  item?.kind === "workshop" || item?.kind === "lab" ? item.kind : null;

// Valida estritamente o estado WIP para evitar coerções implícitas
const getStrictWip = (item) =>
  typeof item?.wip === "boolean" ? item.wip : null;

// Filtro atualmente ativo na interface
let activeFilter = "all";

// Devolve a lista atual de botões de filtro (priorizando o DOM quando disponível)
const getCurrentTabButtons = () =>
  filterTabsContainer
    ? Array.from(filterTabsContainer.querySelectorAll(".tab-btn"))
    : Array.from(tabButtonsByFilter.values());

// Associa o listener de clique uma única vez por botão para atualizar o filtro e re-renderizar
const bindTabButton = (btn) => {
  if (!btn || btn.dataset.bound === "true") return;
  btn.dataset.bound = "true";

  btn.addEventListener("click", () => {
    getCurrentTabButtons().forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeFilter = btn.dataset.filter || "all";
    render();
  });
};

// Reutiliza ou cria um botão para os filtros dinâmicos de estado (`done` / `wip`)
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

// Regista os cliques nos botões já existentes no HTML (`all`, `workshop`, `lab`)
tabButtonsByFilter.forEach((btn) => bindTabButton(btn));

// Mostra ou oculta as tabs `done` e `wip` consoante exista mistura real de estados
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

  // Se os filtros de estado deixarem de ser aplicáveis, regressa ao filtro "all"
  if (!showStatusTabs && (activeFilter === "done" || activeFilter === "wip")) {
    activeFilter = "all";
  }

  tabButtonsByFilter.forEach((btn, filter) => {
    btn.classList.toggle("active", filter === activeFilter);
  });
};

// Recalcula contadores por categoria/estado, sincroniza tabs e atualiza o texto dos botões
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

// Constrói os badges de resumo (em desenvolvimento / concluídos) para o cabeçalho da secção
const buildSectionStatsHtml = (wipCount = 0, doneCount = 0) => {
  const badges = [];
  if (wipCount > 0) {
    badges.push(
      `<span class="stat-badge stat-badge--wip">${wipCount} em desenvolvimento</span>`
    );
  }
  if (doneCount > 0) {
    badges.push(
      `<span class="stat-badge stat-badge--done">${doneCount} concluídos</span>`
    );
  }
  return badges.length ? `<span class="section-stats">${badges.join("")}</span>` : "";
};

// Remove numeração inicial e sufixos entre parênteses para apresentação limpa
const formatDisplayLabel = (label) =>
  String(label || "")
    .replace(/^\d+[_.-]?\s*/, "")
    .replace(/\s*\([^)]*\)\s*$/i, "")
    .trim();

// Extrai o número inicial de um texto para ordenação natural; sem número vai para o fim
const leadingOrder = (text) => {
  const match = String(text || "").match(/^\s*(\d+)/);
  return match ? Number(match[1]) : Number.POSITIVE_INFINITY;
};

// Normaliza nomes de módulos para agrupar variantes com caixa ou espaços diferentes
const normalizeName = (text) =>
  formatDisplayLabel(text).toLowerCase().replace(/\s+/g, " ").trim();

// Constrói o URL relativo seguro para o `index.html` de cada projeto
const encodePath = (relPath) => {
  const clean = String(relPath || "").replace(/^\/+|\/+$/g, "");
  if (!clean) return "#";
  return `${clean}/index.html`
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
};

// Gera o miolo HTML partilhado entre títulos recolhíveis e títulos estáticos
const buildSectionTitleContent = (title, count, wipCount, doneCount) => `
  <span>${formatDisplayLabel(title)}</span>
  <span class="count-badge">${count}</span>${buildSectionStatsHtml(wipCount, doneCount)}
`;

// Cria uma secção (recolhível ou fixa) com construção preguiçosa e sem persistência em localStorage
const createCollapsibleSection = ({
  title,
  count,
  wipCount = 0,
  doneCount = 0,
  defaultCollapsed = false,
  collapsible = true,
  levelClass,
  bodyClass,
  buildContent
}) => {
  // Secções não recolhíveis (ex.: faixas principais HTML/CSS) nascem sempre abertas
  const initialCollapsed = collapsible ? Boolean(defaultCollapsed) : false;

  const section = document.createElement("section");
  section.className = `category-section ${levelClass}`;
  if (count > 0 && doneCount === count) {
    section.classList.add("all-complete");
  }

  const heading = document.createElement("h2");
  heading.className = "category-title";

  const body = document.createElement("div");
  body.className = bodyClass;

  let btn = null;

  // Aplica o estado visual e constrói o conteúdo apenas quando a secção está aberta
  const applyState = (collapsed) => {
    const isCollapsed = collapsible ? Boolean(collapsed) : false;

    if (btn) {
      btn.setAttribute("aria-expanded", String(!isCollapsed));
    }
    body.classList.toggle("collapsed", isCollapsed);
    body.hidden = isCollapsed;

    if (!isCollapsed && body.childElementCount === 0 && typeof buildContent === "function") {
      buildContent(body);
    }
  };

  if (collapsible) {
    btn = document.createElement("button");
    btn.type = "button";
    btn.className = "collapse-btn";
    btn.innerHTML = `
      <span class="collapse-arrow" aria-hidden="true">▾</span>
      ${buildSectionTitleContent(title, count, wipCount, doneCount)}
    `;

    btn.addEventListener("click", () => {
      const currentlyExpanded = btn.getAttribute("aria-expanded") === "true";
      applyState(currentlyExpanded);
    });

    heading.appendChild(btn);
  } else {
    // Cabeçalho estático sem botão para impedir que a faixa principal seja fechada
    heading.classList.add("category-title--static");
    heading.innerHTML = buildSectionTitleContent(title, count, wipCount, doneCount);
  }

  applyState(initialCollapsed);

  section.append(heading, body);
  return section;
};

// Verifica se um projeto satisfaz o filtro ativo (estado ou tipo)
const matchesActiveFilter = (item) => {
  const wip = getStrictWip(item);
  const kind = getStrictKind(item);

  if (activeFilter === "done") return wip === false;
  if (activeFilter === "wip") return wip === true;
  if (activeFilter === "all") return true;
  return kind === activeFilter;
};

// Constrói o cartão clicável de um projeto com os respetivos badges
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

// Conta projetos em desenvolvimento e concluídos num conjunto de itens
const countStatuses = (items) => {
  let wipCount = 0;
  let doneCount = 0;

  for (const item of items) {
    const wip = getStrictWip(item);
    if (wip === true) wipCount += 1;
    else if (wip === false) doneCount += 1;
  }

  return { wipCount, doneCount };
};

// Ordena itens por ordem numérica do segmento/pasta e, em empate, por título
const sortByOrderThenTitle = (items, getOrderTarget) =>
  [...items].sort((a, b) => {
    const orderDiff = leadingOrder(getOrderTarget(a)) - leadingOrder(getOrderTarget(b));
    if (orderDiff !== 0) return orderDiff;
    return String(a.title || "").localeCompare(String(b.title || ""), "en", {
      numeric: true
    });
  });

// Renderiza toda a árvore: faixas fixas, módulos fechados por defeito e cartões
const render = () => {
  if (!sectionsContainer) return;

  updateFilterCounts();
  sectionsContainer.innerHTML = "";
  let totalVisible = 0;

  const tracks = [
    { id: "html", title: "HTML", trackFolder: "1_HTML" },
    { id: "css", title: "CSS", trackFolder: "2_CSS" }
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

    // Agrupa os projetos da faixa pelos respetivos módulos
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
          title: formatDisplayLabel(modSeg) || item.module || "Projetos",
          order:
            typeof item.moduleOrder === "number" ? item.moduleOrder : leadingOrder(modSeg),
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

    const trackStats = countStatuses(items);

    // Faixa principal: sempre expandida e impossível de fechar
    const trackSection = createCollapsibleSection({
      title: track.title,
      count: items.length,
      wipCount: trackStats.wipCount,
      doneCount: trackStats.doneCount,
      defaultCollapsed: false,
      collapsible: false,
      levelClass: "track-section",
      bodyClass: "modules-list",
      buildContent: (trackBody) => {
        modules.forEach((mod) => {
          const modStats = countStatuses(mod.items);

          // Subseparador (módulo): recolhível e fechado por defeito a cada abertura
          const modSection = createCollapsibleSection({
            title: mod.title,
            count: mod.items.length,
            wipCount: modStats.wipCount,
            doneCount: modStats.doneCount,
            defaultCollapsed: true,
            collapsible: true,
            levelClass: "module-section",
            bodyClass: "projects-grid",
            buildContent: (modBody) => {
              const sorted = sortByOrderThenTitle(
                mod.items,
                (item) => (item.path || item.folder || "").split("/").pop() || item.title
              );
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

// Atualiza o rótulo do botão de tema conforme o estado atual do `body`
const updateThemeButton = () => {
  if (!themeToggle) return;
  themeToggle.textContent = document.body.classList.contains("dark-mode")
    ? "☀️ Modo Claro"
    : "🌙 Modo Escuro";
};

// Lê com segurança uma chave do `localStorage` (usado apenas para o tema)
const safeGetStorage = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

// Grava com segurança uma chave no `localStorage` (usado apenas para o tema)
const safeSetStorage = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignora falhas em modo privado ou quota excedida
  }
};

// Restaura o tema guardado (modo escuro por defeito se não houver preferência "light")
const savedTheme = safeGetStorage("fcc-theme");
document.body.classList.toggle("dark-mode", savedTheme !== "light");

themeToggle?.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark-mode");
  safeSetStorage("fcc-theme", isDark ? "dark" : "light");
  updateThemeButton();
});

// Arranque inicial da interface e da árvore de projetos
if (sectionsContainer) {
  updateThemeButton();
  render();
}
