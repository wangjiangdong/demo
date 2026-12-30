(function () {
  "use strict";

  var API_URL = "https://api.yaohud.cn/api/randtext/twqh";
  var LS = { key: "taotao_twqh_api_key", fav: "taotao_twqh_favorites" };
  var MAX_SEARCH_CALLS = 15; // 接口限流 1秒30次，单次搜索最多拉取 15 条
  var CONCURRENCY = 3;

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
    emptyText: $("emptyText"),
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
    apiResults: [],
    category: "all",
    keyword: "",
    current: null,
    searchSeq: 0,
    searching: false,
    typeTimer: null,
    speakTimer: null,
    searchTimer: null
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
  function tagFor(text) {
    if (/吗|猜|怎么|什么|知道|哪/.test(text) && /心|喜欢|迷路|抵抗力|死心塌地|地|血型/.test(text)) return "earthy";
    if (/一辈子|娶|余生|在一起|偏爱|表白/.test(text)) return "confess";
    if (/别|建议|选择|帮我|魔术/.test(text)) return "playful";
    return "sweet";
  }
  function tagName(tag) {
    return { sweet: "甜到掉牙", earthy: "土到极致", confess: "表白专用", playful: "俏皮撩人" }[tag] || "甜到掉牙";
  }
  function emotionFor(text) {
    if (/土|吗|猜|知道|怎么|什么/.test(text)) return "wink";
    if (/一辈子|娶|余生|在一起|偏爱/.test(text)) return "shy";
    if (/别|建议|选择|帮我/.test(text)) return "excited";
    return "happy";
  }
  function toast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { els.toast.classList.remove("show"); }, 2800);
  }

  function callApi(key) {
    return fetch(API_URL + "?key=" + encodeURIComponent(key), { method: "GET", cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (json) {
        if (!json) throw new Error("接口无响应");
        if (json.code !== undefined && Number(json.code) !== 200) {
          throw new Error(json.msg || "接口返回码 " + json.code);
        }
        var d = json.data;
        var text = typeof d === "string" ? d
          : (d && (d.text || d.content || d.twqh || d.msg || d.data)) ||
            (typeof json.text === "string" ? json.text : "");
        text = String(text || "").trim();
        if (!text) throw new Error("接口未返回情话内容");
        return { text: text, tag: tagFor(text), source: "api" };
      });
  }

  function addApiResult(item) {
    for (var i = 0; i < state.apiResults.length; i++) {
      if (state.apiResults[i].text === item.text) return false;
    }
    state.apiResults.unshift(item);
    if (state.apiResults.length > 60) state.apiResults.length = 60;
    return true;
  }

  function updateFavCount() {
    els.favCount.textContent = state.favorites.length;
    var isFav = !!(state.current && state.favorites.indexOf(state.current.text) !== -1);
    els.favBtn.classList.toggle("active", isFav);
    els.favBtn.textContent = isFav ? "♥ 已收藏" : "♡ 收藏";
  }
  function updateApiStatus() {
    var connected = !!state.apiKey;
    els.apiStatus.classList.toggle("connected", connected);
    els.apiStatus.innerHTML = '<i class="status-dot"></i>' + (connected ? "妖狐 API 直连" : "未配置密钥");
    els.sourceBadge.textContent = "妖狐 API 实时返回";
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
    els.currentTag.textContent = tagName(item.tag);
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

  function toggleFavorite(text) {
    var idx = state.favorites.indexOf(text);
    if (idx === -1) { state.favorites.push(text); toast("已加入收藏 ♥"); }
    else { state.favorites.splice(idx, 1); toast("已取消收藏"); }
    writeLS(LS.fav, state.favorites);
    updateFavCount();
    renderGrid();
  }

  function renderGrid() {
    var kw = state.keyword.trim();
    var list;
    if (state.category === "fav") {
      list = state.favorites.map(function (t) { return { text: t, tag: tagFor(t), source: "api" }; });
      if (kw) list = list.filter(function (x) { return x.text.toLowerCase().indexOf(kw.toLowerCase()) !== -1; });
    } else {
      list = state.apiResults.filter(function (item) {
        if (state.category !== "all" && item.tag !== state.category) return false;
        if (kw && item.text.toLowerCase().indexOf(kw.toLowerCase()) === -1) return false;
        return true;
      });
    }

    els.libraryTitle.textContent = state.category === "fav" ? "我的收藏"
      : (state.category === "all" ? "接口情话结果" : tagName(state.category));
    els.emptyState.hidden = list.length > 0;
    els.lineGrid.innerHTML = "";

    var frag = document.createDocumentFragment();
    list.forEach(function (item, i) {
      var isFav = state.favorites.indexOf(item.text) !== -1;
      var card = document.createElement("article");
      card.className = "line-card" + (state.current && state.current.text === item.text ? " selected" : "");
      card.style.animationDelay = Math.min(i * 18, 260) + "ms";
      card.innerHTML =
        "<p>" + highlight(item.text, kw) + "</p>" +
        '<div class="card-foot">' +
          '<span class="card-tag ' + item.tag + '">' + tagName(item.tag) + "</span>" +
          '<span class="source-line">妖狐 API</span>' +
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

  function setEmpty(text) {
    els.emptyState.hidden = false;
    els.emptyText.textContent = text;
  }
  function setMeta(text) {
    els.resultMeta.textContent = text;
  }

  function requireKey() {
    toggleSettings(true);
    toast("请先填入妖狐 API 密钥，随机与搜索均直连接口");
    setMeta("搜索直连妖狐接口，需要密钥才能返回结果");
    setEmpty("请在右上角「密钥设置」中填入 api.yaohud.cn 的 key，搜索与随机生成都会直连接口。");
  }

  function generateRandom() {
    if (!state.apiKey) { requireKey(); return; }
    els.randomBtn.classList.add("loading");
    callApi(state.apiKey).then(function (item) {
      els.randomBtn.classList.remove("loading");
      addApiResult(item);
      showLine(item);
      if (!state.keyword.trim()) renderGrid();
    }).catch(function (err) {
      els.randomBtn.classList.remove("loading");
      toast("接口返回：" + err.message);
    });
  }

  function searchFromApi(keyword) {
    clearTimeout(state.searchTimer);
    state.searchTimer = setTimeout(function () {
      var seq = ++state.searchSeq;
      if (!state.apiKey) { requireKey(); return; }
      if (!keyword) {
        state.searching = false;
        state.apiResults = [];
        setMeta("输入关键词，或在下方查看接口实时返回的情话");
        setEmpty("在上方搜索框输入关键词，将直接从妖狐接口拉取并筛选情话。");
        renderGrid();
        return;
      }
      state.searching = true;
      state.apiResults = [];
      renderGrid();
      setMeta("正在直连妖狐接口检索「" + keyword + "」…");
      setEmpty("正在从接口拉取情话，请稍候…");

      var attempted = 0, fetched = 0, matches = 0, seen = {}, authError = null;
      var lower = keyword.toLowerCase();

      function handle(item) {
        fetched++;
        if (seen[item.text]) return;
        seen[item.text] = true;
        addApiResult(item);
        if (item.text.toLowerCase().indexOf(lower) !== -1) matches++;
      }

      function runBatch() {
        if (seq !== state.searchSeq) return;
        var jobs = [];
        for (var i = 0; i < CONCURRENCY && attempted < MAX_SEARCH_CALLS; i++) {
          attempted++;
          jobs.push(callApi(state.apiKey).then(handle).catch(function (err) {
            if (!authError && /密钥|KEY|403|授权|权限/i.test(err.message)) authError = err.message;
          }));
        }
        Promise.all(jobs).then(function () {
          if (seq !== state.searchSeq) return;
          if (authError) {
            state.searching = false;
            setMeta("接口认证失败：" + authError);
            setEmpty("接口返回：" + authError + "，请检查「密钥设置」中的 key。");
            renderGrid();
            return;
          }
          renderGrid();
          setMeta("接口直连：已拉取 " + fetched + " 条，命中「" + keyword + "」" + matches + " 条");
          var visible = state.apiResults.filter(function (x) { return x.text.toLowerCase().indexOf(lower) !== -1; });
          if (visible.length > 0) {
            els.emptyState.hidden = true;
            showLine(visible[0]);
            if (matches >= 8) { state.searching = false; return; }
          }
          if (attempted < MAX_SEARCH_CALLS) runBatch();
          else {
            state.searching = false;
            if (visible.length === 0) {
              setEmpty("接口已拉取 " + fetched + " 条，暂无包含「" + keyword + "」的情话，换个关键词再搜一次吧～");
            }
          }
        });
      }
      runBatch();
    }, 320);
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
  function setApiMessage(text, ok) {
    els.apiMsg.textContent = text;
    els.apiMsg.className = "api-msg " + (ok ? "ok" : "err");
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
    if (!key) { setApiMessage("请先粘贴你的妖狐接口密钥", false); return; }
    setApiMessage("正在直连接口测试…", true);
    callApi(key).then(function (item) {
      state.apiKey = key;
      writeLS(LS.key, key);
      updateApiStatus();
      addApiResult(item);
      showLine(item);
      setApiMessage("连接成功！随机与搜索均已直连妖狐接口。", true);
      toast("妖狐接口已直连成功");
      if (state.keyword.trim()) searchFromApi(state.keyword.trim());
      else { setMeta("接口已连通，输入关键词即可直连搜索"); renderGrid(); }
    }).catch(function (err) {
      setApiMessage("连接失败：" + err.message + "（请确认密钥与接口权限）", false);
    });
  });
  els.clearKeyBtn.addEventListener("click", function () {
    state.apiKey = "";
    state.apiResults = [];
    writeLS(LS.key, "");
    els.apiKeyInput.value = "";
    updateApiStatus();
    setApiMessage("已清除密钥。", true);
    setMeta("搜索直连妖狐接口，需要密钥才能返回结果");
    setEmpty("请填写妖狐 API key 后使用搜索与随机生成。");
    renderGrid();
    toast("已清除密钥");
  });
  els.searchInput.addEventListener("input", function () {
    state.keyword = els.searchInput.value;
    els.clearSearchBtn.hidden = !state.keyword;
    searchFromApi(state.keyword.trim());
  });
  els.clearSearchBtn.addEventListener("click", function () {
    els.searchInput.value = "";
    state.keyword = "";
    els.clearSearchBtn.hidden = true;
    searchFromApi("");
    els.searchInput.focus();
  });
  els.quickChips.addEventListener("click", function (e) {
    var btn = e.target.closest("button[data-keyword]");
    if (!btn) return;
    els.searchInput.value = btn.dataset.keyword;
    state.keyword = btn.dataset.keyword;
    els.clearSearchBtn.hidden = false;
    searchFromApi(state.keyword.trim());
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
    ok = window.PeachCharacter && window.PeachCharacter.init($("characterCanvas"), { onTap: generateRandom });
  } catch (e) { ok = false; }
  if (!ok) $("webglFallback").hidden = false;

  updateApiStatus();
  updateFavCount();
  els.emptyText = $("emptyText");
  if (state.apiKey) {
    callApi(state.apiKey).then(function (item) {
      addApiResult(item);
      showLine(item);
      setMeta("接口已连通，输入关键词即可直连搜索");
      renderGrid();
    }).catch(function (err) {
      setMeta("接口连接失败：" + err.message);
      setEmpty("接口返回：" + err.message + "，请检查「密钥设置」中的 key。");
      showLine({ text: "填好妖狐密钥，我就能把接口里的土味情话一句句念给你听啦～", tag: "sweet", source: "api" });
    });
  } else {
    setMeta("搜索直连妖狐接口，需要密钥才能返回结果");
    setEmpty("请在右上角「密钥设置」中填入 api.yaohud.cn 的 key，搜索与随机生成都会直连接口。");
    showLine({ text: "请在右上角「密钥设置」填入妖狐 API 密钥，桃桃就能直连接口给你念情话啦～", tag: "sweet", source: "api" });
    toggleSettings(true);
  }
})();
