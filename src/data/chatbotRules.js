/**
 * Chatbot 常見問題（Rule-based）
 */
export const quickOptions = [
  { id: "how-to-search", label: "如何搜尋產品？" },
  { id: "product-category", label: "有哪些產品分類？" },
  { id: "website-guide", label: "網站怎麼使用？" },
  { id: "view-detail", label: "如何查看商品詳情？" },
  { id: "faq", label: "其他常見問題" },
];

export const replies = {
  greeting:
    "您好！我是網站小幫手。\n請點選下方常見問題，我會為您說明。",

  "how-to-search":
    "【如何搜尋】\n1. 先在「搜尋方式」選擇：名稱／運動特性／用途\n2. 再於右側下拉選「對應項目」（選項會依方式變更）\n3. 按下 Search 或變更選項即時更新結果\n未選方式時無法選擇項目，避免無關條件。",

  "product-category":
    "【產品分類】\n• 近似直線／長行程輸出：WIB4、WIT4\n• 位移放大／複合傳動：WIIB4、WIIT4\n• 固定軸擺動輸出：B4SIII\n• 複合特殊軌跡輸出：B5SIII、B5SII\n• 位置姿態導引輸出：T4SI、T5SII",

  "website-guide":
    "【網站導覽】\n• Home：歡迎頁與願景／產品／聯絡簡述\n• Product：商品搜尋與列表\n• About Us：專案理念\n• Contact：聯絡表單\n• Sign In：登入介面（示範）",

  "view-detail":
    "【查看詳情】\n在 Product 列表點擊任一商品卡，會以新分頁開啟該項目的詳細規格與說明。",

  faq:
    "【其他問題】\nQ: 需要登入才能瀏覽嗎？\nA: 不需要。\n\nQ: 這是真正的 AI 嗎？\nA: 目前為規則式回覆，提供導覽與說明。\n\nQ: 圖片何時會放上？\nA: 各區塊已標示「圖片預留」，之後可直接替換。",
};
