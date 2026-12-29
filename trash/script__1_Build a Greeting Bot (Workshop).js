// ==========================================================================
// FUNÇÃO: Navegação entre projetos (Anterior / Próximo)
// ==========================================================================
function initProjectNavigation() {
  const projects =
    window.CERT_PROJECTS_DATA ||
    window.PROJECTS_DATA ||
    window.JS_PROJECTS_DATA ||
    [];

  if (!Array.isArray(projects) || !projects.length) return;

  const segments = decodeURIComponent(window.location.pathname)
    .split("/")
    .filter(Boolean);
  const currentIndex = projects.findIndex((item) =>
    segments.includes(item.folder)
  );
  if (currentIndex === -1) return;

  const resolveProjectUrl = (targetItem) => {
    const rel = String(targetItem?.path || targetItem?.folder || "").replace(/^\/+|\/+$/g, "");
    if (!rel) return null;
    return new URL(`../../${rel}/index.html`, window.location.href).href;
  };

  const prevItem = projects[currentIndex - 1];
  const nextItem = projects[currentIndex + 1];

  if (prevProjectBtn && prevItem) {
    prevProjectBtn.disabled = false;
    prevProjectBtn.addEventListener("click", () => {
      const url = resolveProjectUrl(prevItem);
      if (url) window.location.href = url;
    });
  }

  if (nextProjectBtn && nextItem) {
    nextProjectBtn.disabled = false;
    nextProjectBtn.addEventListener("click", () => {
      const url = resolveProjectUrl(nextItem);
      if (url) window.location.href = url;
    });
  }
}

// ==========================================================================
// FUNÇÃO: Badges do projeto no cabeçalho
// ==========================================================================
function initProjectBadges() {
  const badges = document.querySelector(".project-header-badges");
  const projects =
    window.CERT_PROJECTS_DATA ||
    window.PROJECTS_DATA ||
    window.JS_PROJECTS_DATA ||
    [];

  if (!badges || !projects.length) return;

  const segments = decodeURIComponent(window.location.pathname)
    .split("/")
    .filter(Boolean);
  const folderName = segments.find((segment) =>
    projects.some((item) => item.folder === segment)
  );
  const project = projects.find((item) => item.folder === folderName);

  if (!project) return;

  const kind = project.kind === "lab" ? "lab" : "workshop";
  const kindLabel = kind === "workshop" ? "Workshop" : "Lab";
  const statusClass = project.wip ? "project-badge--wip" : "project-badge--done";
  const statusLabel = project.wip ? "Em desenvolvimento" : "Concluído";

  badges.innerHTML =
    `<span class="project-badge project-badge--${kind}">${kindLabel}</span>` +
    `<span class="project-badge ${statusClass}">${statusLabel}</span>`;
}

// ==========================================================================
// FUNÇÃO: Breadcrumb e título do projeto
// ==========================================================================
function initBreadcrumbAndTitle() {
  const breadcrumb = document.querySelector(
    ".breadcrumb-bar .header-context[data-breadcrumb-root]"
  );
  const title = document.querySelector(".console-title-group h2");
  if (!breadcrumb) return;

  const rootName = breadcrumb.dataset.breadcrumbRoot || "Certifications";
  const segments = decodeURIComponent(window.location.pathname)
    .split("/")
    .filter(Boolean);
  const rootIndex = segments.lastIndexOf(rootName);
  if (rootIndex === -1) return;

  const trail = segments.slice(rootIndex + 1);
  if (trail.at(-1)?.toLowerCase() === "index.html") trail.pop();

  const clean = trail
    .map((segment) =>
      segment
        .replace(/^\d+_/, "")
        .replace(/\s*\([^)]*\)\s*$/, "")
        .replace(/[_-]+/g, " ")
        .trim()
    )
    .filter(Boolean);

  if (!clean.length) return;
  const projectName = clean.pop();
  if (title && projectName) title.textContent = projectName;
  if (projectName) document.title = `${projectName} - freeCodeCamp`;
  breadcrumb.textContent = clean.join(" / ");
}

// ==========================================================================
// INICIALIZAÇÃO
// ==========================================================================
initProjectBadges();
initBreadcrumbAndTitle();
initProjectNavigation();