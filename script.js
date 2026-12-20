const categories = [
  {
    id: "certifications",
    title: "Certifications",
    baseFolder: "Certifications",
    items: [
      { title: "Responsive Web Design", folder: "1_Responsive Web Design" },
      { title: "JavaScript", folder: "2_JavaScript" },
      { title: "Front-End Development Libraries", folder: "3_Front-End Development Libraries" },
      { title: "Python", folder: "4_Python" },
      { title: "Relational Database", folder: "5_Relational Database" },
      { title: "Back-End Development and APIs", folder: "6_Back-End Development and APIs" }
    ]
  },
  {
    id: "legacy",
    title: "Legacy Certifications",
    baseFolder: "Legacy Certifications",
    items: [
      { title: "Responsive Web Design V8", folder: "1_Responsive Web Design V8" },
      { title: "JavaScript Algorithms and Data Structures V7", folder: "2_JavaScript Algorithms and Data Structures V7" },
      { title: "Front-End Development Libraries V8", folder: "3_Front-End Development Libraries V8" },
      { title: "Data Visualisation V8", folder: "4_Data Visualisation V8" },
      { title: "Back-End Development and APIs", folder: "5_Back-End Development and APIs" },
      { title: "Information Security and Quality Assurance", folder: "6_Information Security and Quality Assurance" },
      { title: "Front-End", folder: "7_Front-End" },
      { title: "JavaScript Algorithms and Data Structures V8", folder: "8_JavaScript Algorithms and Data Structures V8" },
      { title: "Back-End", folder: "9_Back-End" },
      { title: "Legacy Data Visualization", folder: "10_Legacy Data Visualization" },
      { title: "Relational Database V8", folder: "11_Relational Database V8" },
      { title: "Quality Assurance", folder: "12_Quality Assurance" },
      { title: "Scientific Computing with Python", folder: "13_Scientific Computing with Python" },
      { title: "Data Analysis with Python", folder: "14_Data Analysis with Python" },
      { title: "Information Security", folder: "15_Information Security" },
      { title: "Machine Learning with Python", folder: "16_Machine Learning with Python" },
      { title: "College Algebra with Python", folder: "17_College Algebra with Python" }
    ]
  }
];

const sectionsContainer = document.getElementById("sections-container");
const searchInput = document.getElementById("search-input");
const projectSearchToggle = document.getElementById("project-search-toggle");
const projectSearchResults = document.getElementById("project-search-results");
const themeToggle = document.getElementById("theme-toggle");
const tabButtons = document.querySelectorAll(".tab-btn");
const searchableProjectData = categories.flatMap((category) =>
  category.items.map((item) => ({
    ...item,
    categoryId: category.id,
    sourceFolder: `${category.baseFolder}/${item.folder}`
  }))
);

let activeFilter = "all";
let showAllProjectResults = false;

const COLLAPSED_STORAGE_KEY = "fcc-collapsed-v3";
const projectSearchRecords = [];
let projectIndexLoaded = false;
const savedCollapsed = localStorage.getItem(COLLAPSED_STORAGE_KEY);
const collapsedState = savedCollapsed
  ? JSON.parse(savedCollapsed)
  : Object.fromEntries(categories.map((cat) => [cat.id, true]));

if (!savedCollapsed) {
  localStorage.setItem(COLLAPSED_STORAGE_KEY, JSON.stringify(collapsedState));
}

function formatDisplayLabel(label) {
  return String(label || "").replace(/^\d+_\s*/, "");
}

