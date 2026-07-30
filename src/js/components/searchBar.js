/**
 * Search Bar Component
 * 先選「搜尋方式」，再依方式載入對應「分類／項目」；未選方式時第二層停用
 */
import { $ } from "../../utils/dom.js";
import { optionsByMethod } from "../../data/searchOptions.js";

/**
 * 依 method 重建第二層選項
 */
function fillItemOptions(itemSelect, method) {
  if (!itemSelect) return;
  itemSelect.innerHTML = "";

  const conf = optionsByMethod[method];
  if (!conf) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "請先選擇搜尋方式";
    itemSelect.appendChild(opt);
    itemSelect.disabled = true;
    return;
  }

  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = conf.placeholder;
  itemSelect.appendChild(placeholder);

  conf.items.forEach(({ value, label }) => {
    const opt = document.createElement("option");
    opt.value = value;
    opt.textContent = label;
    itemSelect.appendChild(opt);
  });
  itemSelect.disabled = false;
}

/**
 * 初始化搜尋列
 * @param {(filters: { method: string, item: string, category: string, keyword: string }) => void} onSearch
 */
export function initSearchBar(onSearch) {
  const methodSelect = $("#search-method");
  const itemSelect = $("#search-item") || $("#search-category");
  const btn = $("#btn-search");

  const getFilters = () => {
    const method = methodSelect?.value || "";
    const item = itemSelect?.value || "";
    // 相容舊 API：motion 時 item 即 category
    const category =
      method === "motion" && item ? item : "All";
    const keyword =
      method === "name" || method === "usage" ? item : "";
    return { method: method || "all", item, category, keyword };
  };

  const trigger = () => onSearch(getFilters());

  if (methodSelect) {
    methodSelect.addEventListener("change", () => {
      fillItemOptions(itemSelect, methodSelect.value);
      trigger();
    });
  }
  if (itemSelect) {
    itemSelect.addEventListener("change", trigger);
  }
  if (btn) btn.addEventListener("click", (e) => {
    e.preventDefault?.();
    trigger();
  });

  // 初始：未選方式 → 第二層停用
  const initialMethod = methodSelect?.value || "";
  fillItemOptions(itemSelect, initialMethod);

  return getFilters;
}
