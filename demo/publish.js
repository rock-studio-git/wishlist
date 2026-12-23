(function () {
  'use strict';

  /* ============================================================
     P3 发布 / 编辑卡片（v3.2 → 第 10 步接真实接口）
     - 选项 A 必填；选项 B 可 AI 生成 / 手填 / 留空
     - 标题选填（≤60）；标签最多 3 个；图片最多 9 张
     - 编辑态：?id= 拉取后端预填并保存回原卡片
     ============================================================ */

  var api = window.WishlistApi;
  var $ = function (sel) { return document.querySelector(sel); };
  var $$ = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };

  var account = api.getAccount();
  if (!account) {
    window.location.replace('claim.html');
    return;
  }

  var params = new URLSearchParams(window.location.search);
  var editId = params.get('id');
  var editing = !!editId;

  var TAGS = ['数码', '穿搭', '美食', '生活', '职场', '恋爱', '学习', '游戏', '旅行', '家居'];
  var SAMPLE_IMAGES = [
    { src: 'assets/images/headphones.jpg', alt: '一副黑色头戴式耳机' },
    { src: 'assets/images/cat.jpg', alt: '趴在竹竿上的猫' },
    { src: 'assets/images/coffee.jpg', alt: '一杯拉花咖啡' },
    { src: 'assets/images/beach.jpg', alt: '海边度假' },
    { src: 'assets/images/cake.jpg', alt: '切块蛋糕甜品' },
    { src: 'assets/images/plants.jpg', alt: '窗边绿植' }
  ];
  var MAX_TAGS = 3;
  var MAX_IMAGES = 9;

  var state = { tags: [], images: [] };

  var navTitle = $('#navTitle');
  var backBtn = $('#backBtn');
  var optA = $('#optA');
  var optAError = $('#optAError');
  var optB = $('#optB');
  var aiBtn = $('#aiBtn');
  var titleInput = $('#titleInput');
  var titleCount = $('#titleCount');
  var chipsEl = $('#chips');
  var tagCount = $('#tagCount');
  var uploadGrid = $('#uploadGrid');
  var imgCount = $('#imgCount');
  var publishBtn = $('#publishBtn');
  var toast = $('#toast');
  var toastTimer = null;

  function showToast(message) {
    if (!toast || !message) return;
    toast.textContent = message;
    toast.classList.add('is-show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.classList.remove('is-show'); }, 1800);
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  /* ---------- 标题态（发布 / 编辑） ---------- */

  if (editing) {
    document.title = '愿望清单 · 编辑卡片';
    navTitle.textContent = '编辑卡片';
    publishBtn.textContent = '保存修改';
  }

  function syncTitleCount() {
    titleCount.textContent = titleInput.value.length + '/60';
  }

  /* ---------- 标签 Chip ---------- */

  function renderChips() {
    var full = state.tags.length >= MAX_TAGS;
    chipsEl.innerHTML = TAGS.map(function (tag) {
      var selected = state.tags.indexOf(tag) !== -1;
      var disabled = !selected && full;
      return '<button class="chip" type="button" data-tag="' + esc(tag) + '" aria-pressed="' + (selected ? 'true' : 'false') + '"' +
        (disabled ? ' disabled' : '') + '>' + esc(tag) + '</button>';
    }).join('');
    tagCount.textContent = state.tags.length + '/' + MAX_TAGS;
  }

  chipsEl.addEventListener('click', function (event) {
    var chip = event.target.closest ? event.target.closest('.chip') : null;
    if (!chip || chip.disabled) return;
    var tag = chip.getAttribute('data-tag');
    var index = state.tags.indexOf(tag);
    if (index !== -1) {
      state.tags.splice(index, 1);
    } else if (state.tags.length < MAX_TAGS) {
      state.tags.push(tag);
    }
    renderChips();
  });

  /* ---------- 图片网格 ---------- */

  function renderImages() {
    var html = state.images.map(function (img, index) {
      return '' +
        '<div class="upload-cell">' +
          '<img src="' + esc(img.src) + '" alt="' + esc(img.alt) + '" width="300" height="300">' +
          '<button class="upload-cell__remove" type="button" data-remove-image="' + index + '" aria-label="移除第 ' + (index + 1) + ' 张图片">' +
            '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">' +
              '<path d="m2.5 2.5 7 7m0-7-7 7"/>' +
            '</svg>' +
          '</button>' +
        '</div>';
    }).join('');

    if (state.images.length < MAX_IMAGES) {
      html += '' +
        '<button class="upload-cell upload-add" type="button" id="addImage" aria-label="添加图片">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">' +
            '<path d="M12 5v14M5 12h14"/>' +
          '</svg>' +
          '<span>添加图片</span>' +
        '</button>';
    }

    uploadGrid.innerHTML = html;
    imgCount.textContent = state.images.length + '/' + MAX_IMAGES;
    var limitEl = document.getElementById('imgLimitError');
    if (limitEl) limitEl.hidden = state.images.length < MAX_IMAGES;
  }

  uploadGrid.addEventListener('click', function (event) {
    var target = event.target;
    if (!target.closest) return;
    if (target.closest('#addImage')) {
      if (state.images.length >= MAX_IMAGES) return;
      var sample = SAMPLE_IMAGES[state.images.length % SAMPLE_IMAGES.length];
      state.images.push({ src: sample.src, alt: sample.alt });
      renderImages();
      return;
    }
    var removeBtn = target.closest('[data-remove-image]');
    if (removeBtn) {
      var index = Number(removeBtn.getAttribute('data-remove-image'));
      if (!isNaN(index)) {
        state.images.splice(index, 1);
        renderImages();
      }
    }
  });

  /* ---------- AI 生成选项 B（Demo 演示） ---------- */

  var aiRound = 0;

  var TAG_HINTS = [
    [/数码|耳机|手机|电脑|键盘|相机/, ['数码']],
    [/穿搭|衣服|鞋|包|裙子|外套/, ['穿搭']],
    [/美食|吃|餐厅|下厨|外卖|火锅|奶茶/, ['美食']],
    [/生活|租房|买房|家居|通勤|搬家/, ['生活']],
    [/职场|工作|大厂|公司|offer|跳槽|加班/, ['职场']],
    [/恋爱|对象|相亲|见家长|约会/, ['恋爱']],
    [/学习|课|书|考|读|考研|雅思/, ['学习']],
    [/游戏|手游|主机|switch|ps5/, ['游戏']],
    [/旅行|旅游|海边|露营|出发|看海|假期/, ['旅行']],
    [/家居|装修|家电|床|沙发/, ['家居']]
  ];

  function suggestTags(text) {
    if (!text) return [];
    var hints = [];
    TAG_HINTS.forEach(function (pair) {
      if (pair[0].test(text)) hints.push(pair[1][0]);
    });
    return hints.slice(0, 2);
  }

  function applyTagHints(text) {
    if (!text || state.tags.length) return;
    var hints = suggestTags(text);
    if (hints.length) {
      state.tags = hints.filter(function (t) { return TAGS.indexOf(t) !== -1; }).slice(0, MAX_TAGS);
      renderChips();
    }
  }

  function aiSuggest(text) {
    var pairs = [
      [/买|入手|换新|购/, ['先不买，过两周再看还想不想要', '买，早买早用，别反复纠结']],
      [/去|出发|旅行|露营|看海|搬/, ['先不去，等下次假期再去', '去，机会和体验比计划更重要']],
      [/工作|offer|大厂|公司|上班|杭州|成都/, ['选稳的那边，先站稳再跳', '选能让你成长更快的那边']],
      [/吃|餐厅|下厨|外卖|做饭/, ['自己动手，省钱也安心', '直接买现成的，省时间']],
      [/学|课|书|考|读/, ['先学起来，边学边看效果', '先停一停，把基础打牢']]
    ];
    for (var i = 0; i < pairs.length; i += 1) {
      if (pairs[i][0].test(text)) {
        var list = pairs[i][1];
        return list[aiRound++ % list.length];
      }
    }
    var generic = ['先缓一缓，过两周再决定', '换个更省钱的做法', '维持现在，把钱和时间留给自己', '问问信任的人，再听自己一次'];
    return generic[aiRound++ % generic.length];
  }

  aiBtn.addEventListener('click', function () {
    var text = optA.value.trim();
    if (!text) {
      showToast('先写下选项 A，再让 AI 补 B');
      optA.focus();
      return;
    }
    optB.value = aiSuggest(text);
    aiBtn.textContent = '换一个';
  });

  /* ---------- 标题计数 / 选项 A 错误清除 ---------- */

  titleInput.addEventListener('input', syncTitleCount);

  optA.addEventListener('input', function () {
    if (optA.value.trim()) {
      optA.classList.remove('is-error');
      optAError.hidden = true;
    }
    applyTagHints(optA.value.trim());
  });

  /* ---------- 发布 / 保存 ---------- */

  function validate() {
    if (!optA.value.trim()) {
      optA.classList.add('is-error');
      optAError.hidden = false;
      optA.focus();
      return false;
    }
    return true;
  }

  publishBtn.addEventListener('click', function () {
    if (publishBtn.disabled) return;
    if (!validate()) return;

    var payload = {
      a: optA.value.trim(),
      b: optB.value.trim(),
      title: titleInput.value.trim(),
      tags: state.tags.slice(),
      images: state.images.slice()
    };

    publishBtn.disabled = true;

    if (editing) {
      api.updateFeed(editId, payload).then(function () {
        api.setFlash('已保存修改');
        window.location.href = 'detail.html?id=' + encodeURIComponent(editId);
      }).catch(function (err) {
        publishBtn.disabled = false;
        showToast(err.message);
      });
      return;
    }

    api.createFeed(payload).then(function () {
      openPublishSuccess();
    }).catch(function (err) {
      publishBtn.disabled = false;
      showToast(err.message);
    });
  });

  /* ---------- 发布成功弹窗：获得 1 个盲盒 ---------- */

  var publishSuccess = $('#publishSuccess');
  var publishSuccessArt = $('#publishSuccessArt');

  function openPublishSuccess() {
    if (window.WishlistMedals) {
      publishSuccessArt.innerHTML = window.WishlistMedals.boxSVG(72);
    }
    publishSuccess.hidden = false;
    $('#publishSuccessOk').focus();
  }

  $('#publishSuccessOk').addEventListener('click', function () {
    window.location.href = 'index.html';
  });

  /* ---------- 返回 / 胶囊 ---------- */

  backBtn.addEventListener('click', function () {
    window.location.href = editing ? 'detail.html?id=' + encodeURIComponent(editId) : 'index.html';
  });

  $$('[data-toast]').forEach(function (el) {
    el.addEventListener('click', function () { showToast(el.dataset.toast); });
  });

  /* ---------- 初始化（编辑态异步预填） ---------- */

  function init() {
    if (!editing) {
      renderChips();
      renderImages();
      syncTitleCount();
      return;
    }
    api.getFeed(editId).then(function (card) {
      optA.value = card.options.a || '';
      optB.value = card.options.b || '';
      titleInput.value = card.title || '';
      state.tags = (card.tags || []).slice(0, MAX_TAGS);
      state.images = (card.images || []).slice(0, MAX_IMAGES);
      renderChips();
      renderImages();
      syncTitleCount();
    }).catch(function (err) {
      showToast(err.message || '加载失败');
    });
  }

  init();
})();
