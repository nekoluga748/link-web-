/**
 * Product API Client
 * 透過 HTTP 呼叫 Python (Flask) 後端
 * Frontend / Backend 分離
 */

const API_BASE = "/api";

async function request(path) {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `API error ${res.status}`);
  }
  return res.json();
}

/**
 * 取得全部產品
 */
export function fetchProducts() {
  return request("/products");
}

/**
 * 依 id 取得單一產品
 */
export function fetchProductById(id) {
  return request(`/products/${encodeURIComponent(id)}`);
}

/**
 * 搜尋 / 篩選產品
 * @param {{ category?: string, keyword?: string, method?: string }} params
 */
export function searchProducts({ category = "All", keyword = "", method = "all", item = "" } = {}) {
  const qs = new URLSearchParams({
    category,
    keyword,
    method,
    item,
  });
  return request(`/products/search?${qs}`);
}

/**
 * 取得分類列表
 */
export function fetchCategories() {
  return request("/categories");
}

/**
 * 取得搜尋方式選項
 */
export function fetchSearchMethods() {
  return request("/search-methods");
}

/**
 * Chatbot 回覆（可選走後端）
 */
export function fetchChatbotReply(topic) {
  return request(`/chatbot/reply?topic=${encodeURIComponent(topic)}`);
}
