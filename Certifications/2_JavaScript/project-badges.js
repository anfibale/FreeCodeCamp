(function () {
  function getProjectKindInfo(project) {
    const rawKind = String((project && project.kind) || "").toLowerCase();
    const folder = String((project && (project.folder || project.path)) || "").toLowerCase();
    const title = String((project && project.title) || "").toLowerCase();

    if (
      rawKind === "bonus" ||
      rawKind === "bonus project" ||
      rawKind === "bonus projects" ||
      folder.includes("bonus") ||
      title.includes("bonus project")
    ) {
      return { key: "bonus", label: "Bonus Project" };
    }
    if (rawKind === "lab" || folder.includes("(lab)")) {
      return { key: "lab", label: "Lab" };
    }
    if (rawKind === "workshop" || folder.includes("(workshop)")) {
      return { key: "workshop", label: "Workshop" };
    }
    return { key: "other", label: "Projeto" };
  }

  function createProjectBadge(project) {
    const info = getProjectKindInfo(project);
    const badge = document.createElement("span");
    badge.className = `project-badge project-badge--${info.key}`;
    badge.textContent = info.label;
    return badge;
  }

  function createStatusBadge(project) {
    const isWip = Boolean(project && project.wip);
    const badge = document.createElement("span");
    badge.className = `project-badge ${isWip ? "project-badge--wip" : "project-badge--done"}`;
    badge.textContent = isWip ? "Em desenvolvimento" : "Concluído";
    return badge;
  }

  function getProjectsData() {
    const candidates = [
      window.CERT_PROJECTS_DATA,
      window.CERT_2_PROJECTS_DATA,
      window.PROJECTS_DATA,
      window.FCC_PROJECTS,
      window.projectsData
    ];
    for (const item of candidates) {
      if (Array.isArray(item) && item.length) return item;
      if (item && Array.isArray(item.projects)) return item.projects;
    }
    return [];
  }

  function findCurrentProject(data) {
    const decodedPath = decodeURIComponent(window.location.pathname || "").replace(/\\/g, "/").toLowerCase();
    if (!decodedPath) return null;

    let best = null;
    let bestLen = 0;

    for (const p of data) {
      const rel = String(p.path || p.folder || "").replace(/\\/g, "/").toLowerCase();
      if (!rel) continue;
      if (decodedPath.endsWith("/" + rel + "/index.html") || decodedPath.includes("/" + rel + "/")) {
        if (rel.length > bestLen) {
          best = p;
          bestLen = rel.length;
        }
      }
    }
    return best;
  }

  function syncProjectHeader() {
    const headerBadges = document.querySelector(".console-title-group .project-header-badges");
    if (!headerBadges) return;

    const data = getProjectsData();
    if (!data.length) return;

    const project = findCurrentProject(data);
    if (!project) return;

    headerBadges.innerHTML = "";
    headerBadges.appendChild(createProjectBadge(project));
    headerBadges.appendChild(createStatusBadge(project));
  }

  window.getProjectKindInfo = getProjectKindInfo;
  window.createProjectBadge = createProjectBadge;
  window.syncProjectHeader = syncProjectHeader;

  function hydrateCards() {
    const data = getProjectsData();
    if (!data.length) return;

    const byPath = [];
    const byTitle = new Map();

    for (const p of data) {
      const normPath = String(p.path || p.folder || "").replace(/\\/g, "/").toLowerCase();
      if (normPath) byPath.push({ normPath, p });
      if (p.title) {
        const key = String(p.title).trim().toLowerCase();
        if (!byTitle.has(key)) byTitle.set(key, p);
      }
    }

    const selector = [
      "a.project-card",
      "a.project-item",
      ".project-card",
      ".project-item",
      ".project-row",
      ".projects-list a",
      ".module-projects a",
      "[data-project-path]",
      "[data-folder]"
    ].join(", ");

    const cards = document.querySelectorAll(selector);
    for (const el of cards) {
      if (el.querySelector(".project-badge")) continue;

      const attrPath = String(
        el.getAttribute("href") ||
        el.getAttribute("data-project-path") ||
        el.getAttribute("data-folder") ||
        ""
      ).replace(/\\/g, "/").toLowerCase();

      let matched = null;
      if (attrPath) {
        const hit = byPath.find(({ normPath }) => attrPath.includes(normPath) || normPath.includes(attrPath));
        if (hit) matched = hit.p;
      }

      if (!matched) {
        const text = String(el.textContent || "").trim().toLowerCase();
        for (const [title, p] of byTitle.entries()) {
          if (text === title || text.startsWith(title + " ")) {
            matched = p;
            break;
          }
        }
      }

      if (matched) {
        el.appendChild(createProjectBadge(matched));
      }
    }
  }

  function scheduleHydrate() {
    syncProjectHeader();
    hydrateCards();
    requestAnimationFrame(() => {
      syncProjectHeader();
      hydrateCards();
    });
    setTimeout(() => {
      syncProjectHeader();
      hydrateCards();
    }, 80);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", scheduleHydrate);
  } else {
    scheduleHydrate();
  }

  document.addEventListener("click", (ev) => {
    if (ev.target.closest("button, [role=\"button\"], .filter-btn, .track-header, .module-header")) {
      scheduleHydrate();
    }
  });

  const root = document.body || document.documentElement;
  const observer = new MutationObserver(() => {
    clearTimeout(observer._t);
    observer._t = setTimeout(scheduleHydrate, 40);
  });
  observer.observe(root, { childList: true, subtree: true });
})();
