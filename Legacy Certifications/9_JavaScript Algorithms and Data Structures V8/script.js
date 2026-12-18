// Lista de projetos da certificação JavaScript Algorithms and Data Structures V8 (caminhos temporários em 1_Projeto..5_Projeto)
const sectionData = {
  id: "javascript-algorithms-and-data-structures-v8-projects",
  title: "JavaScript Algorithms and Data Structures V8",
  items: [
    { title: "1_Projeto", folder: "1_Projeto" },
    { title: "2_Projeto", folder: "2_Projeto" },
    { title: "3_Projeto", folder: "3_Projeto" },
    { title: "4_Projeto", folder: "4_Projeto" },
    { title: "5_Projeto", folder: "5_Projeto" }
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
