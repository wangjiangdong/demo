(function () {
  "use strict";

  var API_URL = "https://api.yaohud.cn/api/v6/tarot_cards/api";
  var KEY = window.TAOTAO_API_KEY || "";
  var ROMAN = ["0", "Ⅰ", "Ⅱ", "Ⅲ", "Ⅳ", "Ⅴ", "Ⅵ", "Ⅶ", "Ⅷ", "Ⅸ", "Ⅹ", "Ⅺ", "Ⅻ", "ⅩⅢ", "ⅩⅣ", "ⅩⅤ", "ⅩⅥ", "ⅩⅦ", "ⅩⅧ", "ⅩⅨ", "ⅩⅩ", "ⅩⅩⅠ"];
  var $ = function (id) { return document.getElementById(id); };

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function toast(msg) {
    var el = $("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove("show"); }, 2600);
  }
  function item(title, text, raw) {
    return '<div class="reading-item' + (raw ? " raw" : "") + '"><h3>' + esc(title) + "</h3><p>" + esc(text) + "</p></div>";
  }

  function setCardFace(nameCn, nameEn, positive, card) {
    $("cardNum").textContent = card ? ROMAN[card.num] : "✦";
    $("cardSymbol").textContent = card ? card.symbol : "☾";
    $("cardName").textContent = nameCn;
    $("cardEn").textContent = nameEn || "TAROT";
    var badge = $("cardOrientation");
    badge.textContent = positive ? "正位" : "逆位";
    badge.classList.toggle("reverse", !positive);
    $("bigCard").classList.remove("flip");
    void $("bigCard").offsetWidth;
    $("bigCard").classList.add("flip");
  }

  function renderReading(card, positive, apiData, sourceLabel) {
    $("readingTitle").textContent = sourceLabel || "精确解读";
    var badge = $("readingBadge");
    badge.textContent = positive ? "正位" : "逆位";
    badge.classList.toggle("reverse", !positive);

    var info = [];
    if (card) {
      info.push("第 " + card.num + " 号大阿卡纳");
      info.push("元素：" + card.element);
      info.push("星象：" + card.astro);
    }
    $("readingInfo").textContent = info.join(" · ") || "结合牌库信息与接口结果生成的解读";

    var html = "";
    if (card) {
      html += '<div class="keyword-row">' + card.keywords.map(function (k) { return "<span>" + esc(k) + "</span>"; }).join("") +
        '<span class="info">' + (positive ? "正位" : "逆位") + "</span></div>";
      html += item("牌面核心释义", positive ? card.upright : card.reversed);
      html += item("爱情与关系", positive ? card.loveUp : card.loveRe);
      html += item("事业与学业", positive ? card.careerUp : card.careerRe);
      html += item("给你的建议", positive ? card.adviceUp : card.adviceRe);
      var raw = apiData && (apiData.description || (positive ? apiData.positive : apiData.negative));
      if (raw) html += item("接口原始牌义（" + (positive ? "正位" : "逆位") + "）", raw, true);
    } else if (apiData) {
      var rawText = apiData.description || (positive ? apiData.positive : apiData.negative) || "暂无更多释义";
      html += item("接口牌义（" + (positive ? "正位" : "逆位") + "）", rawText, true);
      if (apiData.positive) html += item("正位参考", apiData.positive, true);
      if (apiData.negative) html += item("逆位参考", apiData.negative, true);
    }
    $("readingBody").innerHTML = html;
  }

  function drawCard() {
    $("drawBtn").disabled = true;
    $("drawMeta").textContent = "正在洗牌与抽牌…";
    fetch(API_URL + "?key=" + encodeURIComponent(KEY), { method: "GET", cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (json) {
        if (!json || Number(json.code) !== 200) {
          throw new Error(json && json.code === 429 ? "请求太频繁，稍后再试" : ((json && json.msg) || "接口暂不可用"));
        }
        var d = json.data;
        if (!d) throw new Error("未返回牌面");
        var positive = d.is_positive !== false;
        var cn = d.name_cn || (d.name || "").split("(")[0].trim() || "神秘之牌";
        var en = d.name_en || "";
        var card = window.findTarotCard(cn, en);
        setCardFace(card ? card.cn : cn, card ? card.en : en, positive, card);
        renderReading(card, positive, d, "精确解读 · " + (card ? card.cn : cn));
        $("drawMeta").textContent = "抽牌完成 · " + (card ? "第 " + card.num + " 号牌" : "接口牌面") + " · " + (positive ? "正位" : "逆位");
        highlightDeck(card);
      })
      .catch(function (err) {
        $("drawMeta").textContent = err.message;
        toast(err.message);
      })
      .then(function () {
        $("drawBtn").disabled = false;
      });
  }

  function highlightDeck(card) {
    Array.prototype.forEach.call($("deckGrid").children, function (el) {
      el.classList.toggle("active", !!(card && el.dataset.num === String(card.num)));
    });
  }

  function showStatic(card) {
    setCardFace(card.cn, card.en, true, card);
    renderReading(card, true, null, "牌库解读 · " + card.cn);
    $("drawMeta").textContent = "牌库静态信息 · 点击上方按钮可实时抽牌";
    highlightDeck(card);
  }

  function renderDeck() {
    var grid = $("deckGrid");
    grid.innerHTML = "";
    window.TAROT_DECK.forEach(function (card) {
      var el = document.createElement("div");
      el.className = "deck-card";
      el.dataset.num = String(card.num);
      el.innerHTML =
        '<div class="deck-num">' + ROMAN[card.num] + " · " + esc(card.element) + "</div>" +
        '<div class="deck-symbol">' + esc(card.symbol) + "</div>" +
        '<div class="deck-cn">' + esc(card.cn) + "</div>" +
        '<div class="deck-en">' + esc(card.en) + "</div>" +
        '<div class="deck-kw">' + esc(card.keywords.slice(0, 3).join(" · ")) + "</div>";
      el.addEventListener("click", function () { showStatic(card); });
      grid.appendChild(el);
    });
  }

  $("drawBtn").addEventListener("click", drawCard);
  renderDeck();
})();
