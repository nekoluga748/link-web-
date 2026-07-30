/**
 * AI Chatbot — 右側側欄對話框
 */
import { $, createElement } from "../../utils/dom.js";
import { quickOptions, replies } from "../../data/chatbotRules.js";
import { fetchChatbotReply } from "../../api/productApi.js";

function appendMessage(container, text, type) {
  const msg = createElement("div", {
    className: `chat-msg ${type}`,
    textContent: text,
  });
  container.appendChild(msg);
  container.scrollTop = container.scrollHeight;
}

export function initChatbot() {
  const fab = $("#chatbot-fab");
  const windowEl = $("#chatbot-window");
  const closeBtn = $("#chatbot-close");
  const messages = $("#chatbot-messages");
  const quick = $("#chatbot-quick");
  let overlay = $("#chatbot-overlay");

  if (!fab || !windowEl) return;

  // 若頁面沒有 overlay，動態建立
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = "chatbot-overlay";
    overlay.className = "chatbot-overlay";
    document.body.appendChild(overlay);
  }

  const open = async () => {
    windowEl.classList.add("open");
    overlay.classList.add("open");
    fab.classList.add("hidden");
    document.body.style.overflow = "hidden";

    if (messages && messages.children.length === 0) {
      try {
        const data = await fetchChatbotReply("greeting");
        appendMessage(messages, data.reply || replies.greeting, "bot");
      } catch {
        appendMessage(messages, replies.greeting, "bot");
      }
    }
  };

  const close = () => {
    windowEl.classList.remove("open");
    overlay.classList.remove("open");
    fab.classList.remove("hidden");
    document.body.style.overflow = "";
  };

  fab.addEventListener("click", open);
  if (closeBtn) closeBtn.addEventListener("click", close);
  overlay.addEventListener("click", close);

  // 常見問題按鈕
  if (quick && quick.children.length === 0) {
    // 若是舊結構（直接放按鈕），先清
    const list =
      quick.classList.contains("chatbot-quick-list") || quick.id === "chatbot-quick"
        ? quick
        : null;

    const target = $("#chatbot-quick") || quick;
    // 統一：在 #chatbot-quick 內放按鈕
    target.innerHTML = "";
    // 若父層需要 label
    const parent = target.parentElement;
    if (parent && parent.classList.contains("chatbot-quick")) {
      // already has structure
    }

    quickOptions.forEach((opt) => {
      const btn = createElement("button", {
        type: "button",
        textContent: opt.label,
      });
      btn.addEventListener("click", async () => {
        appendMessage(messages, opt.label, "user");
        let replyText = replies[opt.id] || "抱歉，目前沒有相關資訊。";
        try {
          const data = await fetchChatbotReply(opt.id);
          if (data?.reply) replyText = data.reply;
        } catch {
          /* 使用本地 replies */
        }
        setTimeout(() => appendMessage(messages, replyText, "bot"), 220);
      });
      target.appendChild(btn);
    });
  }
}
