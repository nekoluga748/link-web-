/**
 * Watt I 六連桿機構 3D/2D 軌跡模擬器（模組化）
 * 用法：initWattISimulator(containerElement, options?)
 * 依賴：全域 THREE、THREE.OrbitControls
 */
(function (global) {
  "use strict";

  const DEFAULTS = {
    d_AG: 12.0,
    d_GN: 10.0,
    r_crank: 3.0,
    r_coupler1: 12.0,
    r_DK: 6.0,
    r_rocker1: 8.0,
    r_coupler2: 11.0,
    r_rocker2: 10.0,
    r_LP: 4.0,
    speed: 1.0,
    direction: 1,
    isPlaying: true,
    maxTrailPoints: 400,
    showTrail_D: false,
    showTrail_K: true,
    showTrail_F: false,
    showTrail_L: true,
    showTrail_P: false,
    is2DView: true,
  };

  const PRESETS = {
    classic: {
      label: "經典近似直線",
      r_crank: 3.0, d_AG: 12.0, d_GN: 10.0, r_coupler1: 12.0, r_DK: 6.0,
      r_rocker1: 8.0, r_coupler2: 11.0, r_rocker2: 10.0,
    },
    figure8: {
      label: "雙環 8 字",
      r_crank: 2.8, d_AG: 10.0, d_GN: 9.0, r_coupler1: 10.0, r_DK: 4.5,
      r_rocker1: 7.0, r_coupler2: 13.0, r_rocker2: 8.5,
    },
    asymmetric: {
      label: "非對稱高升程",
      r_crank: 3.5, d_AG: 14.0, d_GN: 8.0, r_coupler1: 14.0, r_DK: 8.0,
      r_rocker1: 9.0, r_coupler2: 10.0, r_rocker2: 12.0,
    },
    compact: {
      label: "緊湊短行程",
      r_crank: 2.0, d_AG: 8.0, d_GN: 7.0, r_coupler1: 8.0, r_DK: 4.0,
      r_rocker1: 5.5, r_coupler2: 8.0, r_rocker2: 7.0,
    },
  };

  function solveCircleIntersection(P1, r1, P2, r2, flip) {
    const dx = P2.x - P1.x;
    const dy = P2.y - P1.y;
    const d = Math.hypot(dx, dy);
    if (d > r1 + r2 || d < Math.abs(r1 - r2) || d === 0) return null;
    const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
    const x2 = P1.x + (dx * a) / d;
    const y2 = P1.y + (dy * a) / d;
    const rx = -dy * (h / d);
    const ry = dx * (h / d);
    return flip
      ? new THREE.Vector3(x2 - rx, y2 - ry, P1.z)
      : new THREE.Vector3(x2 + rx, y2 + ry, P1.z);
  }

  function createLinkMesh(material, height, depth) {
    height = height || 0.7;
    depth = depth || 0.4;
    const group = new THREE.Group();
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1, height, depth), material);
    bar.castShadow = true;
    group.add(bar);
    const capGeo = new THREE.CylinderGeometry(height / 2, height / 2, depth, 20);
    capGeo.rotateX(Math.PI / 2);
    [-0.5, 0.5].forEach(function (x) {
      const cap = new THREE.Mesh(capGeo, material);
      cap.position.set(x, 0, 0);
      group.add(cap);
    });
    return group;
  }

  function createPinMesh(radius, depth) {
    const geo = new THREE.CylinderGeometry(radius, radius, depth, 16);
    geo.rotateX(Math.PI / 2);
    return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x2c3e50 }));
  }

  function createPivotStand() {
    const group = new THREE.Group();
    const baseGeo = new THREE.CylinderGeometry(0.55, 0.8, 0.5, 20);
    baseGeo.rotateX(Math.PI / 2);
    const base = new THREE.Mesh(baseGeo, new THREE.MeshBasicMaterial({ color: 0x6b7780 }));
    base.position.z = -0.35;
    group.add(base);
    group.add(createPinMesh(0.28, 1.2));
    return group;
  }

  function updateLinkTransform(linkGroup, P1, P2, zOffset) {
    const dx = P2.x - P1.x;
    const dy = P2.y - P1.y;
    const len = Math.hypot(dx, dy);
    linkGroup.position.set((P1.x + P2.x) / 2, (P1.y + P2.y) / 2, zOffset);
    linkGroup.rotation.set(0, 0, Math.atan2(dy, dx));
    linkGroup.scale.set(len, 1, 1);
  }

  function buildUI(root) {
    root.innerHTML = "";
    root.classList.add("watt-sim");

    const viewport = document.createElement("div");
    viewport.className = "watt-sim__viewport";
    viewport.setAttribute("aria-label", "機構 3D 視窗");

    const labels = document.createElement("div");
    labels.className = "watt-sim__labels";

    const status = document.createElement("div");
    status.className = "watt-sim__status is-ok";
    status.textContent = "組裝正常";

    const toolbar = document.createElement("div");
    toolbar.className = "watt-sim__toolbar";
    toolbar.innerHTML =
      '<button type="button" class="watt-sim__btn" data-act="play" title="播放／暫停">⏸</button>' +
      '<button type="button" class="watt-sim__btn" data-act="reverse" title="反向">↻</button>' +
      '<label class="watt-sim__speed"><span>轉速</span>' +
      '<input type="range" data-param="speed" min="0.1" max="2.5" step="0.1" value="1" />' +
      '<span class="watt-sim__speed-val">1.0×</span></label>' +
      '<button type="button" class="watt-sim__btn" data-act="clear" title="清除軌跡">清除軌跡</button>' +
      '<button type="button" class="watt-sim__btn" data-act="view" title="視角">2D 正視</button>' +
      '<button type="button" class="watt-sim__btn watt-sim__btn--ghost" data-act="panel" title="參數">參數</button>';

    const panel = document.createElement("div");
    panel.className = "watt-sim__panel";
    panel.setAttribute("hidden", "");
    panel.innerHTML =
      '<div class="watt-sim__panel-row">' +
      '<span class="watt-sim__label">預設姿態</span>' +
      '<div class="watt-sim__chips" data-presets></div></div>' +
      '<div class="watt-sim__panel-row">' +
      '<span class="watt-sim__label">軌跡節點</span>' +
      '<div class="watt-sim__trails">' +
      '<label><input type="checkbox" data-trail="D" /> D 曲柄端</label>' +
      '<label><input type="checkbox" data-trail="K" checked /> K 分接點</label>' +
      '<label><input type="checkbox" data-trail="F" /> F 搖桿頭</label>' +
      '<label><input type="checkbox" data-trail="L" checked /> L 高點</label>' +
      '<label><input type="checkbox" data-trail="P" /> P 延長點</label>' +
      "</div></div>" +
      '<div class="watt-sim__sliders" data-sliders></div>';

    const chips = panel.querySelector("[data-presets]");
    Object.keys(PRESETS).forEach(function (key) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "watt-sim__chip" + (key === "classic" ? " is-active" : "");
      b.dataset.preset = key;
      b.textContent = PRESETS[key].label;
      chips.appendChild(b);
    });

    const sliderDefs = [
      { key: "r_crank", label: "曲柄 L_AD", min: 1, max: 6, step: 0.1 },
      { key: "d_AG", label: "基座 L_AG", min: 6, max: 20, step: 0.2 },
      { key: "d_GN", label: "基座 L_GN", min: 4, max: 18, step: 0.2 },
      { key: "r_coupler1", label: "連桿 L_DF", min: 6, max: 22, step: 0.2 },
      { key: "r_DK", label: "分接 L_DK", min: 2, max: 18, step: 0.2 },
      { key: "r_rocker1", label: "搖桿 L_GF", min: 3, max: 16, step: 0.2 },
      { key: "r_coupler2", label: "連桿 L_KL", min: 5, max: 20, step: 0.2 },
      { key: "r_rocker2", label: "搖桿 L_NL", min: 4, max: 18, step: 0.2 },
    ];
    const slidersEl = panel.querySelector("[data-sliders]");
    sliderDefs.forEach(function (def) {
      const row = document.createElement("div");
      row.className = "watt-sim__slider-row";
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
        DEFAULTS[def.key] +
        '" /><span class="watt-sim__slider-val" data-val="' +
        def.key +
        '">' +
        DEFAULTS[def.key].toFixed(1) +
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

  /**
   * @param {HTMLElement} container
   * @param {object} [options]
   * @returns {{ destroy: function }}
   */
  function initWattISimulator(container, options) {
    if (!global.THREE) {
      container.innerHTML =
        '<p class="watt-sim__error">需要 Three.js（請確認已載入 CDN）</p>';
      return { destroy: function () {} };
    }

    const params = Object.assign({}, DEFAULTS, options || {});
    const ui = buildUI(container);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf4f6f6);

    // 以機構平面中心為視點：XY 平面、Z 向外
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 500);
    camera.up.set(0, 1, 0);
    camera.position.set(3, 2, 32);
    camera.lookAt(3, 2, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setClearColor(0xf4f6f6, 1);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    ui.viewport.insertBefore(renderer.domElement, ui.labels);
    renderer.domElement.className = "watt-sim__canvas";

    let controls = null;
    if (typeof THREE.OrbitControls === "function") {
      controls = new THREE.OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.target.set(3, 2, 0);
      controls.update();
    }

    // 網格在 XY 平面（機構運動平面）
    const grid = new THREE.GridHelper(40, 40, 0xdde3e3, 0xe8ecec);
    grid.rotation.x = Math.PI / 2;
    grid.position.set(3, 0, -0.5);
    scene.add(grid);

    // BasicMaterial：不依賴複雜光照，避免嵌入頁面時一片黑
    const mat = {
      crank: new THREE.MeshBasicMaterial({ color: 0xc45c5c }),
      coupler1: new THREE.MeshBasicMaterial({ color: 0xc4a035 }),
      rocker1: new THREE.MeshBasicMaterial({ color: 0x4a8f6e }),
      coupler2: new THREE.MeshBasicMaterial({ color: 0x7a6aad }),
      rocker2: new THREE.MeshBasicMaterial({ color: 0xc47a3a }),
      ground: new THREE.MeshBasicMaterial({ color: 0x6b7780 }),
    };

    const linkAD = createLinkMesh(mat.crank, 0.75, 0.45);
    const linkDF = createLinkMesh(mat.coupler1, 0.7, 0.42);
    const linkGF = createLinkMesh(mat.rocker1, 0.65, 0.4);
    const linkKL = createLinkMesh(mat.coupler2, 0.65, 0.4);
    const linkNL = createLinkMesh(mat.rocker2, 0.65, 0.4);
    const linkLP = createLinkMesh(mat.coupler2, 0.5, 0.32);
    const linkGround = createLinkMesh(mat.ground, 0.8, 0.48);
    scene.add(linkAD, linkDF, linkGF, linkKL, linkNL, linkLP, linkGround);

    const pivotA = createPivotStand();
    const pivotG = createPivotStand();
    const pivotN = createPivotStand();
    scene.add(pivotA, pivotG, pivotN);

    const jointD = createPinMesh(0.26, 1.0);
    const jointK = createPinMesh(0.26, 1.0);
    const jointF = createPinMesh(0.26, 1.0);
    const jointL = createPinMesh(0.26, 1.0);
    const jointP = createPinMesh(0.26, 1.0);
    scene.add(jointD, jointK, jointF, jointL, jointP);

    const nodeLabels = {};
    ["A", "D", "K", "F", "L", "N", "P"].forEach(function (name) {
      const el = document.createElement("span");
      el.className = "watt-sim__node";
      el.textContent = name;
      ui.labels.appendChild(el);
      nodeLabels[name] = el;
    });

    function createTrail(hex) {
      const geo = new THREE.BufferGeometry();
      const positions = new Float32Array(params.maxTrailPoints * 3);
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const line = new THREE.Line(
        geo,
        new THREE.LineBasicMaterial({ color: hex, transparent: true, opacity: 0.85 })
      );
      line.userData = { index: 0, count: 0 };
      scene.add(line);
      return line;
    }

    const trails = {
      D: createTrail(0xc45c5c),
      K: createTrail(0xc4a035),
      F: createTrail(0x4a8f6e),
      L: createTrail(0x7a6aad),
      P: createTrail(0x4a7c96),
    };

    function addTrailPoint(trail, pos) {
      const arr = trail.geometry.attributes.position.array;
      let i = trail.userData.index;
      arr[i * 3] = pos.x;
      arr[i * 3 + 1] = pos.y;
      arr[i * 3 + 2] = pos.z;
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

    function updateLabel(el, worldPos) {
      const v = worldPos.clone().project(camera);
      if (v.z > 1) {
        el.style.display = "none";
        return;
      }
      el.style.display = "block";
      const rect = ui.viewport.getBoundingClientRect();
      const x = (v.x * 0.5 + 0.5) * rect.width;
      const y = (-v.y * 0.5 + 0.5) * rect.height;
      el.style.transform = "translate(" + x + "px," + y + "px)";
    }

    let crankAngle = 0;
    let rafId = 0;
    let disposed = false;

    function resize() {
      const w = Math.max(ui.viewport.clientWidth || 0, 320);
      const h = Math.max(ui.viewport.clientHeight || 0, 240);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }

    function frameLinkage() {
      // 機構大致落在 x∈[-8,18], y∈[-4,12]
      camera.position.set(4, 3, 28);
      if (controls) {
        controls.target.set(4, 2, 0);
        controls.update();
      } else {
        camera.lookAt(4, 2, 0);
      }
    }

    function setStatus(ok, msg) {
      ui.status.textContent = msg;
      ui.status.className = "watt-sim__status " + (ok ? "is-ok" : "is-err");
    }

    function applyPreset(key) {
      const p = PRESETS[key];
      if (!p) return;
      Object.keys(p).forEach(function (k) {
        if (k === "label") return;
        params[k] = p[k];
        const input = ui.panel.querySelector('[data-dim="' + k + '"]');
        const val = ui.panel.querySelector('[data-val="' + k + '"]');
        if (input) input.value = p[k];
        if (val) val.textContent = Number(p[k]).toFixed(1);
      });
      ui.panel.querySelectorAll(".watt-sim__chip").forEach(function (c) {
        c.classList.toggle("is-active", c.dataset.preset === key);
      });
      clearTrails();
    }

    function tick() {
      if (disposed) return;
      rafId = requestAnimationFrame(tick);

      if (params.isPlaying) {
        crankAngle += 0.018 * params.speed * params.direction;
      }

      const A = new THREE.Vector3(-params.d_AG / 2, -2, 0);
      const G = new THREE.Vector3(params.d_AG / 2, -2, 0);
      const N = new THREE.Vector3(params.d_AG / 2 + params.d_GN, -2, 0);

      pivotA.position.set(A.x, A.y, 0);
      pivotG.position.set(G.x, G.y, 0);
      pivotN.position.set(N.x, N.y, 0);
      updateLinkTransform(linkGround, A, N, -0.35);

      const D = new THREE.Vector3(
        A.x + params.r_crank * Math.cos(crankAngle),
        A.y + params.r_crank * Math.sin(crankAngle),
        0
      );

      const F = solveCircleIntersection(D, params.r_coupler1, G, params.r_rocker1, false);
      if (!F) {
        setStatus(false, "無解（Loop1 長度限制）");
        if (controls) controls.update();
        renderer.render(scene, camera);
        return;
      }

      const dirDF = new THREE.Vector3().subVectors(F, D).normalize();
      const K = D.clone().add(dirDF.multiplyScalar(params.r_DK));
      const L = solveCircleIntersection(K, params.r_coupler2, N, params.r_rocker2, true);
      if (!L) {
        setStatus(false, "無解（Loop2 極限）");
        if (controls) controls.update();
        renderer.render(scene, camera);
        return;
      }

      setStatus(true, "組裝正常");
      const dirKL = new THREE.Vector3().subVectors(L, K).normalize();
      const P = L.clone().add(dirKL.multiplyScalar(params.r_LP));

      const z1 = 0.2, z2 = 0.45, z3 = 0.7;
      jointD.position.set(D.x, D.y, z2);
      jointK.position.set(K.x, K.y, z3);
      jointF.position.set(F.x, F.y, z2);
      jointL.position.set(L.x, L.y, z3);
      jointP.position.set(P.x, P.y, z3);

      updateLinkTransform(linkAD, A, D, z1);
      updateLinkTransform(linkDF, D, F, z2);
      updateLinkTransform(linkGF, G, F, z1);
      updateLinkTransform(linkKL, K, L, z3);
      updateLinkTransform(linkNL, N, L, z2);
      updateLinkTransform(linkLP, L, P, z3);

      if (params.showTrail_D) addTrailPoint(trails.D, new THREE.Vector3(D.x, D.y, z2));
      if (params.showTrail_K) addTrailPoint(trails.K, new THREE.Vector3(K.x, K.y, z3));
      if (params.showTrail_F) addTrailPoint(trails.F, new THREE.Vector3(F.x, F.y, z2));
      if (params.showTrail_L) addTrailPoint(trails.L, new THREE.Vector3(L.x, L.y, z3));
      if (params.showTrail_P) addTrailPoint(trails.P, new THREE.Vector3(P.x, P.y, z3));

      trails.D.visible = params.showTrail_D;
      trails.K.visible = params.showTrail_K;
      trails.F.visible = params.showTrail_F;
      trails.L.visible = params.showTrail_L;
      trails.P.visible = params.showTrail_P;

      updateLabel(nodeLabels.A, A);
      updateLabel(nodeLabels.D, D);
      updateLabel(nodeLabels.K, K);
      updateLabel(nodeLabels.F, F);
      updateLabel(nodeLabels.L, L);
      updateLabel(nodeLabels.N, N);
      updateLabel(nodeLabels.P, P);

      if (controls) controls.update();
      renderer.render(scene, camera);
    }

    // UI events
    ui.toolbar.addEventListener("click", function (e) {
      const btn = e.target.closest("[data-act]");
      if (!btn) return;
      const act = btn.dataset.act;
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
          if (controls) controls.target.set(4, 2, 0);
          else camera.lookAt(4, 2, 0);
          btn.textContent = "2D 正視";
        } else {
          camera.position.set(18, 14, 22);
          if (controls) controls.target.set(4, 2, 0);
          else camera.lookAt(4, 2, 0);
          btn.textContent = "3D 視角";
        }
        if (controls) controls.update();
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
        requestAnimationFrame(function () {
          resize();
          requestAnimationFrame(resize);
        });
      }
    });

    ui.toolbar.querySelector('[data-param="speed"]').addEventListener("input", function (e) {
      params.speed = parseFloat(e.target.value);
      ui.toolbar.querySelector(".watt-sim__speed-val").textContent =
        params.speed.toFixed(1) + "×";
    });

    ui.panel.addEventListener("click", function (e) {
      const chip = e.target.closest("[data-preset]");
      if (chip) applyPreset(chip.dataset.preset);
    });

    ui.panel.querySelectorAll("[data-trail]").forEach(function (chk) {
      chk.addEventListener("change", function () {
        params["showTrail_" + chk.dataset.trail] = chk.checked;
      });
    });

    ui.panel.querySelectorAll("[data-dim]").forEach(function (input) {
      input.addEventListener("input", function () {
        const key = input.dataset.dim;
        const v = parseFloat(input.value);
        params[key] = v;
        const val = ui.panel.querySelector('[data-val="' + key + '"]');
        if (val) val.textContent = v.toFixed(1);
        clearTrails();
      });
    });

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(resize)
        : null;
    if (ro) ro.observe(ui.viewport);
    else window.addEventListener("resize", resize);

    resize();
    frameLinkage();
    // 佈局完成後再量一次尺寸（避免首次 0×0 導致全黑）
    requestAnimationFrame(function () {
      resize();
      frameLinkage();
      requestAnimationFrame(resize);
    });
    tick();

    return {
      destroy: function () {
        disposed = true;
        cancelAnimationFrame(rafId);
        if (ro) ro.disconnect();
        renderer.dispose();
        if (renderer.domElement.parentNode) {
          renderer.domElement.parentNode.removeChild(renderer.domElement);
        }
      },
      setPlaying: function (v) {
        params.isPlaying = !!v;
      },
      clearTrails: clearTrails,
    };
  }

  global.initWattISimulator = initWattISimulator;
  global.WattIPresets = PRESETS;
})(typeof window !== "undefined" ? window : this);
