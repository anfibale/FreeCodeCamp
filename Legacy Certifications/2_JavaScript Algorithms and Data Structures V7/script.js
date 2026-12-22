// Referências principais do DOM para secções, estado vazio e alternância de tema.
const sectionsContainer = document.getElementById("sections-container");
const noResults = document.getElementById("no-results");
const themeToggle = document.getElementById("theme-toggle");

// Identificador da certificação legada usado como fallback de título.
const certKey = document.body.dataset.certKey || "legacy-cert";

// Lê a lista de projetos a partir de `window.LEGACY_PROJECTS` (com fallbacks defensivos).
function getProjectsSource() {
  const candidates = [
    window.LEGACY_PROJECTS,
    window.FCC_LEGACY_PROJECTS,
    window.ALL_PROJECTS_DATA,
    window.PROJECTS_DATA
  ];

  for (const source of candidates) {
    if (Array.isArray(source)) return source;
  }

  return [];
}

// Comparação natural (suporta números embutidos e ignora diferenças básicas de caixa/acentos).
function naturalCompare(a, b) {
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
}

// Escapa caracteres especiais para evitar quebras ou injeção HTML ao montar templates.
function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Normaliza separadores de caminho para compatibilidade entre Windows e POSIX.
function normalizePath(value) {
  return String(value || "").replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
}

// Remove o prefixo numérico inicial de um rótulo ou nome de pasta.
function formatDisplayLabel(label) {
  return String(label || "").replace(/^\d+[\s._-]*/, "");
}

// Devolve o último segmento de um caminho (normalmente o nome da pasta do projeto).
function getFolderSegment(item) {
  const source = item?.folder || item?.path || "";
  const parts = normalizePath(source).split("/").filter(Boolean);
  return parts.at(-1) || "";
}

// Extrai o número inicial da pasta para ordenação numérica real.
function leadingFolderOrder(item) {
  const candidates = [
    getFolderSegment(item),
    item?.folder,
    item?.path,
    item?.title,
    item?.module
  ];

  for (const candidate of candidates) {
    // Prioriza prefixos numéricos seguidos de separador (ex.: "10_Projeto").
    const prefixedMatch = String(candidate || "").match(/(?:^|[\\/])?(\d+)[\s._-]/);
    if (prefixedMatch) return Number(prefixedMatch[1]);

    // Fallback para strings que comecem diretamente por dígitos.
    const startsWithDigits = String(candidate || "").match(/^(\d+)/);
    if (startsWithDigits) return Number(startsWithDigits[1]);
  }

  return Number.POSITIVE_INFINITY;
}

// Constrói o URL relativo para `index.html` do projeto codificando cada segmento.
function buildHref(relPath, fallbackFolder = "") {
  const raw = normalizePath(relPath || fallbackFolder);
  if (!raw) return "index.html";

  const target = raw.endsWith("/index.html") || raw === "index.html" ? raw : `${raw}/index.html`;
  return target
    .split("/")
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

// Avalia apenas o projeto atual (`wip === false` => concluído; caso contrário => WIP).
function getProjectStatus(item) {
  const isDone = item?.wip === false;
  return {
    isDone,
    isWip: !isDone,
    badgeClass: isDone ? "project-badge--done" : "project-badge--wip",
    label: isDone ? "Concluído" : "Em desenvolvimento"
  };
}

// Ordena e renderiza os cartões clicáveis da certificação legada.
function render() {
  if (!sectionsContainer) return;

  const rawProjects = getProjectsSource();
  sectionsContainer.innerHTML = "";

  const sorted = rawProjects.slice().sort((a, b) => {
    const folderA = getFolderSegment(a);
    const folderB = getFolderSegment(b);
    const orderA = leadingFolderOrder(a);
    const orderB = leadingFolderOrder(b);

    // 1) Ordenação numérica pelo prefixo da pasta.
    if (orderA !== orderB) return orderA - orderB;

    // 2) Desempate natural pelo nome da pasta e, por fim, pelo título.
    const byFolder = naturalCompare(folderA, folderB);
    if (byFolder !== 0) return byFolder;

    return naturalCompare(a?.title || "", b?.title || "");
  });

  if (sorted.length > 0) {
    const rawFolderName = (sorted[0] && sorted[0].module) || certKey;
    const sectionTitle = `Legacy - ${formatDisplayLabel(rawFolderName)}`;

    const section = document.createElement("section");
    section.className = "category-section";

    const heading = document.createElement("h2");
    heading.className = "category-title";
    heading.innerHTML = `
      <span>${escapeHtml(sectionTitle)}</span>
      <span class="count-badge">${sorted.length}</span>
    `;

    const grid = document.createElement("div");
    grid.className = "projects-grid";

    sorted.forEach((item) => {
      const status = getProjectStatus(item);
      const href = buildHref(item.path, item.folder);
      const displayTitle = formatDisplayLabel(item.title || getFolderSegment(item));

      const card = document.createElement("a");
      card.className = status.isDone
        ? "project-card project-card--done project-card--complete"
        : "project-card project-card--wip";
      card.href = href;
      card.dataset.wip = String(status.isWip);

      card.innerHTML = `
        <span class="project-title">${escapeHtml(displayTitle)}</span>
        <span class="project-badge ${status.badgeClass}">${escapeHtml(status.label)}</span>
      `;
      grid.appendChild(card);
    });

    section.appendChild(heading);
    section.appendChild(grid);
    sectionsContainer.appendChild(section);
  }

  if (noResults) {
    noResults.classList.toggle("hidden", sorted.length > 0);
  }
}

// Sincroniza o rótulo do botão de tema com o estado atual em `document.body`.
function updateThemeButton() {
  if (!themeToggle) return;
  const isDark = document.body.classList.contains("dark-mode");
  themeToggle.textContent = isDark ? "☀️ Modo Claro" : "🌙 Modo Escuro";
}

// Inicializa o tema persistido (padrão: modo escuro).
const savedTheme = localStorage.getItem("fcc-theme");
if (savedTheme === "light") {
  document.body.classList.remove("dark-mode");
} else {
  document.body.classList.add("dark-mode");
  if (!savedTheme) localStorage.setItem("fcc-theme", "dark");
}

// Alterna entre modo claro e escuro e guarda a preferência.
themeToggle?.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
  localStorage.setItem(
    "fcc-theme",
    document.body.classList.contains("dark-mode") ? "dark" : "light"
  );
  updateThemeButton();
});

// Arranque inicial (garante renderização mesmo se o script não usar `defer`).
function init() {
  updateThemeButton();
  render();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init, { once: true });
} else {
  init();
}