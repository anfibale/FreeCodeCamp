// Lista principal de categorias e respetivas certificações / pastas locais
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
      { title: "Full-Stack", folder: "1_Full-Stack" },
      { title: "Responsive Web Design V8", folder: "2_Responsive Web Design V8" },
      { title: "JavaScript Algorithms and Data Structures V7", folder: "3_JavaScript Algorithms and Data Strutures V7" },
      { title: "Front-End Development Libraries V8", folder: "4_Front-End Development Libraries V8" },
      { title: "Data Visualisation V8", folder: "5_Data Visualisation V8" },
      { title: "Back-End Development and APIs", folder: "6_Back-End Development and APIs" },
      { title: "Information Security and Quality Assurance", folder: "7_Information Security and Quality Assurance" },
      { title: "Front-End", folder: "8_Front-End" },
      { title: "JavaScript Algorithms and Data Structures V8", folder: "9_ JavaScript Algorithms and Data Structures V8" },
      { title: "Back-End", folder: "10_Back-End" },
      { title: "Legacy Data Visualization", folder: "11_Legacy Data Visualization" },
      { title: "Relational Database V8", folder: "12_Relational Database V8" },
      { title: "Quality Assurance", folder: "13_Quality Assurance" },
      { title: "Scientific Computing with Python", folder: "14_Scientific Computing with Python" }
    ]
  }
];

// Referências para elementos do DOM
const sectionsContainer = document.getElementById("sections-container");
const searchInput = document.getElementById("search-input");
const noResults = document.getElementById("no-results");
const themeToggle = document.getElementById("theme-toggle");
const tabButtons = document.querySelectorAll(".tab-btn");

// Filtro de categoria ativo
let activeFilter = "all";

// Chave para guardar o estado recolhido/expandido das secções no localStorage
const COLLAPSED_STORAGE_KEY = "fcc-collapsed-v2";
const savedCollapsed = localStorage.getItem(COLLAPSED_STORAGE_KEY);
const collapsedState = savedCollapsed
  ? JSON.parse(savedCollapsed)
  : Object.fromEntries(categories.map((cat) => [cat.id, true]));

// Guarda o estado inicial (todas fechadas) se ainda não existir no localStorage
if (!savedCollapsed) {
  localStorage.setItem(COLLAPSED_STORAGE_KEY, JSON.stringify(collapsedState));
}

// Constrói o caminho relativo codificado para o index.html de cada projeto
function encodePath(baseFolder, folder) {
  return `${encodeURIComponent(baseFolder)}/${encodeURIComponent(folder)}/index.html`;
}

// Renderiza as secções e cartões visíveis conforme filtro e pesquisa
function render() {
  const query = searchInput.value.toLowerCase().trim();
  const isSearching = query.length > 0;
  sectionsContainer.innerHTML = "";
  let totalVisible = 0;

  categories.forEach((category) => {
    // Ignora categorias que não correspondem ao separador selecionado
    if (activeFilter !== "all" && activeFilter !== category.id) {
      return;
    }

    // Filtra pelo título ou pelo nome da pasta
    const filteredItems = category.items.filter(
      (item) =>
        item.title.toLowerCase().includes(query) ||
        item.folder.toLowerCase().includes(query)
    );

    if (filteredItems.length === 0) {
      return;
    }

    totalVisible += filteredItems.length;

    // Expande automaticamente durante uma pesquisa; caso contrário respeita o estado guardado
    const isCollapsed = isSearching ? false : Boolean(collapsedState[category.id]);

    // Cria a secção da categoria
    const section = document.createElement("section");
    section.className = "category-section";

    // Cria o cabeçalho da categoria
    const heading = document.createElement("h2");
    heading.className = "category-title";

    // Botão para recolher/expandir a secção
    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "collapse-btn";
    toggleBtn.setAttribute("aria-expanded", String(!isCollapsed));
    toggleBtn.innerHTML = `
      <span class="collapse-arrow" aria-hidden="true">▾</span>
      <span>${category.title}</span>
      <span class="count-badge">${filteredItems.length}</span>
    `;

    // Grelha de cartões da categoria
    const grid = document.createElement("div");
    grid.className = isCollapsed ? "projects-grid collapsed" : "projects-grid";

    // Evento de clique para abrir/fechar a secção e persistir o estado
    toggleBtn.addEventListener("click", () => {
      const currentlyCollapsed = grid.classList.toggle("collapsed");
      toggleBtn.setAttribute("aria-expanded", String(!currentlyCollapsed));
      collapsedState[category.id] = currentlyCollapsed;
      localStorage.setItem(COLLAPSED_STORAGE_KEY, JSON.stringify(collapsedState));
    });

    // Cria um cartão inteiro clicável (<a>) para cada certificação
    filteredItems.forEach((item) => {
      const card = document.createElement("a");
      card.className = "project-card";
      card.href = encodePath(category.baseFolder, item.folder);
      card.innerHTML = `<span class="project-title">${item.title}</span>`;
      grid.appendChild(card);
    });

    heading.appendChild(toggleBtn);
    section.appendChild(heading);
    section.appendChild(grid);
    sectionsContainer.appendChild(section);
  });

  // Mostra ou esconde a mensagem de "sem resultados"
  if (totalVisible === 0) {
    noResults.classList.remove("hidden");
  } else {
    noResults.classList.add("hidden");
  }
}

// Pesquisa em tempo real
searchInput.addEventListener("input", render);

// Filtros por categoria
tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    tabButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeFilter = btn.dataset.filter;
    render();
  });
});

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

// Inicializa o botão de tema e renderiza a interface
updateThemeButton();
render();