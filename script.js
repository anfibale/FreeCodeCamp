// ==========================================================================
// Preferências, estado global e índices dinâmicos (alimentados por
// Data/certifications-data.js e Data/all-projects-data.js)
// ==========================================================================
const STORAGE = { collapsed: "fcc-collapsed-v3", theme: "fcc-theme" };
const DATA_PATHS = {
  certifications: "Data/certifications-data.js",
  allProjects: "Data/all-projects-data.js"
};

// Referências principais do DOM para secções, pesquisa, filtros e tema.
const dom = {
  sections: document.getElementById("sections-container"),
  search: document.getElementById("search-input"),
  toggle: document.getElementById("project-search-toggle"),
  results: document.getElementById("project-search-results"),
  theme: document.getElementById("theme-toggle"),
  tabs: [...document.querySelectorAll(".tab-btn")]
};

// Estado de navegação, pesquisa e métricas carregadas.
let activeFilter = "all";
let showAllResults = false;
let dataLoaded = false;
let dataError = false;
const searchRecords = [];
const metricsMap = new Map();
let categories = [];

// ==========================================================================
// Helpers de armazenamento, ordenação numérica, caminhos e DOM
// ==========================================================================
const storage = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  },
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

const collapsedState = storage.get(STORAGE.collapsed, {});

const cleanLabel = (s) => String(s || "").replace(/^\d+_\s*/, "");
const encodePath = (p) => String(p || "").split("/").map(encodeURIComponent).join("/");
const normalizeKey = (k) => String(k || "").replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
const normalizeKind = (kind) => String(kind || "").trim().toLowerCase();

// Deteta se a página atual está dentro de `Research_project/` para ajustar links relativos.
function isInResearchFolder() {
  return /(?:^|\/)Research_project\//i.test(window.location.pathname);
}

// Resolve caminhos de dados relativos à raiz do portal (suporta subpasta `Research_project/`).
function resolveDataPath(relativePath) {
  const clean = String(relativePath || "").replace(/^\/+/, "");
  return isInResearchFolder() ? `../${clean}` : clean;
}

// Normaliza o destino de um link para a raiz do portal quando necessário.
function resolvePortalHref(rawHref) {
  const href = String(rawHref || "").trim();
  if (!href) return "#";
  if (/^(https?:\/\/|\/|\.\.\/)/i.test(href)) return href;
  return isInResearchFolder() ? `../${href.replace(/^\/+/, "")}` : href;
}

// Extrai o número inicial de "1_Nome..." para ordenação numérica; itens sem prefixo vão para o fim.
function extractLeadingNumber(folderName) {
  const match = String(folderName || "").match(/^(\d+)_/);
  return match ? Number(match[1]) : Number.POSITIVE_INFINITY;
}

function compareFoldersNumerically(a, b) {
  const numA = extractLeadingNumber(a.folder);
  const numB = extractLeadingNumber(b.folder);
  if (numA !== numB) return numA - numB;
  return a.folder.localeCompare(b.folder, undefined, { numeric: true, sensitivity: "base" });
}

// Construtor auxiliar de elementos DOM com suporte a atributos, dataset, eventos e filhos.
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "class") node.className = v;
    else if (k === "dataset") Object.assign(node.dataset, v);
    else if (k.startsWith("on")) node.addEventListener(k.slice(2).toLowerCase(), v);
    else node.setAttribute(k, v);
  }
  for (const ch of children.flat()) {
    if (ch != null) node.append(ch instanceof Node ? ch : document.createTextNode(String(ch)));
  }
  return node;
}

// ==========================================================================
// Carregamento dinâmico de Data/certifications-data.js e Data/all-projects-data.js
// ==========================================================================

// Helper único para injetar e remover um `<script>`, com opção de exigir sucesso.
function loadScript(src, { required = false } = {}) {
  return new Promise((resolve, reject) => {
    const script = el("script", { src: encodePath(src) });
    script.onload = () => {
      script.remove();
      resolve(true);
    };
    script.onerror = () => {
      script.remove();
      if (required) reject(new Error(`Falha ao carregar ${src}.`));
      else resolve(false);
    };
    document.head.appendChild(script);
  });
}

