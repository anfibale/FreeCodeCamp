// Chaves usadas para persistir preferências no localStorage.
const STORAGE = { collapsed: "fcc-collapsed-v3", theme: "fcc-theme" };

// Catálogo de secções e pastas; os itens são normalizados para { title, folder }.
const categories = [
  {
    id: "certifications",
    title: "Certifications",
    baseFolder: "Certifications",
    items: [
      "1_Responsive Web Design", "2_JavaScript", "3_Front-End Development Libraries",
      "4_Python", "5_Relational Database", "6_Back-End Development and APIs"
    ].map((folder) => ({ title: folder.replace(/^\d+_\s*/, ""), folder }))
  },
  {
    id: "legacy",
    title: "Legacy Certifications",
    baseFolder: "Legacy Certifications",
    items: [
      [1, "Responsive Web Design V8"], [2, "JavaScript Algorithms and Data Structures V7"],
      [3, "Front-End Development Libraries V8"], [4, "Data Visualisation V8"],
      [5, "Back-End Development and APIs"], [6, "Information Security and Quality Assurance"],
      [7, "Front-End"], [8, "JavaScript Algorithms and Data Structures V8"],
      [9, "Back-End"], [10, "Legacy Data Visualization"], [11, "Relational Database V8"],
      [12, "Quality Assurance"], [13, "Scientific Computing with Python"],
      [14, "Data Analysis with Python"], [15, "Information Security"],
      [16, "Machine Learning with Python"], [17, "College Algebra with Python"]
    ].map(([n, title]) => ({ title, folder: `${n}_${title}` }))
  }
];

// Elementos principais da interface (secções, pesquisa, separadores e tema).
const dom = {
  sections: document.getElementById("sections-container"),
  search: document.getElementById("search-input"),
  toggle: document.getElementById("project-search-toggle"),
  results: document.getElementById("project-search-results"),
  theme: document.getElementById("theme-toggle"),
  tabs: [...document.querySelectorAll(".tab-btn")]
};

// Lista plana de pastas a carregar para métricas e pesquisa.
const catalog = categories.flatMap((cat) =>
  cat.items.map((item) => ({ ...item, categoryId: cat.id, sourceFolder: `${cat.baseFolder}/${item.folder}` }))
);

// Estado em memória da UI e índices preenchidos de forma assíncrona.
let activeFilter = "all";
let showAllResults = false;
let indexLoaded = false;
const searchRecords = [];
const metricsMap = new Map();

// Leitura e escrita seguras em localStorage com fallback.
const storage = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  }
};

// Estado inicial de colapso por categoria (todas recolhidas por omissão).
const collapsedState = storage.get(
  STORAGE.collapsed,
  Object.fromEntries(categories.map((c) => [c.id, true]))
);

// Chaves usadas para persistir preferências no localStorage.
const STORAGE = { collapsed: "fcc-collapsed-v3", theme: "fcc-theme" };

// Catálogo de secções e pastas; os itens são normalizados para { title, folder }.
const categories = [
  {
    id: "certifications",
    title: "Certifications",
    baseFolder: "Certifications",
    items: [
      "1_Responsive Web Design", "2_JavaScript", "3_Front-End Development Libraries",
      "4_Python", "5_Relational Database", "6_Back-End Development and APIs"
    ].map((folder) => ({ title: folder.replace(/^\d+_\s*/, ""), folder }))
  },
  {
    id: "legacy",
    title: "Legacy Certifications",
    baseFolder: "Legacy Certifications",
    items: [
      [1, "Responsive Web Design V8"], [2, "JavaScript Algorithms and Data Structures V7"],
      [3, "Front-End Development Libraries V8"], [4, "Data Visualisation V8"],
      [5, "Back-End Development and APIs"], [6, "Information Security and Quality Assurance"],
      [7, "Front-End"], [8, "JavaScript Algorithms and Data Structures V8"],
      [9, "Back-End"], [10, "Legacy Data Visualization"], [11, "Relational Database V8"],
      [12, "Quality Assurance"], [13, "Scientific Computing with Python"],
      [14, "Data Analysis with Python"], [15, "Information Security"],
      [16, "Machine Learning with Python"], [17, "College Algebra with Python"]
    ].map(([n, title]) => ({ title, folder: `${n}_${title}` }))
  }
];

// Elementos principais da interface (secções, pesquisa, separadores e tema).
const dom = {
  sections: document.getElementById("sections-container"),
  search: document.getElementById("search-input"),
  toggle: document.getElementById("project-search-toggle"),
  results: document.getElementById("project-search-results"),
  theme: document.getElementById("theme-toggle"),
  tabs: [...document.querySelectorAll(".tab-btn")]
};

