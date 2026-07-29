/**
 * Product Data Store
 * 模擬後端產品資料
 */
export const products = [
  {
    id: "p001",
    name: "WIB4（Watt I B4）",
    category: "近似直線／長行程輸出",
    motion: "單一旋轉輸入 · 近似直線輸出",
    input: "旋轉",
    output: "近似直線",
    usage: "包裝推料機、自動送料機、推桿機構、壓合設備、分料裝置",
    description: "由兩組四連桿共用一根連桿構成，固定桿與輸入桿皆位於第一組四連桿，耦桿點可形成近似直線且重複性高，結構簡單、易於加工、傳動效率佳，適合高速連續循環運動。",
    image: null, // Three.js 軌跡模擬預留
  },
  {
    id: "p002",
    name: "WIT4（Watt I T4）",
    category: "近似直線／長行程輸出",
    motion: "單一旋轉輸入 · 長行程近似直線",
    input: "旋轉",
    output: "長行程／長弧形軌跡",
    usage: "長行程送料、封口設備、自動搬運、推送平台",
    description: "同屬 Watt I 型六連桿，固定桿位置與 WIB4 不同、輸入位於四連桿側，可形成較長行程與較大工作範圍，運動平順、易於修改行程，適合狹長空間配置並可降低滑軌需求。",
    image: null, // Three.js 軌跡模擬預留
  },
  {
    id: "p003",
    name: "WIIB4（Watt II B4）",
    category: "位移放大／複合傳動",
    motion: "兩級四連桿逐步傳遞 · 位移放大",
    input: "旋轉",
    output: "複合曲線",
    usage: "印刷設備、紡織設備、包裝設備、自動搬運設備",
    description: "屬於 Watt II 型六連桿，第二組四連桿為主要工作迴路，運動由兩組四連桿逐步傳遞，可放大位移、降低輸出速度，運動較柔順，適合大型設備長時間運轉並改善力矩分配。",
    image: null, // Three.js 軌跡模擬預留
  },
  {
    id: "p004",
    name: "WIIT4（Watt II T4）",
    category: "位移放大／複合傳動",
    motion: "第二組四連桿主導 · 大行程複雜輸出",
    input: "旋轉",
    output: "複雜輸出／大行程",
    usage: "專用機、特殊搬運、自動組裝設備",
    description: "同屬 Watt II 型，固定桿配置與 WIIB4 不同，運動由第二組四連桿主導，可形成較複雜輸出與大行程，並可依需求設計特殊耦桿曲線，適合客製化設備與特殊工作循環。",
    image: null, // Three.js 軌跡模擬預留
  },
  {
    id: "p005",
    name: "B4SIII（Stephenson III B4）",
    category: "固定軸擺動輸出",
    motion: "單一旋轉輸入 · 固定軸擺動",
    input: "旋轉",
    output: "固定軸擺動（擺角可調）",
    usage: "雨刷、翻蓋機、搖臂、包裝折盒、自動門",
    description: "由一組四連桿加一組雙連桿構成，固定桿與輸入桿皆位於核心四連桿，單一旋轉輸入可放大角位移，輸出多為固定軸擺動且擺角可調，結構緊湊、傳動效率佳，高速性能良好。",
    image: null, // Three.js 軌跡模擬預留
  },
  {
    id: "p006",
    name: "B5SIII（Stephenson III B5）",
    category: "複合特殊軌跡輸出",
    motion: "五連桿迴路輸入 · 複合非等速運動",
    input: "旋轉",
    output: "複合運動（非等速）",
    usage: "包裝設備、印刷設備、特殊加工設備、專用機",
    description: "同屬 Stephenson III 型，輸入改位於五連桿迴路，雙連桿參與主要運動，可形成複合且非等速的特殊動作，耦桿曲線自由度高，設計參數多，適合客製化運動的專用設備。",
    image: null, // Three.js 軌跡模擬預留
  },
  {
    id: "p007",
    name: "T4SI（Stephenson I T4）",
    category: "位置姿態導引輸出",
    motion: "四連桿主驅動 · 位置姿態導引",
    input: "旋轉",
    output: "位置與姿態控制",
    usage: "機械手、自動取放、導引平台、定位裝置",
    description: "屬於 Stephenson I 型，固定桿位於外側迴路，四連桿負責主要驅動，運動平順並可兼顧位置與姿態控制，工作點軌跡容易掌握，定位精度高、穩定性佳，適合中高速導引運動。",
    image: null, // Three.js 軌跡模擬預留
  },
  {
    id: "p008",
    name: "T5SII（Stephenson II T5）",
    category: "位置姿態導引輸出",
    motion: "五連桿側主導 · 非對稱導引運動",
    input: "旋轉",
    output: "位置姿態複合運動",
    usage: "自動組裝、醫療設備、精密定位平台、機械手末端",
    description: "屬於 Stephenson II 型，固定桿配置與 Stephenson III 不同，由五連桿側參與主要運動，可兼顧位置與姿態並形成非對稱導引曲線，可調整自由度，適合精密設備的複雜工作循環。",
    image: null, // Three.js 軌跡模擬預留
  },
  {
    id: "p009",
    name: "B5SII（Stephenson II B5）",
    category: "複合特殊軌跡輸出",
    motion: "五連桿迴路輸入 · 高自由度導引",
    input: "旋轉",
    output: "複合軌跡（可高度客製化）",
    usage: "機械手末端、自動化專用機、特殊搬運設備、導引平台",
    description: "同屬 Stephenson II 型，輸入位於五連桿迴路，雙連桿參與主要導引，工作點軌跡可高度客製化並兼顧姿態控制，設計自由度高，適合針對特定工作最佳化的專用設備。",
    image: null, // Three.js 軌跡模擬預留
  },
];

export const categories = ["All", "近似直線／長行程輸出", "位移放大／複合傳動", "固定軸擺動輸出", "複合特殊軌跡輸出", "位置姿態導引輸出"];

export const searchMethods = [
  { value: "all", label: "搜尋方式" },
  { value: "name", label: "名稱" },
  { value: "motion", label: "運動特性" },
  { value: "usage", label: "用途" },
];
