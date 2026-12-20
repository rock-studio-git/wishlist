(function () {
  'use strict';

  var $ = function (sel, scope) { return (scope || document).querySelector(sel); };
  var $$ = function (sel, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(sel)); };

  /* ============================================================
     P2 卡片详情（v3.1 初版：客人态 未投票 / 已投票 + 已结束只读）
     数据与 P1 广场 6 张样本卡一致：参与数 = vote_a + vote_b + vote_none；
     评论数 = 评论列表条数（已撤回的占位不计）。
     ============================================================ */

  var CARDS = {
    '1': {
      author: '阿栗', initial: '阿', color: 1, time: '12 分钟前', status: 'ongoing',
      title: '毕业第一份工作：去大厂卷，还是去小公司做全栈？',
      options: { a: '去大厂，平台和履历更稳', b: '去小公司，什么都能上手' },
      images: [],
      tags: ['职场', '学习'],
      votes: { a: 71, b: 45, none: 12 },
      comments: [
        { name: '丁一', initial: '丁', color: 5, vote: 'a', text: '大厂前三年累，但履历和做事方法能带走。', time: '1 分钟前' },
        { name: '小满', initial: '小', color: 3, vote: 'b', text: '小公司能独立负责一块，成长更快，看你想练什么。', time: '4 分钟前' },
        { name: '老周', initial: '老', color: 8, vote: 'none', text: '先看两边给的钱差多少，差得多就别纠结了。', time: '9 分钟前' },
        { name: '夏夏', initial: '夏', color: 7, vote: 'a', text: '我选大厂，先去把视野打开，不喜欢再跳。', time: '11 分钟前' }
      ]
    },
    '2': {
      author: '反向旅行家', initial: '反', color: 4, time: '28 分钟前', status: 'ongoing',
      title: '预算 800：先买降噪耳机，还是攒着请假去海边？',
      options: { a: '买头戴降噪耳机', b: '攒着请假去看海' },
      images: [{ src: 'assets/cover-headphones.svg', alt: '耳机与海边假期的插画' }],
      tags: ['数码', '旅行'],
      votes: { a: 52, b: 37, none: 7 },
      comments: [
        { name: 'Kai', initial: 'K', color: 2, vote: 'b', text: '耳机天天用，但看海是回忆，我选海。', time: '3 分钟前' },
        { name: '阿栗', initial: '阿', color: 1, vote: 'a', text: '通勤 40 分钟，降噪真的能救命。', time: '9 分钟前' },
        { name: 'Momo', initial: 'M', color: 6, vote: 'b', text: '请假去海边，回来还能再攒钱买耳机。', time: '18 分钟前' }
      ]
    },
    '3': {
      author: '凌晨三点', initial: '凌', color: 7, time: '2 小时前', status: 'ended',
      title: '周末两天：去露营看日出，还是宅家补觉？',
      options: { a: '去露营看日出', b: '宅家补觉点外卖' },
      images: [],
      tags: ['旅行', '生活'],
      votes: { a: 27, b: 31, none: 6 },
      comments: [
        { name: '橘子汽水', initial: '橘', color: 5, vote: 'b', text: '连续加班两周了，先补觉。露营可以下个周末。', time: '1 小时前', adopted: true },
        { name: '老周', initial: '老', color: 8, vote: 'a', text: '去露营，看日出比补觉更解压。', time: '1 小时前' },
        { name: '小满', initial: '小', color: 3, vote: 'b', text: '宅家点个热汤面，睡到自然醒最幸福。', time: '2 小时前' }
      ]
    },
    '4': {
      author: 'Momo', initial: 'M', color: 6, time: '3 小时前', status: 'ongoing',
      title: '租房：离公司近的老破小，还是远一点的新小区？',
      options: { a: '老破小，通勤 10 分钟', b: '新小区，通勤 50 分钟' },
      images: [
        { src: 'assets/room-1.svg', alt: '老小区窗边的绿植' },
        { src: 'assets/room-2.svg', alt: '傍晚的新小区' },
        { src: 'assets/room-3.svg', alt: '沙发与落地灯' }
      ],
      tags: ['生活', '职场'],
      votes: { a: 49, b: 34, none: 4 },
      comments: [
        { name: 'Kai', initial: 'K', color: 2, vote: 'a', text: '通勤 10 分钟，每天多睡半小时，值不值你自己算。', time: '13 分钟前' },
        { name: '丁一', initial: '丁', color: 5, vote: 'b', text: '新小区安静，住得舒服，通勤就当听播客。', time: '40 分钟前' },
        { name: '阿栗', initial: '阿', color: 1, vote: 'a', text: '老破小先确认水压和隔音，没问题就选近的。', time: '1 小时前' }
      ]
    },
    '5': {
      author: '小满', initial: '小', color: 3, time: '5 小时前', status: 'ongoing',
      title: '第一次见家长：下厨做一桌，还是直接订餐厅？',
      options: { a: '自己下厨，显得有诚意', b: '订家好餐厅，大家都轻松' },
      images: [],
      tags: ['恋爱', '美食'],
      votes: { a: 29, b: 19, none: 4 },
      comments: [
        { name: '凌晨三点', initial: '凌', color: 7, vote: 'a', text: '在家做一道拿手菜，再配两个熟菜，诚意拉满。', time: '20 分钟前' },
        { name: '反向旅行家', initial: '反', color: 4, vote: 'b', text: '第一次见面去餐厅不容易翻车，聊天也自在。', time: '1 小时前' },
        { name: 'Momo', initial: 'M', color: 6, vote: 'a', text: '提前问清对方忌口，下厨很加分。', time: '2 小时前' }
      ]
    },
    '6': {
      author: 'Kai', initial: 'K', color: 2, time: '昨天 21:14', status: 'ongoing',
      title: '夏天通勤：买电动车，还是办地铁月卡？',
      options: { a: '买电动车，说走就走', b: '地铁月卡，风雨无阻' },
      images: [],
      tags: ['职场', '生活'],
      votes: { a: 22, b: 15, none: 4 },
      comments: [
        { name: '小满', initial: '小', color: 3, vote: 'a', text: '电动车夏天真的很爽，注意充电和防晒。', time: '1 小时前' },
        { name: '丁一', initial: '丁', color: 5, vote: 'b', text: '先算一下雨天你会不会打车，再决定。', time: '2 小时前' }
      ]
    }
  };

  /* ---------- 2. 工具 ---------- */

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function avatarHtml(initial, color, extraClass) {
    return '<span class="avatar' + (extraClass ? ' ' + extraClass : '') + '" style="background:var(--color-avatar-' + color + ')" aria-hidden="true">' + esc(initial) + '</span>';
  }

  function voteLabel(key) {
    if (key === 'a') return '投了 A';
    if (key === 'b') return '投了 B';
    return '都不选';
  }

  /* ---------- 3. 取数与本地状态 ---------- */

  var params = new URLSearchParams(window.location.search);
  var cardId = params.get('id');
  var card = CARDS[cardId] || CARDS['1'];

  var votes = { a: card.votes.a, b: card.votes.b, none: card.votes.none };
  var comments = card.comments.map(function (c) {
    return {
      name: c.name, initial: c.initial, color: c.color, vote: c.vote, text: c.text,
      time: c.time, adopted: !!c.adopted, mine: false, withdrawn: false
    };
  });
  var state = { selected: null, voted: null, myComment: null };

  function totalVotes() {
    return votes.a + votes.b + votes.none;
  }

  function commentTotal() {
    return comments.filter(function (c) { return !c.withdrawn; }).length;
  }

  /* ---------- 4. 渲染 ---------- */

  function optionDefs() {
    return [
      { key: 'a', label: card.options.a, aside: '' },
      { key: 'b', label: card.options.b, aside: '' },
      { key: 'none', label: '都不选', aside: '（维持现状）' }
    ];
  }

  function renderOptions() {
    return optionDefs().map(function (opt) {
      return '' +
        '<button class="vote-opt vote-opt--' + opt.key + '" type="button" data-vote="' + opt.key + '" aria-pressed="false">' +
          '<span class="vote-opt__dot" aria-hidden="true"></span>' +
          '<span class="vote-opt__main">' +
            '<span class="vote-opt__text">' + esc(opt.label) +
              (opt.aside ? '<span class="vote-opt__aside">' + opt.aside + '</span>' : '') +
            '</span>' +
            '<span class="vote-opt__bar" aria-hidden="true"><i></i></span>' +
          '</span>' +
          '<span class="vote-opt__side">' +
            '<span class="vote-opt__count"></span>' +
            '<span class="vote-opt__mine">我投的</span>' +
            '<span class="vote-opt__check" aria-hidden="true">' +
              '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                '<path d="m4.5 10.4 3.6 3.6 7.4-8"/>' +
              '</svg>' +
            '</span>' +
          '</span>' +
        '</button>';
    }).join('');
  }

  function renderMedia() {
    if (!card.images.length) return '';
    if (card.images.length === 1) {
      var one = card.images[0];
      return '<div class="media media--single"><img src="' + esc(one.src) + '" alt="' + esc(one.alt) + '" width="800" height="600"></div>';
    }
    return '<div class="media media--grid">' + card.images.map(function (img) {
      return '<img src="' + esc(img.src) + '" alt="' + esc(img.alt) + '" width="300" height="300">';
    }).join('') + '</div>';
  }

  function renderTags() {
    if (!card.tags.length) return '';
    return '<div class="detail-tags">' + card.tags.map(function (tag) {
      return '<span class="tag">#' + esc(tag) + '</span>';
    }).join('') + '</div>';
  }

  function renderForm() {
    return '' +
      '<div class="vote-form" id="voteForm">' +
        '<div class="reason">' +
          '<textarea class="reason__input" id="reasonInput" maxlength="300" rows="3" placeholder="说说你的理由（选填，最多 300 字）" aria-label="投票理由（选填）"></textarea>' +
          '<span class="reason__count" id="reasonCount">0/300</span>' +
        '</div>' +
        '<button class="btn btn--primary" type="button" id="submitBtn" disabled>提交选择</button>' +
      '</div>';
  }

  function renderAdoptNote() {
    if (card.status !== 'ended') return '';
    var adopted = null;
    comments.forEach(function (c) { if (c.adopted) adopted = c; });
    if (!adopted) return '';
    var finalText = adopted.vote === 'none' ? '都不选' : adopted.vote.toUpperCase() + ' ' + card.options[adopted.vote];
    return '<div class="adopt-note"><strong>已采纳</strong><span>· 最终选择：' + esc(finalText) + '</span></div>';
  }

  function renderComment(c) {
    var cls = 'comment' + (c.adopted ? ' comment--adopted' : '') + (c.withdrawn ? ' comment--withdrawn' : '');
    var voteBadge = c.withdrawn ? '' : '<span class="comment__vote comment__vote--' + c.vote + '">' + voteLabel(c.vote) + '</span>';
    var adoptedBadge = c.adopted ? '<span class="badge badge--adopted">已采纳</span>' : '';
    var withdrawBtn = (c.mine && card.status === 'ongoing' && !c.adopted && !c.withdrawn)
      ? '<button class="link-btn" type="button" data-withdraw aria-label="撤回我的评论">撤回</button>'
      : '';
    var textHtml = c.withdrawn ? '该评论已撤回' : esc(c.text);

    return '' +
      '<article class="' + cls + '">' +
        '<header class="comment__head">' +
          avatarHtml(c.initial, c.color, 'avatar--sm') +
          '<div class="comment__who">' +
            '<div class="comment__line">' +
              '<span class="comment__name">' + esc(c.name) + '</span>' +
              voteBadge +
            '</div>' +
            '<span class="comment__time">' + esc(c.time) + '</span>' +
          '</div>' +
          adoptedBadge +
          withdrawBtn +
        '</header>' +
        '<p class="comment__text">' + textHtml + '</p>' +
      '</article>';
  }

  function renderCommentsHTML() {
    if (!comments.some(function (c) { return !c.withdrawn; })) {
      return '<p class="comments__empty">还没人支招，来说两句？</p>';
    }
    return comments.map(renderComment).join('');
  }

  function renderDetail() {
    var isEnded = card.status === 'ended';
    var total = totalVotes();
    var shareIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="18" cy="5.5" r="2.4"/><circle cx="6" cy="12" r="2.4"/><circle cx="18" cy="18.5" r="2.4"/>' +
      '<path d="m8.2 10.8 7.6-4.2M8.2 13.2l7.6 4.2"/></svg>';

    return '' +
      '<article class="detail-card">' +
        '<header class="card__head">' +
          avatarHtml(card.initial, card.color, '') +
          '<div class="card__who">' +
            '<div class="card__line"><span class="card__name">' + esc(card.author) + '</span></div>' +
            '<span class="card__time">' + esc(card.time) + '</span>' +
          '</div>' +
          '<span class="badge ' + (isEnded ? 'badge--ended' : 'badge--ongoing') + '">' + (isEnded ? '已结束' : '进行中') + '</span>' +
        '</header>' +
        '<div class="card__well">' +
          '<h2 class="card__title">' + esc(card.title) + '</h2>' +
          renderMedia() +
          renderTags() +
        '</div>' +
        '<section class="vote" id="vote" aria-label="投票区">' +
          '<p class="vote__caption" id="voteCaption">' + (isEnded ? total + ' 人参与 · 投票已结束' : '已有 ' + total + ' 人参与') + '</p>' +
          '<div class="vote__list" role="group" aria-label="三选一">' + renderOptions() + '</div>' +
          (isEnded ? '' : renderForm()) +
          renderAdoptNote() +
        '</section>' +
        '<footer class="detail-meta">' +
          '<span class="card__meta" id="detailMeta">' + total + ' 人参与 · ' + commentTotal() + ' 条评论</span>' +
          '<button class="link-btn" type="button" id="shareBtn" aria-label="分享卡片">' + shareIcon + '分享</button>' +
        '</footer>' +
      '</article>' +
      '<section class="comments" aria-label="评论区">' +
        '<h2 class="comments__head">评论<span id="commentCount">· ' + commentTotal() + '</span></h2>' +
        '<div id="commentList">' + renderCommentsHTML() + '</div>' +
      '</section>';
  }

  /* ---------- 5. 挂载与交互 ---------- */

  var root = $('#detailRoot');
  var toast = $('#toast');
  var toastTimer = null;

  root.innerHTML = renderDetail();

  var voteEl = $('#vote');
  var voteCaption = $('#voteCaption');
  var voteForm = $('#voteForm');
  var reasonInput = $('#reasonInput');
  var reasonCount = $('#reasonCount');
  var submitBtn = $('#submitBtn');
  var detailMeta = $('#detailMeta');
  var commentList = $('#commentList');
  var commentCountEl = $('#commentCount');
  var shareBtn = $('#shareBtn');
  var backBtn = $('#backBtn');

  function showToast(message) {
    if (!message || !toast) return;
    toast.textContent = message;
    toast.classList.add('is-show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-show');
    }, 1800);
  }

  function updateVoteUI(animate) {
    var total = totalVotes();
    var revealed = card.status === 'ended' || state.voted !== null;

    if (voteEl) {
      voteEl.classList.toggle('is-revealed', revealed);
      voteEl.classList.toggle('is-locked', revealed);
    }
    if (voteCaption) {
      if (card.status === 'ended') {
        voteCaption.textContent = total + ' 人参与 · 投票已结束';
      } else if (state.voted) {
        voteCaption.textContent = total + ' 人参与 · 票数已解锁';
      } else {
        voteCaption.textContent = '已有 ' + total + ' 人参与';
      }
    }

    $$('.vote-opt', voteEl).forEach(function (row) {
      var key = row.dataset.vote;
      var count = votes[key];
      var pct = total ? Math.round((count / total) * 100) : 0;

      row.disabled = revealed;
      row.classList.toggle('is-selected', !revealed && state.selected === key);
      row.classList.toggle('is-mine', revealed && state.voted === key);
      row.setAttribute('aria-pressed', String(!revealed && state.selected === key));

      var countEl = $('.vote-opt__count', row);
      if (countEl) countEl.textContent = count + ' 票';
      var bar = $('.vote-opt__bar i', row);
      if (bar) {
        if (revealed) {
          if (animate) {
            bar.style.width = '0%';
            window.requestAnimationFrame(function () {
              window.requestAnimationFrame(function () { bar.style.width = pct + '%'; });
            });
          } else {
            bar.style.width = pct + '%';
          }
        } else {
          bar.style.width = '0%';
        }
      }
    });

    if (submitBtn) submitBtn.disabled = !state.selected;
    if (voteForm) voteForm.hidden = revealed;
  }

  function updateMeta() {
    var count = commentTotal();
    if (detailMeta) detailMeta.textContent = totalVotes() + ' 人参与 · ' + count + ' 条评论';
    if (commentCountEl) commentCountEl.textContent = '· ' + count;
  }

  function renderComments() {
    if (commentList) commentList.innerHTML = renderCommentsHTML();
  }

  function submitVote() {
    if (card.status !== 'ongoing' || state.voted || !state.selected) return;
    var key = state.selected;
    votes[key] += 1;
    state.voted = key;

    var text = reasonInput ? reasonInput.value.trim() : '';
    if (text) {
      if (state.myComment) {
        state.myComment.vote = key;
        state.myComment.text = text;
        state.myComment.time = '刚刚';
        state.myComment.withdrawn = false;
      } else {
        state.myComment = {
          name: '我', initial: '我', color: 1, vote: key, text: text,
          time: '刚刚', adopted: false, mine: true, withdrawn: false
        };
        comments.unshift(state.myComment);
      }
    }

    updateVoteUI(true);
    renderComments();
    updateMeta();
    showToast('已记下你这一票');
  }

  function withdrawComment() {
    if (!state.myComment || state.myComment.adopted) return;
    if (state.voted) votes[state.voted] -= 1;
    state.voted = null;
    state.selected = null;
    if (reasonInput) reasonInput.value = '';
    if (reasonCount) reasonCount.textContent = '0/300';
    state.myComment.withdrawn = true;

    updateVoteUI(false);
    renderComments();
    updateMeta();
    showToast('已撤回，可以重新选择');
  }

  if (voteEl) {
    voteEl.addEventListener('click', function (event) {
      var row = event.target.closest ? event.target.closest('.vote-opt') : null;
      if (!row || !voteEl.contains(row)) return;
      if (card.status !== 'ongoing' || state.voted) return;
      var key = row.dataset.vote;
      state.selected = state.selected === key ? null : key;
      updateVoteUI(false);
    });
  }

  if (voteForm) {
    voteForm.addEventListener('click', function (event) {
      if (event.target.closest('#submitBtn')) submitVote();
    });
  }

  if (reasonInput) {
    reasonInput.addEventListener('input', function () {
      if (reasonCount) reasonCount.textContent = reasonInput.value.length + '/300';
    });
  }

  if (commentList) {
    commentList.addEventListener('click', function (event) {
      if (event.target.closest('[data-withdraw]')) withdrawComment();
    });
  }

  if (shareBtn) {
    shareBtn.addEventListener('click', function () {
      showToast('分享图随后产出（P8）');
    });
  }

  if (backBtn) {
    backBtn.addEventListener('click', function () {
      window.location.href = 'index.html';
    });
  }

  $$('[data-toast]').forEach(function (el) {
    el.addEventListener('click', function () {
      showToast(el.dataset.toast);
    });
  });

  renderComments();
  updateVoteUI(false);
  updateMeta();
})();
