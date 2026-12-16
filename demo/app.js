(function () {
  'use strict';

  var $ = function (sel, scope) { return (scope || document).querySelector(sel); };
  var $$ = function (sel, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(sel)); };

  var page = $('#page');
  var skeleton = $('#skeleton');
  var feed = $('#feed');
  var feedEnd = $('#feedEnd');
  var empty = $('#empty');
  var emptyTitle = $('#emptyTitle');
  var tagbar = $('#tagbar');
  var toast = $('#toast');
  var cards = $$('.card');
  var tabs = $$('.tag-tab');

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. 首屏骨架屏 → 展示 Feed ---------- */

  function updateFeedMeta(visibleCount) {
    var count = typeof visibleCount === 'number'
      ? visibleCount
      : cards.filter(function (card) { return !card.hidden; }).length;
    var hasCards = count > 0;

    feed.classList.toggle('is-hidden', !hasCards);
    feedEnd.hidden = !hasCards;
    empty.classList.toggle('is-show', !hasCards);
  }

  function revealFeed() {
    skeleton.hidden = true;
    feed.hidden = false;
    updateFeedMeta();
  }

  if (reduceMotion) {
    revealFeed();
  } else {
    window.setTimeout(revealFeed, 420);
  }

  /* ---------- 2. Toast（6.10） ---------- */

  var toastTimer = null;

  function showToast(message) {
    if (!message || !toast) return;
    toast.textContent = message;
    toast.classList.add('is-show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-show');
    }, 1800);
  }

  /* ---------- 3. 标签筛选（PRD 2.2-B #8：按标签筛选） ---------- */

  var activeTag = '全部';

  function applyFilter() {
    var visible = 0;

    cards.forEach(function (card) {
      var tags = (card.dataset.tags || '').split(' ');
      var hit = activeTag === '全部' || tags.indexOf(activeTag) !== -1;
      card.hidden = !hit;
      if (hit) visible += 1;
    });

    if (!visible && emptyTitle) {
      emptyTitle.textContent = '「' + activeTag + '」下还很安静';
    }
    updateFeedMeta(visible);
  }

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      activeTag = tab.dataset.tag;
      tabs.forEach(function (item) {
        item.setAttribute('aria-selected', String(item === tab));
      });
      applyFilter();

      // 若用户已滚到列表深处，回到筛选栏位置
      if (page && tagbar && page.scrollTop > tagbar.offsetTop) {
        page.scrollTo({ top: tagbar.offsetTop, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
    });
  });

  /* ---------- 4. 卡片与占位入口 ---------- */

  cards.forEach(function (card) {
    function openDetail() {
      showToast('详情页随后产出，先确认首页视觉吧');
    }

    card.addEventListener('click', openDetail);
    card.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openDetail();
      }
    });
  });

  $$('[data-toast]').forEach(function (el) {
    el.addEventListener('click', function () {
      showToast(el.dataset.toast);
    });
  });
})();
