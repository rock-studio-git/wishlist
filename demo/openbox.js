(function () {
  'use strict';

  /* ============================================================
     P6 拆盲盒（客人态，v3.4）
     - 待拆盲盒（被采纳后 +1）→ 点击拆开 → 按 drop_rate 权重随机开出一枚勋章
     - 开出后记入已收集 user_medal；数量达标自动点亮勋章墙
     ============================================================ */

  var store = window.WishlistStore;
  var Medals = window.WishlistMedals;
  var $ = function (sel) { return document.querySelector(sel); };

  var account = store.getAccount();
  if (!account) {
    window.location.replace('claim.html');
    return;
  }

  var toast = $('#toast');
  var toastTimer = null;
  function showToast(message) {
    if (!toast || !message) return;
    toast.textContent = message;
    toast.classList.add('is-show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.classList.remove('is-show'); }, 1800);
  }

  var stateIdle = $('#stateIdle');
  var stateResult = $('#stateResult');
  var openBtn = $('#openBtn');
  var againBtn = $('#againBtn');
  var doneBtn = $('#doneBtn');
  var boxCountEl = $('#boxCount');

  /* v3.7：卡通盲盒主视觉（看齐勋章风格） */
  var artEl = $('#openboxArt');
  if (artEl && Medals) artEl.innerHTML = Medals.boxSVG(120);

  function refreshIdle() {
    var count = store.getPendingBox();
    boxCountEl.textContent = '待拆盲盒 ×' + count;
    openBtn.disabled = count <= 0;
    if (count <= 0) {
      openBtn.textContent = '暂无盲盒可拆';
    } else {
      openBtn.textContent = '拆开盲盒';
    }
  }

  function showResult(medal) {
    if (!medal) return;
    $('#resultMedal').innerHTML = Medals.medalSVG(medal, 96, true);
    $('#resultName').textContent = medal.name;
    $('#resultRarity').textContent = '稀有度 · ' + (Medals.RARITY_LABEL[medal.rarity] || medal.rarity);
    stateIdle.hidden = true;
    stateResult.hidden = false;

    var mine = store.getMyMedals();
    var count = mine[medal.id] || 0;
    if (count >= medal.light_threshold) {
      $('#resultLabel').textContent = '开出勋章 · 已点亮！';
    } else {
      $('#resultLabel').textContent = '开出勋章 · 还差 ' + (medal.light_threshold - count) + ' 枚点亮';
    }
  }

  function doOpen() {
    if (store.getPendingBox() <= 0) {
      showToast('暂无盲盒可拆，先去认真评论被采纳吧');
      return;
    }
    var medal = store.openBox(Medals.MEDALS);
    if (!medal) {
      showToast('勋章库未配置，请稍后再试');
      return;
    }
    showResult(medal);
    refreshIdle();
  }

  openBtn.addEventListener('click', doOpen);
  againBtn.addEventListener('click', function () {
    stateResult.hidden = true;
    stateIdle.hidden = false;
    refreshIdle();
  });
  doneBtn.addEventListener('click', function () {
    window.location.href = 'me.html';
  });

  $('#backBtn').addEventListener('click', function () {
    if (document.referrer) {
      window.history.back();
    } else {
      window.location.href = 'me.html';
    }
  });

  document.querySelectorAll('[data-toast]').forEach(function (el) {
    el.addEventListener('click', function () { showToast(el.dataset.toast); });
  });

  refreshIdle();
})();
