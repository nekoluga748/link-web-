/**
 * WIT4（Watt I T4） 詳情頁
 */
import { initNavbar } from "../../src/js/components/navbar.js";
import { initChatbot } from "../../src/js/components/chatbot.js";

/** 本頁商品資料 */
export const product = {
  "id": "p002",
  "name": "WIT4（Watt I T4）",
  "category": "近似直線／長行程輸出",
  "motion": "單一旋轉輸入 · 長行程近似直線",
  "input": "旋轉",
  "output": "長行程／長弧形軌跡",
  "usage": "長行程送料、封口設備、自動搬運、推送平台",
  "description": "同屬 Watt I 型六連桿，固定桿位置與 WIB4 不同、輸入位於四連桿側，可形成較長行程與較大工作範圍，運動平順、易於修改行程，適合狹長空間配置並可降低滑軌需求。",
  "image": null
};

document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initChatbot();
  document.title = `${product.name} - 商品詳情`;
});
