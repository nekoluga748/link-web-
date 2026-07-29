/**
 * WIIT4（Watt II T4） 詳情頁
 */
import { initNavbar } from "../../src/js/components/navbar.js";
import { initChatbot } from "../../src/js/components/chatbot.js";

/** 本頁商品資料 */
export const product = {
  "id": "p004",
  "name": "WIIT4（Watt II T4）",
  "category": "位移放大／複合傳動",
  "motion": "第二組四連桿主導 · 大行程複雜輸出",
  "input": "旋轉",
  "output": "複雜輸出／大行程",
  "usage": "專用機、特殊搬運、自動組裝設備",
  "description": "同屬 Watt II 型，固定桿配置與 WIIB4 不同，運動由第二組四連桿主導，可形成較複雜輸出與大行程，並可依需求設計特殊耦桿曲線，適合客製化設備與特殊工作循環。",
  "image": null
};

document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initChatbot();
  document.title = `${product.name} - 商品詳情`;
});
