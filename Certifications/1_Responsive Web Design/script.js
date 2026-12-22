// IIFE (função auto-executável) para isolar o escopo e evitar poluir o objeto global `window`
(() => {
  // Obtém a lista de projetos a partir da primeira variável global disponível (compatibilidade entre versões)
  const rawProjects =
    (Array.isArray(window.CERT_1_PROJECTS_DATA) && window.CERT_1_PROJECTS_DATA.length ? window.CERT_1_PROJECTS_DATA : null) ||
    (Array.isArray(window.FCC_RWD_PROJECTS) && window.FCC_RWD_PROJECTS.length ? window.FCC_RWD_PROJECTS : null) ||
    (Array.isArray(window.PROJECTS_DATA) && window.PROJECTS_DATA.length ? window.PROJECTS_DATA : null) ||
    (Array.isArray(window.FCC_PROJECTS) && window.FCC_PROJECTS.length ? window.FCC_PROJECTS : null) ||
    [];

  // Referências aos elementos principais do DOM
  const sectionsContainer = document.getElementById("sections-container");
  const noResults = document.getElementById("no-results");
  const themeToggle = document.getElementById("theme-toggle");

  // Interrompe a execução se o contentor principal não existir na página
  if (!sectionsContainer) return;

  // Guarda os rótulos originais de cada botão de filtro (tab) para atualizar contadores sem perder o texto
  const tabButtons = Array.from(document.querySelectorAll(".tab-btn"));
  const tabLabels = new Map();
  tabButtons.forEach((btn) => {
    const label = (btn.dataset.label || btn.textContent || "").trim();
    btn.dataset.label = label;
    tabLabels.set(btn, label);
  });

  // Valida estritamente `item.kind`: devolve "workshop" ou "lab", ou null se não estiver classificado
  const getStrictKind = (item) =>
    item && (item.kind === "workshop" || item.kind === "lab") ? item.kind : null;

  // Valida estritamente `item.wip`: devolve true (em desenvolvimento), false (concluído) ou null (indefinido)
  const getStrictWip = (item) =>
    item && typeof item.wip === "boolean" ? item.wip : null;

  // Recalcula e atualiza os contadores numéricos em cada tab com base estrita em `kind` e `wip`
  const updateFilterCounts = () => {
    // Contadores por tipo e por estado de conclusão (registos sem `kind`/`wip` não são forçados)
    const counts = { all: rawProjects.length, workshop: 0, lab: 0, done: 0, wip: 0 };
    for (const item of rawProjects) {
      const k = getStrictKind(item);
      if (k === "workshop") counts.workshop += 1;
      else if (k === "lab") counts.lab += 1;

      const wip = getStrictWip(item);
      if (wip === true) counts.wip += 1;
      else if (wip === false) counts.done += 1;
    }

    // Atualiza o HTML interno de cada botão de filtro
    tabButtons.forEach((btn) => {
      const filter = btn.dataset.filter || "all";
      const label = tabLabels.get(btn) || btn.textContent.trim();
      const total = counts[filter] ?? 0;
      btn.innerHTML = `<span>${label}</span><span class="tab-count">${total}</span>`;
    });
  };

  // Filtro ativo por defeito
  let activeFilter = "all";

  // Chave de armazenamento e estado inicial de secções colapsadas (atualmente reiniciado em memória)
  const STORAGE_KEY = "fcc-rwd-collapsed-v9";
  let collapsedState = {};
  try {
    collapsedState = {};
  } catch {
    collapsedState = {};
  }

  // Persiste o estado de colapso no localStorage (ignora erros de privacidade/quota)
  const saveCollapsed = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(collapsedState));
    } catch {}
  };

  // Gera os badges de estatística (em desenvolvimento / concluídos) para o cabeçalho de uma secção
  const buildSectionStatsHtml = (wipCount = 0, doneCount = 0) => {
    const parts = [];
    if (wipCount > 0) parts.push(`<span class="stat-badge stat-badge--wip">${wipCount} em desenvolvimento</span>`);
    if (doneCount > 0) parts.push(`<span class="stat-badge stat-badge--done">${doneCount} concluídos</span>`);
    return parts.length ? `<span class="section-stats">${parts.join("")}</span>` : "";
  };

  // Limpa prefixos numéricos (ex.: "01_") e sufixos entre parênteses para exibição
  const formatDisplayLabel = (label) =>
    String(label || "")
      .replace(/^\d+[_.-]?\s*/, "")
      .replace(/\s*\([^)]*\)\s*$/i, "")
      .trim();

  // Extrai o número inicial de uma string para ordenação (ou Infinity se não existir)
  const leadingOrder = (text) => {
    const m = String(text || "").match(/^\s*(\d+)/);
    return m ? Number(m[1]) : Number.POSITIVE_INFINITY;
  };

  // Normaliza nomes de módulos para agrupar entradas equivalentes
  const normalizeName = (text) =>
    formatDisplayLabel(text).toLowerCase().replace(/\s+/g, " ").trim();

  // Constrói o URL relativo codificado para o `index.html` de cada projeto
  const encodePath = (relPath) => {
    const clean = String(relPath || "").replace(/^\/+|\/+$/g, "");
    if (!clean) return "#";
    return `${clean}/index.html`
      .split("/")
      .map((seg) => encodeURIComponent(seg))
      .join("/");
  };

  // Cria uma secção recolhível com carregamento preguiçoso (lazy build) do conteúdo interno
  const createCollapsibleSection = ({ key, title, count, wipCount = 0, doneCount = 0, defaultCollapsed, levelClass, bodyClass, buildContent }) => {
    if (!(key in collapsedState)) collapsedState[key] = defaultCollapsed;
    const isCollapsed = Boolean(collapsedState[key]);

    const section = document.createElement("section");
    section.className = `category-section ${levelClass}`;
    if ((levelClass === "track-section" || levelClass === "module-section") && count > 0 && doneCount === count) {
      section.classList.add("all-complete");
    }

    const heading = document.createElement("h2");
    heading.className = "category-title";

    // Botão acessível para alternar expansão/colapso
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "collapse-btn";
    btn.setAttribute("aria-expanded", String(!isCollapsed));
    btn.innerHTML = `
      <span class="collapse-arrow" aria-hidden="true">▾</span>
      <span>${formatDisplayLabel(title)}</span>
      <span class="count-badge">${count}</span>${buildSectionStatsHtml(wipCount, doneCount)}
    `;

    // Corpo colapsável da secção
    const body = document.createElement("div");
    body.className = isCollapsed ? `${bodyClass} collapsed` : bodyClass;
    body.hidden = isCollapsed;

    // Alterna estado visual, acessibilidade, persistência e constrói o conteúdo na 1.ª abertura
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

    // Se já começar expandida, constrói o conteúdo imediatamente
    if (!isCollapsed && typeof buildContent === "function") buildContent(body);

    heading.appendChild(btn);
    section.append(heading, body);
    return section;
  };

  // Renderiza toda a árvore de faixas, módulos e cartões conforme o filtro ativo
  const render = () => {
    if (typeof updateFilterCounts === "function") updateFilterCounts();
    sectionsContainer.innerHTML = "";
    let totalVisible = 0;

    const tracks = [
      { id: "html", key: "track:html", title: "HTML", trackFolder: "1_HTML" },
      { id: "css", key: "track:css", title: "CSS", trackFolder: "2_CSS" }
    ];

    tracks.forEach((track) => {
      // Filtra projetos pela faixa atual e pelo filtro ativo usando apenas `kind` e `wip` explícitos
      const items = rawProjects.filter((item) => {
        if (item.track && item.track !== track.trackFolder) return false;
        if (!item.track && !String(item.path || item.folder || "").startsWith(track.trackFolder + "/")) return false;

        const wip = getStrictWip(item);
        const kind = getStrictKind(item);

        if (activeFilter === "done" && wip !== false) return false;
        if (activeFilter === "wip" && wip !== true) return false;
        if (activeFilter !== "all" && activeFilter !== "done" && activeFilter !== "wip" && kind !== activeFilter) return false;
        return true;
      });

      if (!items.length) return;
      totalVisible += items.length;

      // Agrupa os projetos filtrados por módulo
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

      // Ordena os módulos pela ordem numérica ou alfabética natural
      const modules = Array.from(modMap.values()).sort((a, b) =>
        a.order !== b.order ? a.order - b.order : a.title.localeCompare(b.title, "en", { numeric: true })
      );

      // Totais estritos da faixa (apenas booleanos explícitos para `wip`)
      const trackWipCount = items.filter((i) => getStrictWip(i) === true).length;
      const trackDoneCount = items.filter((i) => getStrictWip(i) === false).length;

      // Cria a secção colapsável da faixa (HTML / CSS)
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

            // Cria a secção colapsável de cada módulo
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
                // Ordena os projetos dentro do módulo pelo prefixo numérico da pasta/título
                const sorted = mod.items.slice().sort((a, b) => {
                  const oa = leadingOrder((a.path || a.folder || "").split("/").pop() || a.title);
                  const ob = leadingOrder((b.path || b.folder || "").split("/").pop() || b.title);
                  return oa !== ob ? oa - ob : String(a.title || "").localeCompare(String(b.title || ""), "en", { numeric: true });
                });

                // Cria o cartão (link) de cada projeto com badges explícitos para `kind` e `wip`
                sorted.forEach((item) => {
                  const kind = getStrictKind(item);
                  const wip = getStrictWip(item);

                  const cardClasses = ["project-card"];
                  if (wip === false) cardClasses.push("project-card--complete");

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
                  card.className = cardClasses.join(" ");
                  card.href = encodePath(item.path || item.folder || "");
                  card.innerHTML = `<span class="project-title">${formatDisplayLabel(item.title)}</span><span class="project-badges">${badges.join("")}</span>`;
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

    // Mostra ou esconde a mensagem de "sem resultados"
    noResults?.classList.toggle("hidden", totalVisible > 0);
  };

  // Atualiza o tab ativo, o filtro selecionado e re-renderiza ao clicar
  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.dataset.filter || "all";
      render();
    });
  });

  // Atualiza o texto do botão de alternância de tema conforme o estado atual
  const updateThemeButton = () => {
    if (!themeToggle) return;
    themeToggle.textContent = document.body.classList.contains("dark-mode") ? "☀️ Modo Claro" : "🌙 Modo Escuro";
  };

  // Carrega o tema guardado (por omissão, modo escuro)
  let savedTheme = null;
  try { savedTheme = localStorage.getItem("fcc-theme"); } catch {}
  if (savedTheme === "light") document.body.classList.remove("dark-mode");
  else document.body.classList.add("dark-mode");

  // Alterna entre modo claro e escuro e guarda a preferência
  themeToggle?.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    try { localStorage.setItem("fcc-theme", document.body.classList.contains("dark-mode") ? "dark" : "light"); } catch {}
    updateThemeButton();
  });

  // Inicialização do botão de tema e da primeira renderização
  updateThemeButton();
  render();
})();