/**
 * B5SII（Stephenson II B5） 詳情頁
 */
import { initNavbar } from "../../src/js/components/navbar.js";
import { initChatbot } from "../../src/js/components/chatbot.js";

/** 本頁商品資料 */
export const product = {
  "id": "p009",
  "name": "B5SII（Stephenson II B5）",
  "category": "複合特殊軌跡輸出",
  "motion": "五連桿迴路輸入 · 高自由度導引",
  "input": "旋轉",
  "output": "複合軌跡（可高度客製化）",
  "usage": "機械手末端、自動化專用機、特殊搬運設備、導引平台",
  "description": "同屬 Stephenson II 型，輸入位於五連桿迴路，雙連桿參與主要導引，工作點軌跡可高度客製化並兼顧姿態控制，設計自由度高，適合針對特定工作最佳化的專用設備。",
  "image": null
};

document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initChatbot();
  document.title = `${product.name} - 商品詳情`;
});
