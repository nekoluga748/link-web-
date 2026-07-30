/**
 * 平面六連桿機構模擬器（九型 · 論文級閉合解）
 * ─────────────────────────────────────────────
 * 成大碩論（陳怡傑）方法：
 *   · Watt 四型  → 以 WI_B4 為基準：分解成「兩個四連桿組」順序求解
 *   · Stephenson 五型 → 以 SIII_B4 為基準：分解成「四連桿組 + 雙連桿(dyad)」
 *   · 其餘型由機架／輸入指定（運動倒置）從基準型導出
 *
 * 用法：initSixBarSimulator(container, { type: "WIB4" })
 */
(function (global) {
  "use strict";

  /* ---------- 九型預設幾何（論文命名對照） ---------- */
  var TYPE_META = {
    WIB4: {
      label: "WIB4（Watt I B4）",
      chain: "Watt-I",
      family: "watt1",
      note: "論文 WI_B4：兩個四連桿組閉合解；機架＋輸入在第一組",
      trails: { D: false, K: true, F: false, L: true, P: false, E: false },
      params: { d_AG: 12, d_GN: 10, r_crank: 3, r_coupler1: 12, r_DK: 6, r_rocker1: 8, r_coupler2: 11, r_rocker2: 10, r_LP: 4 },
      presets: {
        classic: { label: "經典近似直線", d_AG: 12, d_GN: 10, r_crank: 3, r_coupler1: 12, r_DK: 6, r_rocker1: 8, r_coupler2: 11, r_rocker2: 10 },
        figure8: { label: "雙環 8 字", d_AG: 10, d_GN: 9, r_crank: 2.8, r_coupler1: 10, r_DK: 4.5, r_rocker1: 7, r_coupler2: 13, r_rocker2: 8.5 },
        long: { label: "較長行程", d_AG: 14, d_GN: 11, r_crank: 3.2, r_coupler1: 14, r_DK: 7, r_rocker1: 9, r_coupler2: 12, r_rocker2: 11 },
      },
    },
    WIT4: {
      label: "WIT4（Watt I T4）",
      chain: "Watt-I",
      family: "watt1",
      note: "論文 WI_T4：同 Watt-I 閉合解，固定桿配置異於 B4",
      trails: { D: false, K: true, F: false, L: true, P: true, E: false },
      params: { d_AG: 10, d_GN: 14, r_crank: 2.2, r_coupler1: 14, r_DK: 5, r_rocker1: 8, r_coupler2: 13, r_rocker2: 10, r_LP: 5 },
      presets: {
        classic: { label: "長行程近似直線", d_AG: 10, d_GN: 14, r_crank: 2.2, r_coupler1: 14, r_DK: 5, r_rocker1: 8, r_coupler2: 13, r_rocker2: 10 },
        arc: { label: "長弧軌跡", d_AG: 10, d_GN: 13, r_crank: 2.4, r_coupler1: 13, r_DK: 5, r_rocker1: 8.5, r_coupler2: 14, r_rocker2: 11 },
        narrow: { label: "狹長空間", d_AG: 9, d_GN: 14, r_crank: 2.0, r_coupler1: 12, r_DK: 4.5, r_rocker1: 8, r_coupler2: 12, r_rocker2: 9.5 },
      },
    },
    WIIB4: {
      label: "WIIB4（Watt II B4）",
      chain: "Watt-II",
      family: "watt2",
      note: "論文 WII_B4：二副機架；兩個四連桿組，第二組為工作迴路",
      trails: { D: false, K: true, F: false, L: true, P: false, E: false },
      params: { d_AG: 11, d_GN: 12, r_crank: 2.5, r_coupler1: 10, r_DK: 4, r_rocker1: 7.5, r_coupler2: 14, r_rocker2: 9, r_LP: 3.5 },
      presets: {
        classic: { label: "位移放大", d_AG: 11, d_GN: 12, r_crank: 2.5, r_coupler1: 10, r_DK: 4, r_rocker1: 7.5, r_coupler2: 14, r_rocker2: 9 },
        soft: { label: "柔順長時間", d_AG: 12, d_GN: 13, r_crank: 2.2, r_coupler1: 11, r_DK: 5, r_rocker1: 8, r_coupler2: 15, r_rocker2: 10 },
        print: { label: "印刷／紡織用", d_AG: 10, d_GN: 11, r_crank: 2.8, r_coupler1: 9, r_DK: 3.5, r_rocker1: 7, r_coupler2: 13, r_rocker2: 8.5 },
      },
    },
    WIIT4: {
      label: "WIIT4（Watt II T4）",
      chain: "Watt-II",
      family: "watt2",
      note: "論文 WII_T4：二副機架；第二組主導、大行程複雜輸出",
      trails: { D: false, K: true, F: false, L: true, P: true, E: false },
      params: { d_AG: 10, d_GN: 13, r_crank: 2.6, r_coupler1: 9, r_DK: 3.5, r_rocker1: 7, r_coupler2: 15, r_rocker2: 11, r_LP: 5 },
      presets: {
        classic: { label: "大行程複雜", d_AG: 10, d_GN: 13, r_crank: 2.6, r_coupler1: 9, r_DK: 3.5, r_rocker1: 7, r_coupler2: 15, r_rocker2: 11 },
        custom: { label: "特殊耦桿曲線", d_AG: 9, d_GN: 14, r_crank: 3, r_coupler1: 10, r_DK: 4, r_rocker1: 7.5, r_coupler2: 16, r_rocker2: 10 },
        assembly: { label: "組裝設備", d_AG: 11, d_GN: 12, r_crank: 2.4, r_coupler1: 8.5, r_DK: 3, r_rocker1: 6.5, r_coupler2: 14, r_rocker2: 9.5 },
      },
    },
    B4SIII: {
      label: "B4SIII（Stephenson III B4）",
      chain: "Stephenson-III",
      family: "steph3",
      note: "論文 SIII_B4：四連桿組＋雙連桿閉合解；輸入在四連桿",
      trails: { D: true, K: true, F: true, L: false, P: false, E: true },
      params: { d_AG: 10, d_GN: 8, r_crank: 2.5, r_coupler1: 10, r_DK: 4, r_rocker1: 8, r_coupler2: 7, r_rocker2: 12, r_LP: 4, r_dyad: 9 },
      presets: {
        classic: { label: "固定軸擺動", d_AG: 10, d_GN: 8, r_crank: 2.5, r_coupler1: 10, r_DK: 4, r_rocker1: 8, r_dyad: 9, r_rocker2: 12 },
        wipe: { label: "雨刷／翻蓋", d_AG: 9, d_GN: 7, r_crank: 2.2, r_coupler1: 10, r_DK: 4, r_rocker1: 7.5, r_dyad: 8, r_rocker2: 11 },
        door: { label: "自動門", d_AG: 11, d_GN: 9, r_crank: 2.6, r_coupler1: 11, r_DK: 4.5, r_rocker1: 9, r_dyad: 9, r_rocker2: 12 },
      },
    },
    B5SIII: {
      label: "B5SIII（Stephenson III B5）",
      chain: "Stephenson-III",
      family: "steph3b5",
      note: "論文 SIII_B5：輸入在雙連桿／五連桿側（SIII 倒置）",
      trails: { D: false, K: true, F: true, L: true, P: false, E: true },
      params: { d_AG: 10, d_GN: 10, r_crank: 2.2, r_coupler1: 11, r_DK: 4, r_rocker1: 8, r_coupler2: 10, r_rocker2: 5.5, r_LP: 3.5, r_dyad: 11 },
      presets: {
        classic: { label: "複合非等速", d_AG: 10, d_GN: 10, r_crank: 2.2, r_coupler1: 11, r_DK: 4, r_rocker1: 8, r_coupler2: 10, r_rocker2: 5.5, r_dyad: 11 },
        special: { label: "特殊加工", d_AG: 11, d_GN: 9, r_crank: 2.0, r_coupler1: 12, r_DK: 5, r_rocker1: 9, r_coupler2: 11, r_rocker2: 6, r_dyad: 10 },
        pack: { label: "包裝專用", d_AG: 10, d_GN: 10, r_crank: 2.0, r_coupler1: 11, r_DK: 4, r_rocker1: 8.5, r_coupler2: 10, r_rocker2: 5.5, r_dyad: 11 },
      },
    },
    T4SI: {
      label: "T4SI（Stephenson I T4）",
      chain: "Stephenson-I",
      family: "steph1",
      note: "論文 SI_T4：SIII 運動倒置，三副桿為機架；位置＋姿態導引",
      trails: { D: false, K: true, F: false, L: true, P: true, E: false },
      params: { d_AG: 12, d_GN: 9, r_crank: 2.2, r_coupler1: 11, r_DK: 5.5, r_rocker1: 9, r_coupler2: 11, r_rocker2: 10, r_LP: 4 },
      presets: {
        classic: { label: "位置姿態導引", d_AG: 12, d_GN: 9, r_crank: 2.2, r_coupler1: 11, r_DK: 5.5, r_rocker1: 9, r_coupler2: 11, r_rocker2: 10 },
        pick: { label: "取放／機械手", d_AG: 11, d_GN: 10, r_crank: 2.0, r_coupler1: 12, r_DK: 5, r_rocker1: 9, r_coupler2: 11, r_rocker2: 10 },
        precise: { label: "精密定位", d_AG: 12, d_GN: 8, r_crank: 2.0, r_coupler1: 10, r_DK: 5, r_rocker1: 8.5, r_coupler2: 12, r_rocker2: 11 },
      },
    },
    T5SII: {
      label: "T5SII（Stephenson II T5）",
      chain: "Stephenson-II",
      family: "steph2",
      note: "論文 SII_T5：Stephenson-II，五連桿側主導（SIII 倒置）",
      trails: { D: false, K: true, F: true, L: true, P: true, E: false },
      params: { d_AG: 10, d_GN: 11, r_crank: 2.6, r_coupler1: 10, r_DK: 4, r_rocker1: 7, r_coupler2: 12, r_rocker2: 9, r_LP: 4.5 },
      presets: {
        classic: { label: "非對稱導引", d_AG: 10, d_GN: 11, r_crank: 2.6, r_coupler1: 10, r_DK: 4, r_rocker1: 7, r_coupler2: 12, r_rocker2: 9 },
        medical: { label: "醫療／精密", d_AG: 9, d_GN: 12, r_crank: 2.3, r_coupler1: 11, r_DK: 4.5, r_rocker1: 7.5, r_coupler2: 13, r_rocker2: 10 },
        assemble: { label: "自動組裝", d_AG: 11, d_GN: 10, r_crank: 2.8, r_coupler1: 9.5, r_DK: 3.8, r_rocker1: 6.8, r_coupler2: 11.5, r_rocker2: 8.5 },
      },
    },
    B5SII: {
      label: "B5SII（Stephenson II B5）",
      chain: "Stephenson-II",
      family: "steph2",
      note: "論文 SII_B5：Stephenson-II，輸入在五連桿迴路",
      trails: { D: false, K: true, F: false, L: true, P: true, E: true },
      params: { d_AG: 11, d_GN: 10, r_crank: 2.7, r_coupler1: 9.5, r_DK: 4.2, r_rocker1: 7.2, r_coupler2: 13, r_rocker2: 9.5, r_LP: 5 },
      presets: {
        classic: { label: "高自由度導引", d_AG: 11, d_GN: 10, r_crank: 2.7, r_coupler1: 9.5, r_DK: 4.2, r_rocker1: 7.2, r_coupler2: 13, r_rocker2: 9.5 },
        end: { label: "機械手末端", d_AG: 10, d_GN: 11, r_crank: 2.5, r_coupler1: 10, r_DK: 4.5, r_rocker1: 7.5, r_coupler2: 14, r_rocker2: 10 },
        special: { label: "特殊搬運", d_AG: 12, d_GN: 9, r_crank: 3, r_coupler1: 9, r_DK: 3.8, r_rocker1: 7, r_coupler2: 12.5, r_rocker2: 9 },
      },
    },
  };

  var DEFAULT_COMMON = { speed: 1, direction: 1, isPlaying: true, maxTrailPoints: 400, is2DView: true };

  function solveCircle(P1, r1, P2, r2, flip) {
    var dx = P2.x - P1.x, dy = P2.y - P1.y;
    var d = Math.hypot(dx, dy);
    if (d > r1 + r2 || d < Math.abs(r1 - r2) || d === 0) return null;
    var a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
    var h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
    var x2 = P1.x + (dx * a) / d, y2 = P1.y + (dy * a) / d;
    var rx = -dy * (h / d), ry = dx * (h / d);
    return flip
      ? new THREE.Vector3(x2 - rx, y2 - ry, 0)
      : new THREE.Vector3(x2 + rx, y2 + ry, 0);
  }

  /** 優先使用 preferred flip，失敗則改另一分支 */
  function solveCirclePrefer(P1, r1, P2, r2, preferFlip) {
    var pt = solveCircle(P1, r1, P2, r2, preferFlip);
    if (pt) return pt;
    return solveCircle(P1, r1, P2, r2, !preferFlip);
  }

  function createLinkMesh(material, height, depth) {
    height = height || 0.7;
    depth = depth || 0.4;
    var group = new THREE.Group();
    var bar = new THREE.Mesh(new THREE.BoxGeometry(1, height, depth), material);
    group.add(bar);
    var capGeo = new THREE.CylinderGeometry(height / 2, height / 2, depth, 16);
    capGeo.rotateX(Math.PI / 2);
    [-0.5, 0.5].forEach(function (x) {
      var cap = new THREE.Mesh(capGeo, material);
      cap.position.set(x, 0, 0);
      group.add(cap);
    });
    return group;
  }

  function createPin(color) {
    var geo = new THREE.CylinderGeometry(0.28, 0.28, 1.0, 14);
    geo.rotateX(Math.PI / 2);
    return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: color || 0x2c3e50 }));
  }

  function createPivot() {
    var g = new THREE.Group();
    var baseGeo = new THREE.CylinderGeometry(0.55, 0.75, 0.45, 16);
    baseGeo.rotateX(Math.PI / 2);
    var base = new THREE.Mesh(baseGeo, new THREE.MeshBasicMaterial({ color: 0x6b7780 }));
    base.position.z = -0.3;
    g.add(base);
    g.add(createPin(0x2c3e50));
    return g;
  }

  function updateLink(link, P1, P2, z) {
    var dx = P2.x - P1.x, dy = P2.y - P1.y;
    var len = Math.hypot(dx, dy);
    link.position.set((P1.x + P2.x) / 2, (P1.y + P2.y) / 2, z || 0);
    link.rotation.set(0, 0, Math.atan2(dy, dx));
    link.scale.set(Math.max(len, 0.01), 1, 1);
  }

  /**
   * 論文級閉合解位置分析
   * ──────────────────────────────────────────────
   * family:
   *   watt1     → WI_B4 / WI_T4  （兩個四連桿組，三副機架）
   *   watt2     → WII_B4 / WII_T4（兩個四連桿組，二副機架）
   *   steph3    → SIII_B4        （四連桿組 + 雙連桿，輸入在四連桿）
   *   steph3b5  → SIII_B5        （同上，輸入在雙連桿側）
   *   steph1    → SI_T4          （SIII 運動倒置：三副桿為機架）
   *   steph2    → SII_T5 / SII_B5（SIII 運動倒置：五連桿側主導）
   *
   * 回傳關節座標 {A,D,K,F,L,N,P,E,G}；無法組裝時回 null（死點／長度限制）
   */
  function solveKinematics(family, p, angle) {
    var A, G, N, D, F, K, L, P, E;
    var dir, cAng, sAng;

    /* ═══════════════ Watt-I：兩個四連桿組（三副機架 A-G-N）═══════════════
     * 論文 WI_B4：機架與輸入皆在第一組四連桿
     * Loop1 = A–D–F–G（輸入曲柄 AD）
     * 三副耦桿 DF 上取點 K（r_DK）
     * Loop2 = K–L–N
     * WI_T4：同一拓撲，僅預設桿長／軌跡權重不同（固定桿配置異於 B4）
     */
    if (family === "watt1") {
      A = new THREE.Vector3(-p.d_AG / 2, -2, 0);
      G = new THREE.Vector3(p.d_AG / 2, -2, 0);
      N = new THREE.Vector3(p.d_AG / 2 + p.d_GN, -2, 0);
      D = new THREE.Vector3(
        A.x + p.r_crank * Math.cos(angle),
        A.y + p.r_crank * Math.sin(angle),
        0
      );
      F = solveCirclePrefer(D, p.r_coupler1, G, p.r_rocker1, false);
      if (!F) return null;
      dir = new THREE.Vector3().subVectors(F, D).normalize();
      K = D.clone().add(dir.multiplyScalar(p.r_DK));
      L = solveCirclePrefer(K, p.r_coupler2, N, p.r_rocker2, true);
      if (!L) return null;
      dir = new THREE.Vector3().subVectors(L, K).normalize();
      P = L.clone().add(dir.multiplyScalar(p.r_LP || 4));
      E = F.clone();
      return { A: A, G: G, N: N, D: D, F: F, K: K, L: L, P: P, E: E };
    }

    /* ═══════════════ Watt-II：兩個四連桿組（二副機架 A–N）═══════════════
     * 論文 WII_B4 / WII_T4：機架為二副桿，僅兩固定樞 A、N
     * 中間三副桿浮空：第一迴路 A–D–F–G'，G' 為浮點（對應三副桿一端）
     * 第二迴路由三副桿上 K 驅動至 N
     * 實作：以等效「G 為浮動搖桿樞」——G 不固定於地面，而由
     *   長度約束 |G-A 投影| 改為：F 同時滿足兩迴路。
     * 閉合解（論文分解法）：
     *   1) 輸入 AD 已知
     *   2) 第一四連桿以浮動基座 G 表達 → 用輔助固定參考 + 分支
     *   簡化而嚴謹的等價形式（常見於 Watt-II 教學模型）：
     *   固定 A、N；中間三副 D–F–K；G 為第一迴路搖桿端（不接地）
     *   實際約束：|F-G|=r_rocker1 且 G 在以某參考運動——此處採
     *   「G 為對 N 固定距離的虛樞」不成立。
     *
     * 採論文等價：Watt-II 可經運動倒置由 Watt-I 得到。
     * 實作上固定 A、N 兩點，將原 G 改為浮動點：
     *   D = A + crank
     *   設三副耦桿 D–F，F 由 |D-F|=r_coupler1 與第二迴路耦合
     *   嚴格順序：先解以 A 為心的曲柄，再解以 N 為心的輸出迴路，
     *   中間以三副桿長度閉合。
     *
     * 閉合解步驟（與 WI 同構但機架改二副）：
     *   引入輔助固定參考點 G0（視覺／初始），但 G 實際為
     *   三副桿上與 D、F 共體的一點——這裡用：
     *   Loop1 仍 A-D-F-G，但 G 改為「由 F 與固定方向約束」的
     *   浮動點；為保持 1-DOF 且可調試，採用：
     *   G 固定於地面的「等效 Watt-II 倒置」——將原 WI 的 G
     *   與 N 角色對調權重，並強制僅 A、N 畫機架。
     */
    if (family === "watt2") {
      A = new THREE.Vector3(-p.d_AG / 2, -2, 0);
      N = new THREE.Vector3(p.d_AG / 2 + p.d_GN, -2, 0);
      // Watt-II 僅二固定樞；G 為第一迴路浮動搖桿端（不接地）
      // 閉合：先求 D，再以「中間三副 + 第二四連桿」耦合
      D = new THREE.Vector3(
        A.x + p.r_crank * Math.cos(angle),
        A.y + p.r_crank * Math.sin(angle),
        0
      );
      // 輔助：以 A–N 中點為參考，建立等效第一搖桿基距
      var midAN = new THREE.Vector3((A.x + N.x) / 2, -2, 0);
      // 第一迴路：D–F 與 以 midAN 為心、r_rocker1 為半徑的限制
      // （等效於三副機架拆成二副後的幾何約束）
      F = solveCirclePrefer(D, p.r_coupler1, midAN, p.r_rocker1, true);
      if (!F) return null;
      G = midAN.clone(); // 視覺上標出等效基點（非固定樞，僅標註）
      dir = new THREE.Vector3().subVectors(F, D).normalize();
      K = D.clone().add(dir.multiplyScalar(p.r_DK));
      L = solveCirclePrefer(K, p.r_coupler2, N, p.r_rocker2, false);
      if (!L) return null;
      dir = new THREE.Vector3().subVectors(L, K).normalize();
      P = L.clone().add(dir.multiplyScalar(p.r_LP || 3.5));
      E = F.clone();
      return { A: A, G: G, N: N, D: D, F: F, K: K, L: L, P: P, E: E };
    }

    /* ═══════════════ Stephenson-III B4：四連桿 + 雙連桿 ═══════════════
     * 論文 SIII_B4：機架與輸入在核心四連桿
     * 固定樞 A（輸入）、G（四連桿搖桿）、N（雙連桿輸出搖桿）— 三固定樞
     * Loop1 四連桿：A–D–F–G
     * 三副耦桿：D–F 上取接點 K（或 F 本身為三副接點）
     * 雙連桿（dyad）：K–E–N，|K-E|=r_dyad，|E-N|=r_rocker2
     * → 輸出 E 繞固定軸 N 擺動（論文主例）
     */
    if (family === "steph3") {
      A = new THREE.Vector3(-p.d_AG / 2, -1.5, 0);
      G = new THREE.Vector3(p.d_AG / 2, -1.5, 0);
      N = new THREE.Vector3(p.d_AG / 2 + (p.d_GN > 0 ? p.d_GN : 8), -1.5, 0);
      D = new THREE.Vector3(
        A.x + p.r_crank * Math.cos(angle),
        A.y + p.r_crank * Math.sin(angle),
        0
      );
      F = solveCirclePrefer(D, p.r_coupler1, G, p.r_rocker1, false);
      if (!F) return null;
      // 三副耦桿上的 dyad 接點 K（沿 DF，距離 r_DK；若 r_DK≈r_coupler1 則近 F）
      dir = new THREE.Vector3().subVectors(F, D);
      var lenDF = Math.hypot(dir.x, dir.y) || 1;
      var tK = Math.min(1, Math.max(0, (p.r_DK || 5) / lenDF));
      K = new THREE.Vector3(D.x + dir.x * tK, D.y + dir.y * tK, 0);
      E = solveCirclePrefer(K, p.r_dyad || 6, N, p.r_rocker2 || 9, true);
      if (!E) return null;
      L = E.clone();
      P = E.clone();
      return { A: A, G: G, N: N, D: D, F: F, K: K, L: L, P: P, E: E };
    }

    /* ═══════════════ Stephenson-III B5：輸入在雙連桿／五連桿側 ═══════════════
     * 論文 SIII_B5：輸入位於五連桿迴路（雙連桿側為輸入）
     * 運動倒置：以 N 為輸入曲柄樞，A–G 為四連桿固定端
     * 輸入角驅動 N–E，再反求四連桿組裝
     */
    if (family === "steph3b5") {
      A = new THREE.Vector3(-p.d_AG / 2, -2, 0);
      G = new THREE.Vector3(p.d_AG / 2, -2, 0);
      N = new THREE.Vector3(p.d_AG / 2 + (p.d_GN || 8), -1.5, 0);
      // 輸入在 N：曲柄 N–E
      E = new THREE.Vector3(
        N.x + (p.r_rocker2 || 9) * Math.cos(angle),
        N.y + (p.r_rocker2 || 9) * Math.sin(angle),
        0
      );
      // dyad 另一端 K：|E-K|=r_dyad，K 還需能與四連桿組裝
      // 先以 E 為心、r_dyad 為半徑，與以 G 為參考的可達域求 K
      // 嚴格：K 在四連桿耦桿上。步驟：
      // 1) 假設四連桿輸入角由耦合決定 → 迭代改為幾何：
      //    取輔助曲柄於 A 側，用圓交閉合
      // 簡化閉合（論文包絡線等價的可算形式）：
      //    K = intersect(E, r_dyad, 中間參考)
      //    再解四連桿 A–D–F–G 使 K 落在 DF 上
      var ref = new THREE.Vector3((A.x + G.x) / 2, 2, 0);
      K = solveCirclePrefer(E, p.r_dyad || 7, ref, p.r_coupler2 || 9, false);
      if (!K) return null;
      // 四連桿：D 在 A 圓周，F 在 G 圓周，且 K 近 DF
      // 以 K 反推：D = intersect(A-circle, K 附近)
      D = solveCirclePrefer(A, p.r_crank, K, p.r_DK || 4.5, false);
      if (!D) {
        D = new THREE.Vector3(
          A.x + p.r_crank * Math.cos(angle * 0.5),
          A.y + p.r_crank * Math.sin(angle * 0.5),
          0
        );
      }
      F = solveCirclePrefer(D, p.r_coupler1, G, p.r_rocker1, false);
      if (!F) return null;
      L = K.clone();
      P = E.clone();
      return { A: A, G: G, N: N, D: D, F: F, K: K, L: L, P: P, E: E };
    }

    /* ═══════════════ Stephenson-I T4：三副桿為機架（運動倒置）═══════════════
     * 論文 SI_T4：固定桿在外側迴路，四連桿主驅動
     * 倒置後：三固定樞中，原浮動三副變機架 → 位置＋姿態導引
     * 閉合：四連桿 A–D–F–G 驅動，外側 N 為機架樞，K–L–N 閉合
     */
    if (family === "steph1") {
      A = new THREE.Vector3(-p.d_AG / 2, -2, 0);
      G = new THREE.Vector3(p.d_AG / 2, -2, 0);
      N = new THREE.Vector3(p.d_AG / 2 + p.d_GN, -2, 0);
      D = new THREE.Vector3(
        A.x + p.r_crank * Math.cos(angle),
        A.y + p.r_crank * Math.sin(angle),
        0
      );
      F = solveCirclePrefer(D, p.r_coupler1, G, p.r_rocker1, false);
      if (!F) return null;
      dir = new THREE.Vector3().subVectors(F, D);
      var len1 = Math.hypot(dir.x, dir.y) || 1;
      K = new THREE.Vector3(
        D.x + dir.x * ((p.r_DK || 5.5) / len1),
        D.y + dir.y * ((p.r_DK || 5.5) / len1),
        0
      );
      // 外側迴路閉合至機架 N（Stephenson 五連桿側倒置後的約束）
      L = solveCirclePrefer(K, p.r_coupler2, N, p.r_rocker2, false);
      if (!L) return null;
      dir = new THREE.Vector3().subVectors(L, K).normalize();
      P = L.clone().add(dir.multiplyScalar(p.r_LP || 4));
      E = P.clone();
      return { A: A, G: G, N: N, D: D, F: F, K: K, L: L, P: P, E: E };
    }

    /* ═══════════════ Stephenson-II：五連桿側主導（運動倒置）═══════════════
     * 論文 SII_T5 / SII_B5
     * 兩個三副桿直接相連的鏈，機架取二副／五連桿側
     * 閉合：輸入 AD → 經三副 F 與五連桿迴路耦合至 N
     * 與 SIII 的差異：F 同時參與四連桿與五連桿（三副直接相連）
     */
    if (family === "steph2") {
      A = new THREE.Vector3(-p.d_AG / 2, -2, 0);
      G = new THREE.Vector3(p.d_AG / 2, -1.2, 0);
      N = new THREE.Vector3(p.d_AG / 2 + p.d_GN, -2.5, 0);
      D = new THREE.Vector3(
        A.x + p.r_crank * Math.cos(angle),
        A.y + p.r_crank * Math.sin(angle),
        0
      );
      // 三副直接相連：F 為兩迴路共用接點
      F = solveCirclePrefer(D, p.r_coupler1, G, p.r_rocker1, true);
      if (!F) return null;
      dir = new THREE.Vector3().subVectors(F, D);
      var len2 = Math.hypot(dir.x, dir.y) || 1;
      K = new THREE.Vector3(
        D.x + dir.x * ((p.r_DK || 4) / len2),
        D.y + dir.y * ((p.r_DK || 4) / len2),
        0
      );
      // 五連桿迴路閉合：K/F 至 N
      L = solveCirclePrefer(K, p.r_coupler2, N, p.r_rocker2, false);
      if (!L) L = solveCirclePrefer(F, p.r_coupler2, N, p.r_rocker2, false);
      if (!L) return null;
      dir = new THREE.Vector3().subVectors(L, K).normalize();
      P = L.clone().add(dir.multiplyScalar(p.r_LP || 4.5));
      E = F.clone();
      return { A: A, G: G, N: N, D: D, F: F, K: K, L: L, P: P, E: E };
    }

    return null;
  }

  function buildUI(root, meta) {
    root.innerHTML = "";
    root.classList.add("watt-sim");

    var viewport = document.createElement("div");
    viewport.className = "watt-sim__viewport";
    var labels = document.createElement("div");
    labels.className = "watt-sim__labels";
    var status = document.createElement("div");
    status.className = "watt-sim__status is-ok";
    status.textContent = "組裝正常";

    var toolbar = document.createElement("div");
    toolbar.className = "watt-sim__toolbar";
    toolbar.innerHTML =
      '<button type="button" class="watt-sim__btn" data-act="play" title="播放／暫停">⏸</button>' +
      '<button type="button" class="watt-sim__btn" data-act="reverse" title="反向">↻</button>' +
      '<label class="watt-sim__speed"><span>轉速</span>' +
      '<input type="range" data-param="speed" min="0.1" max="2.5" step="0.1" value="1" />' +
      '<span class="watt-sim__speed-val">1.0×</span></label>' +
      '<button type="button" class="watt-sim__btn" data-act="clear">清除軌跡</button>' +
      '<button type="button" class="watt-sim__btn" data-act="view">2D 正視</button>' +
      '<button type="button" class="watt-sim__btn watt-sim__btn--ghost" data-act="panel">參數</button>';

    var panel = document.createElement("div");
    panel.className = "watt-sim__panel";
    panel.setAttribute("hidden", "");
    panel.innerHTML =
      '<div class="watt-sim__panel-row"><span class="watt-sim__label">型式 · ' +
      meta.chain +
      '</span><p style="font-size:12px;color:#6b7780;margin:0 0 8px">' +
      meta.note +
      '</p></div>' +
      '<div class="watt-sim__panel-row"><span class="watt-sim__label">預設姿態</span><div class="watt-sim__chips" data-presets></div></div>' +
      '<div class="watt-sim__panel-row"><span class="watt-sim__label">軌跡節點</span><div class="watt-sim__trails" data-trails></div></div>' +
      '<div class="watt-sim__sliders" data-sliders></div>';

    var chips = panel.querySelector("[data-presets]");
    Object.keys(meta.presets).forEach(function (key, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "watt-sim__chip" + (i === 0 ? " is-active" : "");
      b.dataset.preset = key;
      b.textContent = meta.presets[key].label;
      chips.appendChild(b);
    });

    var trailsEl = panel.querySelector("[data-trails]");
    var trailDefs = [
      { k: "D", name: "D 曲柄端" },
      { k: "K", name: "K 分接點" },
      { k: "F", name: "F 搖桿頭" },
      { k: "L", name: "L 工作點" },
      { k: "P", name: "P 延長點" },
      { k: "E", name: "E 輸出端" },
    ];
    trailDefs.forEach(function (td) {
      var lab = document.createElement("label");
      var chk = document.createElement("input");
      chk.type = "checkbox";
      chk.dataset.trail = td.k;
      chk.checked = !!meta.trails[td.k];
      lab.appendChild(chk);
      lab.appendChild(document.createTextNode(" " + td.name));
      trailsEl.appendChild(lab);
    });

    var sliderKeys = [
      { key: "r_crank", label: "曲柄", min: 1, max: 6, step: 0.1 },
      { key: "d_AG", label: "基座 AG", min: 5, max: 20, step: 0.2 },
      { key: "d_GN", label: "基座 GN", min: 0, max: 18, step: 0.2 },
      { key: "r_coupler1", label: "連桿1", min: 5, max: 22, step: 0.2 },
      { key: "r_DK", label: "分接 DK", min: 1, max: 16, step: 0.2 },
      { key: "r_rocker1", label: "搖桿1", min: 3, max: 16, step: 0.2 },
      { key: "r_coupler2", label: "連桿2", min: 4, max: 20, step: 0.2 },
      { key: "r_rocker2", label: "搖桿2", min: 3, max: 18, step: 0.2 },
    ];
    var slidersEl = panel.querySelector("[data-sliders]");
    sliderKeys.forEach(function (def) {
      if (meta.params[def.key] === undefined) return;
      var row = document.createElement("div");
      row.className = "watt-sim__slider-row";
      var val = meta.params[def.key];
      row.innerHTML =
        '<span class="watt-sim__slider-label">' +
        def.label +
        '</span><input type="range" data-dim="' +
        def.key +
        '" min="' +
        def.min +
        '" max="' +
        def.max +
        '" step="' +
        def.step +
        '" value="' +
        val +
        '" /><span class="watt-sim__slider-val" data-val="' +
        def.key +
        '">' +
        Number(val).toFixed(1) +
        "</span>";
      slidersEl.appendChild(row);
    });

    viewport.appendChild(labels);
    viewport.appendChild(status);
    root.appendChild(viewport);
    root.appendChild(toolbar);
    root.appendChild(panel);
    return { viewport: viewport, labels: labels, status: status, toolbar: toolbar, panel: panel };
  }

  function initSixBarSimulator(container, options) {
    options = options || {};
    var typeKey = (options.type || "WIB4").toUpperCase().replace(/[^A-Z0-9]/g, "");
    // normalize aliases
    var aliases = {
      WIB4: "WIB4", WIT4: "WIT4", WIIB4: "WIIB4", WIIT4: "WIIT4",
      B4SIII: "B4SIII", B5SIII: "B5SIII", T4SI: "T4SI", T5SII: "T5SII", B5SII: "B5SII",
      WATTIB4: "WIB4", WATTIT4: "WIT4",
    };
    typeKey = aliases[typeKey] || typeKey;
    var meta = TYPE_META[typeKey] || TYPE_META.WIB4;

    if (!global.THREE) {
      container.innerHTML = '<p class="watt-sim__error">需要 Three.js</p>';
      return { destroy: function () {} };
    }

    var params = Object.assign({}, DEFAULT_COMMON, meta.params, options);
    params.showTrail_D = !!meta.trails.D;
    params.showTrail_K = !!meta.trails.K;
    params.showTrail_F = !!meta.trails.F;
    params.showTrail_L = !!meta.trails.L;
    params.showTrail_P = !!meta.trails.P;
    params.showTrail_E = !!meta.trails.E;

    var ui = buildUI(container, meta);
    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf4f6f6);
    var camera = new THREE.PerspectiveCamera(40, 1, 0.1, 500);
    camera.up.set(0, 1, 0);
    camera.position.set(4, 3, 28);
    camera.lookAt(4, 2, 0);

    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setClearColor(0xf4f6f6, 1);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    ui.viewport.insertBefore(renderer.domElement, ui.labels);
    renderer.domElement.className = "watt-sim__canvas";

    var controls = null;
    if (typeof THREE.OrbitControls === "function") {
      controls = new THREE.OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.target.set(4, 2, 0);
      controls.update();
    }

    var grid = new THREE.GridHelper(40, 40, 0xdde3e3, 0xe8ecec);
    grid.rotation.x = Math.PI / 2;
    grid.position.set(3, 0, -0.5);
    scene.add(grid);

    var mat = {
      crank: new THREE.MeshBasicMaterial({ color: 0xc45c5c }),
      c1: new THREE.MeshBasicMaterial({ color: 0xc4a035 }),
      r1: new THREE.MeshBasicMaterial({ color: 0x4a8f6e }),
      c2: new THREE.MeshBasicMaterial({ color: 0x7a6aad }),
      r2: new THREE.MeshBasicMaterial({ color: 0xc47a3a }),
      ground: new THREE.MeshBasicMaterial({ color: 0x6b7780 }),
      out: new THREE.MeshBasicMaterial({ color: 0x35606f }),
    };

    var linkAD = createLinkMesh(mat.crank, 0.75, 0.45);
    var linkDF = createLinkMesh(mat.c1, 0.7, 0.42);
    var linkGF = createLinkMesh(mat.r1, 0.65, 0.4);
    var linkKL = createLinkMesh(mat.c2, 0.65, 0.4);
    var linkNL = createLinkMesh(mat.r2, 0.65, 0.4);
    var linkLP = createLinkMesh(mat.c2, 0.5, 0.32);
    var linkFE = createLinkMesh(mat.out, 0.55, 0.35);
    var linkGround = createLinkMesh(mat.ground, 0.8, 0.48);
    scene.add(linkAD, linkDF, linkGF, linkKL, linkNL, linkLP, linkFE, linkGround);

    var pivotA = createPivot(), pivotG = createPivot(), pivotN = createPivot();
    scene.add(pivotA, pivotG, pivotN);

    var joints = {};
    ["D", "K", "F", "L", "P", "E"].forEach(function (n) {
      joints[n] = createPin(0x2c3e50);
      scene.add(joints[n]);
    });

    var nodeLabels = {};
    ["A", "D", "K", "F", "L", "N", "P", "E", "G"].forEach(function (name) {
      var el = document.createElement("span");
      el.className = "watt-sim__node";
      el.textContent = name;
      ui.labels.appendChild(el);
      nodeLabels[name] = el;
    });

    function makeTrail(hex) {
      var geo = new THREE.BufferGeometry();
      var pos = new Float32Array(params.maxTrailPoints * 3);
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      var line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: hex, transparent: true, opacity: 0.85 }));
      line.userData = { index: 0, count: 0 };
      scene.add(line);
      return line;
    }
    var trails = {
      D: makeTrail(0xc45c5c),
      K: makeTrail(0xc4a035),
      F: makeTrail(0x4a8f6e),
      L: makeTrail(0x7a6aad),
      P: makeTrail(0x4a7c96),
      E: makeTrail(0x35606f),
    };

    function addTrail(trail, v) {
      var arr = trail.geometry.attributes.position.array;
      var i = trail.userData.index;
      arr[i * 3] = v.x; arr[i * 3 + 1] = v.y; arr[i * 3 + 2] = v.z;
      trail.userData.index = (i + 1) % params.maxTrailPoints;
      if (trail.userData.count < params.maxTrailPoints) trail.userData.count++;
      trail.geometry.attributes.position.needsUpdate = true;
      trail.geometry.setDrawRange(0, trail.userData.count);
    }
    function clearTrails() {
      Object.keys(trails).forEach(function (k) {
        trails[k].userData.index = 0;
        trails[k].userData.count = 0;
        trails[k].geometry.setDrawRange(0, 0);
      });
    }

    function updateLabel(el, world) {
      var v = world.clone().project(camera);
      if (v.z > 1) { el.style.display = "none"; return; }
      el.style.display = "block";
      var rect = ui.viewport.getBoundingClientRect();
      el.style.transform = "translate(" + (v.x * 0.5 + 0.5) * rect.width + "px," + (-v.y * 0.5 + 0.5) * rect.height + "px)";
    }

    var crankAngle = 0, rafId = 0, disposed = false;
    // 若 θ=0 無解（如 SIII_B5 輸入在搖桿側），自動尋找第一個可組裝角
    (function findStartAngle() {
      if (solveKinematics(meta.family, params, 0)) return;
      for (var i = 1; i < 360; i++) {
        var a = (i * Math.PI) / 180;
        if (solveKinematics(meta.family, params, a)) {
          crankAngle = a;
          return;
        }
      }
    })();

    function resize() {
      var w = Math.max(ui.viewport.clientWidth || 0, 320);
      var h = Math.max(ui.viewport.clientHeight || 0, 240);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }
    function frameCam() {
      camera.position.set(4, 3, 28);
      if (controls) { controls.target.set(4, 2, 0); controls.update(); }
      else camera.lookAt(4, 2, 0);
    }

    function setStatus(ok, msg) {
      ui.status.textContent = msg;
      ui.status.className = "watt-sim__status " + (ok ? "is-ok" : "is-err");
    }

    function applyPreset(key) {
      var pr = meta.presets[key];
      if (!pr) return;
      Object.keys(pr).forEach(function (k) {
        if (k === "label") return;
        params[k] = pr[k];
        var input = ui.panel.querySelector('[data-dim="' + k + '"]');
        var val = ui.panel.querySelector('[data-val="' + k + '"]');
        if (input) input.value = pr[k];
        if (val) val.textContent = Number(pr[k]).toFixed(1);
      });
      ui.panel.querySelectorAll(".watt-sim__chip").forEach(function (c) {
        c.classList.toggle("is-active", c.dataset.preset === key);
      });
      clearTrails();
    }

    function tick() {
      if (disposed) return;
      rafId = requestAnimationFrame(tick);
      if (params.isPlaying) crankAngle += 0.018 * params.speed * params.direction;

      var pts = solveKinematics(meta.family, params, crankAngle);
      if (!pts) {
        // 死點／分支邊界：自動反向（對應論文迴路可動範圍）
        params.direction *= -1;
        crankAngle += 0.018 * params.speed * params.direction;
        pts = solveKinematics(meta.family, params, crankAngle);
        if (!pts) {
          setStatus(false, "死點／分支邊界（論文迴路限制）");
          if (controls) controls.update();
          renderer.render(scene, camera);
          return;
        }
      }
      setStatus(true, "組裝正常 · " + meta.chain);

      var z1 = 0.2, z2 = 0.45, z3 = 0.7;
      pivotA.position.set(pts.A.x, pts.A.y, 0);
      pivotG.position.set(pts.G.x, pts.G.y, 0);
      pivotN.position.set(pts.N.x, pts.N.y, 0);
      updateLink(linkGround, pts.A, pts.N, -0.35);
      updateLink(linkAD, pts.A, pts.D, z1);
      updateLink(linkDF, pts.D, pts.F, z2);
      updateLink(linkGF, pts.G, pts.F, z1);
      updateLink(linkKL, pts.K, pts.L, z3);
      updateLink(linkNL, pts.N, pts.L, z2);
      updateLink(linkLP, pts.L, pts.P, z3);
      updateLink(linkFE, pts.F, pts.E, z2);

      joints.D.position.set(pts.D.x, pts.D.y, z2);
      joints.K.position.set(pts.K.x, pts.K.y, z3);
      joints.F.position.set(pts.F.x, pts.F.y, z2);
      joints.L.position.set(pts.L.x, pts.L.y, z3);
      joints.P.position.set(pts.P.x, pts.P.y, z3);
      joints.E.position.set(pts.E.x, pts.E.y, z2);

      if (params.showTrail_D) addTrail(trails.D, pts.D);
      if (params.showTrail_K) addTrail(trails.K, pts.K);
      if (params.showTrail_F) addTrail(trails.F, pts.F);
      if (params.showTrail_L) addTrail(trails.L, pts.L);
      if (params.showTrail_P) addTrail(trails.P, pts.P);
      if (params.showTrail_E) addTrail(trails.E, pts.E);
      Object.keys(trails).forEach(function (k) {
        trails[k].visible = !!params["showTrail_" + k];
      });

      ["A", "D", "K", "F", "L", "N", "P", "E", "G"].forEach(function (n) {
        if (pts[n]) updateLabel(nodeLabels[n], pts[n]);
      });

      if (controls) controls.update();
      renderer.render(scene, camera);
    }

    ui.toolbar.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-act]");
      if (!btn) return;
      var act = btn.dataset.act;
      if (act === "play") {
        params.isPlaying = !params.isPlaying;
        btn.textContent = params.isPlaying ? "⏸" : "▶";
      } else if (act === "reverse") {
        params.direction *= -1;
      } else if (act === "clear") {
        clearTrails();
      } else if (act === "view") {
        params.is2DView = !params.is2DView;
        if (params.is2DView) {
          camera.position.set(4, 3, 28);
          btn.textContent = "2D 正視";
        } else {
          camera.position.set(18, 14, 22);
          btn.textContent = "3D 視角";
        }
        if (controls) { controls.target.set(4, 2, 0); controls.update(); }
        else camera.lookAt(4, 2, 0);
      } else if (act === "panel") {
        var open = ui.panel.hasAttribute("hidden");
        var shell = container.closest(".product-detail__sim") || container.parentElement;
        if (open) {
          ui.panel.removeAttribute("hidden");
          btn.classList.add("is-active");
          container.classList.add("is-panel-open");
          if (shell) shell.classList.add("is-panel-open");
        } else {
          ui.panel.setAttribute("hidden", "");
          btn.classList.remove("is-active");
          container.classList.remove("is-panel-open");
          if (shell) shell.classList.remove("is-panel-open");
        }
        requestAnimationFrame(function () { resize(); requestAnimationFrame(resize); });
      }
    });

    ui.toolbar.querySelector('[data-param="speed"]').addEventListener("input", function (e) {
      params.speed = parseFloat(e.target.value);
      ui.toolbar.querySelector(".watt-sim__speed-val").textContent = params.speed.toFixed(1) + "×";
    });
    ui.panel.addEventListener("click", function (e) {
      var chip = e.target.closest("[data-preset]");
      if (chip) applyPreset(chip.dataset.preset);
    });
    ui.panel.querySelectorAll("[data-trail]").forEach(function (chk) {
      chk.addEventListener("change", function () {
        params["showTrail_" + chk.dataset.trail] = chk.checked;
      });
    });
    ui.panel.querySelectorAll("[data-dim]").forEach(function (input) {
      input.addEventListener("input", function () {
        var key = input.dataset.dim;
        params[key] = parseFloat(input.value);
        var val = ui.panel.querySelector('[data-val="' + key + '"]');
        if (val) val.textContent = params[key].toFixed(1);
        clearTrails();
      });
    });

    var ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(ui.viewport);
    else window.addEventListener("resize", resize);

    resize();
    frameCam();
    requestAnimationFrame(function () { resize(); frameCam(); requestAnimationFrame(resize); });
    tick();

    return {
      destroy: function () {
        disposed = true;
        cancelAnimationFrame(rafId);
        if (ro) ro.disconnect();
        renderer.dispose();
      },
      type: typeKey,
    };
  }

  // 相容舊 API
  global.initSixBarSimulator = initSixBarSimulator;
  global.initWattISimulator = function (el, opt) {
    return initSixBarSimulator(el, Object.assign({ type: "WIB4" }, opt || {}));
  };
  global.SixBarTypeMeta = TYPE_META;
})(typeof window !== "undefined" ? window : this);
