/**
 * B5SIII（Stephenson III B5） 詳情頁
 */
import { initNavbar } from "../../src/js/components/navbar.js";
import { initChatbot } from "../../src/js/components/chatbot.js";

/** 本頁商品資料 */
export const product = {
  "id": "p006",
  "name": "B5SIII（Stephenson III B5）",
  "category": "複合特殊軌跡輸出",
  "motion": "五連桿迴路輸入 · 複合非等速運動",
  "input": "旋轉",
  "output": "複合運動（非等速）",
  "usage": "包裝設備、印刷設備、特殊加工設備、專用機",
  "description": "同屬 Stephenson III 型，輸入改位於五連桿迴路，雙連桿參與主要運動，可形成複合且非等速的特殊動作，耦桿曲線自由度高，設計參數多，適合客製化運動的專用設備。",
  "image": null
};

document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initChatbot();
  document.title = `${product.name} - 商品詳情`;
});
