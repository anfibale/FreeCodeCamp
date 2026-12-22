// Preferências no localStorage e catálogo de secções/pastas.
const STORAGE = { collapsed: "fcc-collapsed-v3", theme: "fcc-theme" };
const categories = [
  {
    id: "certifications", title: "Certifications", baseFolder: "Certifications",
    items: [
      "1_Responsive Web Design", "2_JavaScript", "3_Front-End Development Libraries",
      "4_Python", "5_Relational Database", "6_Back-End Development and APIs"
    ].map((folder) => ({ title: folder.replace(/^\d+_\s*/, ""), folder }))
  },
  {
    id: "legacy", title: "Legacy Certifications", baseFolder: "Legacy Certifications",
    items: [
      [1, "Responsive Web Design V8"], [2, "JavaScript Algorithms and Data Structures V7"],
      [3, "Front-End Development Libraries V8"], [4, "Data Visualisation V8"],
      [5, "Back-End Development and APIs"], [6, "Information Security and Quality Assurance"],
      [7, "Front-End"], [8, "JavaScript Algorithms and Data Structures V8"], [9, "Back-End"],
      [10, "Legacy Data Visualization"], [11, "Relational Database V8"], [12, "Quality Assurance"],
      [13, "Scientific Computing with Python"], [14, "Data Analysis with Python"],
      [15, "Information Security"], [16, "Machine Learning with Python"],
      [17, "College Algebra with Python"]
    ].map(([n, title]) => ({ title, folder: `${n}_${title}` }))
  }
];

// Referências DOM, estado em memória e índices de métricas/pesquisa.
const dom = {
  sections: document.getElementById("sections-container"),
  // [PESQUISA] Input principal da barra de pesquisa.
  search: document.getElementById("search-input"),
  // [PESQUISA] Botão para expandir/recolher todos os resultados da pesquisa.
  toggle: document.getElementById("project-search-toggle"),
  // [PESQUISA] Contentor dropdown onde são desenhadas as correspondências.
  results: document.getElementById("project-search-results"),
  theme: document.getElementById("theme-toggle"),
  tabs: [...document.querySelectorAll(".tab-btn")]
};
// [PESQUISA] `showAllResults` controla se o dropdown fica aberto sem texto; `searchRecords` guarda os itens pesquisáveis (atualmente vazio).
let activeFilter = "all", showAllResults = false, dataLoaded = false, dataError = false;
const searchRecords = [], metricsMap = new Map();

// Wrappers seguros de localStorage e estado inicial de colapso.
const storage = {
  get: (k, fb) => { try { return JSON.parse(localStorage.getItem(k)) ?? fb; } catch { return fb; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const collapsedState = storage.get(STORAGE.collapsed, Object.fromEntries(categories.map((c) => [c.id, true])));

// Helpers de texto, URL, normalização de chaves ("/" vs "\") e criação de nós DOM.
const cleanLabel = (s) => String(s || "").replace(/^\d+_\s*/, "");
const encodePath = (p) => String(p || "").split("/").map(encodeURIComponent).join("/");
const normalizeKey = (k) => String(k || "").replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "class") node.className = v;
    else if (k === "dataset") Object.assign(node.dataset, v);
    else if (k.startsWith("on")) node.addEventListener(k.slice(2).toLowerCase(), v);
    else node.setAttribute(k, v);
  }
  for (const ch of children.flat()) if (ch != null) node.append(ch instanceof Node ? ch : document.createTextNode(String(ch)));
  return node;
}

// Carrega `projects-data.js` e indexa `window.Certifications` / `window.Legacy` por pasta.
function loadCentralProjectsData(src = "projects-data.js") {
  return new Promise((resolve, reject) => {
    const script = el("script", { src: encodePath(src) });
    script.onload = () => {
      script.remove();
      resolve({ certifications: window.Certifications ?? window.PROJECTS_SUMMARY_BY_FOLDER ?? null, legacy: window.Legacy ?? null });
    };
    script.onerror = () => { script.remove(); reject(new Error(`Falha ao carregar ${src}.`)); };
    document.head.appendChild(script);
  });
}
function indexMetricsDictionary(dict, categoryId) {
  if (!dict || typeof dict !== "object") return;
  for (const [k, v] of Object.entries(dict)) if (v && typeof v === "object") metricsMap.set(normalizeKey(k), { ...v, categoryId });
}
async function loadAllProjectData() {
  try {
    const { certifications, legacy } = await loadCentralProjectsData("projects-data.js");
    if (!certifications && !legacy) throw new Error("window.Certifications e window.Legacy não encontrados.");
    indexMetricsDictionary(certifications, "certifications");
    indexMetricsDictionary(legacy, "legacy");
  } catch (err) { dataError = true; console.error(err); }
  dataLoaded = true;
  // [PESQUISA] Revalida o dropdown assim que os dados terminam de carregar.
  renderSearchResults(dom.search.value);
  render();
}

