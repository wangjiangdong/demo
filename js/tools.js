(function () {
  "use strict";

  var KEY = window.TAOTAO_API_KEY || "";
  var API = {
    twqh: "https://api.yaohud.cn/api/randtext/twqh",
    tarot: "https://api.yaohud.cn/api/v6/tarot_cards/api",
    qrcode: "https://api.yaohud.cn/api/v2/phpqrcode/qrcode",
    love: "https://api.yaohud.cn/api/randtext/aiqingyl",
    fanyi: "https://api.yaohud.cn/api/v5/fanyi",
    quote: "https://api.yaohud.cn/api/randtext/get"
  };

  var $ = function (id) { return document.getElementById(id); };
  var state = { twqh: "", love: "", quote: "", fanyiResult: "", qrUrl: "", searchSeq: 0 };

  function apiUrl(base, params) {
    var url = base + "?key=" + encodeURIComponent(KEY);
    if (params) {
      Object.keys(params).forEach(function (k) {
        url += "&" + encodeURIComponent(k) + "=" + encodeURIComponent(params[k]);
      });
    }
    return url;
  }

  function fetchJson(base, params) {
    return fetch(apiUrl(base, params), { method: "GET", cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (json) {
        if (!json) throw new Error("接口暂不可用");
        if (json.code !== undefined && Number(json.code) !== 200) {
          throw new Error(json.code === 429 ? "请求太频繁，稍后再试" : (json.msg || "接口暂不可用"));
        }
        return json.data;
      });
  }

  function textOf(data) {
    if (typeof data === "string") return data.trim();
    if (data && typeof data === "object") {
      var v = data.text || data.content || data.twqh || data.qinghua || data.msg || data.data;
      if (typeof v === "string") return v.trim();
    }
    return "";
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function highlight(text, kw) {
    var safe = escapeHtml(text);
    if (!kw) return safe;
    var escaped = escapeHtml(kw).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return safe.replace(new RegExp(escaped, "gi"), function (m) { return "<mark>" + m + "</mark>"; });
  }

  function toast(msg) {
    var el = $("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove("show"); }, 2600);
  }
  function copyText(text) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast("已复制～"); })
        .catch(function () { fallbackCopy(text); });
    } else fallbackCopy(text);
  }
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); toast("已复制～"); }
    catch (e) { toast("复制失败，请手动选中"); }
    document.body.removeChild(ta);
  }

  // 土味情话
  function loadTwqh() {
    $("twqhRandom").disabled = true;
    fetchJson(API.twqh).then(function (data) {
      var text = textOf(data);
      if (!text) throw new Error("接口未返回内容");
      state.twqh = text;
      $("twqhText").textContent = text;
      $("twqhMeta").textContent = "已更新一句土味情话";
    }).catch(function (err) {
      $("twqhMeta").textContent = err.message;
    }).then(function () {
      $("twqhRandom").disabled = false;
    });
  }
  function searchTwqh(keyword) {
    var seq = ++state.searchSeq;
    var kw = keyword.trim();
    var box = $("twqhResults");
    if (!kw) { box.innerHTML = ""; $("twqhMeta").textContent = ""; return; }
    $("twqhMeta").textContent = "正在检索「" + kw + "」…";
    var attempted = 0, fetched = 0, seen = {}, matches = [], failed = false;

    function handle(data) {
      var text = textOf(data);
      fetched++;
      if (!text || seen[text]) return;
      seen[text] = true;
      if (text.toLowerCase().indexOf(kw.toLowerCase()) !== -1) matches.push(text);
    }
    function runBatch() {
      if (seq !== state.searchSeq) return;
      var jobs = [];
      for (var i = 0; i < 3 && attempted < 9; i++) {
        attempted++;
        jobs.push(fetchJson(API.twqh).then(handle).catch(function () { failed = true; }));
      }
      Promise.all(jobs).then(function () {
        if (seq !== state.searchSeq) return;
        box.innerHTML = "";
        matches.slice(0, 6).forEach(function (text) {
          var div = document.createElement("div");
          div.className = "mini-result";
          div.innerHTML = highlight(text, kw);
          div.addEventListener("click", function () {
            state.twqh = text;
            $("twqhText").textContent = text;
          });
          box.appendChild(div);
        });
        $("twqhMeta").textContent = failed && fetched === 0
          ? "请求太频繁，稍后再试"
          : "已拉取 " + fetched + " 条，命中 " + matches.length + " 条";
        if (matches.length && box.children.length === 0) {
          state.twqh = matches[0];
          $("twqhText").textContent = matches[0];
        }
        if (attempted < 9 && matches.length < 3) runBatch();
      });
    }
    runBatch();
  }

  // 塔罗牌
  function drawTarot() {
    $("tarotDraw").disabled = true;
    $("tarotMeta").textContent = "正在洗牌…";
    fetchJson(API.tarot).then(function (d) {
      if (!d) throw new Error("未返回牌面");
      $("tarotName").textContent = d.name_cn || d.name || "神秘之牌";
      $("tarotEn").textContent = d.name_en || "TAROT";
      var positive = d.is_positive !== false;
      var badge = $("tarotOrientation");
      badge.textContent = positive ? "正位" : "逆位";
      badge.classList.toggle("reverse", !positive);
      $("tarotMeaning").textContent = (d.description || (positive ? d.positive : d.negative) || "静待缘分开示").trim();
      var img = $("tarotImg");
      if (d.image_url) { img.src = d.image_url; img.hidden = false; }
      else img.hidden = true;
      $("tarotCard").classList.remove("flip");
      void $("tarotCard").offsetWidth;
      $("tarotCard").classList.add("flip");
      $("tarotMeta").textContent = "抽牌完成 · " + (positive ? "正位" : "逆位");
    }).catch(function (err) {
      $("tarotMeta").textContent = err.message;
    }).then(function () {
      $("tarotDraw").disabled = false;
    });
  }

  // 二维码生成
  function makeQr() {
    var text = $("qrText").value.trim();
    if (!text) { toast("先输入要生成二维码的内容"); $("qrText").focus(); return; }
    var url = apiUrl(API.qrcode, { msg: text });
    state.qrUrl = url;
    $("qrMeta").textContent = "正在生成…";
    $("qrImg").onload = function () {
      $("qrImg").hidden = false;
      $("qrPlaceholder").hidden = true;
      $("qrMeta").textContent = "二维码已生成，可点击下载";
    };
    $("qrImg").onerror = function () {
      $("qrImg").hidden = true;
      $("qrPlaceholder").hidden = false;
      $("qrMeta").textContent = "生成失败，请稍后再试";
    };
    $("qrImg").src = url;
  }
  function downloadQr() {
    if (!state.qrUrl) { toast("请先生成二维码"); return; }
    fetch(state.qrUrl).then(function (r) {
      if (!r.ok) throw new Error("下载失败");
      return r.blob();
    }).then(function (blob) {
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "桃桃二维码.png";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000);
    }).catch(function () { toast("下载失败，请右键图片另存为"); });
  }

  // 爱情语录
  function loadLove() {
    $("loveRandom").disabled = true;
    fetchJson(API.love).then(function (data) {
      var text = textOf(data);
      if (!text) throw new Error("接口未返回内容");
      state.love = text;
      $("loveText").textContent = text;
      $("loveMeta").textContent = "已更新一句爱情语录";
    }).catch(function (err) {
      $("loveMeta").textContent = err.message;
    }).then(function () {
      $("loveRandom").disabled = false;
    });
  }

  // 翻译
  function translate() {
    var text = $("fanyiText").value.trim();
    if (!text) { toast("先输入要翻译的内容"); $("fanyiText").focus(); return; }
    var pair = $("fanyiDirection").value.split(",");
    $("fanyiGo").disabled = true;
    $("fanyiMeta").textContent = "正在翻译…";
    fetchJson(API.fanyi, { text: text, from: pair[0], to: pair[1] }).then(function (data) {
      var inner = data && data.data ? data.data : data;
      var result = inner && (inner.jieguo || inner.result || inner.translated || inner.text);
      if (typeof result !== "string") throw new Error("接口未返回译文");
      var original = inner.yuanwen || text;
      $("fanyiSrc").textContent = "原文：" + original;
      $("fanyiDst").textContent = result;
      state.fanyiResult = result;
      $("fanyiMeta").textContent = "翻译完成";
    }).catch(function (err) {
      $("fanyiMeta").textContent = err.message;
    }).then(function () {
      $("fanyiGo").disabled = false;
    });
  }

  // 名人名言
  function loadQuote() {
    $("quoteRandom").disabled = true;
    fetchJson(API.quote).then(function (data) {
      var text = textOf(data);
      if (!text) throw new Error("接口未返回内容");
      state.quote = text;
      $("quoteText").textContent = text;
      $("quoteMeta").textContent = "已更新一句名人名言";
    }).catch(function (err) {
      $("quoteMeta").textContent = err.message;
    }).then(function () {
      $("quoteRandom").disabled = false;
    });
  }

  // 事件绑定
  $("twqhRandom").addEventListener("click", loadTwqh);
  $("twqhCopy").addEventListener("click", function () { copyText(state.twqh); });
  $("twqhSearchBtn").addEventListener("click", function () { searchTwqh($("twqhSearch").value); });
  $("twqhSearch").addEventListener("input", function () { searchTwqh($("twqhSearch").value); });

  $("tarotDraw").addEventListener("click", drawTarot);

  $("qrGenerate").addEventListener("click", makeQr);
  $("qrUseLine").addEventListener("click", function () {
    if (!state.twqh) { toast("请先生成一句土味情话"); return; }
    $("qrText").value = state.twqh;
    makeQr();
  });
  $("qrDownload").addEventListener("click", downloadQr);

  $("loveRandom").addEventListener("click", loadLove);
  $("loveCopy").addEventListener("click", function () { copyText(state.love); });

  $("fanyiGo").addEventListener("click", translate);
  $("fanyiUseLine").addEventListener("click", function () {
    if (!state.twqh) { toast("请先生成一句土味情话"); return; }
    $("fanyiText").value = state.twqh;
    translate();
  });
  $("fanyiCopy").addEventListener("click", function () { copyText(state.fanyiResult); });

  $("quoteRandom").addEventListener("click", loadQuote);
  $("quoteCopy").addEventListener("click", function () { copyText(state.quote); });

  loadTwqh();
  loadLove();
  loadQuote();
})();
