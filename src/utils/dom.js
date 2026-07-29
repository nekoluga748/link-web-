/**
 * DOM 工具函式
 */

/** 簡化 querySelector */
export function $(selector, parent = document) {
  return parent.querySelector(selector);
}

/** 簡化 querySelectorAll → Array */
export function $$(selector, parent = document) {
  return Array.from(parent.querySelectorAll(selector));
}

/** 建立元素 */
export function createElement(tag, attrs = {}, children = []) {
  const el = document.createElement(tag);
  Object.entries(attrs).forEach(([key, value]) => {
    if (key === "className") el.className = value;
    else if (key === "textContent") el.textContent = value;
    else if (key === "innerHTML") el.innerHTML = value;
    else if (key.startsWith("on") && typeof value === "function") {
      el.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (value !== null && value !== undefined) {
      el.setAttribute(key, value);
    }
  });
  children.forEach((child) => {
    if (typeof child === "string") el.appendChild(document.createTextNode(child));
    else if (child) el.appendChild(child);
  });
  return el;
}

/** 清空子節點 */
export function clearChildren(el) {
  while (el.firstChild) el.removeChild(el.firstChild);
}
