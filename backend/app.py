"""
XXXXXX Product Showcase - Python Backend (Flask)
Frontend / Backend 分離架構
"""

from __future__ import annotations

import json
from pathlib import Path

from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS

# ----- 路徑設定 -----
BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
FRONTEND_DIR = BASE_DIR.parent  # website 根目錄

app = Flask(
    __name__,
    static_folder=str(FRONTEND_DIR),
    static_url_path="",
)
CORS(app)  # 開發時允許跨域


# ----- 資料載入 -----
def load_products() -> list[dict]:
    path = DATA_DIR / "products.json"
    with open(path, encoding="utf-8") as f:
        return json.load(f)


CATEGORIES = [
    "All",
    "近似直線／長行程輸出",
    "位移放大／複合傳動",
    "固定軸擺動輸出",
    "複合特殊軌跡輸出",
    "位置姿態導引輸出",
]

SEARCH_METHODS = [
    {"value": "all", "label": "搜尋方式"},
    {"value": "name", "label": "名稱"},
    {"value": "motion", "label": "運動特性"},
    {"value": "usage", "label": "用途"},
]


# ----- API Routes -----

@app.get("/api/health")
def health():
    return jsonify({"status": "ok", "service": "XXXXXX API"})


@app.get("/api/products")
def get_products():
    """取得全部產品"""
    return jsonify(load_products())


@app.get("/api/products/<product_id>")
def get_product(product_id: str):
    """依 id 取得單一產品"""
    products = load_products()
    product = next((p for p in products if p["id"] == product_id), None)
    if product is None:
        return jsonify({"error": "Product not found"}), 404
    return jsonify(product)


@app.get("/api/products/search")
def search_products():
    """
    搜尋 / 篩選產品（先選 method，再選 item）
    Query params:
      - method: name | motion | usage
      - item: 對應項目（名稱關鍵字／運動分類／用途關鍵字）
      - category / keyword: 相容舊參數
    """
    method = request.args.get("method", "") or "all"
    item = request.args.get("item", "").strip()
    category = request.args.get("category", "All")
    keyword = request.args.get("keyword", "").strip().lower()

    # 新流程：item 優先
    if item and method in ("name", "motion", "usage"):
        if method == "motion":
            category = item
            keyword = ""
        else:
            keyword = item.lower()
            category = "All"

    result = load_products()

    if category and category != "All":
        result = [p for p in result if p["category"] == category]

    if keyword:
        def match(p: dict) -> bool:
            if method == "name":
                return keyword in p["name"].lower()
            if method == "motion":
                return keyword in p["motion"].lower() or keyword in p["category"].lower()
            if method == "usage":
                return keyword in p["usage"].lower() or keyword in p["description"].lower()
            fields = [
                p["name"],
                p["motion"],
                p["usage"],
                p["description"],
                p["category"],
            ]
            return any(keyword in f.lower() for f in fields)

        result = [p for p in result if match(p)]

    return jsonify(result)


@app.get("/api/categories")
def get_categories():
    return jsonify(CATEGORIES)


@app.get("/api/search-methods")
def get_search_methods():
    return jsonify(SEARCH_METHODS)


# ----- Chatbot（可選：規則式也可放後端）-----

CHATBOT_REPLIES = {
    "greeting": "您好！我是網站小幫手。\n請點選下方常見問題，我會為您說明。",
    "how-to-search": (
        "【如何搜尋】\n"
        "1. 在「搜尋方式」選擇：名稱／運動特性／用途\n"
        "2. 在「選擇分類項目」挑選分類\n"
        "3. 按下 Search\n"
        "結果會即時更新，無需重新整理。"
    ),
    "product-category": (
        "【產品分類】\n"
        "• 近似直線／長行程輸出：WIB4（Watt I B4）、WIT4（Watt I T4）\n"
        "• 位移放大／複合傳動：WIIB4（Watt II B4）、WIIT4（Watt II T4）\n"
        "• 固定軸擺動輸出：B4SIII（Stephenson III B4）\n"
        "• 複合特殊軌跡輸出：B5SIII（Stephenson III B5）、B5SII（Stephenson II B5）\n"
        "• 位置姿態導引輸出：T4SI（Stephenson I T4）、T5SII（Stephenson II T5）"
    ),
    "website-guide": (
        "【網站導覽】\n"
        "• Home：歡迎頁與願景／產品／聯絡簡述\n"
        "• Product：商品搜尋與列表\n"
        "• About Us：專案理念\n"
        "• Contact：聯絡表單\n"
        "• Sign In：登入介面（示範）"
    ),
    "view-detail": (
        "【查看詳情】\n"
        "在 Product 列表點擊任一商品卡，會以新分頁開啟該項目的詳細規格與說明。"
    ),
    "faq": (
        "【其他問題】\n"
        "Q: 需要登入才能瀏覽嗎？\n"
        "A: 不需要。\n\n"
        "Q: 這是真正的 AI 嗎？\n"
        "A: 目前為規則式回覆，提供導覽與說明。"
    ),
}


@app.get("/api/chatbot/reply")
def chatbot_reply():
    """規則式 Chatbot 回覆"""
    topic = request.args.get("topic", "greeting")
    reply = CHATBOT_REPLIES.get(topic, "抱歉，目前沒有相關資訊。")
    return jsonify({"topic": topic, "reply": reply})


# ----- 靜態前端（同一 port 服務）-----

@app.route("/")
def index():
    return send_from_directory(FRONTEND_DIR, "index.html")


@app.route("/<path:path>")
def static_proxy(path: str):
    """提供 HTML / CSS / JS / 圖片等靜態資源"""
    target = FRONTEND_DIR / path
    if target.is_file():
        return send_from_directory(FRONTEND_DIR, path)
    # SPA 風格：未知路徑可回首頁，或 404
    return jsonify({"error": "Not found"}), 404


# ----- 啟動 -----

if __name__ == "__main__":
    print("=" * 50)
    print("  XXXXXX API Server")
    print("  http://127.0.0.1:5000")
    print("=" * 50)
    app.run(host="0.0.0.0", port=5000, debug=True)
