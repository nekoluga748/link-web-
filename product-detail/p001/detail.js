/**
 * WIB4（Watt I B4） 詳情頁
 */
import { initNavbar } from "../../src/js/components/navbar.js";
import { initChatbot } from "../../src/js/components/chatbot.js";

/** 本頁商品資料 */
export const product = {
  "id": "p001",
  "name": "WIB4（Watt I B4）",
  "category": "近似直線／長行程輸出",
  "motion": "單一旋轉輸入 · 近似直線輸出",
  "input": "旋轉",
  "output": "近似直線",
  "usage": "包裝推料機、自動送料機、推桿機構、壓合設備、分料裝置",
  "description": "由兩組四連桿共用一根連桿構成，固定桿與輸入桿皆位於第一組四連桿，耦桿點可形成近似直線且重複性高，結構簡單、易於加工、傳動效率佳，適合高速連續循環運動。",
  "image": null
};

document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initChatbot();
  document.title = `${product.name} - 商品詳情`;
});
