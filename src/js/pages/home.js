/**
 * Product Page Controller
 * 先選搜尋方式，再選對應項目
 */
import { initNavbar } from "../components/navbar.js";
import { initChatbot } from "../components/chatbot.js";
import { initSearchBar } from "../components/searchBar.js";
import { renderProductGrid } from "../components/productGrid.js";
import { $ } from "../../utils/dom.js";

async function init() {
  initNavbar();
  initChatbot();

  const params = new URLSearchParams(window.location.search);
  let currentFilters = {
    method: params.get("method") || "",
    item: params.get("item") || params.get("category") || "",
    category: "All",
    keyword: "",
  };

  const applySearch = (filters) => {
    currentFilters = { ...currentFilters, ...filters };
    renderProductGrid(currentFilters);
  };

  initSearchBar(applySearch);

  const methodSelect = $("#search-method");
  const itemSelect = $("#search-item") || $("#search-category");
  if (methodSelect && currentFilters.method) {
    methodSelect.value = currentFilters.method;
    methodSelect.dispatchEvent(new Event("change"));
  }
  if (itemSelect && currentFilters.item) {
    itemSelect.value = currentFilters.item;
  }

  await renderProductGrid(currentFilters);
}

document.addEventListener("DOMContentLoaded", init);