// Estado em memória da UI e índices preenchidos a partir do catálogo único.
let activeFilter = "all";
let showAllResults = false;
let indexLoaded = false;
const searchRecords = [];
const metricsMap = new Map();

// Leitura e escrita seguras em localStorage com fallback.
const storage = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  }
};

// Estado inicial de colapso por categoria (todas recolhidas por omissão).
const collapsedState = storage.get(
  STORAGE.collapsed,
  Object.fromEntries(categories.map((c) => [c.id, true]))
);

// Utilitários para limpar prefixos numéricos e codificar URLs preservando "/".
const cleanLabel = (s) => String(s || "").replace(/^\d+_\s*/, "");
const encodePath = (p) => String(p || "").split("/").map(encodeURIComponent).join("/");

// Helper compacto para criar nós DOM, atributos, eventos e filhos.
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

// Injeta o ficheiro único `projects-data.js` na raiz e devolve o array global criado.
function loadProjectRecords(src = "projects-data.js") {
  return new Promise((resolve, reject) => {
    const before = new Set(Object.values(window).filter(Array.isArray));
    const script = el("script", { src: encodePath(src) });
    script.onload = () => {
      script.remove();
      const added = [...new Set(Object.values(window).filter((v) => Array.isArray(v) && !before.has(v)))];
      added.length === 1
        ? resolve(added[0])
        : reject(new Error(`Não foi possível identificar o array único em ${src}.`));
    };
    script.onerror = () => {
      script.remove();
      reject(new Error(`Falha ao carregar ${src}.`));
    };
    document.head.appendChild(script);
  });
}

// Calcula totais de workshops, labs e conclusão (`wip === false`).
function summarizeProjects(records) {
  const completed = records.filter((p) => p.wip === false).length;
  return {
    workshops: records.filter((p) => p.kind === "workshop").length,
    labs: records.filter((p) => p.kind === "lab").length,
    completed,
    hasKinds: records.every((p) => p.kind === "workshop" || p.kind === "lab"),
    isComplete: records.length > 0 && records.every((p) => typeof p.wip === "boolean") && completed === records.length
  };
}

// Normaliza o caminho final de um projeto para apontar sempre para um index.html.
function buildProjectHref(rawPath) {
  const clean = String(rawPath || "").replace(/^\/+/, "");
  return encodePath(clean.endsWith("/index.html") ? clean : `${clean}/index.html`);
}

// Carrega o `projects-data.js` central, agrupa métricas por pasta e preenche a pesquisa.
async function loadAllProjectData() {
  try {
    const records = await loadProjectRecords("projects-data.js");
    if (!records.length) throw new Error("projects-data.js está vazio.");

    // Agrupa registos por pasta base (ex.: "Certifications/1_Responsive Web Design").
    const groupedByFolder = new Map();
    for (const p of records) {
      const folderKey = p.sourceFolder || p.baseFolder || p.certificationFolder || "";
      if (folderKey) {
        if (!groupedByFolder.has(folderKey)) groupedByFolder.set(folderKey, []);
        groupedByFolder.get(folderKey).push(p);
      }

      const projectPath = p.path || p.folder;
      if (!p.title || !projectPath) continue;

      const isLegacy = p.categoryId === "legacy" || String(projectPath).startsWith("Legacy Certifications/");
      searchRecords.push({
        title: cleanLabel(p.title),
        category: `${cleanLabel(p.category || p.certification || "Projeto")} · ${isLegacy ? "Legacy" : "Certificação"}`,
        href: buildProjectHref(projectPath),
        searchText: `${p.title} ${p.category || ""} ${p.certification || ""}`.toLowerCase()
      });
    }

    // Calcula métricas apenas para as pastas de certificações atuais configuradas.
    for (const cat of categories) {
      if (cat.id !== "certifications") continue;
      for (const item of cat.items) {
        const sourceFolder = `${cat.baseFolder}/${item.folder}`;
        const bucket = groupedByFolder.get(sourceFolder);
        if (bucket?.length) {
          metricsMap.set(sourceFolder, summarizeProjects(bucket));
        }
      }
    }
  } catch (err) {
    for (const cat of categories) {
      if (cat.id !== "certifications") continue;
      for (const item of cat.items) {
        metricsMap.set(`${cat.baseFolder}/${item.folder}`, { error: true });
      }
    }
    console.error(err);
  }

  indexLoaded = true;
  renderSearchResults(dom.search.value);
  render();
}

