# Web name— 六連桿機構選型平台

Frontend / Backend 分離：前端 Vanilla JS，後端 **Python (Flask)**。  
目標：依名稱／運動輸出／用途協助使用者快速完成最佳連桿機構選型。

## 技術棧

| 層級 | 技術 |
|------|------|
| Frontend | HTML5 / CSS3 / Vanilla JS（ES6 Modules + standalone 腳本） |
| Backend | Python 3 + Flask + flask-cors |
| Data | JSON（`backend/data/products.json`）+ 前端 `src/data/` |
| 預留 | 產品圖、Home 區塊圖、**Three.js 軌跡模擬** |

## 目錄結構

```
website/
├── index.html                 # Home（歡迎 + 連動搜尋 + 願景／產品／聯絡）
├── product.html               # Product 列表（連動搜尋 + 商品卡）
├── about.html / contact.html / signin.html
├── product-detail/            # 各機構獨立詳情頁（新分頁開啟）
│   ├── p001/ … p009/
│   │   ├── index.html
│   │   ├── detail.css
│   │   └── detail.js
├── src/
│   ├── api/productApi.js      # 呼叫後端的 API Client
│   ├── css/
│   │   ├── main.css           # 入口（import base + components + pages）
│   │   ├── base/              # variables / reset / layout
│   │   ├── components/        # navbar, hero, product, search, chatbot…
│   │   └── pages/
│   ├── data/
│   │   ├── products.js        # 產品資料（與後端 JSON 對齊）
│   │   ├── searchOptions.js   # 搜尋方式 ↔ 對應項目
│   │   └── chatbotRules.js
│   ├── js/
│   │   ├── common.standalone.js   # Navbar + Chatbot（file:// 可用）
│   │   ├── product.standalone.js  # Product 頁搜尋／列表（file:// 可用）
│   │   ├── components/            # navbar, searchBar, productGrid, chatbot
│   │   └── pages/
│   ├── utils/dom.js
│   └── assets/                # ★ 靜態圖檔放這裡（見下方命名規範）
└── backend/
    ├── app.py
    ├── requirements.txt
    └── data/products.json
```

## 安裝與啟動

```bash
cd website/backend
python3 -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

瀏覽器開啟：**http://127.0.0.1:5000**

> 也可直接開 `index.html` / `product.html`（standalone 腳本內嵌資料，不依賴後端）。

## API 端點

| Method | Path | 說明 |
|--------|------|------|
| GET | `/api/health` | 健康檢查 |
| GET | `/api/products` | 全部產品 |
| GET | `/api/products/<id>` | 單一產品 |
| GET | `/api/products/search?method=&item=` | 搜尋（先方式再項目；相容舊 `category` / `keyword`） |
| GET | `/api/categories` | 分類列表 |
| GET | `/api/search-methods` | 搜尋方式 |
| GET | `/api/chatbot/reply?topic=` | Chatbot 規則回覆 |

### 搜尋參數（新流程）

1. 先選 **method**：`name`｜`motion`｜`usage`
2. 再選 **item**：依方式動態載入的對應選項

| method | item 意義 | 範例 |
|--------|-----------|------|
| `name` | 機構名稱關鍵字 | `WIB4`、`B4SIII` |
| `motion` | 運動輸出分類 | `近似直線／長行程輸出` |
| `usage` | 應用領域關鍵字 | `包裝`、`機械手`、`醫療` |

未選 method 時，第二層下拉為停用（「請先選擇搜尋方式」）。

## 功能概覽

- **連動搜尋**：方式 → 對應項目，結果即時更新
- **Product 列表**：商品卡 → 新分頁開詳情（`product-detail/p00x/`）
- **About / Contact / Sign In**（Sign In 僅 UI）
- **Rule-based Chatbot**
- **響應式**：Desktop / Tablet / Mobile
- **預留**：產品圖、Home 區塊圖、Detail 頁 **Three.js 軌跡模擬**

## 產品 ID 對照

| id | 機構代號 | 分類 |
|----|----------|------|
| p001 | WIB4 | 近似直線／長行程輸出 |
| p002 | WIT4 | 近似直線／長行程輸出 |
| p003 | WIIB4 | 位移放大／複合傳動 |
| p004 | WIIT4 | 位移放大／複合傳動 |
| p005 | B4SIII | 固定軸擺動輸出 |
| p006 | B5SIII | 複合特殊軌跡輸出 |
| p007 | T4SI | 位置姿態導引輸出 |
| p008 | T5SII | 位置姿態導引輸出 |
| p009 | B5SII | 複合特殊軌跡輸出 |

---

## 預留圖片／媒體：怎麼插、怎麼命名

所有靜態圖建議放在 **`src/assets/`**，路徑以網站根目錄為準（例如 `src/assets/products/p001.webp`）。

### 1. 產品列表卡 & 詳情頁主圖

**命名（擇一，專案內請統一）：**

```
src/assets/products/{id}.{ext}
# 例
src/assets/products/p001.webp
src/assets/products/p002.png
src/assets/products/p003.jpg
```

或依機構代號：

```
src/assets/products/WIB4.webp
src/assets/products/WIT4.webp
…
```

**建議規格**

| 用途 | 比例 | 建議尺寸 | 格式 |
|------|------|----------|------|
| 列表卡 | 4:3 | ≥ 640×480 | WebP / PNG / JPG |
| 詳情主圖 | 4:3 | ≥ 960×720 | 同上 |

**接入方式**

1. **資料層（推薦）**  
   在 `src/data/products.js` 與 `backend/data/products.json` 把對應商品的 `image` 從 `null` 改成路徑：

   ```js
   image: "src/assets/products/p001.webp"
   ```

   列表卡（`product.standalone.js` / `productGrid.js`）已有邏輯：  
   `image` 有值就顯示 `<img>`，否則顯示「Three.js 軌跡模擬預留」文字。

2. **詳情頁 HTML**  
   在 `product-detail/p00x/index.html` 的 `#traj-sim-slot` 內改為：

   ```html
   <div class="product-detail__img" id="traj-sim-slot">
     <img src="../../src/assets/products/p001.webp" alt="WIB4" />
   </div>
   ```

   詳情頁路徑多兩層 `../`，請注意相對路徑。

