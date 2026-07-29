/**
 * B4SIII（Stephenson III B4） 詳情頁
 */
import { initNavbar } from "../../src/js/components/navbar.js";
import { initChatbot } from "../../src/js/components/chatbot.js";

/** 本頁商品資料 */
export const product = {
  "id": "p005",
  "name": "B4SIII（Stephenson III B4）",
  "category": "固定軸擺動輸出",
  "motion": "單一旋轉輸入 · 固定軸擺動",
  "input": "旋轉",
  "output": "固定軸擺動（擺角可調）",
  "usage": "雨刷、翻蓋機、搖臂、包裝折盒、自動門",
  "description": "由一組四連桿加一組雙連桿構成，固定桿與輸入桿皆位於核心四連桿，單一旋轉輸入可放大角位移，輸出多為固定軸擺動且擺角可調，結構緊湊、傳動效率佳，高速性能良好。",
  "image": null
};

document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initChatbot();
  document.title = `${product.name} - 商品詳情`;
});
