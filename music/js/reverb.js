async function initReverbPage() {
  initSidebarTools();

  const relatedContainer = document.getElementById("reverb-related");
  const reverbItem = {
    id: "reverb",
    title: "Reverb (Реверберация)",
    url: "reverb.html"
  };

  MusicTools.recordHistory(reverbItem);
  MusicTools.renderHistory("recent-history");

  try {
    const res = await fetch("data/glossary.json");
    const data = await res.json();
    const byId = Object.fromEntries(data.items.map((x) => [x.id, x]));
    const item = byId["reverb"];
    if (!item || !relatedContainer) return;

    const links = (item.related || [])
      .map((id) => byId[id])
      .filter(Boolean)
      .map((rel) => {
        const href = rel.url || `term.html?id=${encodeURIComponent(rel.id)}`;
        return `<a class="related-pill" href="${href}">${rel.title} →</a>`;
      })
      .join("");

    relatedContainer.innerHTML = `<div class="related-list">${links}</div>`;
  } catch (_) {
    // Оставляем статический вывод при ошибке загрузки JSON
  }
}

document.addEventListener("DOMContentLoaded", initReverbPage);