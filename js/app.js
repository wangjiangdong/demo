(function () {
  "use strict";

  var API_URL = "https://api.yaohud.cn/api/randtext/twqh";
  var LS = {
    key: "taotao_twqh_api_key",
    fav: "taotao_twqh_favorites",
    fetched: "taotao_twqh_fetched_v1"
  };

  var $ = function (id) { return document.getElementById(id); };
  var els = {
    apiStatus: $("apiStatus"),
    settingsBtn: $("settingsBtn"),
    closeSettingsBtn: $("closeSettingsBtn"),
    favNavBtn: $("favNavBtn"),
    favCount: $("favCount"),
    speechBubble: $("speechBubble"),
    bubbleText: $("bubbleText"),
    typing: $("typingIndicator"),
    copyBtn: $("copyBtn"),
    readBtn: $("readBtn"),
    favBtn: $("favBtn"),
    sourceBadge: $("sourceBadge"),
    currentTag: $("currentTag"),
    randomBtn: $("randomBtn"),
    searchInput: $("searchInput"),
    clearSearchBtn: $("clearSearchBtn"),
    quickChips: $("quickChips"),
    apiPanel: $("apiPanel"),
    apiKeyInput: $("apiKeyInput"),
    saveKeyBtn: $("saveKeyBtn"),
    clearKeyBtn: $("clearKeyBtn"),
    apiMsg: $("apiMsg"),
    libraryTitle: $("libraryTitle"),
    categoryTabs: $("categoryTabs"),
    resultMeta: $("resultMeta"),
    lineGrid: $("lineGrid"),
    emptyState: $("emptyState"),
    toast: $("toast")
  };

  function readLS(k, fallback) {
    try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  }
  function writeLS(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }

  var state = {
    apiKey: readLS(LS.key, "") || "",
    favorites: readLS(LS.fav, []) || [],
    fetched: readLS(LS.fetched, []) || [],
    category: "all",
    keyword: "",
    current: null,
    typeTimer: null,
    speakTimer: null
  };

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function highlight(text, kw) {
    var safe = escapeHtml(text);
    if (!kw) return safe;
    var escapedKw = escapeHtml(kw).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return safe.replace(new RegExp(escapedKw, "gi"), function (m) { return "<mark>" + m + "</mark>"; });
  }

  function allLines() {
    var seen = {};
    var out = [];
    window.TWQH_LINES.concat(state.fetched).forEach(function (item) {
      var text = String(item.text || "").trim();
      if (!text || seen[text]) return;
      seen[text] = true;
      out.push({
        text: text,
        tag: item.tag || window.pickTagForText(text),
        source: item.source || "local"
      });
    });
    return out;
  }

  function toast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { els.toast.classList.remove("show"); }, 2600);
  }

  function updateFavCount() {
    els.favCount.textContent = state.favorites.length;
    els.favBtn.classList.toggle("active", !!(state.current && state.favorites.indexOf(state.current.text) !== -1));
    els.favBtn.textContent = (state.current && state.favorites.indexOf(state.current.text) !== -1) ? "♥ 已收藏" : "♡ 收藏";
  }

  function updateApiStatus() {
    var connected = !!state.apiKey;
    els.apiStatus.classList.toggle("connected", connected);
    els.apiStatus.innerHTML = '<i class="status-dot"></i>' + (connected ? "妖狐 API 已连接" : "内置词库");
    els.sourceBadge.classList.toggle("api", !!(state.current && state.current.source === "api"));
  }

  function renderGrid() {
    var kw = state.keyword.trim().toLowerCase();
    var list = allLines().filter(function (item) {
      if (state.category === "fav" && state.favorites.indexOf(item.text) === -1) return false;
      if (state.category !== "all" && state.category !== "fav" && item.tag !== state.category) return false;
      if (kw && item.text.toLowerCase().indexOf(kw) === -1) return false;
      return true;
    });

    els.libraryTitle.textContent = window.TWQH_TAGS[state.category] || "全部情话";
    els.resultMeta.textContent = kw
      ? "关键词「" + state.keyword.trim() + "」共找到 " + list.length + " 句情话"
      : "共 " + list.length + " 句情话，点任意一句让桃桃念给你听";
    els.emptyState.hidden = list.length > 0;
    els.lineGrid.innerHTML = "";

    var frag = document.createDocumentFragment();
    list.forEach(function (item, i) {
      var isFav = state.favorites.indexOf(item.text) !== -1;
      var card = document.createElement("article");
      card.className = "line-card" + (state.current && state.current.text === item.text ? " selected" : "");
      card.style.animationDelay = Math.min(i * 18, 260) + "ms";
      card.innerHTML =
        "<p>" + highlight(item.text, state.keyword.trim()) + "</p>" +
        '<div class="card-foot">' +
          '<span class="card-tag ' + item.tag + '">' + (window.TWQH_TAGS[item.tag] || "甜到掉牙") + "</span>" +
          '<span class="source-line">' + (item.source === "api" ? "妖狐 API" : "内置词库") + "</span>" +
          '<button type="button" class="card-fav' + (isFav ? " on" : "") + '" aria-label="收藏">' + (isFav ? "♥" : "♡") + "</button>" +
        "</div>";
      card.addEventListener("click", function () { showLine(item, { fromCard: true }); });
      card.querySelector(".card-fav").addEventListener("click", function (e) {
        e.stopPropagation();
        toggleFavorite(item.text);
      });
      frag.appendChild(card);
    });
    els.lineGrid.appendChild(frag);
  }

  function toggleFavorite(text) {
    var idx = state.favorites.indexOf(text);
    if (idx === -1) { state.favorites.push(text); toast("已加入收藏 ♥"); }
    else { state.favorites.splice(idx, 1); toast("已取消收藏"); }
    writeLS(LS.fav, state.favorites);
    updateFavCount();
    renderGrid();
  }

  function emotionFor(text) {
    if (/土|吗|猜|知道|怎么|什么/.test(text)) return "wink";
    if (/一辈子|娶|余生|在一起|偏爱/.test(text)) return "shy";
    if (/别|建议|选择|帮我/.test(text)) return "excited";
    return "happy";
  }

  function typewrite(text) {
    clearInterval(state.typeTimer);
    els.bubbleText.textContent = "";
    els.typing.hidden = false;
    var i = 0;
    state.typeTimer = setInterval(function () {
      i += 2;
      els.bubbleText.textContent = text.slice(0, i);
      if (i >= text.length) {
        clearInterval(state.typeTimer);
        els.bubbleText.textContent = text;
        els.typing.hidden = true;
      }
    }, 28);
  }

  function showLine(item, opts) {
    opts = opts || {};
    state.current = item;
    typewrite(item.text);
    els.speechBubble.classList.remove("pop");
    void els.speechBubble.offsetWidth;
    els.speechBubble.classList.add("pop");
    els.sourceBadge.textContent = item.source === "api" ? "妖狐 API 实时生成" : "内置情话库";
    els.currentTag.textContent = window.TWQH_TAGS[item.tag] || "甜到掉牙";
    updateApiStatus();
    updateFavCount();

    if (window.PeachCharacter && window.PeachCharacter.isReady()) {
      window.PeachCharacter.speak(emotionFor(item.text));
      clearTimeout(state.speakTimer);
      state.speakTimer = setTimeout(function () {
        window.PeachCharacter.stopSpeaking();
      }, Math.min(7000, 1800 + item.text.length * 110));
    }
    if (opts.fromCard) renderGrid();
  }

  function extractText(json) {
    if (!json || typeof json !== "object") return "";
    if (json.code !== undefined && Number(json.code) !== 200) return null;
    var d = json.data;
    if (typeof d === "string") return d.trim();
    if (d && typeof d === "object") {
      var v = d.text || d.content || d.twqh || d.qinghua || d.msg || d.data;
      if (typeof v === "string") return v.trim();
    }
    if (typeof json.text === "string") return json.text.trim();
    if (typeof json.msg === "string" && json.code === undefined) return json.msg.trim();
    return null;
  }

  function callApi(key) {
    var url = API_URL + "?key=" + encodeURIComponent(key);
    return fetch(url, { method: "GET", cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (json) {
        var text = extractText(json);
        if (text) return { text: text, source: "api" };
        var msg = (json && json.msg) || "接口未返回情话内容";
        throw new Error(msg);
      });
  }

  function randomLocal() {
    var list = allLines();
    if (!list.length) return { text: "喜欢你，是第一件也是最后一件小事。", tag: "sweet", source: "local" };
    var candidate;
    do {
      candidate = list[Math.floor(Math.random() * list.length)];
    } while (list.length > 1 && state.current && candidate.text === state.current.text);
    return candidate;
  }

  function addFetched(item) {
    if (allLines().some(function (x) { return x.text === item.text; })) return;
    state.fetched.unshift({ text: item.text, tag: item.tag || window.pickTagForText(item.text), source: "api" });
    if (state.fetched.length > 120) state.fetched.length = 120;
    writeLS(LS.fetched, state.fetched);
  }

  function generateRandom() {
    els.randomBtn.classList.add("loading");
    var done = function () { els.randomBtn.classList.remove("loading"); };
    if (!state.apiKey) {
      done();
      showLine(randomLocal());
      return;
    }
    callApi(state.apiKey).then(function (item) {
      done();
      addFetched(item);
      showLine(item);
      renderGrid();
    }).catch(function (err) {
      done();
      showLine(randomLocal());
      toast("妖狐接口返回：" + err.message + "，已切换内置情话库");
    });
  }

  function setApiMessage(text, ok) {
    els.apiMsg.textContent = text;
    els.apiMsg.className = "api-msg " + (ok ? "ok" : "err");
  }

  function toggleSettings(force) {
    var open = force != null ? force : els.apiPanel.hidden;
    els.apiPanel.hidden = !open;
    els.settingsBtn.setAttribute("aria-expanded", String(open));
    if (open) {
      els.apiKeyInput.value = state.apiKey;
      setApiMessage("", true);
      els.apiKeyInput.focus();
    }
  }

  // 事件绑定
  els.randomBtn.addEventListener("click", generateRandom);
  els.settingsBtn.addEventListener("click", function () { toggleSettings(); });
  els.closeSettingsBtn.addEventListener("click", function () { toggleSettings(false); });

  els.favNavBtn.addEventListener("click", function () {
    state.category = "fav";
    Array.prototype.forEach.call(els.categoryTabs.children, function (b) {
      b.classList.toggle("active", b.dataset.cat === "fav");
    });
    renderGrid();
    document.querySelector(".library-section").scrollIntoView({ behavior: "smooth" });
  });

  els.saveKeyBtn.addEventListener("click", function () {
    var key = els.apiKeyInput.value.trim();
    if (!key) { setApiMessage("请先粘贴你的妖狐 API 密钥", false); return; }
    setApiMessage("正在测试接口…", true);
    callApi(key).then(function (item) {
      state.apiKey = key;
      writeLS(LS.key, key);
      updateApiStatus();
      addFetched(item);
      showLine(item);
      renderGrid();
      setApiMessage("连接成功！现在随机生成会优先调用妖狐接口。", true);
      toast("妖狐 API 已接入成功");
    }).catch(function (err) {
      setApiMessage("连接失败：" + err.message + "（请确认密钥与接口权限）", false);
    });
  });

  els.clearKeyBtn.addEventListener("click", function () {
    state.apiKey = "";
    writeLS(LS.key, "");
    els.apiKeyInput.value = "";
    updateApiStatus();
    setApiMessage("已清除密钥，使用内置情话库。", true);
    toast("已切换为内置词库");
  });

  els.searchInput.addEventListener("input", function () {
    state.keyword = els.searchInput.value;
    els.clearSearchBtn.hidden = !state.keyword;
    renderGrid();
  });
  els.clearSearchBtn.addEventListener("click", function () {
    els.searchInput.value = "";
    state.keyword = "";
    els.clearSearchBtn.hidden = true;
    renderGrid();
    els.searchInput.focus();
  });
  els.quickChips.addEventListener("click", function (e) {
    var btn = e.target.closest("button[data-keyword]");
    if (!btn) return;
    els.searchInput.value = btn.dataset.keyword;
    state.keyword = btn.dataset.keyword;
    els.clearSearchBtn.hidden = false;
    renderGrid();
  });

  els.categoryTabs.addEventListener("click", function (e) {
    var btn = e.target.closest("button[data-cat]");
    if (!btn) return;
    state.category = btn.dataset.cat;
    Array.prototype.forEach.call(els.categoryTabs.children, function (b) {
      b.classList.toggle("active", b === btn);
    });
    renderGrid();
  });

  els.copyBtn.addEventListener("click", function () {
    if (!state.current) return;
    var text = state.current.text;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast("情话已复制，快去撩人吧～"); })
        .catch(function () { fallbackCopy(text); });
    } else fallbackCopy(text);
  });
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); toast("情话已复制，快去撩人吧～"); }
    catch (e) { toast("复制失败，请手动选中复制"); }
    document.body.removeChild(ta);
  }

  els.readBtn.addEventListener("click", function () {
    if (!state.current) return;
    if (!("speechSynthesis" in window)) { toast("当前浏览器不支持朗读"); return; }
    window.speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(state.current.text);
    u.lang = "zh-CN";
    u.rate = 0.96;
    u.pitch = 1.12;
    window.speechSynthesis.speak(u);
    if (window.PeachCharacter && window.PeachCharacter.isReady()) {
      window.PeachCharacter.speak(emotionFor(state.current.text));
    }
  });

  els.favBtn.addEventListener("click", function () {
    if (state.current) toggleFavorite(state.current.text);
  });

  // 初始化 3D 形象
  var ok = false;
  try {
    ok = window.PeachCharacter && window.PeachCharacter.init($("characterCanvas"), {
      onTap: generateRandom
    });
  } catch (e) { ok = false; }
  if (!ok) $("webglFallback").hidden = false;

  updateApiStatus();
  updateFavCount();
  renderGrid();
  showLine(randomLocal());
})();
