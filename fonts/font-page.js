// 글꼴 소개 페이지의 미리보기와 글자 목록. 글꼴마다 다른 것은 index.html에 있고, 이 파일은 모양만 다룹니다.
(function () {
  "use strict";

  function pressOnly(buttons, chosen) {
    buttons.forEach(function (b) { b.setAttribute("aria-pressed", b === chosen ? "true" : "false"); });
  }

  // 미리보기: 입력한 글을 굵기마다 같은 크기로 보여 줍니다.
  function setUpPreview() {
    var input = document.getElementById("preview-text");
    var size = document.getElementById("preview-size");
    var sizeOut = document.getElementById("preview-size-out");
    var specimen = document.getElementById("specimen");
    var theme = document.getElementById("preview-theme");
    if (!input || !size || !specimen) return;
    var texts = specimen.querySelectorAll(".text");
    var samples = Array.prototype.slice.call(document.querySelectorAll("[data-sample]"));

    function showText() {
      var value = input.value.trim() === "" ? input.placeholder : input.value;
      texts.forEach(function (t) { t.textContent = value; });
    }
    function showSize() {
      sizeOut.textContent = size.value + "px";
      texts.forEach(function (t) { t.style.fontSize = size.value + "px"; });
    }

    input.addEventListener("input", function () { pressOnly(samples, null); showText(); });
    size.addEventListener("input", showSize);
    samples.forEach(function (b) {
      b.addEventListener("click", function () {
        input.value = b.getAttribute("data-sample");
        pressOnly(samples, b);
        showText();
      });
    });
    if (theme) {
      theme.addEventListener("click", function () {
        var dark = specimen.classList.toggle("dark");
        theme.setAttribute("aria-pressed", dark ? "true" : "false");
      });
    }
    if (window.matchMedia("(max-width: 600px)").matches) size.value = Math.min(size.value, 40);
    showText();
    showSize();
  }

  // 글자 목록: 한글은 많아서 조금씩 나눠 그립니다.
  function setUpGlyphs() {
    var data = document.getElementById("glyph-sets");
    var grid = document.getElementById("glyph-grid");
    if (!data || !grid) return;
    var sets = JSON.parse(data.textContent);
    var more = document.getElementById("glyph-more");
    var count = document.getElementById("glyph-count");
    var big = document.getElementById("glyph-big");
    var code = document.getElementById("glyph-code");
    var small = document.querySelectorAll("#glyph-weights b");
    var tabs = Array.prototype.slice.call(document.querySelectorAll("[data-set]"));
    var weightButtons = Array.prototype.slice.call(document.querySelectorAll("[data-glyph-weight]"));
    var STEP = 588; // 한글 초성 하나만큼(21 × 28)
    var list = [];
    var shown = 0;
    var picked = null;

    function charsOf(name) {
      var value = sets[name];
      if (Array.isArray(value)) {
        var out = [];
        for (var c = value[0]; c <= value[1]; c++) out.push(String.fromCodePoint(c));
        return out;
      }
      return Array.from(value);
    }
    function pick(button) {
      if (picked) picked.setAttribute("aria-pressed", "false");
      picked = button;
      button.setAttribute("aria-pressed", "true");
      var ch = button.textContent;
      big.textContent = ch;
      small.forEach(function (b) { b.textContent = ch; });
      code.textContent = "U+" + ch.codePointAt(0).toString(16).toUpperCase().padStart(4, "0");
    }
    function addMore() {
      var end = Math.min(shown + STEP, list.length);
      var part = document.createDocumentFragment();
      for (var i = shown; i < end; i++) {
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = list[i];
        b.setAttribute("aria-pressed", "false");
        b.title = "U+" + list[i].codePointAt(0).toString(16).toUpperCase();
        part.appendChild(b);
      }
      grid.appendChild(part);
      shown = end;
      more.hidden = shown >= list.length;
      var total = list.length.toLocaleString("ko-KR");
      count.textContent = shown >= list.length
        ? total + "자를 모두 보고 있습니다."
        : total + "자 중 " + shown.toLocaleString("ko-KR") + "자를 보고 있습니다.";
    }
    function showSet(name) {
      list = charsOf(name);
      shown = 0;
      grid.textContent = "";
      addMore();
      pick(grid.firstChild);
    }

    grid.addEventListener("click", function (e) {
      if (e.target.tagName === "BUTTON") pick(e.target);
    });
    more.addEventListener("click", addMore);
    tabs.forEach(function (t) {
      t.addEventListener("click", function () { pressOnly(tabs, t); showSet(t.getAttribute("data-set")); });
    });
    weightButtons.forEach(function (w) {
      w.addEventListener("click", function () {
        pressOnly(weightButtons, w);
        var weight = w.getAttribute("data-glyph-weight");
        grid.style.fontWeight = weight;
        big.style.fontWeight = weight;
      });
    });
    showSet(tabs[0].getAttribute("data-set"));
  }

  setUpPreview();
  setUpGlyphs();
})();
