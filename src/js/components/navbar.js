/**
 * Navbar Component
 */
import { $, $$ } from "../../utils/dom.js";

export function initNavbar() {
  const toggle = $(".navbar-toggle");
  const menu = $(".navbar-menu");

  if (toggle && menu) {
    toggle.addEventListener("click", () => {
      menu.classList.toggle("open");
    });

    // 點擊選項後關閉 mobile menu
    $$(".navbar-menu a").forEach((link) => {
      link.addEventListener("click", () => {
        menu.classList.remove("open");
      });
    });
  }

  // 標記當前頁 active
  const path = window.location.pathname.split("/").pop() || "index.html";
  $$(".navbar-menu a").forEach((link) => {
    const href = link.getAttribute("href") || "";
    if (
      (path === "index.html" || path === "" || path === "/") &&
      (href === "index.html" || href === "#hero" || href === "./index.html")
    ) {
      // Home page: only mark Home unless hash is product
      if (!window.location.hash || window.location.hash === "#hero") {
        if (href.includes("index") || href === "#hero") link.classList.add("active");
      }
    } else if (href.includes(path) && path !== "index.html") {
      link.classList.add("active");
    }
  });
}
