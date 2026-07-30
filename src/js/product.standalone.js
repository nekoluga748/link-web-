/**
 * Product 頁獨立腳本（支援 file://，內嵌模擬資料）
 * 搜尋：先選方式 → 再選對應項目
 */
(function () {
  "use strict";

  var products = [
    {
      "id": "p001",
      "name": "WIB4（Watt I B4）",
      "category": "近似直線／長行程輸出",
      "motion": "單一旋轉輸入 · 近似直線輸出",
      "input": "旋轉",
      "output": "近似直線",
      "usage": "包裝推料機、自動送料機、推桿機構、壓合設備、分料裝置",
      "description": "Watt-I 鏈：機架與輸入皆在第一組四連桿（論文 WI_B4）。兩組四連桿共用一桿，耦桿點可形成高重複性近似直線軌跡；結構簡單、易加工、傳動效率佳，適合高速連續循環。",
      "image": null,
      "type": "WIB4"
    },
    {
      "id": "p002",
      "name": "WIT4（Watt I T4）",
      "category": "近似直線／長行程輸出",
      "motion": "單一旋轉輸入 · 長行程近似直線",
      "input": "旋轉",
      "output": "長行程／長弧形軌跡",
      "usage": "長行程送料、封口設備、自動搬運、推送平台",
      "description": "Watt-I 鏈：固定桿配置異於 B4（論文 WI_T4）。輸入在四連桿側，可形成較長行程或長弧軌跡，適合狹長空間並可降低滑軌需求。",
      "image": null,
      "type": "WIT4"
    },
    {
      "id": "p003",
      "name": "WIIB4（Watt II B4）",
      "category": "位移放大／複合傳動",
      "motion": "兩級四連桿逐步傳遞 · 位移放大",
      "input": "旋轉",
      "output": "複合曲線",
      "usage": "印刷設備、紡織設備、包裝設備、自動搬運設備",
      "description": "Watt-II 鏈：第二組四連桿為主要工作迴路（論文 WII_B4）。運動由兩組逐步傳遞，可放大位移、降低輸出速度，運動柔順，適合大型設備長時間運轉。",
      "image": null,
      "type": "WIIB4"
    },
    {
      "id": "p004",
      "name": "WIIT4（Watt II T4）",
      "category": "位移放大／複合傳動",
      "motion": "第二組四連桿主導 · 大行程複雜輸出",
      "input": "旋轉",
      "output": "複雜輸出／大行程",
      "usage": "專用機、特殊搬運、自動組裝設備",
      "description": "Watt-II 鏈：固定桿配置異於 B4，第二組主導（論文 WII_T4）。可形成較複雜輸出與大行程，耦桿曲線可依需求客製，適合特殊工作循環。",
      "image": null,
      "type": "WIIT4"
    },
    {
      "id": "p005",
      "name": "B4SIII（Stephenson III B4）",
      "category": "固定軸擺動輸出",
      "motion": "單一旋轉輸入 · 固定軸擺動",
      "input": "旋轉",
      "output": "固定軸擺動（擺角可調）",
      "usage": "雨刷、翻蓋機、搖臂、包裝折盒、自動門",
      "description": "Stephenson-III 鏈：四連桿加雙連桿，機架與輸入在核心四連桿（論文 SIII_B4）。輸出多為固定軸擺動且擺角可調；結構緊湊、高速性能佳。",
      "image": null,
      "type": "B4SIII"
    },
    {
      "id": "p006",
      "name": "B5SIII（Stephenson III B5）",
      "category": "複合特殊軌跡輸出",
      "motion": "五連桿迴路輸入 · 複合非等速運動",
      "input": "旋轉",
      "output": "複合運動（非等速）",
      "usage": "包裝設備、印刷設備、特殊加工設備、專用機",
      "description": "Stephenson-III 鏈：輸入位於五連桿迴路（論文 SIII_B5）。可形成複合非等速輸出，耦桿曲線自由度高，適合客製化特殊動作。",
      "image": null,
      "type": "B5SIII"
    },
    {
      "id": "p007",
      "name": "T4SI（Stephenson I T4）",
      "category": "位置姿態導引輸出",
      "motion": "四連桿主驅動 · 位置姿態導引",
      "input": "旋轉",
      "output": "位置與姿態控制",
      "usage": "機械手、自動取放、導引平台、定位裝置",
      "description": "Stephenson-I 鏈：固定桿在外側迴路，四連桿主驅動（論文 SI_T4）。運動平順，可兼顧位置與姿態，定位精度高、中高速穩定。",
      "image": null,
      "type": "T4SI"
    },
    {
      "id": "p008",
      "name": "T5SII（Stephenson II T5）",
      "category": "位置姿態導引輸出",
      "motion": "五連桿側主導 · 非對稱導引運動",
      "input": "旋轉",
      "output": "位置姿態複合運動",
      "usage": "自動組裝、醫療設備、精密定位平台、機械手末端",
      "description": "Stephenson-II 鏈：五連桿側參與主運動（論文 SII_T5）。可形成非對稱導引曲線，適合精密設備的複雜工作循環。",
      "image": null,
      "type": "T5SII"
    },
    {
      "id": "p009",
      "name": "B5SII（Stephenson II B5）",
      "category": "複合特殊軌跡輸出",
      "motion": "五連桿迴路輸入 · 高自由度導引",
      "input": "旋轉",
      "output": "複合軌跡（可高度客製化）",
      "usage": "機械手末端、自動化專用機、特殊搬運設備、導引平台",
      "description": "Stephenson-II 鏈：輸入在五連桿迴路（論文 SII_B5）。工作點軌跡可高度客製並兼顧姿態，設計自由度高，適合針對特定工作最佳化。",
      "image": null,
      "type": "B5SII"
    }
  ];

  var optionsByMethod = {
    name: {
      placeholder: "選擇機構名稱",
      items: [
        { value: "WIB4", label: "WIB4（Watt I B4）" },
        { value: "WIT4", label: "WIT4（Watt I T4）" },
        { value: "WIIB4", label: "WIIB4（Watt II B4）" },
        { value: "WIIT4", label: "WIIT4（Watt II T4）" },
        { value: "B4SIII", label: "B4SIII（Stephenson III B4）" },
        { value: "B5SIII", label: "B5SIII（Stephenson III B5）" },
        { value: "T4SI", label: "T4SI（Stephenson I T4）" },
        { value: "T5SII", label: "T5SII（Stephenson II T5）" },
        { value: "B5SII", label: "B5SII（Stephenson II B5）" },
      ],
    },
    motion: {
      placeholder: "選擇運動輸出類型",
      items: [
        { value: "近似直線／長行程輸出", label: "近似直線／長行程輸出" },
        { value: "位移放大／複合傳動", label: "位移放大／複合傳動" },
        { value: "固定軸擺動輸出", label: "固定軸擺動輸出" },
        { value: "複合特殊軌跡輸出", label: "複合特殊軌跡輸出" },
        { value: "位置姿態導引輸出", label: "位置姿態導引輸出" },
      ],
    },
    usage: {
      placeholder: "選擇應用領域",
      items: [
        { value: "包裝", label: "包裝／推料／折盒" },
        { value: "送料", label: "送料／搬運／推送" },
        { value: "印刷", label: "印刷／紡織" },
        { value: "機械手", label: "機械手／取放／定位" },
        { value: "自動組裝", label: "自動組裝／專用機" },
        { value: "雨刷", label: "雨刷／翻蓋／自動門" },
        { value: "醫療", label: "醫療／精密定位" },
      ],
    },
  };

  function fillItemOptions(itemSelect, method) {
    if (!itemSelect) return;
    itemSelect.innerHTML = "";
    var conf = optionsByMethod[method];
    if (!conf) {
      var opt = document.createElement("option");
      opt.value = "";
      opt.textContent = "請先選擇搜尋方式";
      itemSelect.appendChild(opt);
      itemSelect.disabled = true;
      return;
    }
    var ph = document.createElement("option");
    ph.value = "";
    ph.textContent = conf.placeholder;
    itemSelect.appendChild(ph);
    conf.items.forEach(function (it) {
      var o = document.createElement("option");
      o.value = it.value;
      o.textContent = it.label;
      itemSelect.appendChild(o);
    });
    itemSelect.disabled = false;
  }

  function searchProducts(filters) {
    filters = filters || {};
    var method = filters.method || "";
    var item = (filters.item || "").trim();
    var result = products.slice();

    if (!method || !item) {
      return result;
    }

    if (method === "name") {
      var key = item.toLowerCase();
      result = result.filter(function (p) {
        return p.name.toLowerCase().indexOf(key) !== -1;
      });
    } else if (method === "motion") {
      result = result.filter(function (p) {
        return p.category === item;
      });
    } else if (method === "usage") {
      var ukey = item.toLowerCase();
      result = result.filter(function (p) {
        return (
          p.usage.toLowerCase().indexOf(ukey) !== -1 ||
          p.description.toLowerCase().indexOf(ukey) !== -1
        );
      });
    }
    return result;
  }

  function renderCard(product) {
    var a = document.createElement("a");
    a.className = "product-card";
    a.href = "product-detail/" + product.id + "/index.html";
    a.innerHTML =
      '<div class="product-card__img"><span class="placeholder-text">Three.js 軌跡模擬預留</span></div>' +
      '<div class="product-card__body">' +
      '<div class="product-card__title">' +
      product.name +
      "</div>" +
      '<div class="product-card__tag">' +
      product.category +
      " · " +
      product.motion +
      "</div>" +
      '<div class="product-card__meta">' +
      product.description +
      "</div>" +
      "</div>";
    return a;
  }

  function renderGrid(filters) {
    var grid = document.getElementById("product-grid");
    var info = document.getElementById("product-result-info");
    if (!grid) return;
    var list = searchProducts(filters);
    grid.innerHTML = "";
    list.forEach(function (p) {
      grid.appendChild(renderCard(p));
    });
    if (info) {
      info.textContent = list.length
        ? "共 " + list.length + " 項結果"
        : "找不到符合條件的產品";
    }
  }

  function getFilters() {
    var methodSelect = document.getElementById("search-method");
    var itemSelect = document.getElementById("search-item");
    return {
      method: (methodSelect && methodSelect.value) || "",
      item: (itemSelect && itemSelect.value) || "",
    };
  }

  document.addEventListener("DOMContentLoaded", function () {
    var params = new URLSearchParams(window.location.search);
    var methodSelect = document.getElementById("search-method");
    var itemSelect = document.getElementById("search-item");
    var methodFromUrl = params.get("method") || "";
    var itemFromUrl = params.get("item") || params.get("category") || "";

    if (methodSelect && methodFromUrl) {
      methodSelect.value = methodFromUrl;
    }
    fillItemOptions(itemSelect, (methodSelect && methodSelect.value) || "");
    if (itemSelect && itemFromUrl) {
      itemSelect.value = itemFromUrl;
    }

    if (methodSelect) {
      methodSelect.addEventListener("change", function () {
        fillItemOptions(itemSelect, methodSelect.value);
        renderGrid(getFilters());
      });
    }
    if (itemSelect) {
      itemSelect.addEventListener("change", function () {
        renderGrid(getFilters());
      });
    }
    var btn = document.getElementById("btn-search");
    if (btn) {
      btn.addEventListener("click", function () {
        renderGrid(getFilters());
      });
    }

    renderGrid(getFilters());
  });
})();
