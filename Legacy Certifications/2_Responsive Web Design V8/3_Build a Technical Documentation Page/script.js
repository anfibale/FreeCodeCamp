const themeToggle = document.getElementById("theme-toggle");

function updateThemeButton() {
  if (!themeToggle) return;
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

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    localStorage.setItem(
      "fcc-theme",
      document.body.classList.contains("dark-mode") ? "dark" : "light"
    );
    updateThemeButton();
  });
}

updateThemeButton();

document.addEventListener("DOMContentLoaded", () => {
  const sections = document.querySelectorAll(".main-section");
  const navLinks = document.querySelectorAll(".nav-link");

  function updateActiveLink() {
    let current = sections[0]?.getAttribute("id") || "";
    const scrollPosition = window.scrollY + 160;

    sections.forEach((section) => {
      if (scrollPosition >= section.offsetTop) {
        current = section.getAttribute("id");
      }
    });

    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 10) {
      current = sections[sections.length - 1]?.getAttribute("id") || current;
    }

    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${current}`);
    });
  }

  window.addEventListener("scroll", updateActiveLink);
  updateActiveLink();
});