function encodePath(path) {
  return path
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

const projectMetrics = new Map();

function loadProjectRecords(item) {
  return new Promise((resolve, reject) => {
    const previousArrays = new Set(
      Object.keys(window)
        .map((key) => window[key])
        .filter(Array.isArray)
    );
    const script = document.createElement("script");
    script.src = encodePath(`${item.sourceFolder}/projects-data.js`);
    script.onload = () => {
      script.remove();
      const newArrays = new Set(
        Object.keys(window)
          .map((key) => window[key])
          .filter((value) => Array.isArray(value) && !previousArrays.has(value))
      );

      if (newArrays.size !== 1) {
        reject(new Error(`Não foi possível identificar os projetos em ${item.sourceFolder}.`));
        return;
      }

      resolve(newArrays.values().next().value);
    };
    script.onerror = () => {
      script.remove();
      reject(new Error(`Não foi possível carregar ${item.sourceFolder}/projects-data.js.`));
    };
    document.head.appendChild(script);
  });
}

function summarizeProjects(records) {
  const hasKinds = records.every(
    (project) => project.kind === "workshop" || project.kind === "lab"
  );
  const hasStatuses = records.every((project) => typeof project.wip === "boolean");
  const completed = records.filter((project) => project.wip === false).length;

  return {
    workshops: records.filter((project) => project.kind === "workshop").length,
    labs: records.filter((project) => project.kind === "lab").length,
    completed,
    hasKinds,
    hasStatuses,
    isComplete: hasStatuses && records.length > 0 && completed === records.length
  };
}

async function loadAllProjectData() {
  for (const item of searchableProjectData) {
    try {
      const records = await loadProjectRecords(item);
      if (records.length === 0) {
        throw new Error(`Não há projetos listados em ${item.sourceFolder}/projects-data.js.`);
      }
      if (item.categoryId === "certifications") {
        projectMetrics.set(item.sourceFolder, summarizeProjects(records));
      }

      records.forEach((project) => {
        const projectPath = project.path || project.folder;
        if (!project.title || !projectPath) {
          throw new Error(`Projeto sem nome ou caminho em ${item.sourceFolder}/projects-data.js.`);
        }

        projectSearchRecords.push({
          title: formatDisplayLabel(project.title),
          category: `${formatDisplayLabel(item.title)} · ${
            item.categoryId === "legacy" ? "Legacy" : "Certificação"
          }`,
          href: encodePath(`${item.sourceFolder}/${projectPath}/index.html`),
          searchText: project.title.toLowerCase()
        });
      });
    } catch (error) {
      if (item.categoryId === "certifications") {
        projectMetrics.set(item.sourceFolder, { error: true });
      }
      console.error(error);
    }
    renderProjectSearchResults(searchInput.value);
  }

  projectIndexLoaded = true;
  renderProjectSearchResults(searchInput.value);
  render();
}

function renderProjectSearchResults(query) {
  projectSearchResults.innerHTML = "";
  const normalizedQuery = query.toLowerCase().trim();
  const shouldShow = showAllProjectResults || normalizedQuery.length > 0;
  searchInput.setAttribute("aria-expanded", String(shouldShow));
  projectSearchToggle.setAttribute("aria-expanded", String(shouldShow));
  projectSearchToggle.setAttribute(
    "aria-label",
    showAllProjectResults ? "Fechar lista de projetos" : "Mostrar todos os projetos"
  );
  projectSearchToggle.title = showAllProjectResults
    ? "Fechar lista de projetos"
    : "Mostrar todos os projetos";
  projectSearchToggle.classList.toggle("search-toggle--expanded", showAllProjectResults);

  if (!shouldShow) {
    projectSearchResults.classList.add("hidden");
    return 0;
  }

  const matches = projectSearchRecords.filter((project) =>
    !normalizedQuery || project.searchText.includes(normalizedQuery)
  );

  matches.forEach((project) => {
    const result = document.createElement("a");
    result.className = "search-result";
    result.href = project.href;
    result.setAttribute("role", "option");

    const title = document.createElement("span");
    title.className = "search-result-title";
    title.textContent = project.title;

    const category = document.createElement("span");
    category.className = "search-result-category";
    category.textContent = project.category;

    result.append(title, category);
    projectSearchResults.appendChild(result);
  });

  if (!projectIndexLoaded) {
    const status = document.createElement("p");
    status.className = "search-result-status";
    status.textContent = "A carregar projetos...";
    projectSearchResults.appendChild(status);
  } else if (matches.length === 0) {
    const status = document.createElement("p");
    status.className = "search-result-status";
    status.textContent = "Nenhum projeto encontrado.";
    projectSearchResults.appendChild(status);
  }

  projectSearchResults.classList.remove("hidden");

  return matches.length;
}

function render() {
  sectionsContainer.innerHTML = "";

  categories.forEach((category) => {
    if (activeFilter !== "all" && activeFilter !== category.id) {
      return;
    }

    const filteredItems = category.items;
    const isCollapsed = Boolean(collapsedState[category.id]);

    const section = document.createElement("section");
    section.className = "category-section";

    const heading = document.createElement("h2");
    heading.className = "category-title";

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "collapse-btn";
    toggleBtn.setAttribute("aria-expanded", String(!isCollapsed));
    toggleBtn.innerHTML = `
      <span class="collapse-arrow" aria-hidden="true">▾</span>
      <span>${category.title}</span>
      <span class="count-badge">${filteredItems.length}</span>
    `;

    const grid = document.createElement("div");
    grid.className = isCollapsed ? "projects-grid collapsed" : "projects-grid";

    toggleBtn.addEventListener("click", () => {
      const currentlyCollapsed = grid.classList.toggle("collapsed");
      toggleBtn.setAttribute("aria-expanded", String(!currentlyCollapsed));
      collapsedState[category.id] = currentlyCollapsed;
      localStorage.setItem(COLLAPSED_STORAGE_KEY, JSON.stringify(collapsedState));
    });

    filteredItems.forEach((item) => {
      const card = document.createElement("a");
      card.className = "project-card";
      card.href = encodePath(`${category.baseFolder}/${item.folder}/index.html`);
      const sourceFolder = `${category.baseFolder}/${item.folder}`;
      const hasMetrics = category.id === "certifications";
      const metrics = hasMetrics ? projectMetrics.get(sourceFolder) : null;

      if (hasMetrics) {
        card.classList.add("project-card--with-metrics");

        if (metrics && metrics.isComplete) {
          card.classList.add("project-card--complete");
        }

        const counts = document.createElement("span");
        counts.className = "project-counts";
        if (!metrics) {
          counts.textContent = "A carregar dados dos projetos...";
        } else if (metrics.error) {
          counts.textContent = "Não foi possível carregar as contagens.";
        } else if (metrics.hasKinds) {
          counts.className = "project-badges";

          const workshopBadge = document.createElement("span");
          workshopBadge.className = "project-badge project-badge--workshop";
          workshopBadge.textContent = `${metrics.workshops} Workshops`;

          const labBadge = document.createElement("span");
          labBadge.className = "project-badge project-badge--lab";
          labBadge.textContent = `${metrics.labs} Labs`;

          counts.append(workshopBadge, labBadge);
        } else {
          counts.textContent = "Workshops e labs: sem classificação nos dados";
        }
        card.appendChild(counts);
      }

      const title = document.createElement("span");
      title.className = "project-title";
      title.textContent = formatDisplayLabel(item.title);
      if (hasMetrics) {
        card.appendChild(title);
      } else {
        card.innerHTML = `<span class="project-title">${formatDisplayLabel(item.title)}</span>`;
      }

      if (hasMetrics && metrics && !metrics.error && !metrics.isComplete) {
        const completed = document.createElement("span");
        completed.className = "project-badge project-badge--done";
        completed.textContent = `${metrics.completed} Concluídos`;
        card.appendChild(completed);
      }

      grid.appendChild(card);
    });

    heading.appendChild(toggleBtn);
    section.appendChild(heading);
    section.appendChild(grid);
    sectionsContainer.appendChild(section);
  });

}

searchInput.addEventListener("input", () => {
  showAllProjectResults = false;
  renderProjectSearchResults(searchInput.value);
});

projectSearchToggle.addEventListener("click", () => {
  showAllProjectResults = !showAllProjectResults;
  if (showAllProjectResults) {
    searchInput.value = "";
  }
  renderProjectSearchResults(searchInput.value);
});

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    tabButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeFilter = btn.dataset.filter;
    render();
  });
});

function updateThemeButton() {
  const isDark = document.body.classList.contains("dark-mode");
  themeToggle.textContent = isDark ? "☀️ Modo Claro" : "🌙 Modo Escuro";
}

const savedTheme = localStorage.getItem("fcc-theme");
if (savedTheme === "light") {
  document.body.classList.remove("dark-mode");
} else {
  document.body.classList.add("dark-mode");
  if (!savedTheme) {
    localStorage.setItem("fcc-theme", "dark");
  }
}

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
  localStorage.setItem(
    "fcc-theme",
    document.body.classList.contains("dark-mode") ? "dark" : "light"
  );
  updateThemeButton();
});

updateThemeButton();
render();
renderProjectSearchResults(searchInput.value);
loadAllProjectData();