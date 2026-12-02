/* 아트머그 글 본문용 로더
   아트머그 본문(HTML)에는 아래 두 줄만 넣으면 됩니다. 이후 수정은 이 파일만 고치면 바로 반영돼요.

   <div id="leuin-embed"></div>
   <script>(function(){var s=document.createElement('script');s.src='https://mororororo.github.io/artmug/embed.js?v='+Date.now();document.body.appendChild(s);})();</script>

   하는 일
   · 본문 iframe(index.html) : 내부 스크롤 없이, 페이지 높이에 맞춰 iframe 높이를 자동 조절
   · 리모컨 iframe(remote.html) : 본문 바깥, 오른쪽 광고 배너와 같은 가로 위치에 화면 고정
   · 아트머그 글 화면 전체(상단 · 하단 포함) 배경색을 페이지 배경색으로
   · 아트머그의 '내용 더 보기'(3000px 에서 잘림) 를 풀어 처음부터 전체 표시 */
(function () {
  'use strict';
  if (window.__leuinEmbed) return;
  window.__leuinEmbed = true;

  /* LEUIN_ORIGIN · LEUIN_BASE · LEUIN_TOUCH : 내 PC 미리보기(_preview/phone.html)에서만 씀 */
  var ORIGIN = window.LEUIN_ORIGIN || 'https://mororororo.github.io', BASE = window.LEUIN_BASE || ORIGIN + '/artmug/';
  var CREAM = '#FDF8F1', RW = 180, RH = 440;

  /* 방문 통계 (GoatCounter : https://leuin.goatcounter.com)
     아트머그 글이 열릴 때마다 1회 집계. PC · 모바일 주소가 달라도 같은 항목(/artmug)으로 합산 */
  (function () {
    var gc = document.createElement('script');
    gc.async = true;
    gc.src = 'https://gc.zgo.at/count.js';
    gc.setAttribute('data-goatcounter', 'https://leuin.goatcounter.com/count');
    gc.setAttribute('data-goatcounter-settings', '{"path":"/artmug","title":"르인 커미션 안내 (아트머그)"}');
    document.head.appendChild(gc);
  })();

  var css = document.createElement('style');
  css.textContent =
    'html,body,#wrapBody,#rightInfo,#detailViews{background-color:' + CREAM + '!important}' +
    '#detailViews .detailinfo.showstep1{max-height:none!important}' +
    '#detailViews .btn_open{display:none!important}' +
    '#leuin-frame{display:block;width:100%;height:9100px;border:0;background:transparent}' +
    '#leuin-mremote{position:fixed;left:0;right:0;bottom:0;width:100%;height:calc(62px + env(safe-area-inset-bottom));border:0;background:transparent;z-index:9999;color-scheme:normal}' +
    '#leuin-remote{position:fixed;top:50%;left:50%;width:' + RW + 'px;height:' + RH + 'px;margin:-' + (RH / 2) + 'px 0 0 570px;border:0;background:transparent;z-index:9999}';
  document.head.appendChild(css);

  /* 페이지 전체 배경 : 상단 · 하단 · 좌우 등 화면 폭의 넓은 흰색(밝은색) 영역을 모두 같은 연노란색으로
     (작은 버튼 · 상자 · 이미지는 그대로) */
  function paintPage() {
    var vw = document.documentElement.clientWidth || window.innerWidth;
    var all = document.body ? document.body.getElementsByTagName('*') : [];
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.tagName === 'IFRAME' || el.tagName === 'IMG' || el.tagName === 'SCRIPT' || el.tagName === 'STYLE') continue;
      if (el.className === 'ltip' || el.className === 'ltip r' || (el.closest && el.closest('.ltip'))) continue;   /* 가격 설명 말풍선은 흰색 그대로 */
      if (el.offsetWidth < vw * 0.6 && el.offsetWidth < 900) continue;
      var m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/.exec(getComputedStyle(el).backgroundColor);
      if (!m || (m[4] !== undefined && +m[4] < 0.5)) continue;
      if (Math.min(+m[1], +m[2], +m[3]) < 235) continue;
      el.style.setProperty('background-color', CREAM, 'important');
    }
  }
  paintPage();
  window.addEventListener('load', paintPage);
  setTimeout(paintPage, 1500);
  setTimeout(paintPage, 4000);

  /* 아트머그 편집기에서 글을 다시 저장하면, 화면에 그려져 있던 iframe 들까지 본문에 같이 저장됨.
     그렇게 남은 예전 iframe 은 이 파일과 연결되지 않아(확대 보기 · 높이 조절 안 됨) 지우고 새로 만듦 */
  var stale = document.querySelectorAll('#leuin-frame, #leuin-remote, #leuin-mremote');
  for (var si = 0; si < stale.length; si++) stale[si].parentNode.removeChild(stale[si]);

  /* 본문 iframe */
  var mount = document.getElementById('leuin-embed');
  var frame = document.createElement('iframe');
  frame.id = 'leuin-frame';
  /* 매번 새 버전을 불러오도록 주소 뒤에 시간 값 (브라우저가 예전 페이지를 최대 10분 보관하는 문제 방지) */
  var VER = '?v=' + Date.now();
  frame.src = BASE + VER;
  frame.title = '르인 커미션 안내';
  frame.setAttribute('scrolling', 'no');
  frame.setAttribute('frameborder', '0');
  /* autoplay : 리깅 영상(YouTube)이 한 번 누르면 바로 재생되도록 iframe 안쪽까지 자동 재생 허용 */
  frame.setAttribute('allow', 'clipboard-write; autoplay; fullscreen; encrypted-media; picture-in-picture');
  frame.setAttribute('allowfullscreen', '');
  if (mount) mount.appendChild(frame);
  else (document.currentScript && document.currentScript.parentNode || document.body).appendChild(frame);

  /* 모바일 : 위 썸네일(#big_img) ~ 소개글 상자 사이 여백을 지금의 1.5배로
     (지금 여백 = 아트머그 쪽 간격 + 본문 안쪽 위 여백 16px → 그 절반만큼 iframe 위에 더함) */
  function padTop() {
    var big = document.getElementById('big_img');
    frame.style.marginTop = '';
    if (!big || !big.offsetHeight || !frame.offsetWidth || frame.offsetWidth > 760) return;
    var g = frame.getBoundingClientRect().top - big.getBoundingClientRect().bottom;
    if (g < 0 || g > 200) return;
    frame.style.marginTop = Math.round((g + 16) / 2) + 'px';
  }
  padTop();
  window.addEventListener('load', padTop);
  window.addEventListener('resize', padTop);
  setTimeout(padTop, 1500);

  /* 리모컨 iframe : 화면 고정 (휴대폰 · 태블릿에서는 표시하지 않음) */
  var touch = !!window.LEUIN_TOUCH || /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (window.matchMedia && matchMedia('(hover:none) and (pointer:coarse)').matches);
  var remote = null, mremote = null;
  /* 휴대폰 · 태블릿 : 화면 아래 고정 메뉴 바 (일러스트 샘플 · 리깅 샘플 · 가격안내 · 신청서 작성) */
  if (touch) {
    mremote = document.createElement('iframe');
    mremote.id = 'leuin-mremote';
    mremote.src = BASE + 'remote.html?m=1&v=' + Date.now();
    mremote.title = '페이지 메뉴';
    mremote.setAttribute('scrolling', 'no');
    mremote.setAttribute('frameborder', '0');
    document.body.appendChild(mremote);
  }
  if (!touch) {
    remote = document.createElement('iframe');
    remote.id = 'leuin-remote';
    remote.src = BASE + 'remote.html' + VER;
    remote.title = '페이지 메뉴';
    remote.setAttribute('scrolling', 'no');
    remote.setAttribute('frameborder', '0');
    document.body.appendChild(remote);
  }

  /* 가로 위치 : 오른쪽 광고 배너의 가운데에 맞춤 (배너가 없으면 본문 칸 오른쪽 + 40px 위치의 160px 칸 기준) */
  /* 글을 다시 저장할 때 함께 저장된 예전 리모컨 · 본문 iframe 이 페이지에 남아 본문 위를 투명하게 덮음
     (작업과정 STEP 6·7 호버, 가격 옵션 + 버튼이 안 눌리던 원인) → 새로 만든 것 말고는 모두 지움 */
  function sweep() {
    var olds = document.querySelectorAll('iframe[src*="mororororo.github.io/artmug"], #leuin-remote, #leuin-mremote, #leuin-frame');
    for (var k = 0; k < olds.length; k++) {
      var o = olds[k];
      if (o !== remote && o !== mremote && o !== frame && o.parentNode) o.parentNode.removeChild(o);
    }
  }
  function placeRemote() {
    sweep();
    if (!remote) return;
    var vw = document.documentElement.clientWidth, x;
    var ban = document.querySelector('.ad_banner6');
    var br = ban && ban.offsetWidth ? ban.getBoundingClientRect() : null;
    if (br && br.width > 40) x = br.left + br.width / 2;
    else {
      var col = document.querySelector('.subContent') || document.getElementById('detailViews');
      x = col ? col.getBoundingClientRect().right + 40 + 80 : vw / 2 + 660;
    }
    var left = Math.round(Math.min(x - RW / 2, vw - RW + 4));
    /* 리모컨 iframe(투명 여백 포함)이 본문 글 위에 겹치면 그 부분의 마우스 · 터치를 가로챔
       (작업과정 STEP 6·7 호버, 가격 옵션 + 버튼이 안 눌리던 원인)
       → 본문 글 오른쪽 끝(1180 칸 안 가운데 925px) 바깥으로만 두고, 들어갈 자리가 없으면 숨김 */
    var fr = frame.getBoundingClientRect();
    if (fr.width) {
      var contentRight = fr.left + (fr.width + Math.min(fr.width, 925)) / 2;
      left = Math.max(left, Math.ceil(contentRight + 4));
    }
    remote.style.left = left + 'px';
    remote.style.marginLeft = '0';
    remote.style.visibility = left + RW - (RW - 140) / 2 > vw + 2 ? 'hidden' : '';
  }
  placeRemote();
  window.addEventListener('resize', placeRemote);
  window.addEventListener('load', placeRemote);
  window.addEventListener('scroll', placeRemote, { passive: true });
  /* 아트머그가 배너 위치를 나중에 옮기는 경우가 있어 주기적으로 다시 맞춤 */
  setInterval(placeRemote, 1000);
  setTimeout(placeRemote, 1500);

  /* 확대 보기 : 아트머그 화면 전체를 75% 검정으로 덮고, 그 위에 사진 · 움짤을 띄움 (어디를 눌러도 / Esc 로 닫힘)
     PC 의 움짤은 화면에 꽉 차는 크기의 1/4 (가로 · 세로 각각 절반) */
  /* 여러 장이면 확대 상태 그대로 좌우 화살표 / 아래 동그라미 · 작은 썸네일 / ← → 키 / 스와이프로 넘김
     넘길 때마다 본문(iframe)에 번호를 알려 뒤의 캐러셀도 같이 이동 */
  var zbox = null, zwrap = null, zdots = null, zthumbs = null, zmedia = null, zOverflow = '';
  var zList = [], zIdx = 0, zSmall = false, zZoom = 0.75, zSwiped = false, zSw = null;
  var ZARW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M__"/></svg>';
  function zOpen() { return zbox && zbox.style.display !== 'none'; }
  function zoomClose() {
    if (!zOpen()) return;
    zbox.style.display = 'none';
    zClearMedia();
    zthumbs.innerHTML = '';
    document.documentElement.style.overflow = zOverflow;
  }
  var zLoader = null, zSpinT = 0;
  function zSpin(on) {
    var s = zbox && zbox.querySelector('.lzm-s'); if (!s) return;
    clearTimeout(zSpinT);
    if (on) zSpinT = setTimeout(function () { s.classList.add('on'); }, 150);
    else s.classList.remove('on');
  }
  function zClearMedia() {
    zSpin(false);
    if (zLoader) { zLoader.removeAttribute('src'); zLoader.load(); zLoader = null; }
    if (zmedia) { if (zmedia.pause) zmedia.pause(); zmedia.removeAttribute('src'); if (zmedia.load) zmedia.load(); zmedia.parentNode.removeChild(zmedia); zmedia = null; }
  }
  function zBuild() {
    var st = document.createElement('style');
    st.textContent =
      '.lzm{position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147483000;display:none;flex-direction:column;align-items:center;box-sizing:border-box;padding:64px 16px;background:rgba(0,0,0,.75);cursor:zoom-out}' +
      '.lzm.multi{padding-bottom:14px}' +
      '.lzm *{box-sizing:border-box}' +
      '.lzm-x{position:absolute;top:12px;right:12px;width:44px;height:44px;padding:0;border:0;background:none;color:#fff;font-size:30px;line-height:1;cursor:pointer;opacity:.85;outline:none;box-shadow:none;-webkit-tap-highlight-color:transparent}' +
      '.lzm-w{position:relative;flex:1;min-height:0;width:100%;display:flex;align-items:center;justify-content:center}' +
      '.lzm.multi .lzm-w{padding:0 74px}' +
      '.lzm.cap .lzm-w{padding-bottom:40px}' +
      '.lzm-c{position:absolute;left:0;right:0;top:0;display:none;margin:0;padding:0 16px;color:#fff;font:15px/1.4 sans-serif;text-align:center;pointer-events:none}' +
      '.lzm.cap .lzm-c{display:block}' +
      '.lzm-c .lzm-cs{position:absolute;top:0;transform:translateX(-50%);white-space:nowrap}' +
      /* 로딩 표시 : 움짤 · 이미지가 뜰 때까지 가운데에서 도는 원 (0.15초 뒤부터) */
      '.lzm-s{position:absolute;left:50%;top:50%;z-index:3;width:38px;height:38px;margin:-19px 0 0 -19px;border:3px solid rgba(255,255,255,.22);border-top-color:#fff;border-radius:50%;opacity:0;pointer-events:none;transition:opacity .2s}' +
      '.lzm-s.on{opacity:1;animation:lzmspin .8s linear infinite}@keyframes lzmspin{to{transform:rotate(360deg)}}' +
      '.lzm-w img,.lzm-w video{display:block;min-width:0;min-height:0;max-width:100%;max-height:100%;object-fit:contain;border-radius:8px}' +
      '.lzm-a{position:absolute;top:50%;z-index:2;display:none;place-items:center;width:46px;height:46px;margin-top:-23px;padding:0;border:0;border-radius:50%;background:rgba(255,255,255,.14);color:#fff;cursor:pointer;opacity:.85;outline:none;transition:opacity .2s,background .2s;-webkit-tap-highlight-color:transparent}' +
      '@media (hover:hover){.lzm-a:hover{opacity:1;background:rgba(255,255,255,.24)}}' +
      '.lzm-a svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
      '.lzm-a.p{left:0}.lzm-a.n{right:0}' +
      '.lzm.multi .lzm-a{display:grid}' +
      '.lzm-nav{display:none;flex:none;flex-direction:column;align-items:center;gap:12px;width:100%;max-width:960px;padding-top:16px;cursor:default}' +
      '.lzm.multi .lzm-nav{display:flex}' +
      '.lzm-d{display:flex;flex-wrap:wrap;justify-content:center;gap:7px}' +
      '.lzm-d button{width:7px;height:7px;padding:0;border:0;border-radius:50%;background:rgba(255,255,255,.35);cursor:pointer;transition:background .2s,transform .2s}' +
      '.lzm-d button[aria-current="true"]{background:#fff;transform:scale(1.25)}' +
      '.lzm-t{display:flex;gap:8px;max-width:100%;padding:2px;overflow-x:auto;scrollbar-width:none}' +
      '.lzm-t::-webkit-scrollbar{display:none}' +
      '.lzm-t>:first-child{margin-left:auto}.lzm-t>:last-child{margin-right:auto}' +
      '.lzm-t button{position:relative;flex:none;width:58px;height:58px;padding:0;border:2px solid transparent;border-radius:9px;background:rgba(255,255,255,.08);overflow:hidden;cursor:pointer;opacity:.5;transition:opacity .2s,border-color .2s}' +
      '.lzm-t button:hover{opacity:.85}' +
      '.lzm-t button[aria-current="true"]{border-color:#fff;opacity:1}' +
      '.lzm-t .lzm-tl{position:absolute;left:50%;top:50%;z-index:1;transform:translate(-50%,-50%);max-width:92%;overflow:hidden;color:#fff;font:800 13px/1.1 sans-serif;letter-spacing:.02em;white-space:nowrap;text-overflow:ellipsis;text-shadow:0 0 3px rgba(0,0,0,.85),0 1px 2px rgba(0,0,0,.7);pointer-events:none}' +
      '.lzm-t button.pgs{margin-left:4px}' +
      '@media (max-width:760px){.lzm-t button.pgs{margin-left:3px}.lzm-t .lzm-tl{font-size:11px}}' +
      '@media (min-width:761px){.lzm-t .lzm-tl{font-weight:700}}' +
      '.lzm-t img,.lzm-t video{position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover;pointer-events:none;border-radius:0}' +
      '@media (max-width:760px){.lzm.multi .lzm-w{padding:0}.lzm.multi{padding-bottom:39px}.lzm-a,.lzm-a:hover,.lzm-a:active,.lzm-a:focus{width:38px;height:38px;margin-top:-19px;background:rgba(0,0,0,.35);opacity:.85;transition:none}.lzm-a svg{width:22px;height:22px}' +
      '.lzm-d button{width:6px;height:6px}.lzm-t{gap:6px}.lzm-t button{width:48px;height:48px;border-radius:8px}}';
    document.head.appendChild(st);
    zbox = document.createElement('div');
    zbox.className = 'lzm';
    zbox.innerHTML = '<button type="button" class="lzm-x" aria-label="닫기">✕</button>' +
      '<div class="lzm-w"><button type="button" class="lzm-a p" aria-label="이전 이미지">' + ZARW.replace('__', '14.5 6l-6 6 6 6') + '</button>' +
      '<button type="button" class="lzm-a n" aria-label="다음 이미지">' + ZARW.replace('__', '9.5 6l6 6-6 6') + '</button><p class="lzm-c" aria-live="polite"></p><div class="lzm-s" aria-hidden="true"></div></div>' +
      '<div class="lzm-nav"><div class="lzm-d"></div><div class="lzm-t"></div></div>';
    zwrap = zbox.querySelector('.lzm-w'); zdots = zbox.querySelector('.lzm-d'); zthumbs = zbox.querySelector('.lzm-t');
    zbox.querySelector('.lzm-a.p').addEventListener('click', function (e) { e.stopPropagation(); zStep(-1); });
    zbox.querySelector('.lzm-a.n').addEventListener('click', function (e) { e.stopPropagation(); zStep(1); });
    zbox.querySelector('.lzm-nav').addEventListener('click', function (e) { e.stopPropagation(); });
    zbox.addEventListener('click', function () { if (zSwiped) { zSwiped = false; return; } zoomClose(); });
    document.addEventListener('keydown', function (e) {
      if (!zOpen()) return;
      if (e.key === 'Escape') zoomClose();
      else if (e.key === 'ArrowLeft') { e.preventDefault(); zStep(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); zStep(1); }
    });
    zwrap.addEventListener('pointerdown', function (e) { if (zList.length > 1 && !e.target.closest('.lzm-a')) zSw = { x: e.clientX, y: e.clientY, id: e.pointerId }; });
    zwrap.addEventListener('pointerup', function (e) {
      if (!zSw || e.pointerId !== zSw.id) return;
      var dx = e.clientX - zSw.x, dy = e.clientY - zSw.y; zSw = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { zSwiped = true; setTimeout(function () { zSwiped = false; }, 400); zStep(dx < 0 ? 1 : -1); }
    });
    zwrap.addEventListener('pointercancel', function () { zSw = null; });
    zwrap.addEventListener('dragstart', function (e) { e.preventDefault(); });
    document.documentElement.appendChild(zbox);
  }
  function zStep(d) { if (zList.length > 1) zShow(zIdx + d); }
  /* 확대 크기 배율 : it = 그 장, (w, h) = 영상 · 이미지 크기, noCap = 작은 움짤(pre)이라 '원본 크기 이하' 제한 없음 */
  var zDims = [];   /* 장마다 크기 [w, h, pre] : 아래 작은 목록이 불러오는 대로 채움 → 화살표를 가장 넓은 장 기준으로 고정 */
  function zBox() {
    var cs = getComputedStyle(zwrap);
    return [zwrap.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), zwrap.clientHeight - parseFloat(cs.paddingBottom) - parseFloat(cs.paddingTop)];
  }
  function zK(it, w, h, noCap, box) {
    var bw = box[0], bh = box[1], cap = noCap ? Infinity : 1;
    if (!zSmall) return Math.min(cap, bw / w, bh / h);   /* 휴대폰 · 일러스트 : 칸 안에 꽉 (원본보다 키우지 않음) */
    /* zw(아에이오우 묶음 : 정사각형 두 개를 나란히) : 높이를 다른 정사각형 움짤과 똑같이 (가용 가로 · 세로 중 짧은 쪽의 60%),
       나란히 놓아 화면 가로를 넘을 때만 가로에 맞춰 줄임 */
    if (it && it.zw) return Math.min(0.6 * Math.min(bw, bh) / h, bw / w);
    /* 정사각형 움짤은 EXPRESSION 과 같은 60% */
    return Math.min(cap, bw / w, bh / h) * (w === h ? 0.6 : ((it && it.zoom) || zZoom));
  }
  /* 화살표 : 이 목록에서 가장 넓게 뜨는 장의 좌우 25px 바깥에 고정 → 넘겨도 화살표가 움직이지 않음 (자리가 모자라면 화면 안쪽 끝) */
  function zArrows() {
    if (!zOpen() || zList.length < 2) return;
    var P = zbox.querySelector('.lzm-a.p'), N = zbox.querySelector('.lzm-a.n');
    var box = zBox(), mw = zmedia && zmedia.offsetWidth || 0;
    zDims.forEach(function (d, k) { if (d && d[0] && d[1]) mw = Math.max(mw, d[0] * zK(zList[k], d[0], d[1], d[2], box)); });
    if (!mw) return;
    var W = zwrap.clientWidth, aw = P.offsetWidth || 46, side = (W - mw) / 2;
    P.style.left = Math.max(0, side - 25 - aw) + 'px';
    N.style.right = Math.max(0, side - 25 - aw) + 'px';
  }
  window.addEventListener('resize', zArrows);
  /* 리깅 샘플 이름 : 확대한 움짤 바로 아래 */
  function zCap() {
    if (!zOpen() || !zmedia || !zmedia.offsetHeight) return;
    var c = zbox.querySelector('.lzm-c');
    c.style.top = (zmedia.offsetTop + zmedia.offsetHeight + 10) + 'px';
    var ss = c.querySelectorAll('.lzm-cs');
    for (var q = 0; q < ss.length; q++) ss[q].style.left = (zmedia.offsetLeft + (+ss[q].getAttribute('data-x')) * zmedia.offsetWidth - c.offsetLeft) + 'px';
    c.style.visibility = '';   /* 자리를 잡은 뒤에만 보이게 */
  }
  window.addEventListener('resize', function () { zCap(); });
  /* 원본으로 바꿔 끼울 때 재생 위치 맞추기 : 모바일(특히 iOS)은 한 번도 재생하지 않은 영상의 재생 위치 지정을 무시하거나 늦게 반영해
     원본이 처음(0초)부터 다시 도는 문제 → 원본을 먼저 작은 움짤 위치로 옮겨 'seeked' 를 확인한 뒤 바꿔 끼우고,
     재생이 시작된 뒤 다시 어긋나 있으면 한 번 더 맞춤 */
  function syncSwap(L, old, ok, swap) {
    var d = L.duration || 0, done = false, tm;
    function pos() { return d ? old.currentTime % d : old.currentTime; }
    function go() {
      if (done) return; done = true; clearTimeout(tm); L.removeEventListener('seeked', go);
      if (!ok()) return;
      var at = pos(), t1 = Date.now();
      if (Math.abs(L.currentTime - at) > 0.25) { try { L.currentTime = at; } catch (e) {} }
      swap();
      function fix() {
        L.removeEventListener('playing', fix);
        if (!ok2()) return;
        var want = at + (Date.now() - t1) / 1000; if (d) want %= d;
        var gap = Math.abs(L.currentTime - want);
        if (gap > 0.5 && (!d || gap < d - 0.5)) { try { L.currentTime = want; } catch (e) {} }
      }
      function ok2() { return L.parentNode && !L.paused; }
      L.addEventListener('playing', fix);
      setTimeout(fix, 800);
    }
    L.addEventListener('seeked', go);
    tm = setTimeout(go, 1500);
    try { L.currentTime = (pos() + 0.2) % (d || 1e9); } catch (e) { go(); }
  }
  function zShow(i, first) {
    var n = zList.length;
    zIdx = ((i % n) + n) % n;
    var it = zList[zIdx];
    zClearMedia();
    /* 설명은 움짤이 떠서 자리를 잡을 때까지 숨김 (로딩 중 위쪽에 잠깐 뜨지 않게) */
    var zc = zbox.querySelector('.lzm-c'); zc.textContent = it.cap || ''; zc.style.top = ''; zc.style.visibility = 'hidden';
    /* 칸마다 이름(caps) : 따로따로, 위치는 zCap 에서 움짤 칸 정중앙에 */
    if (it.caps && it.caps.length) {
      zc.textContent = '';
      it.caps.forEach(function (c) { var s = document.createElement('span'); s.className = 'lzm-cs'; s.textContent = c[0]; s.setAttribute('data-x', c[1]); zc.appendChild(s); });
    }
    var m = document.createElement(it.video ? 'video' : 'img');
    function fit(w, h) {
      fit0(w, h);
      zArrows(); zCap();
    }
    function fit0(w, h) {
      if (!w || !h) return;
      zDims[zIdx] = [w, h, !!m._pre];
      if (!zSmall) return;
      var k = zK(it, w, h, m._pre, zBox());
      m.style.width = Math.round(w * k) + 'px';
      m.style.height = Math.round(h * k) + 'px';
    }
    zSpin(true);
    if (it.video) {
      m.muted = true; m.loop = true; m.autoplay = true; m.setAttribute('playsinline', '');
      m.addEventListener('loadedmetadata', function () { fit(m.videoWidth, m.videoHeight); });
      m.addEventListener('loadeddata', function () { zSpin(false); });
    } else { m.alt = it.alt || ''; m.draggable = false; m.addEventListener('load', function () { zSpin(false); fit(m.naturalWidth, m.naturalHeight); }); }
    m.addEventListener('error', function () { zSpin(false); });
    /* 빨리 띄우기 : 이미 받아 둔 작은 움짤(pre)을 먼저 보여 주고, 원본이 끊김 없이 재생될 만큼 받아지면 같은 재생 위치로 바꿔 끼움 */
    m._pre = !!(it.video && it.pre);
    m.src = m._pre ? it.pre : it.src;
    zwrap.insertBefore(m, zwrap.firstChild);
    zmedia = m;
    if (it.video) { var p = m.play && m.play(); if (p && p.catch) p.catch(function () {}); }
    if (m._pre) {
      var L = zLoader = document.createElement('video'), old = m;
      L.muted = true; L.loop = true; L.setAttribute('playsinline', ''); L.preload = 'auto'; L.src = it.src;
      L.addEventListener('canplaythrough', function once() {
        L.removeEventListener('canplaythrough', once);
        if (zLoader !== L || zmedia !== old || !zOpen()) return;
        syncSwap(L, old, function () { return zLoader === L && zmedia === old && zOpen(); }, function () {
          zLoader = null;
          L.style.width = old.style.width; L.style.height = old.style.height;
          old.parentNode.replaceChild(L, old); old.pause(); old.removeAttribute('src'); old.load();
          zmedia = m = L; L.autoplay = true;
          var p2 = L.play(); if (p2 && p2.catch) p2.catch(function () {});
          fit(L.videoWidth, L.videoHeight);
        });
      });
      L.load();
    }
    else if (m.complete) { zSpin(false); fit(m.naturalWidth, m.naturalHeight); }
    var k;
    for (k = 0; k < zdots.children.length; k++) zdots.children[k].setAttribute('aria-current', k === zIdx ? 'true' : 'false');
    for (k = 0; k < zthumbs.children.length; k++) zthumbs.children[k].setAttribute('aria-current', k === zIdx ? 'true' : 'false');
    var cur = zthumbs.children[zIdx];
    if (cur && zthumbs.scrollWidth > zthumbs.clientWidth) {
      zthumbs.scrollTo({ left: cur.offsetLeft - zthumbs.clientWidth / 2 + cur.clientWidth / 2, behavior: first ? 'auto' : 'smooth' });
    }
    if (!first) { try { frame.contentWindow.postMessage({ leuinZoomAt: zIdx }, ORIGIN); } catch (er) {} }
  }
  function zoom(d) {
    /* 예전 형식 { src, video } 도 받음 */
    var list = d.items && d.items.length ? d.items : [{ src: d.src, video: d.video }];
    list = list.filter(function (x) { return x && /^https:\/\//.test(String(x.src || '')); })
               .map(function (x) { var z = +x.zoom; return { src: String(x.src), pre: /^https:\/\//.test(String(x.pre || '')) ? String(x.pre) : '', zw: !!x.zw, tl: String(x.tl || ''), pg: +x.pg || 0,
                 caps: Array.isArray(x.caps) ? x.caps.filter(function (c) { return c && c[0]; }).map(function (c) { return [String(c[0]), +c[1] || 0.5]; }) : null, video: !!x.video, alt: String(x.alt || ''), cap: String(x.cap || ''), zoom: z > 0 && z <= 1 ? z : 0 }; });
    if (!list.length) return;
    if (!zbox) zBuild();
    zoomClose();
    zList = list;
    zZoom = d.zoom || 0.75;
    zSmall = !!d.gif && !touch && window.matchMedia && matchMedia('(min-width:761px)').matches;
    var multi = list.length > 1;
    zbox.classList.toggle('multi', multi);
    zbox.classList.toggle('cap', list.some(function (x) { return !!x.cap; }));
    zdots.innerHTML = ''; zthumbs.innerHTML = ''; zDims = [];
    if (multi) list.forEach(function (x, k) {
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('aria-label', (k + 1) + '번 이미지');
      b.addEventListener('click', function () { zShow(k); });
      zdots.appendChild(b);
      var t = document.createElement('button');
      t.type = 'button'; t.setAttribute('aria-label', (k + 1) + '번 이미지 보기');
      var tm = document.createElement(x.video ? 'video' : 'img');
      /* 아래 작은 목록은 작은 움짤(pre)로 → 원본 여러 개를 동시에 받느라 확대가 늦어지지 않게 */
      if (x.video) { tm.muted = true; tm.setAttribute('playsinline', ''); tm.preload = 'metadata'; tm.src = (x.pre || x.src) + '#t=0.1'; }
      else { tm.alt = ''; tm.loading = 'lazy'; tm.draggable = false; tm.src = x.src; }
      t.appendChild(tm);
      /* 가운데 이름 (X · Y · Z · XY · XYZ 등) · 다음 페이지가 시작되는 곳은 간격 1.5배 */
      if (x.tl) { var tl = document.createElement('span'); tl.className = 'lzm-tl'; tl.textContent = x.tl; t.appendChild(tl); }
      if (k && x.pg && list[k - 1].pg && x.pg !== list[k - 1].pg) t.classList.add('pgs');
      /* 이 장의 크기를 기억 → 화살표 고정 위치 계산 */
      tm.addEventListener(x.video ? 'loadedmetadata' : 'load', function () {
        var w = tm.videoWidth || tm.naturalWidth, h = tm.videoHeight || tm.naturalHeight;
        if (w && h && !(zDims[k] && !zDims[k][2])) { zDims[k] = [w, h, !!(x.video && x.pre)]; zArrows(); }
      });
      t.addEventListener('click', function () { zShow(k); });
      zthumbs.appendChild(t);
    });
    zOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    zbox.style.display = 'flex';
    zShow(Math.max(0, Math.min(list.length - 1, +d.i || 0)), true);
  }

  /* 가격 카드 설명 말풍선 (퀄리티업 등) : 본문 가격 안내 칸의 왼쪽 바깥, 아트머그 화면 위에 표시 (리모컨처럼 본문 iframe 밖)
     본문이 { d:{title,lines}, top, left, right, sec } 를 보내면 띄우고, null 이면 숨김. 글은 모두 textContent 로만 넣음
     왼쪽에 자리가 모자라면 카드 오른쪽에 표시 */
  var tip = null;
  var Q_SVG = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="7.1"/><path d="M6.15 5.9a1.9 1.9 0 1 1 2.65 1.74c-.5.22-.8.62-.8 1.16v.35"/><circle cx="8" cy="11.15" r=".85" fill="currentColor" stroke="none"/></svg>';
  function tipBuild() {
    /* 아트머그 화면에는 본문 글꼴(Pretendard)이 없어 글자 · 줄 간격이 본문과 달라짐 → 말풍선용으로 같은 글꼴을 불러옴 */
    if (!document.getElementById('leuin-font')) {
      var lf = document.createElement('link');
      lf.id = 'leuin-font'; lf.rel = 'stylesheet';
      lf.href = 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css';
      document.head.appendChild(lf);
    }
    var st = document.createElement('style');
    st.textContent =
      '#leuin-tip,#leuin-tip *{box-sizing:border-box!important;margin:0!important;padding:0!important;border:0!important;float:none!important;font-family:inherit!important;font-size:inherit!important;font-weight:inherit!important;font-style:normal!important;line-height:inherit!important;letter-spacing:inherit!important;word-spacing:normal!important;color:inherit!important;text-indent:0!important;text-transform:none!important;text-align:left!important;text-decoration:none!important;list-style:none!important;background:none!important;min-height:0!important;max-width:none!important;box-shadow:none!important}' +
      '#leuin-tip{position:absolute!important;z-index:2147482000!important;width:340px!important;padding:17.5px 18px 17px!important;border:1px solid #E3E3F6!important;border-radius:16px!important;background:#fff!important;box-shadow:0 10px 28px rgba(76,80,178,.18)!important;color:#43446C!important;font-family:"Pretendard Variable",Pretendard,"Noto Sans KR","Malgun Gothic",sans-serif!important;font-size:13px!important;font-weight:400!important;line-height:20.8px!important;letter-spacing:-.01em!important;word-break:keep-all!important;white-space:normal!important;pointer-events:none!important}' +
      '#leuin-tip:after{content:""!important;position:absolute!important;top:29px!important;right:-7px!important;width:12px!important;height:12px!important;border:1px solid #E3E3F6!important;border-width:1px 1px 0 0!important;background:#fff!important;transform:rotate(45deg)!important}' +
      '#leuin-tip.r:after{right:auto!important;left:-7px!important;border-width:0 0 1px 1px!important}' +
      '#leuin-tip .ltip-t{display:flex!important;align-items:flex-start!important;gap:6px!important;margin-bottom:8.5px!important;color:#26274F!important;font-size:14px!important;font-weight:700!important;line-height:22.4px!important}' +
      '#leuin-tip .ltip-q{flex:none!important;display:block!important;width:16px!important;height:16px!important;margin:3.2px 0 0 -1px!important;color:#4C50B2!important}' +
      '#leuin-tip .ltip-q svg{display:block!important;width:16px!important;height:16px!important;fill:none!important}' +
      '#leuin-tip p{display:block!important;line-height:19.8px!important}' +
      '#leuin-tip p:not(.ex):not(.cf){position:relative!important;top:-2px!important}' +
      '#leuin-tip ul{display:grid!important;gap:2px!important;margin-top:6px!important}' +
      '#leuin-tip li{display:block!important;position:relative!important;padding-left:12px!important;line-height:22px!important}' +
      '#leuin-tip li:before{content:""!important;display:block!important;position:absolute!important;left:2px!important;top:9px!important;width:4px!important;height:4px!important;border-radius:50%!important;background:#9699E1!important}' +
      '#leuin-tip li:after{content:none!important}' +
      '#leuin-tip .ex,#leuin-tip .cf{display:block!important;color:#9B9CB5!important;font-size:11.5px!important;line-height:17.25px!important;position:relative!important;top:-1.5px!important}' +
      '#leuin-tip p.ex,#leuin-tip p.cf{margin-top:7px!important}' +
      '#leuin-tip li .ex,#leuin-tip li .cf{margin-top:1px!important}';
    document.head.appendChild(st);
    tip = document.createElement('div');
    tip.className = 'ltip';
    tip.id = 'leuin-tip';
    tip.setAttribute('role', 'tooltip');
    tip.style.display = 'none';
    document.body.appendChild(tip);
  }
  function el(tag, cls, text) { var x = document.createElement(tag); if (cls) x.className = cls; if (text != null) x.textContent = String(text); return x; }
  function tipHide() { if (tip) tip.style.display = 'none'; }
  function tipShow(m) {
    var d = m && m.d, lines = d && Array.isArray(d.lines) ? d.lines : null;
    if (!lines) { tipHide(); return; }
    if (!tip) tipBuild();
    tip.innerHTML = '';
    if (d.title) { var t = el('div', 'ltip-t'); var q = el('span', 'ltip-q'); q.innerHTML = Q_SVG; t.appendChild(q); t.appendChild(document.createTextNode(String(d.title))); tip.appendChild(t); }
    var ul = null, li = null;
    lines.slice(0, 40).forEach(function (l) {
      var k = l && l.t, s = l && l.s;
      if (k === 'li') { if (!ul) { ul = el('ul'); tip.appendChild(ul); } li = el('li', '', s); ul.appendChild(li); return; }
      if ((k === 'ex' || k === 'cf') && li) { li.appendChild(el('div', k, s)); return; }
      ul = li = null;
      tip.appendChild(el('p', k === 'cf' || k === 'ex' ? k : '', s));
    });
    tip.style.display = 'block';
    fitTip(tip, +m.h);
    var fr = frame.getBoundingClientRect(), w = tip.offsetWidth, vw = document.documentElement.clientWidth;
    var x = fr.left + (+m.sec || 0) - 14 - w, right = x < 8;
    if (right) x = Math.min(fr.left + (+m.right || 0) + 14, vw - w - 8);
    tip.className = 'ltip' + (right ? ' r' : '');
    tip.style.left = Math.round(x + window.pageXOffset) + 'px';
    tip.style.top = Math.round(fr.top + (+m.top || 0) + window.pageYOffset) + 'px';
  }
  window.addEventListener('resize', tipHide);

  /* 말풍선 높이를 타입 칸 높이에 맞춤 : 말머리 항목 사이 간격(기본 2px)을 1 ~ 4px 안에서 조절 */
  function fitTip(box, H) {
    var ul = box && box.querySelector('ul');
    if (!ul || !(H > 0)) return;
    ul.style.setProperty('gap', '2px', 'important');
    var n = ul.children.length - 1, g = 2 - (box.offsetHeight - H) / Math.max(1, n);
    if (n > 0 && g >= 1 && g <= 4) ul.style.setProperty('gap', g.toFixed(2) + 'px', 'important');
  }

  /* 리깅 BODY 비교 영상 (마우스를 올린 움짤 옆) : 본문 iframe 밖으로 나가도 잘리지 않게 바깥 페이지에 띄움
     위치는 본문 iframe 기준 좌표로 받아, 스크롤해도 iframe 을 따라 같은 자리에 */
  var cmpEl = null, cmpD = null;
  function cmpPlace() {
    if (!cmpEl || !cmpD) return;
    var fr = frame.getBoundingClientRect();
    cmpEl.style.left = Math.round(fr.left + cmpD.x) + 'px'; cmpEl.style.top = Math.round(fr.top + cmpD.y) + 'px';
  }
  function cmpHide() { cmpD = null; if (cmpEl) { cmpEl.className = ''; var v = cmpEl.querySelector('video'); if (v) { v.pause(); v.removeAttribute('src'); v.load(); } cmpEl.innerHTML = ''; } }
  function cmpShow(d) {
    if (!d || typeof d.src !== 'string' || d.src.indexOf(BASE) !== 0 || !(+d.w > 0) || !(+d.h > 0)) { cmpHide(); return; }
    if (!cmpEl) {
      var st = document.createElement('style');
      st.textContent = '#leuin-cmp{position:fixed;z-index:2147481000;display:none;box-sizing:border-box;border:1px solid #9699E1;border-radius:16px;overflow:hidden;background:#fff;box-shadow:0 8px 24px rgba(80,84,170,.22);pointer-events:none;opacity:0;transition:opacity .18s}' +
        '#leuin-cmp.show{display:block}#leuin-cmp.on{opacity:1}' +
        '#leuin-cmp video{display:block;width:100%;height:100%;object-fit:contain}' +
        '#leuin-cmp span{position:absolute;right:10px;bottom:8px;color:#A4A5BF;font:600 12.5px/1.4 "Pretendard Variable",Pretendard,"Noto Sans KR","Malgun Gothic",sans-serif}';
      document.head.appendChild(st);
      cmpEl = document.createElement('div'); cmpEl.id = 'leuin-cmp'; document.body.appendChild(cmpEl);
      window.addEventListener('scroll', cmpPlace, { passive: true });
      window.addEventListener('resize', cmpHide);
    }
    cmpHide();
    cmpD = { x: +d.x, y: +d.y };
    cmpEl.style.width = Math.round(+d.w) + 'px'; cmpEl.style.height = Math.round(+d.h) + 'px';
    var v = document.createElement('video');
    v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.src = d.src;
    cmpEl.appendChild(v);
    if (d.label) { var sp = document.createElement('span'); sp.textContent = String(d.label); cmpEl.appendChild(sp); }
    cmpPlace();
    cmpEl.className = 'show';
    var on = function () { if (cmpD) cmpEl.className = 'show on'; };
    requestAnimationFrame(on); setTimeout(on, 60);
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  }

  /* 메뉴 이동 : 본문이 알려 준 위치(본문 iframe 안 y)로 아트머그 화면을 부드럽게 스크롤
     (아이폰 사파리는 다른 주소의 iframe 이 바깥 화면을 직접 스크롤하지 못해서 바깥에서 대신 함) */
  var scRaf = 0;
  /* 모바일 아트머그는 본문을 1500px 에서 접어 두고 '내용 더 보기' 버튼으로 펼침
     → 메뉴로 이동할 때는 먼저 펼쳐야 아래쪽(리깅 · 가격 · 신청서)까지 내려갈 수 있음 */
  function unfold() {
    var box = frame.closest ? frame.closest('.detailinfo') : null;
    if (!box) return;
    if (getComputedStyle(box).maxHeight === 'none' && box.scrollHeight <= box.clientHeight + 2) return;
    var btn = box.parentNode && box.parentNode.querySelector('.btn_open');
    if (btn && btn.offsetWidth) { try { btn.click(); } catch (e) {} }   /* 아트머그 쪽 상태도 '펼침'으로 */
    /* 버튼이 천천히 펼치거나 안 펼쳐도 바로 전체가 보이게 */
    box.style.setProperty('max-height', 'none', 'important');
    box.style.setProperty('height', 'auto', 'important');
    box.style.setProperty('transition', 'none', 'important');
    if (btn) btn.style.setProperty('display', 'none', 'important');
  }
  function hostScroll(d) {
    var y = +d.y, dur = Math.max(1, Math.min(1500, +d.dur || 700));
    if (!isFinite(y)) return;
    unfold();
    var start = window.pageYOffset, to = Math.max(0, Math.round(frame.getBoundingClientRect().top + start + y)), dist = to - start, t0 = 0;
    cancelAnimationFrame(scRaf);
    if (Math.abs(dist) < 2) return;
    function step(now) {
      if (!t0) t0 = now;
      var p = Math.min(1, (now - t0) / dur), k = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      window.scrollTo(0, Math.round(start + dist * k));
      if (p < 1) scRaf = requestAnimationFrame(step);
    }
    scRaf = requestAnimationFrame(step);
  }
  /* 손가락으로 화면을 만지면 진행 중인 메뉴 이동은 멈춤 */
  window.addEventListener('touchstart', function () { cancelAnimationFrame(scRaf); }, { passive: true });
  window.addEventListener('wheel', function () { cancelAnimationFrame(scRaf); }, { passive: true });

  /* 본문 높이 자동 조절 · 문의 창 열기 */
  function hello() { try { frame.contentWindow.postMessage({ leuinHost: 1 }, ORIGIN); } catch (er) {} }
  frame.addEventListener('load', hello);
  window.addEventListener('message', function (e) {
    if (e.origin !== ORIGIN || !e.data || e.source !== frame.contentWindow) return;
    if (e.data.leuinHello) { hello(); return; }
    /* '신청 내용 복사 후 문의글 작성' : 아트머그의 '작가에게 문의' 버튼을 눌러 화면 아래 문의 창(로그인 전이면 로그인 창)을 띄움 */
    /* 모바일 : 아트머그 모바일 문의 페이지로 이동 (아트머그 주소만 허용) */
    if (e.data.leuinGo) {
      var u = String(e.data.leuinGo);
      if (/^https:\/\/(www\.)?artmug\.kr\//.test(u)) location.href = u;
      return;
    }
    if (e.data.leuinInquiry) {
      var btns = document.querySelectorAll('p.btn_qna, .btn_qna'), qb = null;
      for (var i = 0; i < btns.length && !qb; i++) if (btns[i].offsetWidth) qb = btns[i];
      qb = qb || btns[0];
      if (qb) qb.click();
      return;
    }
    /* 사진 · 움짤 확대 보기 : 아트머그 화면 전체를 어둡게 하고 그 위에 크게 */
    if (e.data.leuinZoom) { zoom(e.data.leuinZoom); return; }
    if (e.data.leuinScroll) { hostScroll(e.data.leuinScroll); return; }
    if (typeof e.data === 'object' && 'leuinCmp' in e.data) { cmpShow(e.data.leuinCmp); return; }
    if (typeof e.data === 'object' && 'leuinTip' in e.data) { if (e.data.leuinTip) tipShow(e.data.leuinTip); else tipHide(); return; }
    var h = +e.data.leuinHeight;
    if (h > 100) frame.style.height = Math.ceil(h) + 'px';
  });
})();