// Carrega o ficheiro central de métricas por pasta (`Data/certifications-data.js`).
async function loadCentralProjectsData(src = DATA_PATHS.certifications) {
  await loadScript(resolveDataPath(src), { required: true });
  return {
    certifications: window.Certifications ?? window.PROJECTS_SUMMARY_BY_FOLDER ?? null,
    legacy: window.Legacy ?? null
  };
}

function indexMetricsDictionary(dict, categoryId) {
  if (!dict || typeof dict !== "object") return;
  for (const [k, v] of Object.entries(dict)) {
    if (v && typeof v === "object") {
      metricsMap.set(normalizeKey(k), { ...v, categoryId });
    }
  }
}

function buildSectionFromDictionary(dict, id, title, fallbackBaseFolder) {
  if (!dict || typeof dict !== "object") return null;

  const items = [];
  let detectedBaseFolder = fallbackBaseFolder;

  for (const [rawKey, value] of Object.entries(dict)) {
    if (!value || typeof value !== "object") continue;
    const normalized = normalizeKey(rawKey);
    if (!normalized) continue;

    const parts = normalized.split("/");
    const folder = parts.pop();
    if (parts.length > 0 && detectedBaseFolder === fallbackBaseFolder) {
      detectedBaseFolder = parts.join("/");
    }

    items.push({
      folder,
      title: cleanLabel(folder),
      sourceFolder: normalized
    });
  }

  items.sort(compareFoldersNumerically);

  return {
    id,
    title,
    baseFolder: detectedBaseFolder,
    items
  };
}

// Orquestra o carregamento de `Data/all-projects-data.js` e `Data/certifications-data.js`.
async function loadAllProjectData() {
  if (!window.ALL_Data) {
    const candidates = [
      resolveDataPath(DATA_PATHS.allProjects),
      ...(isInResearchFolder() ? ["all-projects-data.js"] : [])
    ];

    for (const src of candidates) {
      if (await loadScript(src)) break;
    }
  }

  try {
    const { certifications, legacy } = await loadCentralProjectsData(DATA_PATHS.certifications);
    if (!certifications && !legacy) {
      throw new Error("window.Certifications e window.Legacy não encontrados em Data/certifications-data.js.");
    }

    metricsMap.clear();
    indexMetricsDictionary(certifications, "certifications");
    indexMetricsDictionary(legacy, "legacy");

    // Configuração única das secções; ordena pela aparição em `window` e garante ambas no fallback.
    const sectionConfigs = [
      {
        id: "certifications",
        title: "Certifications",
        baseFolder: "Certifications",
        dict: certifications,
        keys: ["Certifications", "PROJECTS_SUMMARY_BY_FOLDER"]
      },
      {
        id: "legacy",
        title: "Legacy Certifications",
        baseFolder: "Legacy Certifications",
        dict: legacy,
        keys: ["Legacy"]
      }
    ];

    const windowKeys = Object.keys(window);
    const orderedConfigs = [...sectionConfigs].sort((a, b) => {
      const idxA = Math.min(...a.keys.map((k) => windowKeys.indexOf(k)).filter((i) => i >= 0), Infinity);
      const idxB = Math.min(...b.keys.map((k) => windowKeys.indexOf(k)).filter((i) => i >= 0), Infinity);
      return idxA - idxB;
    });

    categories = orderedConfigs
      .map((cfg) => buildSectionFromDictionary(cfg.dict, cfg.id, cfg.title, cfg.baseFolder))
      .filter(Boolean);

    for (const cat of categories) {
      if (!(cat.id in collapsedState)) {
        collapsedState[cat.id] = true;
      }
    }
  } catch (err) {
    dataError = true;
    console.error(err);
  }

  rebuildSearchRecords();
  dataLoaded = true;
  renderSearchResults(dom.search?.value || "");
  render();
}

