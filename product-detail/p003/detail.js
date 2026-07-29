/**
 * WIIB4（Watt II B4） 詳情頁
 */
import { initNavbar } from "../../src/js/components/navbar.js";
import { initChatbot } from "../../src/js/components/chatbot.js";

/** 本頁商品資料 */
export const product = {
  "id": "p003",
  "name": "WIIB4（Watt II B4）",
  "category": "位移放大／複合傳動",
  "motion": "兩級四連桿逐步傳遞 · 位移放大",
  "input": "旋轉",
  "output": "複合曲線",
  "usage": "印刷設備、紡織設備、包裝設備、自動搬運設備",
  "description": "屬於 Watt II 型六連桿，第二組四連桿為主要工作迴路，運動由兩組四連桿逐步傳遞，可放大位移、降低輸出速度，運動較柔順，適合大型設備長時間運轉並改善力矩分配。",
  "image": null
};

document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initChatbot();
  document.title = `${product.name} - 商品詳情`;
});
