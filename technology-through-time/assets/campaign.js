// Honour display preferences already saved by the portfolio.
try {
  const saved = JSON.parse(localStorage.getItem("pf-a11y") || "null");
  if (saved) {
    const root = document.documentElement;
    if (["light", "dark"].includes(saved.theme)) root.dataset.theme = saved.theme;
    if (["l", "xl"].includes(saved.font)) root.dataset.font = saved.font;
    if (saved.contrast) root.dataset.contrast = "high";
    if (saved.motion) root.dataset.motion = "reduce";
    if (saved.reading) root.dataset.reading = "on";
  }
} catch {
  // The page stays functional when local storage is unavailable.
}

const filters = document.querySelector("[data-filters]");
if (filters) {
  const { query, decade, category } = filters.elements;
  const cards = [...document.querySelectorAll("[data-story]")];
  const sections = [...document.querySelectorAll("[data-series]")];
  const normalize = value => value.toLocaleLowerCase(document.documentElement.lang)
    .normalize("NFD").replace(/\p{Diacritic}/gu, "").replaceAll("ς", "σ");
  const status = document.querySelector("#results");
  function applyFilters() {
    const term = normalize(query.value.trim());
    for (const card of cards) {
      card.hidden = !normalize(card.textContent).includes(term)
        || Boolean(decade.value && !card.dataset.decades.split(" ").includes(decade.value))
        || Boolean(category.value && card.dataset.category !== category.value);
    }
    for (const section of sections) section.hidden = !section.querySelector("[data-story]:not([hidden])");
    const count = cards.filter(card => !card.hidden).length;
    status.textContent = count ? status.dataset.count.replace("{count}", count) : status.dataset.empty;
  }
  filters.hidden = false;
  filters.addEventListener("input", applyFilters);
  filters.addEventListener("submit", event => event.preventDefault());
}
const share = document.querySelector("[data-share]");
const copy = document.querySelector("[data-copy]");
const shareStatus = document.querySelector("#share-status");
const url = new URL(location.pathname, location.origin).href;
if (copy && navigator.clipboard) {
  copy.hidden = false;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(url);
      shareStatus.textContent = copy.dataset.done;
    } catch {
      shareStatus.textContent = copy.dataset.error;
    }
  });
}
if (share && navigator.share) {
  share.hidden = false;
  share.addEventListener("click", async () => {
    try {
      await navigator.share({ title: document.title, url });
    } catch (error) {
      if (error.name !== "AbortError") shareStatus.textContent = share.dataset.error;
    }
  });
}