### 2. Home 區塊圖（願景／六連桿介紹／聯絡）

目前為 `.feature-visual .img-slot` 內的「圖片預留」文字。

**命名建議：**

```
src/assets/home/vision.webp          # 願景
src/assets/home/six-bar.webp         # 六連桿機構介紹
src/assets/home/contact.webp         # 連絡我們
```

**接入：** 在 `index.html` 對應 `.img-slot` 內改為：

```html
<div class="img-slot">
  <img src="src/assets/home/vision.webp" alt="願景" />
</div>
```

CSS 已支援 `.img-slot img { object-fit: cover; 滿版 }`。

### 3. Hero 背景動畫／影片

容器：`#home-animation` / `.hero-bg-animation__slot`。

```
src/assets/home/hero-bg.mp4
src/assets/home/hero-bg.webp   # 靜態備援
```

之後可改為 `<video>` 或 canvas，外層已 `position: absolute; inset: 0`。

### 4. Detail 頁 — Three.js 軌跡模擬（TODO）

每個詳情頁主視覺容器：

```html
<div class="product-detail__img" id="traj-sim-slot"
     data-todo="three.js trajectory simulation">
  <span class="placeholder-text">Three.js 軌跡模擬預留</span>
</div>
```

**建議命名／放置**

```
src/assets/sim/
  p001-traj.json          # 軌跡點資料（若預先計算）
  …
src/js/sim/
  trajectory.js           # 共用 Three.js 初始化
  p001.js                 # 各型專用參數（可選）
```

**接入步驟（規劃）**

1. 引入 Three.js（CDN 或 `src/assets/vendor/three.min.js`）
2. 在 `detail.js` 對 `#traj-sim-slot` 建立 scene／camera／renderer
3. 用機構參數繪製連桿 + 耦桿點路徑動畫
4. 有靜態預覽圖時可先放 `img`，模擬 ready 後再替換成 `canvas`

外框僅保留製圖網格 + 細邊框，不會與模擬搶視覺。

### 5. 命名總表（快速對照）

| 類型 | 路徑範例 | 對應位置 |
|------|----------|----------|
| 產品圖 | `src/assets/products/p001.webp` | 列表卡、`products.js` 的 `image`、詳情主圖 |
| Home 區塊 | `src/assets/home/vision.webp` | `index.html` `.img-slot` |
| Hero 媒體 | `src/assets/home/hero-bg.mp4` | `#home-animation` |
| 軌跡資料 | `src/assets/sim/p001-traj.json` | Three.js 模擬 |
| 模擬腳本 | `src/js/sim/trajectory.js` | 詳情頁 `detail.js` |

**慣例**

- 檔名小寫、用連字號或與 `id` 一致（`p001`、`wib4`）
- 優先 **WebP**，備援 PNG／JPG
- 同一產品列表與詳情用同一檔，避免重複維護
- 改路徑後記得同步 `products.js` **與** `backend/data/products.json`

---

## 設計方向

機構圖鑑／製圖風：低對比冷灰藍、安靜留白。  
Token 見 `src/css/base/variables.css`（`--paper`、`--ink`、`--blueprint`、`--signal` 等）。

## 更新紀錄（摘要）

- 搜尋改為 **先選方式、再選對應項目**（名稱／運動特性／用途連動）
- 詳情頁主視覺改為純框 + **Three.js 軌跡模擬預留**
- 各型說明對齊速查圖表摘要，利於快速選型
