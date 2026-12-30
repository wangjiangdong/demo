/* 3D 可爱动漫卡通形象「桃桃」：Three.js 程序化建模，无需外部模型文件 */
(function () {
  "use strict";

  var state = {
    ready: false,
    speaking: false,
    emotion: "happy",
    blinkTimer: 0,
    blinkPhase: 0,
    drag: { active: false, moved: false, x: 0, y: 0, rotY: 0, rotX: 0 },
    onTap: null
  };

  function mat(color, opts) {
    opts = opts || {};
    return new THREE.MeshStandardMaterial({
      color: color,
      roughness: opts.roughness != null ? opts.roughness : 0.58,
      metalness: opts.metalness != null ? opts.metalness : 0.02,
      transparent: !!opts.transparent,
      opacity: opts.opacity != null ? opts.opacity : 1,
      emissive: opts.emissive || 0x000000,
      emissiveIntensity: opts.emissiveIntensity || 0,
      flatShading: !!opts.flatShading,
      side: opts.side || THREE.FrontSide
    });
  }

  function mesh(geometry, material, x, y, z) {
    var m = new THREE.Mesh(geometry, material);
    if (x != null) m.position.set(x, y, z);
    m.castShadow = false;
    m.receiveShadow = false;
    return m;
  }

  function heartGeometry(size) {
    var s = new THREE.Shape();
    s.moveTo(0, -0.35 * size);
    s.bezierCurveTo(-0.55 * size, 0.02 * size, -0.45 * size, 0.55 * size, 0, 0.28 * size);
    s.bezierCurveTo(0.45 * size, 0.55 * size, 0.55 * size, 0.02 * size, 0, -0.35 * size);
    return new THREE.ExtrudeGeometry(s, {
      depth: 0.09 * size,
      bevelEnabled: true,
      bevelSize: 0.025 * size,
      bevelThickness: 0.025 * size,
      bevelSegments: 2,
      curveSegments: 12
    });
  }

  function buildCharacter() {
    var root = new THREE.Group();
    var body = new THREE.Group();
    var headGroup = new THREE.Group();
    root.add(body);
    body.add(headGroup);

    var skin = mat(0xffd9d0, { roughness: 0.62 });
    var skinShade = mat(0xffc2be, { roughness: 0.7 });
    var hairPink = mat(0xff96c6, { roughness: 0.5 });
    var hairLight = mat(0xffc2df, { roughness: 0.48 });
    var hairBlue = mat(0x8bcaff, { roughness: 0.5 });
    var white = mat(0xfffafc, { roughness: 0.55 });
    var navy = mat(0x74b8f2, { roughness: 0.5 });
    var ribbon = mat(0xff7cb6, { roughness: 0.45 });
    var dark = mat(0x4e3d57, { roughness: 0.4 });
    var irisBlue = mat(0x59a8f2, { roughness: 0.3 });
    var irisInner = mat(0xa9dfff, { roughness: 0.25 });
    var pupil = mat(0x2f3d68, { roughness: 0.25 });
    var blushMat = mat(0xff86b2, { transparent: true, opacity: 0.6, roughness: 0.8 });
    var shoeMat = mat(0xff8ec0, { roughness: 0.5 });

    // 头（略扁的动漫大头）
    var head = mesh(new THREE.SphereGeometry(0.76, 40, 32), skin, 0, 0.84, 0);
    head.scale.set(1.02, 0.96, 0.94);
    headGroup.add(head);

    // 后发（粉蓝渐变感：主体粉色 + 蓝色内层）
    var backHair = mesh(new THREE.SphereGeometry(0.81, 36, 28), hairPink, 0, 0.83, -0.2);
    backHair.scale.set(1.05, 1.02, 0.72);
    headGroup.add(backHair);

    var backBlue = mesh(new THREE.SphereGeometry(0.78, 32, 24), hairBlue, 0, 0.66, -0.3);
    backBlue.scale.set(0.96, 0.78, 0.58);
    headGroup.add(backBlue);

    // 头顶发帽（向后仰，露出额头和眼睛）
    var cap = mesh(new THREE.SphereGeometry(0.81, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.56), hairPink, 0, 0.86, -0.03);
    cap.rotation.x = -0.16;
    cap.scale.set(1.03, 1.02, 0.98);
    headGroup.add(cap);

    // 刘海
    var bangs = new THREE.Group();
    var bangSpec = [
      [-0.48, 1.16, 0.48, -0.28, 0.15, 0.28, 0.13],
      [-0.26, 1.21, 0.58, -0.10, 0.17, 0.30, 0.12],
      [0.00, 1.22, 0.62, 0.00, 0.17, 0.29, 0.12],
      [0.26, 1.21, 0.58, 0.10, 0.17, 0.30, 0.12],
      [0.48, 1.16, 0.48, 0.28, 0.15, 0.28, 0.13]
    ];
    bangSpec.forEach(function (b, i) {
      var g = new THREE.SphereGeometry(1, 18, 14);
      var m = mesh(g, i % 2 === 0 ? hairPink : hairLight, b[0], b[1], b[2]);
      m.scale.set(b[4], b[5], b[6]);
      m.rotation.z = b[3];
      bangs.add(m);
    });
    headGroup.add(bangs);

    // 猫耳
    var ears = new THREE.Group();
    [-1, 1].forEach(function (side) {
      var ear = new THREE.Group();
      var outer = mesh(new THREE.ConeGeometry(0.23, 0.50, 4), hairPink, 0, 0, 0);
      outer.rotation.y = Math.PI / 4;
      var inner = mesh(new THREE.ConeGeometry(0.13, 0.32, 4), ribbon, 0, -0.04, 0.09);
      inner.rotation.y = Math.PI / 4;
      ear.add(outer, inner);
      ear.position.set(side * 0.54, 1.60, 0.04);
      ear.rotation.z = -side * 0.34;
      ear.rotation.x = -0.08;
      ears.add(ear);
    });
    headGroup.add(ears);

    // 双马尾
    var tails = new THREE.Group();
    [-1, 1].forEach(function (side) {
      var tail = new THREE.Group();
      var tie = mesh(new THREE.TorusGeometry(0.11, 0.045, 10, 20), hairBlue, 0, 0, 0);
      tie.rotation.y = Math.PI / 2;
      tail.add(tie);
      var bowL = mesh(new THREE.SphereGeometry(0.1, 12, 10), ribbon, 0, 0.04, 0.11);
      bowL.scale.set(1.4, 0.7, 0.5);
      var bowR = mesh(new THREE.SphereGeometry(0.1, 12, 10), ribbon, 0, 0.04, -0.11);
      bowR.scale.set(1.4, 0.7, 0.5);
      tail.add(bowL, bowR);
      var pts = [
        [0.0, 0.0, 0.0, 0.19],
        [0.12, -0.2, -0.05, 0.22],
        [0.22, -0.44, -0.08, 0.21],
        [0.26, -0.70, -0.06, 0.18],
        [0.24, -0.95, -0.02, 0.13],
        [0.18, -1.12, 0.02, 0.07]
      ];
      pts.forEach(function (p, idx) {
        var s = mesh(new THREE.SphereGeometry(p[3], 18, 14), idx % 3 === 2 ? hairLight : hairPink, p[0] * side, p[1], p[2]);
        tail.add(s);
      });
      tail.position.set(side * 0.78, 1.05, -0.22);
      tail.rotation.z = side * 0.12;
      tails.add(tail);
    });
    headGroup.add(tails);

    // 侧发
    [-1, 1].forEach(function (side) {
      var lock = mesh(new THREE.SphereGeometry(0.16, 16, 14), hairPink, side * 0.68, 0.66, 0.26);
      lock.scale.set(0.75, 1.9, 0.7);
      lock.rotation.z = side * 0.1;
      headGroup.add(lock);
    });

    // 大眼睛
    var eyes = [];
    [-1, 1].forEach(function (side) {
      var eye = new THREE.Group();
      var sclera = mesh(new THREE.SphereGeometry(1, 24, 20), white);
      sclera.scale.set(0.155, 0.195, 0.05);
      eye.add(sclera);

      var iris = mesh(new THREE.SphereGeometry(1, 24, 20), irisBlue, 0, -0.01, 0.035);
      iris.scale.set(0.112, 0.152, 0.045);
      eye.add(iris);

      var inner = mesh(new THREE.SphereGeometry(1, 20, 16), irisInner, 0, -0.035, 0.06);
      inner.scale.set(0.08, 0.085, 0.03);
      eye.add(inner);

      var pupilMesh = mesh(new THREE.SphereGeometry(1, 18, 16), pupil, 0, -0.005, 0.075);
      pupilMesh.scale.set(0.048, 0.072, 0.025);
      eye.add(pupilMesh);

      var sparkle1 = mesh(new THREE.SphereGeometry(0.033, 12, 10), white, -0.045, 0.065, 0.095);
      var sparkle2 = mesh(new THREE.SphereGeometry(0.018, 10, 8), white, 0.045, -0.065, 0.095);
      eye.add(sparkle1, sparkle2);

      var lash = mesh(new THREE.TorusGeometry(0.155, 0.021, 8, 24, Math.PI * 0.92), dark, 0, 0.02, 0.055);
      lash.rotation.z = 0.04;
      eye.add(lash);

      eye.position.set(side * 0.275, 0.83, 0.695);
      eye.rotation.y = side * 0.11;
      headGroup.add(eye);
      eyes.push(eye);
    });

    // 眉毛
    [-1, 1].forEach(function (side) {
      var brow = mesh(new THREE.TorusGeometry(0.11, 0.011, 6, 16, Math.PI * 0.65), hairPink, side * 0.275, 1.09, 0.69);
      brow.rotation.z = Math.PI * 0.18 + side * 0.08;
      brow.rotation.y = side * 0.1;
      headGroup.add(brow);
    });

    // 腮红
    var blushes = [];
    [-1, 1].forEach(function (side) {
      var b = mesh(new THREE.SphereGeometry(1, 16, 12), blushMat, side * 0.47, 0.62, 0.57);
      b.scale.set(0.13, 0.075, 0.028);
      b.rotation.y = side * 0.35;
      headGroup.add(b);
      blushes.push(b);
    });

    // 鼻子与嘴巴
    var nose = mesh(new THREE.SphereGeometry(0.026, 12, 10), skinShade, 0, 0.68, 0.735);
    nose.scale.set(1, 0.75, 0.6);
    headGroup.add(nose);

    var mouthSmile = mesh(new THREE.TorusGeometry(0.062, 0.013, 8, 18, Math.PI), mat(0xd97899), 0, 0.555, 0.715);
    mouthSmile.rotation.z = Math.PI;
    headGroup.add(mouthSmile);

    var mouthOpen = mesh(new THREE.SphereGeometry(0.058, 16, 12), mat(0xd66c96), 0, 0.535, 0.72);
    mouthOpen.scale.set(1, 1.15, 0.35);
    mouthOpen.visible = false;
    headGroup.add(mouthOpen);

    // 身体：水手服上衣
    var torso = mesh(new THREE.CylinderGeometry(0.25, 0.33, 0.62, 24), white, 0, -0.05, 0);
    body.add(torso);

    var collar = mesh(new THREE.CylinderGeometry(0.31, 0.34, 0.16, 24, 1, true), navy, 0, 0.20, 0);
    body.add(collar);
    var collarFront = mesh(new THREE.BoxGeometry(0.34, 0.20, 0.03), navy, 0, 0.12, 0.28);
    collarFront.rotation.z = 0.04;
    body.add(collarFront);
    var stripe = mesh(new THREE.BoxGeometry(0.35, 0.025, 0.035), white, 0, 0.09, 0.295);
    body.add(stripe);

    // 蝴蝶结
    var bowGroup = new THREE.Group();
    var knot = mesh(new THREE.SphereGeometry(0.055, 12, 10), ribbon, 0, 0, 0.02);
    var bowA = mesh(new THREE.SphereGeometry(0.09, 14, 10), ribbon, -0.09, 0.01, 0.01);
    bowA.scale.set(1.35, 0.75, 0.45);
    bowA.rotation.z = -0.3;
    var bowB = mesh(new THREE.SphereGeometry(0.09, 14, 10), ribbon, 0.09, 0.01, 0.01);
    bowB.scale.set(1.35, 0.75, 0.45);
    bowB.rotation.z = 0.3;
    bowGroup.add(knot, bowA, bowB);
    bowGroup.position.set(0, 0.06, 0.31);
    body.add(bowGroup);

    // 百褶裙
    var skirt = mesh(new THREE.CylinderGeometry(0.32, 0.55, 0.34, 14, 1, false), hairBlue, 0, -0.5, 0);
    body.add(skirt);
    var skirtTrim = mesh(new THREE.TorusGeometry(0.545, 0.022, 8, 28), white, 0, -0.665, 0);
    skirtTrim.rotation.x = Math.PI / 2;
    body.add(skirtTrim);

    // 双腿与鞋子
    [-1, 1].forEach(function (side) {
      var leg = mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.42, 14), skin, side * 0.16, -0.88, 0);
      body.add(leg);
      var sock = mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.14, 14), white, side * 0.16, -1.03, 0);
      body.add(sock);
      var shoe = mesh(new THREE.SphereGeometry(0.115, 16, 12), shoeMat, side * 0.16, -1.17, 0.05);
      shoe.scale.set(0.9, 0.62, 1.35);
      body.add(shoe);
    });

    // 手臂（右手可挥动）
    var rightArm = new THREE.Group();
    var leftArm = new THREE.Group();
    [-1, 1].forEach(function (side) {
      var arm = new THREE.Group();
      var sleeve = mesh(new THREE.SphereGeometry(0.14, 16, 12), white, 0, -0.03, 0);
      sleeve.scale.set(1, 0.85, 1);
      var armMesh = mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.4, 14), skin, side * 0.09, -0.23, 0.02);
      armMesh.rotation.z = -side * 0.25;
      var hand = mesh(new THREE.SphereGeometry(0.085, 14, 12), skin, side * 0.15, -0.43, 0.03);
      arm.add(sleeve, armMesh, hand);
      arm.position.set(side * 0.34, 0.11, 0);
      arm.rotation.z = -side * 0.22;
      body.add(arm);
      if (side === 1) rightArm = arm; else leftArm = arm;
    });

    // 底座与光环
    var platform = new THREE.Group();
    var disc = mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.09, 48), mat(0xffffff, { roughness: 0.4 }), 0, -1.32, 0);
    var rim = mesh(new THREE.TorusGeometry(1.16, 0.025, 10, 48), hairPink, 0, -1.275, 0);
    rim.rotation.x = Math.PI / 2;
    var ring2 = mesh(new THREE.TorusGeometry(0.92, 0.014, 8, 48), hairBlue, 0, -1.27, 0);
    ring2.rotation.x = Math.PI / 2;
    platform.add(disc, rim, ring2);
    root.add(platform);

    // 漂浮爱心与星星
    var floaters = [];
    var heartGeom = heartGeometry(0.16);
    var heartColors = [0xff9ec8, 0x9fd6ff, 0xffc4df, 0xb8e4ff, 0xffaed2, 0xd6c8ff];
    for (var i = 0; i < 8; i++) {
      var angle = (i / 8) * Math.PI * 2;
      var h = mesh(heartGeom, mat(heartColors[i % heartColors.length], {
        roughness: 0.35,
        emissive: heartColors[i % heartColors.length],
        emissiveIntensity: 0.12
      }));
      var radius = 1.28 + (i % 3) * 0.18;
      var baseY = -0.7 + (i % 5) * 0.42;
      h.position.set(Math.cos(angle) * radius, baseY, Math.sin(angle) * radius * 0.55 - 0.1);
      h.scale.setScalar(0.65 + (i % 3) * 0.22);
      h.userData = { angle: angle, radius: radius, baseY: baseY, speed: 0.32 + (i % 4) * 0.08, phase: i * 0.9 };
      root.add(h);
      floaters.push(h);
    }
    for (var j = 0; j < 6; j++) {
      var star = mesh(new THREE.OctahedronGeometry(0.055 + (j % 2) * 0.025, 0), mat(j % 2 ? 0xffffff : 0xa9dcff, {
        emissive: 0xd9f0ff, emissiveIntensity: 0.35, roughness: 0.25
      }));
      var a = (j / 6) * Math.PI * 2 + 0.4;
      star.userData = { angle: a, radius: 1.1 + (j % 3) * 0.2, baseY: -0.4 + j * 0.38, speed: -0.25, phase: j * 1.1 };
      star.position.set(Math.cos(a) * star.userData.radius, star.userData.baseY, Math.sin(a) * 0.5);
      root.add(star);
      floaters.push(star);
    }

    return {
      root: root,
      headGroup: headGroup,
      eyes: eyes,
      blushes: blushes,
      mouthSmile: mouthSmile,
      mouthOpen: mouthOpen,
      rightArm: rightArm,
      leftArm: leftArm,
      tails: tails,
      platform: platform,
      floaters: floaters
    };
  }

  function init(canvas, options) {
    options = options || {};
    state.onTap = options.onTap || null;
    if (!window.THREE) return false;

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    } catch (e) {
      return false;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.NoToneMapping;

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0.18, 6.2);
    camera.lookAt(0, 0.18, 0);

    scene.add(new THREE.HemisphereLight(0xfff4f9, 0xd6ecff, 0.72));
    var key = new THREE.DirectionalLight(0xfff6fa, 0.78);
    key.position.set(2.5, 4, 4.5);
    scene.add(key);
    var rim = new THREE.DirectionalLight(0xa9dcff, 0.42);
    rim.position.set(-3.5, 2.5, -3);
    scene.add(rim);
    var fill = new THREE.PointLight(0xffc9e3, 0.22, 12);
    fill.position.set(-2, 0, 3);
    scene.add(fill);

    var parts = buildCharacter();
    scene.add(parts.root);

    function resize() {
      if (!canvas.parentElement || !canvas.isConnected) return;
      var rect = canvas.parentElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      renderer.setSize(rect.width, rect.height, false);
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
    }
    resize();
    if (window.ResizeObserver) {
      new ResizeObserver(resize).observe(canvas.parentElement);
    } else {
      window.addEventListener("resize", resize);
    }

    // 拖拽旋转 & 点击
    var pointer = state.drag;
    canvas.addEventListener("pointerdown", function (e) {
      pointer.active = true; pointer.moved = false;
      pointer.x = e.clientX; pointer.y = e.clientY;
      canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", function (e) {
      if (!pointer.active) return;
      var dx = e.clientX - pointer.x;
      var dy = e.clientY - pointer.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) pointer.moved = true;
      pointer.rotY += dx * 0.008;
      pointer.rotX = Math.max(-0.28, Math.min(0.28, pointer.rotX + dy * 0.004));
      pointer.x = e.clientX; pointer.y = e.clientY;
    });
    function endPointer() {
      if (!pointer.active) return;
      pointer.active = false;
      if (!pointer.moved && state.onTap) state.onTap();
    }
    canvas.addEventListener("pointerup", endPointer);
    canvas.addEventListener("pointercancel", endPointer);

    var clock = new THREE.Clock();
    var t = 0;
    state.ready = true;

    function animate() {
      requestAnimationFrame(animate);
      var dt = Math.min(clock.getDelta(), 0.05);
      t += dt;

      // 呼吸与轻微摇摆
      parts.root.position.y = Math.sin(t * 1.9) * 0.035;
      var targetY = pointer.rotY + Math.sin(t * 0.55) * 0.09;
      parts.root.rotation.y += (targetY - parts.root.rotation.y) * 0.08;
      parts.root.rotation.x += (pointer.rotX - parts.root.rotation.x) * 0.08;
      if (!pointer.active) pointer.rotY *= 0.995;

      // 头部表情与歪头
      var tiltTarget = state.emotion === "shy" ? 0.14 : state.emotion === "wink" ? -0.12 : Math.sin(t * 1.1) * 0.05;
      parts.headGroup.rotation.z += (tiltTarget - parts.headGroup.rotation.z) * 0.07;
      parts.headGroup.rotation.x = Math.sin(t * 1.5) * 0.025 + (state.speaking ? Math.sin(t * 9) * 0.025 : 0);

      // 双马尾摆动
      parts.tails.rotation.z = Math.sin(t * 2.2) * 0.06;

      // 自动眨眼 / 眨眼卖萌
      state.blinkTimer -= dt;
      if (state.blinkTimer <= 0) {
        state.blinkPhase = 1;
        state.blinkTimer = 2.4 + Math.random() * 3.2;
      }
      if (state.blinkPhase > 0) state.blinkPhase = Math.max(0, state.blinkPhase - dt * 7.5);
      var blinkScale = 1 - Math.sin(state.blinkPhase * Math.PI) * 0.92;
      parts.eyes.forEach(function (eye, idx) {
        var wink = state.emotion === "wink" && idx === 1 ? 0.12 : 1;
        var happySquint = state.emotion === "excited" ? 0.72 : 1;
        eye.scale.y = Math.max(0.08, blinkScale * wink * happySquint);
      });

      // 腮红随害羞变浓
      var blushTarget = state.emotion === "shy" ? 0.88 : 0.6;
      parts.blushes.forEach(function (b) {
        b.material.opacity += (blushTarget - b.material.opacity) * 0.08;
      });

      // 说话动画：嘴巴开合 + 挥手 + 爱心加速
      if (state.speaking) {
        var talk = (Math.sin(t * 16) + 1) * 0.5;
        parts.mouthOpen.visible = talk > 0.32;
        parts.mouthSmile.visible = talk <= 0.32;
        parts.mouthOpen.scale.y = 0.75 + talk * 0.85;
        parts.rightArm.rotation.z = -0.95 - Math.sin(t * 11) * 0.35;
        parts.rightArm.rotation.x = -0.35;
        parts.leftArm.rotation.z = 0.25 + Math.sin(t * 3) * 0.04;
      } else {
        parts.mouthOpen.visible = false;
        parts.mouthSmile.visible = true;
        var smileScale = state.emotion === "shy" ? 0.7 : 1;
        parts.mouthSmile.scale.setScalar(smileScale);
        parts.rightArm.rotation.z += (-0.22 - parts.rightArm.rotation.z) * 0.1;
        parts.rightArm.rotation.x += (0 - parts.rightArm.rotation.x) * 0.1;
        parts.leftArm.rotation.z += (0.22 - parts.leftArm.rotation.z) * 0.1;
      }

      // 漂浮装饰
      var speedMul = state.speaking ? 2.2 : 1;
      parts.floaters.forEach(function (f) {
        var d = f.userData;
        d.angle += dt * d.speed * speedMul;
        f.position.x = Math.cos(d.angle) * d.radius;
        f.position.z = Math.sin(d.angle) * d.radius * 0.55 - 0.1;
        f.position.y = d.baseY + Math.sin(t * 2 + d.phase) * 0.12;
        f.rotation.y += dt * 1.2;
        f.rotation.z = Math.sin(t * 1.4 + d.phase) * 0.25;
        var targetScale = (state.speaking ? 1.18 : 1) * (0.65 + (d.phase % 0.6));
        f.scale.setScalar(Math.min(1.25, Math.max(0.6, targetScale)));
      });

      renderer.render(scene, camera);
    }
    animate();
    return true;
  }

  window.PeachCharacter = {
    init: init,
    isReady: function () { return state.ready; },
    setEmotion: function (emotion) { state.emotion = emotion || "happy"; },
    speak: function (emotion) {
      state.emotion = emotion || "happy";
      state.speaking = true;
    },
    stopSpeaking: function () { state.speaking = false; }
  };
})();
