/**
 * Product Grid & Card Component
 * 模擬商品卡：Three.js 軌跡模擬預留 + 簡易說明，點擊新分頁開詳情
 */
import { $, clearChildren, createElement } from "../../utils/dom.js";
import { searchProducts, fetchCategories } from "../../api/productApi.js";

/**
 * 渲染單一 Product Card
 */
function renderCard(product) {
  const imgContent = product.image
    ? `<img src="${product.image}" alt="${product.name}" />`
    : `<span class="placeholder-text">Three.js 軌跡模擬預留</span>`;

  const a = createElement("a", {
    className: "product-card",
    href: `product-detail/${product.id}/index.html`,
    target: "_blank",
    rel: "noopener noreferrer",
    innerHTML: `
      <div class="product-card__img">${imgContent}</div>
      <div class="product-card__body">
        <div class="product-card__title">${product.name}</div>
        <div class="product-card__tag">${product.category} · ${product.motion}</div>
        <div class="product-card__meta">${product.description}</div>
      </div>
    `,
  });
  return a;
}

/**
 * 渲染 Product Grid
 */
export async function renderProductGrid(filters = {}) {
  const grid = $("#product-grid");
  const info = $("#product-result-info");
  if (!grid) return;

  const list = await searchProducts(filters);
  clearChildren(grid);

  list.forEach((p) => grid.appendChild(renderCard(p)));

  if (info) {
    info.textContent = list.length ? `共 ${list.length} 項結果` : "找不到符合條件的產品";
  }
}

/**
 * 初始化分類篩選下拉（可選）
 */
export async function initCategoryFilter(onChange) {
  const select = $("#category-filter");
  if (!select) return;

  const cats = await fetchCategories();
  clearChildren(select);
  cats.forEach((c) => {
    const opt = createElement("option", { value: c, textContent: c });
    select.appendChild(opt);
  });

  select.addEventListener("change", () => {
    onChange({ category: select.value });
  });
}
