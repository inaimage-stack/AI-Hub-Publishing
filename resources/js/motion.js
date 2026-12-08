/* AI Hub 모션 — 외부 퍼블리싱(byBLACK 261203) 동작만 가져옴(디자인 제외) */
(function () {
  "use strict";
  var reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var root = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var onScroll = function (fn) {
    var tick = false;
    window.addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(function () { tick = false; fn(); }); } }, { passive: true });
  };

  /* 숫자 롤링: <strong data-roll="23,356"> */
  function buildRoll(el) {
    var target = el.getAttribute("data-roll");
    var html = '<span class="sr-only">' + target + '</span><span class="roll" aria-hidden="true">'; /* 역할 없는 strong엔 aria-label 불가 → 숨김 텍스트 */
    target.split("").forEach(function (ch) {
      if (/\d/.test(ch)) {
        var strip = "";
        for (var k = 0; k < 20; k++) strip += "<i>" + (k % 10) + "</i>";
        html += '<span class="d"><span data-d="' + ch + '">' + strip + "</span></span>";
      } else html += '<span class="sep">' + ch + "</span>";
    });
    el.innerHTML = html + "</span>";
    fitRoll(el);
  }
  /* 자릿수 폭을 실제 글자 폭에 맞춤 */
  function fitRoll(el) {
    var roll = $(".roll", el);
    function measure() {
      var fs = parseFloat(getComputedStyle(el).fontSize) || 16;
      $$(".d", roll).forEach(function (d) {
        var t = document.createElement("span");
        t.textContent = d.firstChild.getAttribute("data-d");
        t.style.cssText = "position:absolute;visibility:hidden;white-space:pre";
        el.appendChild(t);
        d.style.width = t.getBoundingClientRect().width / fs + "em";
        el.removeChild(t);
      });
      roll.classList.add("fit");
    }
    measure();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  }
  function playRoll(el) {
    $$(".d > span", el).forEach(function (s, i, all) {
      s.style.transitionDelay = (all.length - 1 - i) * 0.08 + "s";
      s.style.transform = "translateY(" + (-(10 + +s.getAttribute("data-d")) * 5) + "%)";
    });
  }
  if (!reduce) $$("[data-roll]").forEach(buildRoll);

  /* 스크롤 등장: .reveal / .reveal-stagger
     .reveal-group 안의 .reveal-title이 먼저, 나머지는 400ms(data-gap) 뒤 */
  function startDelay(el) {
    var g = el.parentElement && el.parentElement.classList.contains("reveal-stagger") ? el.parentElement : null;
    if (g) return (+el.style.getPropertyValue("--i") || 0) * (parseFloat(getComputedStyle(g).getPropertyValue("--step")) || 0) * 1000;
    return (parseFloat(getComputedStyle(el).transitionDelay) || 0) * 1000;
  }
  function onReveal(el) {
    el.classList.add("is-revealed");
    if (reduce) return;
    $$("[data-roll]", el).forEach(function (n) {
      var host = el.classList.contains("reveal-stagger") ? n.closest(".reveal-stagger > *") : el;
      setTimeout(function () { playRoll(n); }, startDelay(host) + 150);
    });
  }
  $$(".reveal-stagger").forEach(function (g) {
    Array.prototype.forEach.call(g.children, function (c, i) { c.style.setProperty("--i", i); });
  });
  var targets = $$(".reveal, .reveal-stagger");
  if (!("IntersectionObserver" in window) || reduce) targets.forEach(onReveal);
  else {
    var shownAt = new WeakMap();
    var trigger = function (el) {
      if (shownAt.has(el)) return;
      shownAt.set(el, Date.now()); io.unobserve(el);
      var grp = el.closest(".reveal-group"), ttl = grp && $(".reveal-title", grp);
      if (!ttl || ttl === el || el.contains(ttl)) return onReveal(el);
      trigger(ttl);
      var wait = shownAt.get(ttl) + (ttl.hasAttribute("data-gap") ? +ttl.getAttribute("data-gap") : 400) - Date.now();
      wait > 0 ? setTimeout(function () { onReveal(el); }, wait) : onReveal(el);
    };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) trigger(e.target); });
    }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
    targets.forEach(function (el) { io.observe(el); });
  }

  /* 목록 갱신 순차 등장: AIHubMotion.stagger(ul) */
  function stagger(list) {
    if (reduce) return;
    list.classList.remove("stagger-in"); void list.offsetWidth; list.classList.add("stagger-in");
    Array.prototype.forEach.call(list.children, function (c, i) { c.style.animationDelay = i * 0.09 + "s"; });
  }

  /* 아코디언: [data-motion-acc] 버튼 + aria-controls → .motion-acc */
  $$("[data-motion-acc]").forEach(function (btn) {
    var acc = document.getElementById(btn.getAttribute("aria-controls"));
    if (!acc) return;
    acc.addEventListener("transitionend", function (e) {
      if (e.target !== acc || e.propertyName !== "height") return;
      acc.classList.remove("is-moving");
      if (btn.getAttribute("aria-expanded") === "true") acc.style.height = "";
    });
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", open);
      acc.inert = !open;
      if (!reduce) acc.classList.add("is-moving");
      if (open) {
        acc.classList.remove("is-closed");
        acc.style.height = "0px"; void acc.offsetHeight;
        acc.style.height = acc.scrollHeight + "px";
        if (reduce) acc.style.height = "";
      } else {
        acc.style.height = acc.offsetHeight + "px"; void acc.offsetHeight;
        acc.style.height = "";
        acc.classList.add("is-closed");
      }
    });
  });

  /* 펼침 패널(검색 등): [data-motion-panel] 버튼 + aria-controls → .motion-panel */
  function panel(el, open, btn) {
    var t = reduce ? 0 : 520;
    clearTimeout(el._t);
    if (open) {
      el.hidden = false; void el.offsetHeight;
      el.style.height = el.firstElementChild.offsetHeight + 1 + "px";
      el.classList.add("is-open");
      el._t = setTimeout(function () { el.style.height = "auto"; }, t);
    } else {
      el.style.height = el.offsetHeight + "px"; void el.offsetHeight;
      el.classList.remove("is-open");
      el.style.height = "0px";
      el._t = setTimeout(function () { el.hidden = true; }, t);
    }
    if (btn) btn.setAttribute("aria-expanded", open);
  }
  $$("[data-motion-panel]").forEach(function (btn) {
    var el = document.getElementById(btn.getAttribute("aria-controls"));
    if (!el) return;
    $$(".motion-seq", el).forEach(function (s, i) { s.style.setProperty("--i", i); });
    btn.addEventListener("click", function () { panel(el, btn.getAttribute("aria-expanded") !== "true", btn); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") { panel(el, false, btn); btn.focus({ preventScroll: true }); }
    });
  });

  /* 시트(바텀시트·사이드 시트): AIHubMotion.sheet.open(id) / close(id)
     Esc 닫기, 포커스 가두기, 손잡이(.motion-handle) 끌어서 닫기 */
  var sheets = {};
  function initSheet(el) {
    var dim = document.getElementById(el.getAttribute("data-dim")), last = null, closeT = 0;
    function isOpen() { return el.classList.contains("is-on"); }
    function open() {
      clearTimeout(closeT); last = document.activeElement;
      if (dim) { dim.hidden = false; void dim.offsetHeight; dim.classList.add("is-on"); }
      el.style.transform = ""; el.classList.add("is-on");
      el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
      root.style.overflow = "hidden";
      var f = $("[data-sheet-close]", el); if (f) f.focus({ preventScroll: true });
    }
    function close() {
      if (!isOpen()) return;
      el.style.transform = ""; el.classList.remove("is-on");
      el.removeAttribute("role"); el.removeAttribute("aria-modal");
      root.style.overflow = "";
      if (dim) { dim.classList.remove("is-on"); closeT = setTimeout(function () { dim.hidden = true; }, reduce ? 0 : 400); }
      if (last) last.focus({ preventScroll: true });
    }
    $$("[data-sheet-close]", el).forEach(function (b) { b.addEventListener("click", close); });
    if (dim) dim.addEventListener("click", close);
    document.addEventListener("keydown", function (e) {
      if (!isOpen()) return;
      if (e.key === "Escape") { close(); return; }
      if (e.key !== "Tab") return;
      var f = $$("button, a[href], input, select, textarea, [tabindex='0']", el).filter(function (n) { return n.offsetParent !== null && !n.closest("[inert]"); });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
    /* 끌어서 닫기: 100px 이상 또는 빠르게 내림 */
    var sy = 0, dy = 0, t0 = 0, drag = false;
    $$(".motion-handle", el).forEach(function (h) {
      h.addEventListener("pointerdown", function (e) {
        if (e.target.closest("button") || !isOpen()) return;
        drag = true; sy = e.clientY; dy = 0; t0 = Date.now();
        el.style.transition = "none"; h.setPointerCapture(e.pointerId);
      });
      h.addEventListener("pointermove", function (e) {
        if (!drag) return;
        dy = Math.max(0, e.clientY - sy);
        el.style.transform = "translateY(" + dy + "px)";
      });
      function end() {
        if (!drag) return;
        drag = false; el.style.transition = "";
        if (dy > 100 || (dy > 30 && dy / (Date.now() - t0) > 0.5)) close(); else el.style.transform = "";
      }
      h.addEventListener("pointerup", end); h.addEventListener("pointercancel", end);
    });
    return { open: open, close: close, isOpen: isOpen };
  }
  $$(".motion-sheet[id]").forEach(function (el) { sheets[el.id] = initSheet(el); });
  $$("[data-sheet-open]").forEach(function (b) {
    b.addEventListener("click", function () { var s = sheets[b.getAttribute("data-sheet-open")]; if (s) s.open(); });
  });

  /* 고정 탭(PC): 본문 탭이 지나가면 상단 고정 탭 표시
     <div class="motion-fold" data-fold-after="#본문탭"> */
  $$(".motion-fold[data-fold-after]").forEach(function (bar) {
    var ref = $(bar.getAttribute("data-fold-after")), on = false;
    if (!ref) return;
    function check() {
      var next = ref.getBoundingClientRect().bottom <= bar.offsetHeight;
      if (next === on) return;
      on = next; bar.classList.toggle("is-on", on);
      bar.setAttribute("aria-hidden", String(!on)); bar.inert = !on;
    }
    onScroll(check); window.addEventListener("resize", check); check();
  });

  /* 붙는 탭(모바일): position: sticky 요소가 붙으면 .is-stuck */
  $$(".motion-sticky").forEach(function (el) {
    function check() { el.classList.toggle("is-stuck", el.getBoundingClientRect().top <= (parseFloat(getComputedStyle(el).top) || 0) + 0.5); }
    onScroll(check); check();
  });

  /* 앵커 칩: 클릭 시 부드럽게 이동, 스크롤 위치에 따라 활성 칩 갱신 */
  $$(".motion-anchor").forEach(function (nav) {
    var chips = $$("a[href^='#']", nav), secs = chips.map(function (a) { return $(a.getAttribute("href")); }), lock = -1;
    function setOn(i) {
      chips.forEach(function (a, k) { a.classList.toggle("is-active", k === i); if (k === i) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
      var c = chips[i];
      if (nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: c.offsetLeft - nav.clientWidth / 2 + c.offsetWidth / 2, behavior: reduce ? "auto" : "smooth" });
    }
    ["wheel", "touchmove", "keydown"].forEach(function (t) { window.addEventListener(t, function () { lock = -1; }, { passive: true }); });
    chips.forEach(function (a, i) {
      a.addEventListener("click", function (e) {
        if (!secs[i]) return;
        e.preventDefault(); lock = i; setOn(i);
        secs[i].scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
        history.replaceState(null, "", a.getAttribute("href"));
      });
    });
    onScroll(function () {
      if (lock > -1) return;
      var y = window.innerHeight / 3, cur = 0;
      secs.forEach(function (s, k) { if (s && s.getBoundingClientRect().top <= y) cur = k; });
      if (!chips[cur].classList.contains("is-active")) setOn(cur);
    });
  });

  /* 복사 버튼: 1.5초 완료 표시 + 스크린리더 안내(#copyMsg) */
  $$("[data-copy], [data-copy-from]").forEach(function (b) {
    b.addEventListener("click", function () {
      var src = b.getAttribute("data-copy-from"), t = src ? document.getElementById(src).textContent : b.getAttribute("data-copy");
      var done = function () {
        b.classList.add("is-done");
        var msg = $("#copyMsg"); if (msg) msg.textContent = "복사했습니다.";
        setTimeout(function () { b.classList.remove("is-done"); }, 1500);
      };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(done);
      else {
        var ta = document.createElement("textarea");
        ta.value = t; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;opacity:0";
        document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); } finally { document.body.removeChild(ta); }
        done();
      }
    });
  });

  /* 좌측 메뉴 순차 등장: .motion-lnb > .motion-lnb-in */
  $$(".motion-lnb").forEach(function (lnb) {
    $$(".motion-lnb-in", lnb).forEach(function (el, i) { el.style.setProperty("--i", i); });
    requestAnimationFrame(function () { lnb.classList.add("is-in"); });
  });

  /* 가로 스크롤 고정 트랙: .motion-pin > .motion-pin-sec > .motion-track */
  $$(".motion-pin").forEach(function (pin) {
    var sec = $(".motion-pin-sec", pin), track = $(".motion-track", pin);
    if (!sec || !track) return;
    var shift = 0, startY = 0, cur = 0, target = 0, raf = 0;
    function paint() { track.style.transform = "translate3d(" + (-cur).toFixed(2) + "px,0,0)"; }
    function tick() {
      cur += (target - cur) * 0.16;
      if (Math.abs(target - cur) < 0.3) cur = target;
      paint(); raf = cur !== target ? requestAnimationFrame(tick) : 0;
    }
    function update(now) {
      var p = shift ? Math.min(1, Math.max(0, (window.scrollY - startY) / shift)) : 0;
      target = p * shift;
      if (now || reduce) { cur = target; paint(); return; }
      if (!raf) raf = requestAnimationFrame(tick);
    }
    function measure() {
      shift = Math.max(0, track.scrollWidth - sec.clientWidth);
      pin.style.height = sec.offsetHeight + shift + "px";
      startY = pin.getBoundingClientRect().top + window.scrollY;
      update(true);
    }
    window.addEventListener("scroll", function () { update(false); }, { passive: true });
    window.addEventListener("resize", measure);
    window.addEventListener("load", measure);
    measure();
  });

  window.AIHubMotion = { reduce: reduce, stagger: stagger, panel: panel, sheets: sheets, playRoll: playRoll };
})();
