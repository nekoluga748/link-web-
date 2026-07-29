/**
 * T4SI（Stephenson I T4） 詳情頁
 */
import { initNavbar } from "../../src/js/components/navbar.js";
import { initChatbot } from "../../src/js/components/chatbot.js";

/** 本頁商品資料 */
export const product = {
  "id": "p007",
  "name": "T4SI（Stephenson I T4）",
  "category": "位置姿態導引輸出",
  "motion": "四連桿主驅動 · 位置姿態導引",
  "input": "旋轉",
  "output": "位置與姿態控制",
  "usage": "機械手、自動取放、導引平台、定位裝置",
  "description": "屬於 Stephenson I 型，固定桿位於外側迴路，四連桿負責主要驅動，運動平順並可兼顧位置與姿態控制，工作點軌跡容易掌握，定位精度高、穩定性佳，適合中高速導引運動。",
  "image": null
};

document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initChatbot();
  document.title = `${product.name} - 商品詳情`;
});
