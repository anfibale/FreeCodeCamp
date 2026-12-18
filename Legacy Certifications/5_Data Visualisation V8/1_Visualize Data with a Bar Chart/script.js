// Referência para o botão de alternar tema
const themeToggle = document.getElementById("theme-toggle");

// Atualiza o texto do botão conforme o tema ativo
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

// Alterna e guarda a preferência de tema ao clicar no botão
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
  localStorage.setItem(
    "fcc-theme",
    document.body.classList.contains("dark-mode") ? "dark" : "light"
  );
  updateThemeButton();
});

// Inicializa o botão e regista o estado na consola
updateThemeButton();
console.log("1_Visualize Data with a Bar Chart: em desenvolvimento");
