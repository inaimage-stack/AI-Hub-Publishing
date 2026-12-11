/* AI Hub 공통 동작 (KRDS ui-script.js에 없는 것만) */
(function () {
  'use strict';

  // 관련 누리집 펼침
  function relatedSite() {
    document.querySelectorAll('[data-related-toggle]').forEach(function (btn) {
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      if (!panel) return;
      btn.addEventListener('click', function () {
        var open = btn.getAttribute('aria-expanded') !== 'true';
        btn.setAttribute('aria-expanded', String(open));
        btn.setAttribute('title', open ? '관련 누리집 닫기' : '관련 누리집 열기');
        panel.hidden = !open;
        if (open) panel.querySelector('a')?.focus({ preventScroll: true });
      });
    });
  }

  // 탑버튼 — 1.5화면 이상 스크롤하면 표시 (KRDS page-top-button)
  function pageTop() {
    var btn = document.querySelector('.page-top-button');
    if (!btn) return;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var toggle = function () { btn.classList.toggle('active', window.scrollY > window.innerHeight * 1.5); };
    window.addEventListener('scroll', toggle, { passive: true });
    window.addEventListener('resize', toggle);
    toggle();
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduce.matches ? 'auto' : 'smooth' });
      document.querySelector('.breadcrumb .home a')?.focus({ preventScroll: true });
    });
  }

  // 텍스트 뒤에 아이콘이 오는 버튼에 .icon-end 부여 (간격 CSS용, 텍스트 노드는 CSS로 구분 불가)
  function btnIconEnd() {
    document.querySelectorAll('.krds-btn:not(.icon)').forEach(function (b) {
      var i = b.querySelector(':scope > .svg-icon');
      if (!i) return;
      for (var n = i.previousSibling; n; n = n.previousSibling) {
        if ((n.nodeType === 3 && n.textContent.trim()) || n.nodeType === 1) { b.classList.add('icon-end'); return; }
      }
    });
  }

  // 비밀번호 보기·가리기
  function passwordToggle() {
    document.querySelectorAll('[data-pw-toggle]').forEach(function (btn) {
      var input = btn.closest('.form-conts').querySelector('input');
      var label = btn.querySelector('.sr-only');
      var icon = btn.querySelector('.svg-icon');
      btn.addEventListener('click', function () {
        var show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        label.textContent = show ? '입력한 비밀번호 가리기' : '입력한 비밀번호 보기';
        icon.classList.toggle('ico-pw-visible', !show);
        icon.classList.toggle('ico-pw-visible-on', show);
      });
    });
  }

  // 입력값이 있어야 버튼 활성 (data-enable-target=버튼 id)
  function enableOnInput() {
    document.querySelectorAll('[data-enable-target]').forEach(function (input) {
      var btn = document.getElementById(input.dataset.enableTarget);
      if (!btn) return;
      var sync = function () { btn.disabled = !input.value.trim(); };
      input.addEventListener('input', sync);
      sync();
    });
  }

  // 전체 동의: data-check-all="그룹" ↔ data-check-group="그룹" 양방향 동기화
  function checkAll() {
    document.querySelectorAll('[data-check-all]').forEach(function (all) {
      var name = all.dataset.checkAll;
      var items = document.querySelectorAll('[data-check-group="' + name + '"]');
      all.addEventListener('change', function () {
        items.forEach(function (i) {
          if (i.type === 'radio') { setAgree(i.name, all.checked ? 'Y' : 'N'); } // 동의함/동의안함 라디오
          else i.checked = all.checked;
        });
        syncNext();
      });
      items.forEach(function (i) {
        // 라디오는 '동의안함'을 골라도 전체 동의가 풀리도록 같은 이름의 라디오 모두에 연결
        var targets = i.type === 'radio' ? document.getElementsByName(i.name) : [i];
        Array.prototype.forEach.call(targets, function (t) {
          t.addEventListener('change', function () {
            var on = Array.prototype.filter.call(items, function (x) { return x.checked; }).length;
            // 필수 전체 동의는 모두 체크일 때만, 그 외(수신 채널)는 하나라도 체크면 상위 체크
            all.checked = name === 'required-only' ? on === items.length : on > 0;
            syncNext();
          });
        });
      });
    });
  }

  // 약관 동의함/동의안함 라디오: 목록과 전체 보기 모달(data-agree-sync)의 선택을 맞춤
  function setAgree(name, val) {
    document.querySelectorAll('input[type=radio][name="' + name + '"], input[type=radio][data-agree-sync="' + name + '"]').forEach(function (r) {
      r.checked = r.value === val;
    });
  }
  function agreeRadio() {
    document.querySelectorAll('input[type=radio][data-agree-sync]').forEach(function (m) {
      m.addEventListener('change', function () {
        setAgree(m.dataset.agreeSync, m.value);
        var page = document.querySelector('input[type=radio][name="' + m.dataset.agreeSync + '"]');
        if (page) page.dispatchEvent(new Event('change', { bubbles: true }));
      });
    });
    document.querySelectorAll('.term-agree input[type=radio]').forEach(function (p) {
      p.addEventListener('change', function () { setAgree(p.name, p.value); });
    });
  }

  // 패키지 파일 목록: 맨 아래 [파일 목록 접기]를 누르면 목록이 줄어 버튼이 화면 밖으로 밀리므로 바 위치로 되돌림
  function pkFilesCollapse() {
    document.querySelectorAll('.pk-files > .btn-conts-expand').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setTimeout(function () {
          if (btn.getAttribute('aria-expanded') === 'true') return; // 펼친 경우는 그대로
          var r = btn.getBoundingClientRect();
          if (r.top < 0 || r.bottom > window.innerHeight) btn.scrollIntoView({ block: 'center' });
        }, 600);
      });
    });
  }

  // 필수 체크·필수 select가 모두 채워져야 [다음] 활성 (form 속성으로 연결된 버튼 포함)
  function syncNext() {
    document.querySelectorAll('[data-required-next]').forEach(function (btn) {
      var form = btn.form || btn.closest('form');
      if (!form) return;
      var req = form.querySelectorAll('input[type=checkbox][required], select[required]');
      var noAgree = form.querySelector('input[type=radio][data-agree-yes]:not(:checked)'); // 필수 약관은 '동의함'만 통과
      btn.disabled = !!noAgree || Array.prototype.some.call(req, function (c) { return c.type === 'checkbox' ? !c.checked : !c.value; });
    });
  }
  // form 밖 [다음](form 속성) 버튼: 입력이 바뀔 때마다 다시 판단
  function requiredNext() {
    document.addEventListener('change', function (e) {
      var f = e.target.form;
      if (f && f.id && document.querySelector('[data-required-next][form="' + f.id + '"]')) syncNext();
    });
  }

  // 케이스 확인용: data-auto-open 모달을 로드 시 열기
  // 관심 버튼: 문구·하트 전환 후 완료 알림 모달
  function likeToggle() {
    var modal = document.getElementById('modal-like');
    document.querySelectorAll('[data-like-on]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var on = !btn.classList.contains('is-on');
        btn.classList.toggle('is-on', on);
        btn.querySelector('.txt').textContent = on ? btn.dataset.likeOn : btn.dataset.likeOff;
        var sr = btn.querySelector('.sr-only');
        if (sr) sr.textContent = on ? sr.textContent.replace(' 등록:', ':') : sr.textContent.replace(/^:/, ' 등록:');
        if (!modal || typeof krds_modal === 'undefined') return;
        modal.querySelector('#modal-like-msg').textContent = on ? '관심데이터 등록이 완료되었습니다.' : '관심데이터 해제가 완료되었습니다.';
        btn.setAttribute('data-modal-id', 'modal-like');
        btn.classList.add('modal-opened');
        krds_modal.openModal('modal-like');
      });
    });
  }

  // 데이터셋 상세 관심 버튼: 눌림·관심 수·버튼 유형 전환 + 토스트 (data-like-toast=토스트 id)
  function detailLike() {
    document.querySelectorAll('[data-like-toast]').forEach(function (btn) {
      var toast = document.getElementById(btn.dataset.likeToast), num = btn.querySelector('.num');
      btn.addEventListener('click', function () {
        var on = btn.getAttribute('aria-pressed') !== 'true';
        btn.setAttribute('aria-pressed', String(on));
        btn.classList.toggle('secondary', on);
        btn.classList.toggle('tertiary', !on);
        num.textContent = (parseInt(num.textContent.replace(/,/g, ''), 10) + (on ? 1 : -1)).toLocaleString('ko-KR');
        if (!toast) return;
        toast.querySelector('.msg').textContent = on ? '관심 데이터에 추가했습니다.' : '관심 데이터에서 삭제했습니다.';
        toast.querySelector('.link').hidden = !on;
        toast.hidden = false;
      });
    });
  }

  function autoOpenModal() {
    var m = document.querySelector('.krds-modal[data-auto-open]');
    if (!m || typeof krds_modal === 'undefined') return;
    // 여는 버튼이 없으면 키트가 닫기 이벤트를 안 붙이므로 직접 연결
    if (!document.querySelector('.open-modal')) {
      krds_modal.modalOpenTriggers = [];
      krds_modal.modalCloseTriggers = document.querySelectorAll('.close-modal');
      krds_modal.setupTriggers();
    }
    krds_modal.openModal(m.id);
  }

  // 선택값이 목록에 있으면 대상 영역 표시 (data-show-target · data-show-values). 셀렉트 또는 라디오 그룹(role=radiogroup)
  function showOnSelect() {
    document.querySelectorAll('select[data-show-target], [role=radiogroup][data-show-target]').forEach(function (sel) {
      var target = document.getElementById(sel.dataset.showTarget);
      var values = sel.dataset.showValues.split(',');
      if (!target) return;
      var sync = function () {
        var picked = sel.tagName === 'SELECT' ? sel.value : (sel.querySelector('input:checked') || {}).value;
        var on = values.indexOf(picked) > -1;
        target.hidden = !on;
        target.querySelectorAll('input, select, textarea').forEach(function (el) { el.disabled = !on; });
      };
      sel.addEventListener('change', sync);
      sync();
    });
  }

  // 체크하면 대상 입력칸 활성 (data-enable-check=입력칸 id)
  function enableOnCheck() {
    document.querySelectorAll('[data-enable-check]').forEach(function (chk) {
      var input = document.getElementById(chk.dataset.enableCheck);
      if (!input) return;
      var sync = function () { input.disabled = !chk.checked; };
      chk.addEventListener('change', function () { sync(); if (chk.checked) input.focus(); });
      sync();
    });
  }

  // 인증 시간 연장 (data-timer-extend=타이머 id)
  // 웹접근성(KWCAG 2.2.1 시간 조절): 제한 시간을 사용자가 연장할 수 있게 하고, 연장 결과를 화면낭독기에 알림
  function timerExtend() {
    document.querySelectorAll('[data-timer-extend]').forEach(function (btn) {
      var timer = document.getElementById(btn.dataset.timerExtend);
      var status = document.getElementById(btn.dataset.timerExtend + '-status');
      if (!timer) return;
      btn.addEventListener('click', function () {
        timer.lastChild.textContent = '05:00';
        if (status) status.textContent = '남은 시간을 5분으로 연장했습니다.';
      });
    });
  }

  // 통합검색 레이어: 최근 검색어 삭제 · 모바일 placeholder
  function searchLayer() {
    var box = document.querySelector('[data-recent]');
    var input = document.getElementById('sch-layer-input');
    if (input && input.dataset.phMobile) {
      var mq = window.matchMedia('(max-width: 767px)'), ph = input.placeholder;
      var setPh = function () { input.placeholder = mq.matches ? input.dataset.phMobile : ph; };
      mq.addEventListener('change', setPh);
      setPh();
    }
    // ESC 닫기: 키트는 keydown을 once로 걸어 다른 키 입력 뒤엔 ESC가 안 먹음 → 열려 있는 동안 항상 닫히게
    var layer = document.getElementById('sch-layer');
    if (layer) document.addEventListener('keydown', function (e) {
      if ((e.key === 'Escape' || e.key === 'Esc') && layer.classList.contains('shown')) layer.querySelector('.sch-close').click();
    });
    if (!box) return;
    var list = box.querySelector('.sch-recent'), empty = box.querySelector('.sch-empty'), clear = box.querySelector('[data-recent-clear]');
    // 비면 안내 문구 표시, 포커스는 검색창으로 (삭제된 버튼에 포커스가 남지 않게)
    var checkEmpty = function () {
      if (list.children.length) return false;
      list.hidden = true; empty.hidden = false; clear.hidden = true;
      input && input.focus();
      return true;
    };
    list.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-recent-del]');
      if (!btn) return;
      e.stopPropagation(); // 지운 항목이 DOM에서 빠져 키트가 바깥 클릭으로 오인 → 포커스가 검색창으로 튀는 것 방지
      var li = btn.closest('li'), next = li.nextElementSibling || li.previousElementSibling;
      li.remove();
      if (!checkEmpty() && next) next.querySelector('[data-recent-del]').focus();
    });
    clear.addEventListener('click', function () { list.innerHTML = ''; checkEmpty(); });
  }

  // 메인 캐러셀: 가로 스크롤 트랙 + ‹ 점 › (점 = 화면 너비만큼 묶음)
  function carousels() {
    document.querySelectorAll('[data-carousel]').forEach(function (box) {
      var track = box.querySelector('.carousel-track'), pager = box.querySelector('.main-pager');
      if (!track || !pager) return;
      var prev = pager.querySelector('[data-pager-prev]'), next = pager.querySelector('[data-pager-next]');
      var dots = [].slice.call(pager.querySelectorAll('[data-pager-dot]'));
      // 트랙 좌우 여백(화면 끝까지 넓힌 트랙)은 빼고 보이는 본문 폭만큼 이동
      var padL = function () { return parseFloat(getComputedStyle(track).paddingLeft) || 0; };
      var step = function () { return track.clientWidth - padL() - (parseFloat(getComputedStyle(track).paddingRight) || 0); };
      // 멈춤 위치 = 왼쪽 여백 끝 (scroll-padding의 %는 기준이 달라 JS로 맞춤)
      var snapPad = function () { track.style.scrollPaddingLeft = padL() + 'px'; track.classList.add('is-ready'); };
      snapPad();
      if ('ResizeObserver' in window) new ResizeObserver(snapPad).observe(track); else window.addEventListener('resize', snapPad);
      var max = function () { return track.scrollWidth - track.clientWidth; };
      var go = function (i) { track.scrollTo({ left: Math.min(i * step(), max()) }); };
      var sync = function () {
        var x = track.scrollLeft, m = max();
        var i = m <= 1 ? 0 : (x >= m - 2 ? dots.length - 1 : Math.round(x / step()));
        dots.forEach(function (d, k) { d.classList.toggle('active', k === i); if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
        prev.disabled = x <= 2;
        next.disabled = x >= m - 2;
      };
      var later = function () { setTimeout(sync, 400); }; // scroll 이벤트가 늦거나 없는 환경 대비
      var cur = function () { return Math.round(track.scrollLeft / step()); };
      // 페이지 전환 시 목록 순차 등장(data-stagger)
      var play = function (i) {
        var p = track.children[Math.max(0, Math.min(i, track.children.length - 1))];
        if (box.hasAttribute('data-stagger') && p && window.AIHubMotion) window.AIHubMotion.stagger(p);
      };
      prev.addEventListener('click', function () { play(cur() - 1); track.scrollBy({ left: -step() }); later(); });
      next.addEventListener('click', function () { play(cur() + 1); track.scrollBy({ left: step() }); later(); });
      dots.forEach(function (d, k) { d.addEventListener('click', function () { play(k); go(k); later(); }); });
      box._play = play;
      if (box.hasAttribute('data-drag')) dragSwipe(track, later);
      var t; track.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(sync, 60); });
      window.addEventListener('resize', sync);
      box._sync = sync;
      sync();
    });
    // 탭 안의 캐러셀: 패널이 보일 때 다시 계산 + 목록 순차 등장
    document.addEventListener('click', function (e) {
      var tab = e.target.closest('.btn-tab');
      if (!tab) return;
      setTimeout(function () {
        document.querySelectorAll('[data-carousel]').forEach(function (b) { b._sync && b._sync(); });
        var area = tab.closest('.krds-tab-area'), panel = area && area.querySelector('.tab-conts.active');
        if (!panel || !window.AIHubMotion) return;
        var c = panel.querySelector('[data-carousel][data-stagger]');
        if (c) { c.querySelector('.carousel-track').scrollTo({ left: 0, behavior: 'auto' }); c._play(0); }
        else panel.querySelectorAll('.news-list').forEach(window.AIHubMotion.stagger);
      });
    });
    // 분야 칩 선택: 첫 묶음으로 돌아가 목록 갱신
    document.addEventListener('change', function (e) {
      if (e.target.name !== 'new-field') return;
      var c = document.querySelector('[data-carousel="new"]');
      if (!c) return;
      c.querySelector('.carousel-track').scrollTo({ left: 0, behavior: 'auto' });
      c._play(0); c._sync();
    });
  }

  // 마우스 끌어서 넘기기(터치는 기본 스크롤): 놓으면 끌어간 방향의 카드에 맞춤
  function dragSwipe(track, done) {
    var sx = 0, sl = 0, moved = 0, down = false;
    track.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = 0; sx = e.clientX; sl = track.scrollLeft;
    });
    track.addEventListener('pointermove', function (e) {
      if (!down) return;
      moved = e.clientX - sx;
      if (Math.abs(moved) < 5) return;
      if (!track.classList.contains('is-drag')) { track.classList.add('is-drag'); track.setPointerCapture(e.pointerId); }
      track.scrollLeft = sl - moved;
    });
    function end() {
      if (!down) return;
      down = false;
      if (!track.classList.contains('is-drag')) return;
      track.classList.remove('is-drag');
      var base = track.firstElementChild.offsetLeft, x = track.scrollLeft;
      var pos = [].map.call(track.children, function (c) { return c.offsetLeft - base; });
      var to = moved < 0 ? (pos.filter(function (p) { return p > sl + 2; })[0]) : pos.filter(function (p) { return p < sl - 2; }).pop();
      if (to === undefined || Math.abs(moved) < 40) to = pos.reduce(function (a, p) { return Math.abs(p - x) < Math.abs(a - x) ? p : a; }, 0);
      track.scrollTo({ left: Math.min(to, track.scrollWidth - track.clientWidth) });
      done();
    }
    track.addEventListener('pointerup', end);
    track.addEventListener('pointercancel', end);
    track.addEventListener('lostpointercapture', end);
    // 끌고 난 뒤의 클릭은 막음
    track.addEventListener('click', function (e) { if (Math.abs(moved) > 5) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);
    track.addEventListener('dragstart', function (e) { e.preventDefault(); });
  }

  // 데이터 찾기 필터: 상위 '전체' ↔ 하위 항목 (일부 선택 = indeterminate, 비활성 항목 제외)
  function filterCheckAll() {
    document.querySelectorAll('[data-filter-all]').forEach(function (all) {
      var items = Array.prototype.filter.call(document.querySelectorAll('[data-filter-group="' + all.dataset.filterAll + '"]'), function (i) { return !i.disabled; });
      var sync = function () {
        var on = items.filter(function (i) { return i.checked; }).length;
        all.checked = items.length > 0 && on === items.length;
        all.indeterminate = on > 0 && on < items.length;
      };
      all.addEventListener('change', function () { items.forEach(function (i) { i.checked = all.checked; }); sync(); });
      items.forEach(function (i) { i.addEventListener('change', sync); });
      sync();
    });
  }

  // 마이페이지 탭(모바일 가로 스크롤): 선택 탭이 보이도록
  function mypgTab() {
    document.querySelectorAll('.mypg-tab ul').forEach(function (ul) {
      var on = ul.querySelector('.active');
      if (!on || ul.scrollWidth <= ul.clientWidth) return;
      var ref = on.previousElementSibling || on;
      ul.scrollLeft = ref.getBoundingClientRect().left - ul.getBoundingClientRect().left + ul.scrollLeft;
    });
  }

  // 글자 수 표시: textarea[maxlength] ↔ .textarea-count .count-now
  function textCount() {
    document.querySelectorAll('.textarea-wrap textarea[maxlength]').forEach(function (ta) {
      var now = ta.closest('.textarea-wrap').querySelector('.count-now');
      if (!now) return;
      var sync = function () { now.textContent = String(Array.from(ta.value).length); };
      ta.addEventListener('input', sync);
      sync();
    });
  }

  // 시범 운영 의견 폼(data-comm-form): 제출 전 필수 확인 → 확인 모달, 취소 시 입력값이 있으면 이탈 확인 모달
  function commForm() {
    var form = document.querySelector('[data-comm-form]');
    if (!form || typeof krds_modal === 'undefined') return;
    var open = function (id, opener) {
      opener.setAttribute('data-modal-id', id);
      opener.classList.add('modal-opened');
      krds_modal.openModal(id);
    };
    var hint = function (el, on) { var h = document.getElementById(el.getAttribute('aria-describedby').split(' ')[0]); if (h) h.hidden = !on; };
    var radios = form.querySelectorAll('input[name=satisfaction]'), content = form.querySelector('#fb-content');
    var fix = function (el, bad) {
      var box = el.closest('.form-conts');
      if (box) box.classList.toggle('is-error', bad);
      if (el.type === 'radio') radios.forEach(function (r) { bad ? r.setAttribute('aria-invalid', 'true') : r.removeAttribute('aria-invalid'); });
      else bad ? el.setAttribute('aria-invalid', 'true') : el.removeAttribute('aria-invalid');
      hint(el, bad);
    };
    radios.forEach(function (r) { r.addEventListener('change', function () { fix(r, false); }); });
    content.addEventListener('input', function () { if (content.value.trim()) fix(content, false); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var noSat = !form.querySelector('input[name=satisfaction]:checked'), noText = !content.value.trim();
      fix(radios[0], noSat);
      fix(content, noText);
      if (noSat || noText) { (noSat ? radios[0] : content).focus(); return; }
      open('modal-submit', form.querySelector('[type=submit]'));
    });
    var cancel = form.querySelector('[data-comm-cancel]');
    cancel.addEventListener('click', function (e) {
      var dirty = form.querySelector('input[name=satisfaction]:checked') || form.querySelector('textarea').value.trim() || form.querySelectorAll('textarea')[1].value.trim();
      if (!dirty) return;
      e.preventDefault();
      open('modal-leave', cancel);
    });
  }

  // 입력칸 삭제(✕) 버튼(.btn-delete-input): 값을 지우고 입력칸으로 포커스 복귀
  function clearInput() {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('.btn-delete-input'), box = btn && btn.closest('.form-conts'), input = box && box.querySelector('input.krds-input');
      if (!input) return;
      input.value = '';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.focus();
    });
  }

  // 로그인 레이어 팝업(#modal-login): 로그인하지 않으면 작성할 수 없으므로 ESC도 ✕처럼 메인으로 이동
  function commLogin() {
    var m = document.getElementById('modal-login'), back = m && m.querySelector('.btn-close[href]');
    if (!back) return;
    m.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' && e.key !== 'Esc') return;
      e.stopPropagation();
      location.href = back.href;
    }, true);
  }


  // 공지 팝업(#modal-notice): 슬라이드 2개 이상이면 컨트롤 · 오늘 하루 보지 않기 · ESC/닫기
  function noticePopup() {
    var m = document.getElementById('modal-notice');
    if (!m) return;
    var KEY = 'aihub-notice-hide:' + m.id;
    var d = new Date(), today = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    if (/[?&]reset/.test(location.search)) localStorage.removeItem(KEY);
    // 오늘 이미 닫기로 한 팝업은 열지 않음
    if (localStorage.getItem(KEY) === String(today)) { m.removeAttribute('data-auto-open'); return; }

    var chk = m.querySelector('#notice-today');
    function save() { if (chk && chk.checked) localStorage.setItem(KEY, String(today)); }
    function close() { save(); if (m.classList.contains('in') && typeof krds_modal !== 'undefined') krds_modal.closeModal(m.id); }
    m.querySelectorAll('.close-modal').forEach(function (b) { b.addEventListener('click', save, true); });
    // ESC: 키트는 팝업 안에 초점이 있을 때만 닫으므로 직접 처리 (오늘 하루 보지 않기 반영 후 닫기)
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' && e.key !== 'Esc') return;
      if (!m.classList.contains('in')) return;
      e.stopPropagation();
      close();
    }, true);
    // 초점 순환: 숨은 슬라이드(inert)를 건너뛰고 보이는 요소만 순환
    m.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var list = [].slice.call(m.querySelectorAll('a, button, input')).filter(function (el) { return !el.closest('[inert]') && el.offsetParent !== null; });
      if (!list.length) return;
      var first = list[0], last = list[list.length - 1], cur = document.activeElement;
      if (e.shiftKey && cur === first) { e.preventDefault(); e.stopPropagation(); last.focus(); }
      else if (!e.shiftKey && cur === last) { e.preventDefault(); e.stopPropagation(); first.focus(); }
    }, true);

    var slides = [].slice.call(m.querySelectorAll('.notice-slide'));
    var ctrl = m.querySelector('.notice-ctrl');
    if (slides.length < 2 || !ctrl) return;
    var track = m.querySelector('.notice-track'), cur = m.querySelector('.notice-num .cur');
    var toggle = ctrl.querySelector('.toggle'), idx = 0, timer = null;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var playing = !reduce, hold = false;

    function show(i) {
      idx = (i + slides.length) % slides.length;
      track.style.transform = 'translateX(-' + idx * 100 + '%)';
      slides.forEach(function (s, n) { if (n === idx) { s.removeAttribute('inert'); s.removeAttribute('aria-hidden'); } else { s.setAttribute('inert', ''); s.setAttribute('aria-hidden', 'true'); } });
      cur.textContent = idx + 1;
    }
    function tick() { clearInterval(timer); timer = null; if (playing && !hold) timer = setInterval(function () { show(idx + 1); }, 5000); }
    function setPlaying(on) {
      playing = on;
      toggle.classList.toggle('is-paused', !on);
      toggle.setAttribute('aria-label', on ? '자동 전환 정지' : '자동 전환 재생');
      track.setAttribute('aria-live', on ? 'off' : 'polite');
      tick();
    }
    ctrl.querySelector('.prev').addEventListener('click', function () { show(idx - 1); });
    ctrl.querySelector('.next').addEventListener('click', function () { show(idx + 1); });
    toggle.addEventListener('click', function () { setPlaying(!playing); });
    // 마우스를 올리거나 초점이 있는 동안에는 전환하지 않음
    ['mouseenter', 'focusin'].forEach(function (t) { m.querySelector('.notice-view').addEventListener(t, function () { hold = true; tick(); }); });
    ['mouseleave', 'focusout'].forEach(function (t) { m.querySelector('.notice-view').addEventListener(t, function () { hold = false; tick(); }); });
    show(0);
    setPlaying(playing);
  }

  // 필터 레이어 적용된 필터 줄: 한 줄을 넘칠 때만 펼침 버튼 노출, 누르면 전체 줄바꿈
  function filterTagsMore() {
    document.querySelectorAll('.find-sheet-applied.has-tags').forEach(function (wrap) {
      var btn = wrap.querySelector('.find-tags-more');
      var row = wrap.querySelector('.find-tag-row');
      var list = row && row.querySelector('.find-tag-list');
      if (!btn || !list) return;
      var label = btn.querySelector('.sr-only');
      var sync = function () {
        if (wrap.classList.contains('is-open')) return;
        if (!row.clientWidth) return;
        var gap = parseFloat(getComputedStyle(row).columnGap) || 0;
        var need = (list.previousElementSibling ? list.previousElementSibling.offsetWidth + gap : 0) + list.scrollWidth;
        btn.hidden = need <= row.clientWidth;
        wrap.classList.toggle('is-over', !btn.hidden);
      };
      btn.addEventListener('click', function () {
        var open = !wrap.classList.contains('is-open');
        wrap.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', String(open));
        if (label) label.textContent = open ? '적용된 필터 접기' : '적용된 필터 모두 보기';
        if (!open) { row.scrollLeft = 0; sync(); }
      });
      if (window.ResizeObserver) new ResizeObserver(sync).observe(row);
      window.addEventListener('resize', sync);
      new MutationObserver(function () {
        if (!list.children.length) { wrap.classList.remove('is-open', 'is-over'); btn.hidden = true; return; }
        sync();
      }).observe(list, { childList: true });
      sync();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    filterTagsMore();
    carousels();
    mypgTab();
    filterCheckAll();
    likeToggle();
    detailLike();
    searchLayer();
    timerExtend();
    relatedSite();
    passwordToggle();
    noticePopup();
    autoOpenModal();
    enableOnInput();
    agreeRadio();
    pkFilesCollapse();
    checkAll();
    showOnSelect();
    enableOnCheck();
    requiredNext();
    textCount();
    commForm();
    commLogin();
    clearInput();
    pageTop();
    btnIconEnd();
  });
})();
