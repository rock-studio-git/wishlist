(function () {
  'use strict';

  /* ============================================================
     P6 拆盲盒（客人态，v3.4 → 第 10 步接真实接口）
     - 待拆盲盒（被采纳后 +1）→ 点击拆开 → 后端按 drop_rate 权重开勋章
     - 开出后记入已收集；数量达标自动点亮勋章墙
     ============================================================ */

  var api = window.WishlistApi;
  var Medals = window.WishlistMedals;
  var $ = function (sel) { return document.querySelector(sel); };

  var account = api.getAccount();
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
    api.getMyBox().then(function (box) {
      var count = box.pending_count || 0;
      boxCountEl.textContent = '待拆盲盒 ×' + count;
      openBtn.disabled = count <= 0;
      openBtn.textContent = count <= 0 ? '暂无盲盒可拆' : '拆开盲盒';
    }).catch(function () {
      boxCountEl.textContent = '待拆盲盒 ×0';
      openBtn.disabled = true;
      openBtn.textContent = '暂无盲盒可拆';
    });
  }

  function showResult(medal, backendMedal, item) {
    if (!medal) return;
    $('#resultMedal').innerHTML = Medals.medalSVG(medal, 96, true);
    $('#resultName').textContent = medal.name;
    $('#resultRarity').textContent = '稀有度 · ' + (Medals.RARITY_LABEL[medal.rarity] || medal.rarity);
    stateIdle.hidden = true;
    stateResult.hidden = false;

    var count = item ? item.count : 0;
    var threshold = item ? item.light_threshold : backendMedal.light_threshold;
    if (count >= threshold) {
      $('#resultLabel').textContent = '开出勋章 · 已点亮！';
    } else {
      $('#resultLabel').textContent = '开出勋章 · 还差 ' + (threshold - count) + ' 枚点亮';
    }
  }

  function doOpen() {
    openBtn.disabled = true;
    api.getMyBox().then(function (box) {
      if ((box.pending_count || 0) <= 0) {
        openBtn.disabled = false;
        showToast('暂无盲盒可拆，先去认真评论被采纳吧');
        return null;
      }
      return api.openBox();
    }).then(function (res) {
      if (!res) return;
      var medalId = res.medal.medal_id;
      var frontendMedal = Medals.getMedal(medalId);
      if (!frontendMedal) {
        showToast('勋章库未配置，请稍后再试');
        refreshIdle();
        return;
      }
      return api.getMyMedals().then(function (list) {
        var item = null;
        list.forEach(function (m) { if (m.medal_id === medalId) item = m; });
        showResult(frontendMedal, res.medal, item);
        refreshIdle();
      });
    }).catch(function (err) {
      openBtn.disabled = false;
      showToast(err.message || '拆盒失败');
      refreshIdle();
    });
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
