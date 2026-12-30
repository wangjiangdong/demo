(function () {
  "use strict";

  var LS_DISMISS = "taotao_install_tip_dismissed";
  var bar = document.getElementById("installBar");
  var actionBtn = document.getElementById("installActionBtn");
  var closeBtn = document.getElementById("installCloseBtn");
  var modal = document.getElementById("installModal");
  var modalClose = document.getElementById("installModalClose");
  var modalTitle = document.getElementById("installModalTitle");
  var modalSub = document.getElementById("installModalSub");
  var stepsEl = document.getElementById("installSteps");
  var noteEl = document.getElementById("installNote");
  var deferredPrompt = window.__pwaInstallPrompt || null;
  var installed = window.__pwaInstalled === true;

  function ua() { return navigator.userAgent || ""; }
  function isStandalone() {
    return !!(window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
      window.navigator.standalone === true;
  }
  function isIOS() {
    return /iPhone|iPad|iPod/i.test(ua()) || (/Macintosh/i.test(ua()) && "ontouchend" in document);
  }
  function isAndroid() { return /Android/i.test(ua()); }

  function isDismissed() {
    try { return localStorage.getItem(LS_DISMISS) === "1"; } catch (e) { return false; }
  }
  function markDismissed() {
    try { localStorage.setItem(LS_DISMISS, "1"); } catch (e) {}
  }

  // 注册 Service Worker：缓存站点外壳，已安装后离线也能打开页面
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./sw.js").catch(function () {});
    });
  }

  // ---------- 安装引导条 ----------
  function hideBar() {
    if (!bar) return;
    bar.hidden = true;
    document.body.classList.remove("has-install-bar");
  }
  function showBar() {
    if (!bar || isStandalone() || installed || isDismissed()) return;
    bar.hidden = false;
    document.body.classList.add("has-install-bar");
    actionBtn.textContent = deferredPrompt ? "立即安装" : "怎么装？";
  }
  function refresh() {
    if (isStandalone() || installed) { hideBar(); return; }
    if (deferredPrompt) { showBar(); return; }
    // 桌面浏览器没有安装事件时不打扰；手机 / 平板给出添加到主屏幕的步骤
    if (isIOS() || isAndroid()) showBar();
  }

  // 兜底捕获安装事件（页面头部通常已捕获过一次）
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferredPrompt = e;
    window.__pwaInstallPrompt = e;
    refresh();
  });
  window.addEventListener("appinstalled", function () {
    installed = true;
    deferredPrompt = null;
    window.__pwaInstallPrompt = null;
    hideBar();
  });

  function promptInstall() {
    if (!deferredPrompt) { openGuide(); return; }
    var evt = deferredPrompt;
    deferredPrompt = null;
    window.__pwaInstallPrompt = null;
    try {
      var promptResult = evt.prompt();
      var choice = evt.userChoice;
      if (choice && choice.then) {
        choice.then(function (res) {
          if (res && res.outcome === "accepted") { hideBar(); return; }
          // 用户取消了系统安装弹窗：按钮改成打开手动步骤
          if (actionBtn && bar && !bar.hidden) actionBtn.textContent = "怎么装？";
        }).catch(function () {});
      }
      if (promptResult && promptResult.catch) {
        // 系统安装窗口没能弹出时，改为展示手动添加到主屏幕的步骤
        promptResult.catch(function () { openGuide(); });
      }
    } catch (e) {
      openGuide();
    }
  }

  // ---------- 操作步骤指引 ----------
  var GUIDE = {
    ios: {
      title: "把桃桃装到手机桌面",
      sub: "装好后从桌面图标点开，就是独立应用窗口，不会再跳进浏览器。",
      steps: [
        "用 Safari 打开本页面（当前页面也可以）。",
        "点底部工具栏中间的「分享」按钮（方框带向上箭头）。",
        "在弹出的菜单里往下滑，点「添加到主屏幕」。",
        "点右上角「添加」，桌面上就出现「桃桃情话」图标。",
        "以后点桌面图标，直接以独立应用窗口打开，没有浏览器地址栏。"
      ],
      note: "如果是在微信 / QQ 里打开的，先点右上角「…」，选择「在 Safari 中打开」再操作。"
    },
    android: {
      title: "把桃桃装到手机桌面",
      sub: "装好后从桌面图标或应用列表点开，就是独立应用窗口，不会再跳进浏览器。",
      steps: [
        "用手机浏览器打开本页面（当前页面也可以）。",
        "点浏览器右上角的菜单按钮（三个点 ⋮）。",
        "选择「安装应用」或「添加到主屏幕」，不同浏览器叫法略有差别。",
        "确认后，桌面上出现「桃桃情话」图标。",
        "点图标打开的就是独立应用窗口，没有地址栏。"
      ],
      note: "如果是在微信 / QQ 里打开的，先点右上角「…」，选择「在浏览器中打开」再操作。"
    },
    desktop: {
      title: "把桃桃装到电脑桌面",
      sub: "装好后双击桌面图标，就是独立应用窗口，不再是浏览器标签页。",
      steps: [
        "点击浏览器地址栏右侧的「安装」图标，或在浏览器菜单里选「安装桃桃情话站…」。",
        "确认安装后，桌面或开始菜单会出现桃桃图标。",
        "双击图标打开的就是独立应用窗口。"
      ],
      note: "如果浏览器没有出现安装提示，请使用 Chrome 或 Edge 打开本页再试。"
    }
  };

  function openGuide() {
    if (!modal) return;
    var guide = isIOS() ? GUIDE.ios : (isAndroid() ? GUIDE.android : GUIDE.desktop);
    modalTitle.textContent = guide.title;
    modalSub.textContent = guide.sub;
    stepsEl.innerHTML = "";
    guide.steps.forEach(function (text) {
      var li = document.createElement("li");
      li.textContent = text;
      stepsEl.appendChild(li);
    });
    noteEl.textContent = guide.note;
    noteEl.hidden = !guide.note;
    modal.hidden = false;
  }
  function closeGuide() {
    if (!modal) return;
    modal.hidden = true;
  }

  if (bar) {
    actionBtn.addEventListener("click", function () {
      if (deferredPrompt) promptInstall();
      else openGuide();
    });
    closeBtn.addEventListener("click", function () {
      hideBar();
      markDismissed();
    });
  }
  if (modal) {
    modalClose.addEventListener("click", closeGuide);
    modal.addEventListener("click", function (e) { if (e.target === modal) closeGuide(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.hidden) closeGuide();
    });
  }

  // 从独立应用切回浏览器标签时，同步隐藏引导条
  if (window.matchMedia) {
    try {
      var mq = window.matchMedia("(display-mode: standalone)");
      if (mq.addEventListener) {
        mq.addEventListener("change", function () { if (isStandalone()) hideBar(); });
      } else if (mq.addListener) {
        mq.addListener(function () { if (isStandalone()) hideBar(); });
      }
    } catch (e) {}
  }

  // 首屏稍作停顿后再弹出引导条
  function scheduleRefresh() { setTimeout(refresh, 900); }
  if (document.readyState === "loading") window.addEventListener("DOMContentLoaded", scheduleRefresh);
  else scheduleRefresh();
})();