// [PESQUISA] Dropdown de pesquisa (filtrado ou expandido).
function renderSearchResults(query) {
  const q = query.toLowerCase().trim(), show = showAllResults || q.length > 0;
  const label = showAllResults ? "Fechar lista de projetos" : "Mostrar todos os projetos";
  dom.search.setAttribute("aria-expanded", String(show));
  dom.toggle.setAttribute("aria-expanded", String(show));
  dom.toggle.setAttribute("aria-label", label);
  dom.toggle.title = label;
  dom.toggle.classList.toggle("search-toggle--expanded", showAllResults);
  if (!show) return dom.results.replaceChildren(), dom.results.classList.add("hidden"), 0;
  // Filtra `searchRecords` pelo termo atual (ou devolve tudo quando expandido).
  const matches = searchRecords.filter((r) => !q || r.searchText.includes(q));
  const status = !dataLoaded ? "A carregar dados..." : !matches.length ? "Pesquisa individual indisponível (projects-data.js contém apenas resumos por secção)." : null;
  dom.results.replaceChildren(
    ...matches.map((r) => el("a", { class: "search-result", href: r.href, role: "option" }, el("span", { class: "search-result-title" }, r.title), el("span", { class: "search-result-category" }, r.category))),
    ...(status ? [el("p", { class: "search-result-status" }, status)] : [])
  );
  dom.results.classList.remove("hidden");
  return matches.length;
}

// Cartão de certificação/legacy: sem "Total" nos legacys; badge `X/Y Concluídos` com cor `--wip` até ficar completo.
function renderCard(category, item) {
  const sourceFolder = `${category.baseFolder}/${item.folder}`, isCert = category.id === "certifications";
  const m = metricsMap.get(normalizeKey(sourceFolder)), children = [];
  if (!dataLoaded) children.push(el("span", { class: "project-counts" }, "A carregar dados..."));
  else if (dataError || !m) children.push(el("span", { class: "project-counts" }, "Sem dados em projects-data.js."));
  else if (isCert) {
    children.push(m.hasKinds
      ? el("span", { class: "project-badges" }, el("span", { class: "project-badge project-badge--workshop" }, `${m.workshops ?? 0} Workshops`), el("span", { class: "project-badge project-badge--lab" }, `${m.labs ?? 0} Labs`))
      : el("span", { class: "project-counts" }, "Workshops e labs: sem classificação nos dados"));
  }
  children.push(el("span", { class: "project-title" }, cleanLabel(item.title)));
  if (m && !dataError) {
    const completed = m.completed ?? 0, total = m.total ?? 0;
    const allDone = Boolean(m.isComplete) || (total > 0 && completed === total);
    children.push(el("span", { class: `project-badge ${allDone ? "project-badge--done" : "project-badge--wip"}` }, allDone && isCert ? "Concluído" : total > 0 ? `${completed}/${total} Concluídos` : `${completed} Concluídos`));
  }
  return el("a", { class: ["project-card", "project-card--with-metrics", m?.isComplete && "project-card--complete"].filter(Boolean).join(" "), href: encodePath(`${sourceFolder}/index.html`) }, ...children);
}

// Renderiza secções visíveis com persistência de colapso.
function render() {
  dom.sections.replaceChildren(...categories.filter((c) => activeFilter === "all" || activeFilter === c.id).map((cat) => {
    const collapsed = Boolean(collapsedState[cat.id]);
    const grid = el("div", { class: `projects-grid${collapsed ? " collapsed" : ""}` }, ...cat.items.map((item) => renderCard(cat, item)));
    const toggleBtn = el("button", {
      type: "button", class: "collapse-btn", "aria-expanded": String(!collapsed),
      onClick: () => { const next = grid.classList.toggle("collapsed"); toggleBtn.setAttribute("aria-expanded", String(!next)); collapsedState[cat.id] = next; storage.set(STORAGE.collapsed, collapsedState); }
    }, el("span", { class: "collapse-arrow", "aria-hidden": "true" }, "▾"), el("span", {}, cat.title), el("span", { class: "count-badge" }, cat.items.length));
    return el("section", { class: "category-section" }, el("h2", { class: "category-title" }, toggleBtn), grid);
  }));
}

// Eventos de pesquisa, filtros e tema escuro/claro.
// [PESQUISA] Filtra em tempo real conforme o utilizador escreve.
dom.search.addEventListener("input", () => { showAllResults = false; renderSearchResults(dom.search.value); });
// [PESQUISA] Alterna entre mostrar todos os projetos e fechar o dropdown.
dom.toggle.addEventListener("click", () => { showAllResults = !showAllResults; if (showAllResults) dom.search.value = ""; renderSearchResults(dom.search.value); });
dom.tabs.forEach((btn) => btn.addEventListener("click", () => { dom.tabs.forEach((b) => b.classList.toggle("active", b === btn)); activeFilter = btn.dataset.filter; render(); }));
const syncTheme = () => { const dark = document.body.classList.toggle("dark-mode", localStorage.getItem(STORAGE.theme) !== "light"); dom.theme.textContent = dark ? "☀️ Modo Claro" : "🌙 Modo Escuro"; };
if (!localStorage.getItem(STORAGE.theme)) localStorage.setItem(STORAGE.theme, "dark");
dom.theme.addEventListener("click", () => { localStorage.setItem(STORAGE.theme, document.body.classList.contains("dark-mode") ? "light" : "dark"); syncTheme(); });

// Arranque inicial.
// [PESQUISA] Inicializa o estado visual do dropdown com o valor atual do input.
syncTheme(); render(); renderSearchResults(dom.search.value); loadAllProjectData();