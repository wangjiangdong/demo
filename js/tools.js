(function () {
  "use strict";

  var KEY = window.TAOTAO_API_KEY || "";
  var API = {
    twqh: "https://api.yaohud.cn/api/randtext/twqh",
    qrcode: "https://api.yaohud.cn/api/v2/phpqrcode/qrcode",
    love: "https://api.yaohud.cn/api/randtext/aiqingyl",
    fanyi: "https://api.yaohud.cn/api/v5/fanyi",
    quote: "https://api.yaohud.cn/api/randtext/get"
  };

  var QUOTE_CATEGORIES = {
    love: ["爱情", "恋人", "相爱", "恋爱", "心动", "相思", "思念", "余生", "牵手", "深情", "爱人", "白头", "真爱", "情话", "缘分", "表白", "倾心", "相守"],
    family: ["亲情", "家人", "父母", "父亲", "母亲", "爸爸", "妈妈", "家庭", "儿女", "团圆", "养育", "长辈", "家乡", "归家"],
    friend: ["友情", "朋友", "友谊", "知己", "知音", "同行", "并肩", "兄弟", "闺蜜", "相逢"],
    scene: ["风景", "自然", "微风", "风雨", "风", "雨", "雪", "月亮", "星星", "白云", "山", "海", "花", "树", "天空", "阳光", "森林", "湖", "河", "春天", "夏天", "秋天", "冬天", "黄昏", "日落", "清晨", "雾", "夜空", "星光"],
    life: ["人生", "生活", "岁月", "时光", "命运", "成长", "选择", "平凡", "活着", "世界", "意义", "经历", "自由", "过去", "未来"],
    inspire: ["努力", "坚持", "奋斗", "梦想", "勇气", "希望", "成功", "失败", "向前", "拼搏", "目标", "力量", "自信", "不放弃", "逆风"],
    homesick: ["故乡", "思乡", "游子", "漂泊", "远行", "故土", "乡愁", "团圆", "童年", "归乡"],
    campus: ["校园", "学校", "课堂", "同学", "老师", "书本", "少年", "青春", "考试", "教室", "大学", "毕业"]
  };

  var $ = function (id) { return document.getElementById(id); };
  var state = { twqh: "", love: "", quote: "", fanyiResult: "", qrUrl: "", searchSeq: 0, quoteSeq: 0, quoteCat: "all", quoteKeyword: "" };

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
      $("qrMeta").textContent = "已生成高清二维码（870×870），微信扫一扫或长按识别均可，点击可放大";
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
    var from = $("fanyiFrom").value;
    var to = $("fanyiTo").value;
    $("fanyiGo").disabled = true;
    $("fanyiMeta").textContent = "正在翻译…";
    fetchJson(API.fanyi, { text: text, from: from, to: to }).then(function (data) {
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

  // 名人名言（支持分类与自定义限定词，直连接口批量筛选）
  function quoteMatches(text, words) {
    for (var i = 0; i < words.length; i++) {
      if (text.indexOf(words[i]) !== -1) return true;
    }
    return false;
  }
  function loadQuote() {
    var seq = ++state.quoteSeq;
    var catWords = QUOTE_CATEGORIES[state.quoteCat] || [];
    var custom = state.quoteKeyword.trim().toLowerCase().split(/[\s,，、]+/).filter(Boolean);
    var box = $("quoteResults");
    $("quoteRandom").disabled = true;
    box.innerHTML = "";

    var needFilter = catWords.length > 0 || custom.length > 0;
    if (!needFilter) {
      fetchJson(API.quote).then(function (data) {
        if (seq !== state.quoteSeq) return;
        var text = textOf(data);
        if (!text) throw new Error("接口未返回内容");
        state.quote = text;
        $("quoteText").textContent = text;
        $("quoteMeta").textContent = "已更新一句名人名言";
      }).catch(function (err) {
        if (seq === state.quoteSeq) $("quoteMeta").textContent = err.message;
      }).then(function () {
        if (seq === state.quoteSeq) $("quoteRandom").disabled = false;
      });
      return;
    }

    var label = state.quoteKeyword.trim() || (document.querySelector('#quoteChips button.active') || {}).textContent || "限定词";
    $("quoteMeta").textContent = "正在按「" + label + "」从接口筛选…";
    var attempted = 0, fetched = 0, matched = [], seen = {}, failed = false;
    var MAX = custom.length ? 30 : 24;

    function handle(data) {
      var text = textOf(data);
      fetched++;
      if (!text || seen[text]) return;
      seen[text] = true;
      var hitCat = catWords.length === 0 || quoteMatches(text, catWords);
      var hitCustom = custom.length === 0 || quoteMatches(text.toLowerCase(), custom);
      if (hitCat && hitCustom) matched.push(text);
    }
    function runBatch() {
      if (seq !== state.quoteSeq) return;
      var jobs = [];
      for (var i = 0; i < 3 && attempted < MAX; i++) {
        attempted++;
        jobs.push(fetchJson(API.quote).then(handle).catch(function () { failed = true; }));
      }
      Promise.all(jobs).then(function () {
        if (seq !== state.quoteSeq) return;
        box.innerHTML = "";
        matched.slice(0, 6).forEach(function (text) {
          var div = document.createElement("div");
          div.className = "mini-result";
          div.textContent = text;
          div.addEventListener("click", function () {
            state.quote = text;
            $("quoteText").textContent = text;
          });
          box.appendChild(div);
        });
        if (matched.length) {
          state.quote = matched[0];
          $("quoteText").textContent = matched[0];
        }
        $("quoteMeta").textContent = failed && fetched === 0
          ? "请求太频繁，稍后再试"
          : "已拉取 " + fetched + " 条，命中「" + label + "」" + matched.length + " 条" +
            (matched.length === 0 ? "，可点「换一句」再筛一次" : "");
        if (matched.length < 3 && attempted < MAX) runBatch();
        else $("quoteRandom").disabled = false;
      });
    }
    runBatch();
  }

  // 事件绑定
  $("twqhRandom").addEventListener("click", loadTwqh);
  $("twqhCopy").addEventListener("click", function () { copyText(state.twqh); });
  $("twqhSearchBtn").addEventListener("click", function () { searchTwqh($("twqhSearch").value); });
  $("twqhSearch").addEventListener("input", function () { searchTwqh($("twqhSearch").value); });

  $("qrGenerate").addEventListener("click", makeQr);
  $("qrUseLine").addEventListener("click", function () {
    if (!state.twqh) { toast("请先生成一句土味情话"); return; }
    $("qrText").value = state.twqh;
    makeQr();
  });
  $("qrSite").addEventListener("click", function () {
    $("qrText").value = location.href;
    makeQr();
  });
  $("qrDownload").addEventListener("click", downloadQr);
  $("qrStage").addEventListener("click", function () {
    if (!state.qrUrl) return;
    $("qrModalImg").src = state.qrUrl;
    $("qrModal").hidden = false;
  });
  function closeQrModal() { $("qrModal").hidden = true; }
  $("qrModalClose").addEventListener("click", closeQrModal);
  $("qrModal").addEventListener("click", function (e) {
    if (e.target === $("qrModal")) closeQrModal();
  });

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
  $("quoteChips").addEventListener("click", function (e) {
    var btn = e.target.closest("button[data-cat]");
    if (!btn) return;
    state.quoteCat = btn.dataset.cat;
    Array.prototype.forEach.call($("quoteChips").children, function (b) {
      b.classList.toggle("active", b === btn);
    });
    loadQuote();
  });
  $("quoteFilterBtn").addEventListener("click", function () {
    state.quoteKeyword = $("quoteKeyword").value.trim();
    loadQuote();
  });
  $("quoteKeyword").addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      state.quoteKeyword = $("quoteKeyword").value.trim();
      loadQuote();
    }
  });

  loadTwqh();
  loadLove();
  loadQuote();
})();
