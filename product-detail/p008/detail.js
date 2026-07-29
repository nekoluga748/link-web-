/**
 * T5SII（Stephenson II T5） 詳情頁
 */
import { initNavbar } from "../../src/js/components/navbar.js";
import { initChatbot } from "../../src/js/components/chatbot.js";

/** 本頁商品資料 */
export const product = {
  "id": "p008",
  "name": "T5SII（Stephenson II T5）",
  "category": "位置姿態導引輸出",
  "motion": "五連桿側主導 · 非對稱導引運動",
  "input": "旋轉",
  "output": "位置姿態複合運動",
  "usage": "自動組裝、醫療設備、精密定位平台、機械手末端",
  "description": "屬於 Stephenson II 型，固定桿配置與 Stephenson III 不同，由五連桿側參與主要運動，可兼顧位置與姿態並形成非對稱導引曲線，可調整自由度，適合精密設備的複雜工作循環。",
  "image": null
};

document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initChatbot();
  document.title = `${product.name} - 商品詳情`;
});
