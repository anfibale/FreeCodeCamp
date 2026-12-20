(() => {
  const breadcrumb = document.querySelector(
    '.breadcrumb-bar .header-context[data-breadcrumb-root]'
  );
  if (!breadcrumb) return;

  const rootName = breadcrumb.dataset.breadcrumbRoot || "Certifications";
  const segments = decodeURIComponent(window.location.pathname)
    .split("/")
    .filter(Boolean);
  const rootIndex = segments.lastIndexOf(rootName);
  if (rootIndex === -1) return;

  const trail = segments.slice(rootIndex + 1);
  if (trail.at(-1)?.toLowerCase() === "index.html") trail.pop();

  const clean = trail
    .map((segment) =>
      segment
        .replace(/^\d+_/, "")
        .replace(/\s*\([^)]*\)\s*$/, "")
        .replace(/[_-]+/g, " ")
        .trim()
    )
    .filter(Boolean);

  clean.pop();
  breadcrumb.textContent = clean.join(" / ");
})();
