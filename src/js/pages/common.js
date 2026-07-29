/**
 * 通用頁面初始化（About / Contact / Sign In）
 */
import { initNavbar } from "../components/navbar.js";
import { initChatbot } from "../components/chatbot.js";

document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initChatbot();
});
