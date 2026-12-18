// Lista de projetos da certificação Responsive Web Design V8
const sectionData = {
  id: "responsive-web-design-v8-projects",
  title: "Responsive Web Design V8",
  items: [
    { title: "Build a Survey Form", folder: "1_Build a Survey Form" },
    { title: "Build a Tribute Page", folder: "2_Build a Tribute Page" },
    { title: "Build a Technical Documentation Page", folder: "3_Build a Technical Documentation Page" },
    { title: "Build a Product Landing Page", folder: "4_Build a Product Landing Page" },
    { title: "Build a Personal Portfolio Webpage", folder: "5_Build a Personal Portfolio Webpage" }
  ]
};

// Referências para elementos do DOM
const sectionsContainer = document.getElementById("sections-container");
const searchInput = document.getElementById("search-input");
const noResults = document.getElementById("no-results");
const themeToggle = document.getElementById("theme-toggle");

// Constrói o caminho relativo codificado para o index.html de cada projeto
function encodeProjectPath(folder) {
  return `./${encodeURIComponent(folder)}/index.html`;
}

// Renderiza a secção e os cartões visíveis de acordo com a pesquisa
function render() {
  const query = searchInput.value.toLowerCase().trim();
  sectionsContainer.innerHTML = "";

  // Filtra os projetos pelo título ou pelo nome da pasta
  const filteredItems = sectionData.items.filter(
    (item) =>
      item.title.toLowerCase().includes(query) ||
      item.folder.toLowerCase().includes(query)
  );

  if (filteredItems.length === 0) {
    noResults.classList.remove("hidden");
    return;
  }

  noResults.classList.add("hidden");

  // Cria a secção
  const section = document.createElement("section");
  section.className = "category-section";

  // Cria o título fixo da secção com o contador de projetos
  const heading = document.createElement("h2");
  heading.className = "category-title";
  heading.innerHTML = `
    <span>${sectionData.title}</span>
    <span class="count-badge">${filteredItems.length}</span>
  `;

  // Grelha de cartões dos projetos sempre visível
  const grid = document.createElement("div");
  grid.className = "projects-grid";

  // Cria um cartão clicável (<a>) para cada projeto
  filteredItems.forEach((item) => {
    const card = document.createElement("a");
    card.className = "project-card";
    card.href = encodeProjectPath(item.folder);
    card.innerHTML = `<span class="project-title">${item.title}</span>`;
    grid.appendChild(card);
  });

  section.appendChild(heading);
  section.appendChild(grid);
  sectionsContainer.appendChild(section);
}

// Pesquisa em tempo real
searchInput.addEventListener("input", render);

// Atualiza o texto do botão de tema
function updateThemeButton() {
  const isDark = document.body.classList.contains("dark-mode");
  themeToggle.textContent = isDark ? "☀️ Modo Claro" : "🌙 Modo Escuro";
}

// Aplica o tema guardado (modo escuro por defeito na primeira visita)
const savedTheme = localStorage.getItem("fcc-theme");
if (savedTheme === "light") {
  document.body.classList.remove("dark-mode");
} else {
  document.body.classList.add("dark-mode");
  if (!savedTheme) {
    localStorage.setItem("fcc-theme", "dark");
  }
}

// Alternar e guardar tema ao clicar no botão
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
  localStorage.setItem(
    "fcc-theme",
    document.body.classList.contains("dark-mode") ? "dark" : "light"
  );
  updateThemeButton();
});

// Inicializa o botão de tema e renderiza a página
updateThemeButton();
render();
