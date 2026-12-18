const categories = [
  {
    id: "certifications",
    title: "Certifications",
    baseFolder: "Certifications",
    items: [
      { title: "Foundational C# with Microsoft", folder: "1_Foundational C# with Microsoft" },
      { title: "Responsive Web Design", folder: "2_Responsive Web Design" },
      { title: "JavaScript", folder: "3_JavaScript" },
      { title: "Front-End Development Libraries", folder: "4_Front-End Development Libraries" },
      { title: "Python", folder: "5_Python" },
      { title: "Relational Database", folder: "6_Relational Database" },
      { title: "Back-End Development and APIs", folder: "7_Back-End Development and APIs" }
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
const noResults = document.getElementById("no-results");
const themeToggle = document.getElementById("theme-toggle");
const tabButtons = document.querySelectorAll(".tab-btn");

let activeFilter = "all";

const COLLAPSED_STORAGE_KEY = "fcc-collapsed-v3";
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

function encodePath(baseFolder, folder) {
  return `${baseFolder}/${folder}/index.html`
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

function render() {
  const query = searchInput.value.toLowerCase().trim();
  const isSearching = query.length > 0;
  sectionsContainer.innerHTML = "";
  let totalVisible = 0;

  categories.forEach((category) => {
    if (activeFilter !== "all" && activeFilter !== category.id) {
      return;
    }

    const filteredItems = category.items.filter(
      (item) =>
        item.title.toLowerCase().includes(query) ||
        item.folder.toLowerCase().includes(query)
    );

    if (filteredItems.length === 0) {
      return;
    }

    totalVisible += filteredItems.length;
    const isCollapsed = isSearching ? false : Boolean(collapsedState[category.id]);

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
      card.href = encodePath(category.baseFolder, item.folder);
      card.innerHTML = `<span class="project-title">${formatDisplayLabel(item.title)}</span>`;
      grid.appendChild(card);
    });

    heading.appendChild(toggleBtn);
    section.appendChild(heading);
    section.appendChild(grid);
    sectionsContainer.appendChild(section);
  });

  noResults.classList.toggle("hidden", totalVisible > 0);
}

searchInput.addEventListener("input", render);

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