// Renderiza o dropdown de pesquisa (filtrado por query ou completo se expandido).
function renderSearchResults(query) {
  const q = query.toLowerCase().trim();
  const show = showAllResults || q.length > 0;
  const label = showAllResults ? "Fechar lista de projetos" : "Mostrar todos os projetos";

  dom.search.setAttribute("aria-expanded", String(show));
  dom.toggle.setAttribute("aria-expanded", String(show));
  dom.toggle.setAttribute("aria-label", label);
  dom.toggle.title = label;
  dom.toggle.classList.toggle("search-toggle--expanded", showAllResults);

  if (!show) return dom.results.replaceChildren(), dom.results.classList.add("hidden"), 0;

  const matches = searchRecords.filter((r) => !q || r.searchText.includes(q));
  const status = !indexLoaded ? "A carregar projetos..." : !matches.length ? "Nenhum projeto encontrado." : null;

  dom.results.replaceChildren(
    ...matches.map((r) =>
      el("a", { class: "search-result", href: r.href, role: "option" },
        el("span", { class: "search-result-title" }, r.title),
        el("span", { class: "search-result-category" }, r.category)
      )
    ),
    ...(status ? [el("p", { class: "search-result-status" }, status)] : [])
  );
  dom.results.classList.remove("hidden");
  return matches.length;
}

// Constrói um cartão de certificação/curso, incluindo badges quando há métricas.
function renderCard(category, item) {
  const sourceFolder = `${category.baseFolder}/${item.folder}`;
  const isCert = category.id === "certifications";
  const m = isCert ? metricsMap.get(sourceFolder) : null;
  const children = [];

  if (isCert) {
    if (!m) children.push(el("span", { class: "project-counts" }, "A carregar dados dos projetos..."));
    else if (m.error) children.push(el("span", { class: "project-counts" }, "Não foi possível carregar as contagens."));
    else if (m.hasKinds) {
      children.push(el("span", { class: "project-badges" },
        el("span", { class: "project-badge project-badge--workshop" }, `${m.workshops} Workshops`),
        el("span", { class: "project-badge project-badge--lab" }, `${m.labs} Labs`)
      ));
    } else children.push(el("span", { class: "project-counts" }, "Workshops e labs: sem classificação nos dados"));
  }

  children.push(el("span", { class: "project-title" }, cleanLabel(item.title)));
  if (isCert && m && !m.error && !m.isComplete) {
    children.push(el("span", { class: "project-badge project-badge--done" }, `${m.completed} Concluídos`));
  }

  return el("a", {
    class: ["project-card", isCert && "project-card--with-metrics", m?.isComplete && "project-card--complete"]
      .filter(Boolean).join(" "),
    href: encodePath(`${sourceFolder}/index.html`)
  }, ...children);
}

// Renderiza as secções filtradas e os respetivos botões de recolher/expandir.
function render() {
  dom.sections.replaceChildren(
    ...categories
      .filter((c) => activeFilter === "all" || activeFilter === c.id)
      .map((cat) => {
        const collapsed = Boolean(collapsedState[cat.id]);
        const grid = el("div", { class: `projects-grid${collapsed ? " collapsed" : ""}` },
          ...cat.items.map((item) => renderCard(cat, item))
        );
        const toggleBtn = el("button", {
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
        return el("section", { class: "category-section" },
          el("h2", { class: "category-title" }, toggleBtn),
          grid
        );
      })
  );
}

// Eventos da pesquisa, botão "mostrar todos" e separadores de filtro.
dom.search.addEventListener("input", () => { showAllResults = false; renderSearchResults(dom.search.value); });
dom.toggle.addEventListener("click", () => {
  showAllResults = !showAllResults;
  if (showAllResults) dom.search.value = "";
  renderSearchResults(dom.search.value);
});
dom.tabs.forEach((btn) => btn.addEventListener("click", () => {
  dom.tabs.forEach((b) => b.classList.toggle("active", b === btn));
  activeFilter = btn.dataset.filter;
  render();
}));

// Sincronização e alternância do tema claro/escuro (escuro por omissão).
const syncTheme = () => {
  const dark = document.body.classList.toggle("dark-mode", localStorage.getItem(STORAGE.theme) !== "light");
  dom.theme.textContent = dark ? "☀️ Modo Claro" : "🌙 Modo Escuro";
};
if (!localStorage.getItem(STORAGE.theme)) localStorage.setItem(STORAGE.theme, "dark");
dom.theme.addEventListener("click", () => {
  localStorage.setItem(STORAGE.theme, document.body.classList.contains("dark-mode") ? "light" : "dark");
  syncTheme();
});

// Arranque inicial da página.
syncTheme();
render();
renderSearchResults(dom.search.value);
loadAllProjectData();