import { highlightSearchTerm } from "./highlight-search-term.js";

document.addEventListener("DOMContentLoaded", function () {
  const input = document.getElementById("bibsearch");
  const count = document.querySelector(".paper-search output");
  const filters = document.querySelectorAll(".venue-legend button[data-category]");
  const papers = document.querySelectorAll(".publications ol.bibliography > li");
  let category = "";
  let timeoutId;

  const filterItems = () => {
    clearTimeout(timeoutId);
    const search = input.value.trim().toLowerCase();
    const excluded = CSS.highlights
      ? new Set(highlightSearchTerm({ search, selector: ".publications ol.bibliography > li" }))
      : new Set(Array.from(papers).filter((paper) => !paper.textContent.toLowerCase().includes(search)));

    let visible = 0;
    papers.forEach((paper) => {
      const match = !excluded.has(paper) && (!category || paper.querySelector(`.venue-${category}`));
      paper.classList.toggle("unloaded", !match);
      if (match) visible++;
    });
    if (count) count.textContent = visible === papers.length ? `${visible} papers` : `${visible} of ${papers.length} papers`;
    filters.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.category === category)));

    // Jekyll groups papers under a year, optionally with h3 subheadings.
    document.querySelectorAll(".publications h2.bibliography").forEach((year) => {
      let hasPapers = false;
      for (let node = year.nextElementSibling; node && !node.matches("h2"); node = node.nextElementSibling) {
        if (!node.matches("ol")) continue;
        const empty = !node.querySelector(":scope > li:not(.unloaded)");
        node.classList.toggle("unloaded", empty);
        const heading = node.previousElementSibling;
        if (heading?.matches("h3")) heading.classList.toggle("unloaded", empty);
        if (!empty) hasPapers = true;
      }
      year.classList.toggle("unloaded", !hasPapers);
    });
  };

  filters.forEach((button) => {
    button.disabled = false;
    button.addEventListener("click", () => {
      category = category === button.dataset.category ? "" : button.dataset.category;
      filterItems();
    });
  });

  const updateInputField = () => {
    category = "";
    const hash = window.location.hash.slice(1);
    try {
      input.value = decodeURIComponent(hash);
    } catch {
      input.value = hash;
    }
    filterItems();
  };

  input.addEventListener("input", () => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(filterItems, 200);
  });
  window.addEventListener("hashchange", updateInputField);
  updateInputField();
});