// ==========================================================================
// Renderização de pesquisa (fonte: Data/all-projects-data.js)
// ==========================================================================

// Deriva os registos de pesquisa exclusivamente a partir de `window.ALL_Data`,
// mantendo `Certifications` e `Legacy` e preservando `section`, `kind` e `wip`.
function rebuildSearchRecords() {
  const seen = new Set();
  const next = [];

  const pushRecord = (title, category, rawHref, searchText, meta = {}) => {
    const cleanTitle = String(title || "").trim();
    const cleanHref = resolvePortalHref(rawHref);
    if (!cleanTitle || !rawHref) return;

    const cat = category || "Projetos";
    const section = meta.section ? String(meta.section).trim() : "";
    const key = `${cat}|${section}|${cleanTitle}|${cleanHref}`;
    if (seen.has(key)) return;
    seen.add(key);

    next.push({
      title: cleanTitle,
      category: cat,
      section,
      href: cleanHref,
      kind: normalizeKind(meta.kind),
      wip: Boolean(meta.wip),
      searchText: String(searchText || `${cleanTitle} ${cat} ${section}`).toLowerCase()
    });
  };

  const allData = window.ALL_Data;
  if (allData && typeof allData === "object") {
    const groups = [
      { items: allData.CERTIFICATIONS_ALL_PROJECTS_DATA, fallbackSection: "Certifications" },
      { items: allData.LEGACY_ALL_PROJECTS_DATA, fallbackSection: "Legacy Certifications" }
    ];

    for (const { items, fallbackSection } of groups) {
      for (const proj of Array.isArray(items) ? items : []) {
        if (!proj || typeof proj !== "object") continue;

        const title = proj.title || cleanLabel(proj.folder || "");
        const section = proj.section || fallbackSection;
        const category = proj.category || fallbackSection;

        const rawHref =
          proj.href || (proj.fullPath ? `${encodePath(proj.fullPath)}/index.html` : "");

        // Ignora apenas entradas sem destino nem metadados de projeto (ex.: cabeçalhos de secção).
        const isSectionOnly =
          category === "Legacy Certifications" ||
          (!rawHref && !proj.fullPath);
        if (isSectionOnly) continue;

        const searchText = [
          title,
          proj.folder,
          proj.kind,
          proj.track,
          proj.module,
          section,
          category,
          proj.wip ? "wip em desenvolvimento" : "concluido"
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        pushRecord(title, category, rawHref, searchText, {
          section,
          kind: proj.kind,
          wip: proj.wip
        });
      }
    }
  }

  searchRecords.length = 0;
  searchRecords.push(...next);
}

function formatKindLabel(kind) {
  const k = normalizeKind(kind);
  if (!k) return "";
  if (k === "workshop" || k === "workshops") return "Workshop";
  if (k === "lab" || k === "labs") return "Lab";
  return k.charAt(0).toUpperCase() + k.slice(1);
}

// Constrói os badges de `kind` (apenas em Certifications) e estado
// (`Em desenvolvimento` / `Concluído`) para cada resultado.
function renderSearchBadges(record) {
  const badges = [];
  const isCertification = record.category === "Certifications";

  if (isCertification) {
    const kindKey = normalizeKind(record.kind);
    const kindLabel = formatKindLabel(kindKey);

    if (kindLabel) {
      const kindClass = kindKey === "lab" || kindKey === "labs"
        ? "project-badge--lab"
        : "project-badge--workshop";
      badges.push(el("span", { class: `project-badge ${kindClass}` }, kindLabel));
    }
  }

  if (record.wip) {
    badges.push(el("span", { class: "project-badge project-badge--wip" }, "Em desenvolvimento"));
  } else {
    badges.push(el("span", { class: "project-badge project-badge--done" }, "Concluído"));
  }

  return badges.length ? el("span", { class: "search-result-badges" }, ...badges) : null;
}

// Fecha o dropdown de pesquisa e sincroniza os estados ARIA e o botão.
function closeSearchResults({ clearQuery = false } = {}) {
  showAllResults = false;
  if (clearQuery && dom.search) dom.search.value = "";
  dom.search?.setAttribute("aria-expanded", "false");
  dom.toggle?.setAttribute("aria-expanded", "false");
  dom.toggle?.setAttribute("aria-label", "Mostrar todos os projetos");
  if (dom.toggle) dom.toggle.title = "Mostrar todos os projetos";
  dom.toggle?.classList.remove("search-toggle--expanded");
  if (dom.results) {
    dom.results.replaceChildren();
    dom.results.classList.add("hidden");
  }
}

// Renderiza o dropdown de pesquisa em `#project-search-results` a partir de `searchRecords`
// (`Data/all-projects-data.js`), com título + badges no topo e `categoria - secção` em baixo.
function renderSearchResults(query) {
  if (!dom.search || !dom.toggle || !dom.results) return 0;

  const q = String(query || "").toLowerCase().trim();
  const show = showAllResults || q.length > 0;
  if (!show) {
    closeSearchResults();
    return 0;
  }

  const label = showAllResults ? "Fechar lista de projetos" : "Mostrar todos os projetos";
  dom.search.setAttribute("aria-expanded", "true");
  dom.toggle.setAttribute("aria-expanded", "true");
  dom.toggle.setAttribute("aria-label", label);
  dom.toggle.title = label;
  dom.toggle.classList.toggle("search-toggle--expanded", showAllResults);

  const matches = searchRecords.filter((r) => !q || r.searchText.includes(q));
  const status = !dataLoaded
    ? "A carregar dados..."
    : !matches.length
      ? "Nenhum projeto encontrado."
      : null;

  dom.results.replaceChildren(
    ...matches.map((r) => {
      const badges = renderSearchBadges(r);
      const metaLabel = [r.category, r.section].filter(Boolean).join(" - ");

      return el(
        "a",
        { class: "search-result", href: r.href, role: "option" },
        el(
          "div",
          { class: "search-result-header" },
          el("span", { class: "search-result-title" }, r.title),
          ...(badges ? [badges] : [])
        ),
        el("span", { class: "search-result-category" }, metaLabel)
      );
    }),
    ...(status ? [el("p", { class: "search-result-status" }, status)] : [])
  );

  dom.results.classList.remove("hidden");
  return matches.length;
}

// ==========================================================================
// Renderização de cards e secções (fonte: Data/certifications-data.js)
// ==========================================================================

// Renderiza um cartão de secção/certificado dentro da grelha de projetos usando as métricas
// de `metricsMap` (`Data/certifications-data.js`): contagens/badges, título e estado.
function renderCard(category, item) {
  const sourceFolder = item.sourceFolder || `${category.baseFolder}/${item.folder}`;
  const isCert = category.id === "certifications";
  const m = metricsMap.get(normalizeKey(sourceFolder));
  const children = [];

  if (!dataLoaded) {
    children.push(el("span", { class: "project-counts" }, "A carregar dados..."));
  } else if (dataError || !m) {
    children.push(el("span", { class: "project-counts" }, "Sem dados em Data/certifications-data.js."));
  } else if (isCert) {
    children.push(
      m.hasKinds
        ? el(
            "span",
            { class: "project-badges" },
            el("span", { class: "project-badge project-badge--workshop" }, `${m.workshops ?? 0} Workshops`),
            el("span", { class: "project-badge project-badge--lab" }, `${m.labs ?? 0} Labs`)
          )
        : el("span", { class: "project-counts" }, "Workshops e labs: sem classificação nos dados")
    );
  }

  children.push(el("span", { class: "project-title" }, cleanLabel(item.title)));

  if (m && !dataError) {
    const completed = m.completed ?? 0;
    const total = m.total ?? 0;
    const allDone = Boolean(m.isComplete) || (total > 0 && completed === total);
    const badgeLabel = allDone && isCert
      ? "Concluído"
      : total > 0
        ? `${completed}/${total} Concluídos`
        : `${completed} Concluídos`;

    children.push(
      el(
        "span",
        { class: `project-badge ${allDone ? "project-badge--done" : "project-badge--wip"}` },
        badgeLabel
      )
    );
  }

  return el(
    "a",
    {
      class: [
        "project-card",
        "project-card--with-metrics",
        m?.isComplete && "project-card--complete"
      ].filter(Boolean).join(" "),
      href: resolvePortalHref(`${encodePath(sourceFolder)}/index.html`)
    },
    ...children
  );
}

// Renderiza as secções filtradas em `#sections-container` (título colapsável,
// contador e grelha de cartões alimentados por `Data/certifications-data.js`).
function render() {
  if (!dom.sections) return;

  if (!dataLoaded) {
    dom.sections.replaceChildren(
      el("p", { class: "no-results" }, "A carregar secções a partir de Data/certifications-data.js...")
    );
    return;
  }

  const visibleCategories = categories.filter(
    (c) => activeFilter === "all" || activeFilter === c.id
  );

  if (!visibleCategories.length) {
    dom.sections.replaceChildren(
      el("p", { class: "no-results" }, "Não existem secções disponíveis em Data/certifications-data.js.")
    );
    return;
  }

  dom.sections.replaceChildren(
    ...visibleCategories.map((cat) => {
      const collapsed = Boolean(collapsedState[cat.id]);
      const grid = el(
        "div",
        { class: `projects-grid${collapsed ? " collapsed" : ""}` },
        ...cat.items.map((item) => renderCard(cat, item))
      );

      const toggleBtn = el(
        "button",
        {
          type: "button",
          class: "collapse-btn",
          "aria-expanded": String(!collapsed),
          onClick: () => {
            const next = grid.classList.toggle("collapsed");
            toggleBtn.setAttribute("aria-expanded", String(!next));
            collapsedState[cat.id] = next;
            storage.set(STORAGE.collapsed, collapsedState);
          }
        },
        el("span", { class: "collapse-arrow", "aria-hidden": "true" }, "▾"),
        el("span", {}, cat.title),
        el("span", { class: "count-badge" }, cat.items.length)
      );

      return el(
        "section",
        { class: "category-section" },
        el("h2", { class: "category-title" }, toggleBtn),
        grid
      );
    })
  );
}

// ==========================================================================
// Tema (preferência guardada > tema do dispositivo) e eventos
// ==========================================================================
const systemThemeQuery = window.matchMedia("(prefers-color-scheme: dark)");

function getEffectiveTheme() {
  const saved = storage.getRaw(STORAGE.theme);
  if (saved === "dark" || saved === "light") return saved;
  return systemThemeQuery.matches ? "dark" : "light";
}

// Atualiza a classe `dark-mode` no `body` e o texto do botão de tema.
function syncTheme() {
  const isDark = getEffectiveTheme() === "dark";
  document.body.classList.toggle("dark-mode", isDark);
  if (dom.theme) {
    dom.theme.textContent = isDark ? "☀️ Modo Claro" : "🌙 Modo Escuro";
  }
}

dom.search?.addEventListener("input", () => {
  showAllResults = false;
  renderSearchResults(dom.search.value);
});

dom.toggle?.addEventListener("click", () => {
  showAllResults = !showAllResults;
  if (showAllResults && dom.search) dom.search.value = "";
  renderSearchResults(dom.search?.value || "");
});

dom.search?.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeSearchResults({ clearQuery: true });
  }
});

// Fecha o dropdown ao clicar fora do controlo de pesquisa.
document.addEventListener("click", (e) => {
  if (!e.target.closest(".search-control") && dom.results) {
    closeSearchResults();
  }
});

dom.tabs.forEach((btn) => {
  btn.addEventListener("click", () => {
    dom.tabs.forEach((b) => b.classList.toggle("active", b === btn));
    activeFilter = btn.dataset.filter;
    render();
  });
});

dom.theme?.addEventListener("click", () => {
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

// ==========================================================================
// Arranque inicial
// ==========================================================================
syncTheme();
rebuildSearchRecords();
render();
renderSearchResults(dom.search?.value || "");
loadAllProjectData();


