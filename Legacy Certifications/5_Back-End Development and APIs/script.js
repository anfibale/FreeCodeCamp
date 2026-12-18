const sectionsContainer = document.getElementById("sections-container");
const noResults = document.getElementById("no-results");
const themeToggle = document.getElementById("theme-toggle");

const rawProjects = Array.isArray(window.FCC_LEGACY_PROJECTS) ? window.FCC_LEGACY_PROJECTS : [];
const certKey = document.body.dataset.certKey || "legacy-cert";

function naturalCompare(a, b) {
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
}

function formatDisplayLabel(label) {
  return String(label || "").replace(/^\d+_\s*/, "");
}

function leadingOrder(label) {
  const match = String(label || "").match(/^(\d+)_/);
  return match ? Number(match[1]) : Number.POSITIVE_INFINITY;
}

function buildHref(relPath) {
  return `${relPath}/index.html`
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

function render() {
  sectionsContainer.innerHTML = "";

  const sorted = rawProjects.slice().sort((a, b) => {
    const oa = leadingOrder(a.title);
    const ob = leadingOrder(b.title);
    if (oa !== ob) return oa - ob;
    return naturalCompare(a.title, b.title);
  });

  if (sorted.length > 0) {
    const rawFolderName = (sorted[0] && sorted[0].module) || certKey;
    const sectionTitle = `Legacy - ${formatDisplayLabel(rawFolderName)}`;

    const section = document.createElement("section");
    section.className = "category-section";

    const heading = document.createElement("h2");
    heading.className = "category-title";
    heading.innerHTML = `
      <span>${sectionTitle}</span>
      <span class="count-badge">${sorted.length}</span>
    `;

    const grid = document.createElement("div");
    grid.className = "projects-grid";

    sorted.forEach((item) => {
      const card = document.createElement("a");
      card.className = "project-card";
      card.href = buildHref(item.path);
      card.innerHTML = `<span class="project-title">${formatDisplayLabel(item.title)}</span>`;
      grid.appendChild(card);
    });

    section.appendChild(heading);
    section.appendChild(grid);
    sectionsContainer.appendChild(section);
  }

  noResults.classList.toggle("hidden", sorted.length > 0);
}

function updateThemeButton() {
  const isDark = document.body.classList.contains("dark-mode");
  themeToggle.textContent = isDark ? "☀️ Modo Claro" : "🌙 Modo Escuro";
}

const savedTheme = localStorage.getItem("fcc-theme");
if (savedTheme === "light") {
  document.body.classList.remove("dark-mode");
} else {
  document.body.classList.add("dark-mode");
  if (!savedTheme) localStorage.setItem("fcc-theme", "dark");
}

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
  localStorage.setItem("fcc-theme", document.body.classList.contains("dark-mode") ? "dark" : "light");
  updateThemeButton();
});

updateThemeButton();
render();
