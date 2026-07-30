/**
 * 非 ES Module 版（支援 file:// 直接開啟）
 * 含 Navbar + Chatbot 基本功能
 */
(function () {
  "use strict";

  /* ----- Navbar ----- */
  function initNavbar() {
    var toggle = document.querySelector(".navbar-toggle");
    var menu = document.querySelector(".navbar-menu");
    if (toggle && menu) {
      toggle.addEventListener("click", function () {
        menu.classList.toggle("open");
      });
      menu.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
          menu.classList.remove("open");
        });
      });
    }
  }

  /* ----- Chatbot 資料 ----- */
  var quickOptions = [
    { id: "how-to-search", label: "如何搜尋產品？" },
    { id: "product-category", label: "有哪些產品分類？" },
    { id: "website-guide", label: "網站怎麼使用？" },
    { id: "view-detail", label: "如何查看商品詳情？" },
    { id: "faq", label: "其他常見問題" },
  ];

  var replies = {
    greeting: "您好！我是網站小幫手。\n請點選下方常見問題，我會為您說明。",
    "how-to-search":
      "【如何搜尋】\n1. 先在「搜尋方式」選擇：名稱／運動特性／用途\n2. 再於右側下拉選「對應項目」（選項會依方式變更）\n3. 按下 Search 或變更選項即時更新結果\n未選方式時無法選擇項目，避免無關條件。",
    "product-category":
      "【產品分類】\n• 近似直線／長行程輸出：WIB4、WIT4\n• 位移放大／複合傳動：WIIB4、WIIT4\n• 固定軸擺動輸出：B4SIII\n• 複合特殊軌跡輸出：B5SIII、B5SII\n• 位置姿態導引輸出：T4SI、T5SII",
    "website-guide":
      "【網站導覽】\n• Home：歡迎頁與願景／產品／聯絡簡述\n• Product：商品搜尋與列表\n• About Us：專案理念\n• Contact：聯絡表單\n• Sign In：登入介面（示範）",
    "view-detail":
      "【查看詳情】\n在 Product 列表點擊任一商品卡，會以新分頁開啟該項目的詳細規格與說明。",
    faq:
      "【其他問題】\nQ: 需要登入才能瀏覽嗎？\nA: 不需要。\n\nQ: 這是真正的 AI 嗎？\nA: 目前為規則式回覆，提供導覽與說明。",
  };

  function appendMessage(container, text, type) {
    var msg = document.createElement("div");
    msg.className = "chat-msg " + type;
    msg.textContent = text;
    msg.style.whiteSpace = "pre-wrap";
    container.appendChild(msg);
    container.scrollTop = container.scrollHeight;
  }

  function initChatbot() {
    var fab = document.getElementById("chatbot-fab");
    var windowEl = document.getElementById("chatbot-window");
    var closeBtn = document.getElementById("chatbot-close");
    var messages = document.getElementById("chatbot-messages");
    var quick = document.getElementById("chatbot-quick");
    var overlay = document.getElementById("chatbot-overlay");

    if (!fab || !windowEl) return;

    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "chatbot-overlay";
      overlay.className = "chatbot-overlay";
      document.body.appendChild(overlay);
    }

    function open() {
      windowEl.classList.add("open");
      overlay.classList.add("open");
      fab.classList.add("hidden");
      document.body.style.overflow = "hidden";
      if (messages && messages.children.length === 0) {
        appendMessage(messages, replies.greeting, "bot");
      }
    }

    function close() {
      windowEl.classList.remove("open");
      overlay.classList.remove("open");
      fab.classList.remove("hidden");
      document.body.style.overflow = "";
    }

    fab.addEventListener("click", open);
    if (closeBtn) closeBtn.addEventListener("click", close);
    overlay.addEventListener("click", close);

    if (quick && quick.children.length === 0) {
      quickOptions.forEach(function (opt) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = opt.label;
        btn.addEventListener("click", function () {
          appendMessage(messages, opt.label, "user");
          var reply = replies[opt.id] || "抱歉，目前沒有相關資訊。";
          setTimeout(function () {
            appendMessage(messages, reply, "bot");
          }, 220);
        });
        quick.appendChild(btn);
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    initNavbar();
    initChatbot();
  });
})();
