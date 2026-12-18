// Referências para elementos do DOM
const themeToggle = document.getElementById("theme-toggle");
const surveyForm = document.getElementById("survey-form");
const commentsInput = document.getElementById("comments");
const charCount = document.getElementById("char-count");
const formFeedback = document.getElementById("form-feedback");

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

// Atualiza o contador de caracteres restantes na textarea
function updateCharCount() {
  if (!commentsInput || !charCount) return;
  const maxLength = commentsInput.maxLength || 500;
  const remaining = maxLength - commentsInput.value.length;
  charCount.textContent = `${remaining} characters remaining`;
}

if (commentsInput) {
  commentsInput.addEventListener("input", updateCharCount);
}

if (surveyForm && formFeedback) {
  surveyForm.addEventListener("submit", (event) => {
    event.preventDefault();
    formFeedback.textContent = "Thank you! Your survey response has been recorded.";
    formFeedback.classList.remove("hidden");
  });
}

// Inicializa tema e contador
updateThemeButton();
updateCharCount();
