(() => {
  const themeToggle = document.getElementById("theme-toggle");
  if (!themeToggle) return;

  function updateThemeButton() {
    const isDark = document.body.classList.contains("dark-mode");
    themeToggle.textContent = isDark ? "☀️ Modo Claro" : "🌙 Modo Escuro";
  }

  const savedTheme = localStorage.getItem("fcc-theme");
  if (savedTheme === "light") {
    document.body.classList.remove("dark-mode");
  } else {
    document.body.classList.add("dark-mode");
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
})();
