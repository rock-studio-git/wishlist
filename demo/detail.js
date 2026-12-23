(function () {
  'use strict';

  /* ============================================================
     P2 卡片详情（v3.2 → 第 10 步接真实接口）
     - 客人态：未投票 / 已投票 + 已结束只读
     - 主人态：实时票数 + 采纳评论 / 删除评论 / 编辑卡片 / 删除卡片 / 回填结果
     - 数据：api.getFeed（后端 /api/feeds/:id）
     ============================================================ */

  var $ = function (sel, scope) { return (scope || document).querySelector(sel); };
  var $$ = function (sel, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(sel)); };

  var api = window.WishlistApi;
  var account = api.getAccount();

  var params = new URLSearchParams(window.location.search);
  var cardId = params.get('id') || '1';

  /* ---------- 运行时状态（load 后填充） ---------- */
  var card = null;       // api.getFeed 返回的 view（字段与渲染层对齐）
  var comments = [];
  var finalChoice = null;
  var isOwner = false;
  var hasVoted = false;
  var myVote = null;
  var boxCount = 0;
  var medalMap = {};     // { userId: [medalId,...] }（M-06 真实勋章）

  var state = { selected: null };

  var root = $('#detailRoot');
  var toast = $('#toast');
  var toastTimer = null;

  /* ---------- 工具 ---------- */

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function showToast(message) {
    if (!message || !toast) return;
    toast.textContent = message;
    toast.classList.add('is-show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.classList.remove('is-show'); }, 1800);
  }

  function avatarHtml(initial, color, extraClass) {
    return '<span class="avatar' + (extraClass ? ' ' + extraClass : '') + '" style="background:var(--color-avatar-' + color + ')" aria-hidden="true">' + esc(initial) + '</span>';
  }

  function metaHtml(votes, comments) {
    return (window.WishlistIcons && window.WishlistIcons.meta)
      ? window.WishlistIcons.meta(votes, comments)
      : (votes + ' 人参与 · ' + comments + ' 条评论');
  }

  function iconBtnHtml(id, iconName, label, cls) {
    var ic = (window.WishlistIcons && window.WishlistIcons.ICONS) || {};
    return '<button class="icon-btn ' + cls + '" type="button"' + (id ? ' id="' + id + '"' : '') + ' aria-label="' + label + '" title="' + label + '">' + (ic[iconName] || '') + '</button>';
  }

  function voteLabel(key) {
    if (key === 'a') return '投了 A';
    if (key === 'b') return '投了 B';
    return '都不选';
  }

  function optionText(key) {
    if (key === 'none') return '都不选';
    return card.options[key] || '等评论者补充';
  }

  function totalVotes() {
    return card.vote_count || 0;
  }

  function commentTotal() {
    return comments.filter(function (c) { return !c.withdrawn; }).length;
  }

  function finalChoiceText(vote) {
    if (vote === 'none') return '都不选';
    return vote.toUpperCase() + ' ' + optionText(vote);
  }

  function buildFinalChoice() {
    if (card.status !== 'ended') return null;
    if (card.end_type === 'adopted' && card.final_vote) {
      return { vote: card.final_vote, text: finalChoiceText(card.final_vote), source: 'adopt' };
    }
    if (card.end_type === 'fill' && card.final_vote) {
      return { vote: card.final_vote, text: finalChoiceText(card.final_vote), source: 'fill' };
    }
    return null; // timeout
  }

  /* ---------- 渲染片段 ---------- */

  function optionDefs() {
    return [
      { key: 'a', label: optionText('a'), aside: '', empty: !card.options.a },
      { key: 'b', label: optionText('b'), aside: '', empty: !card.options.b },
      { key: 'none', label: '都不选', aside: '（维持现状）', empty: false }
    ];
  }

  function renderOptions() {
    return optionDefs().map(function (opt) {
      return '' +
        '<button class="vote-opt vote-opt--' + opt.key + '" type="button" data-vote="' + opt.key + '" aria-pressed="false">' +
          '<span class="vote-opt__dot" aria-hidden="true"></span>' +
          '<span class="vote-opt__main">' +
            '<span class="vote-opt__text' + (opt.empty ? ' vote-opt__text--empty' : '') + '">' + esc(opt.label) +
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

  function renderWithdrawAction() {
    if (isOwner || card.status !== 'ongoing' || !hasVoted) return '';
    return '<div class="vote-withdraw"><button class="link-btn" type="button" id="withdrawVoteBtn">撤回重投</button></div>';
  }

  function renderOwnerActions() {
    var ended = card.status === 'ended';
    return '' +
      '<div class="owner-actions' + (ended ? ' owner-actions--ended' : '') + '">' +
        (ended ? '' : iconBtnHtml('fillResultBtn', 'fill', '回填结果', 'icon-btn--fill')) +
        (ended ? '' : iconBtnHtml('editCardBtn', 'edit', '编辑卡片', 'icon-btn--edit')) +
        iconBtnHtml('deleteCardBtn', 'del', '删除卡片', 'icon-btn--delete') +
      '</div>';
  }

  function renderBoxNote() {
    if (!isOwner) return '';
    var boxIcon = (window.WishlistMedals && window.WishlistMedals.boxSVG) ? window.WishlistMedals.boxSVG(20) : '';
    return '<p class="owner-box-note"><span class="owner-box-note__ic" aria-hidden="true">' + boxIcon + '</span>可送盲盒 <strong>×' + boxCount + '</strong>' + (boxCount === 0 ? ' · 暂无盲盒可送' : '') + '</p>';
  }

  function renderAdoptNote() {
    if (card.status !== 'ended') return '';
    var final = finalChoice;
    if (!final) {
      return '<div class="adopt-note adopt-note--timeout"><strong>已结束</strong><span>· 超时未采纳</span></div>';
    }
    var finalText = final.vote === 'none' ? '都不选' : final.text;
    if (final.source === 'fill') {
      return '<div class="adopt-note"><strong>最终选择</strong><span>· ' + esc(finalText) + '</span></div>';
    }
    return '<div class="adopt-note"><strong>已采纳</strong><span>· 最终选择：' + esc(finalText) + '</span></div>';
  }

  /* M-06：评论者勋章位（昵称右侧，真实勋章，≤3 枚 +N） */
  function commentMedalsHtml(c) {
    if (!window.WishlistMedals) return '';
    var ids = medalMap[c.user_id] || [];
    if (!ids.length) return '';
    var shown = ids.slice(0, 3);
    var extra = ids.length - shown.length;
    var svgs = shown.map(function (id) {
      var medal = window.WishlistMedals.getMedal(id);
      return medal ? window.WishlistMedals.medalSVG(medal, 24, true) : '';
    }).join('');
    var more = extra > 0 ? '<span class="comment__medals-more">+' + extra + '</span>' : '';
    return '<span class="comment__medals" aria-label="' + esc(c.name) + ' 的勋章">' + svgs + more + '</span>';
  }

  function renderComment(c) {
    var cls = 'comment' + (c.adopted ? ' comment--adopted' : '') + (c.withdrawn ? ' comment--withdrawn' : '');
    var voteBadge = c.withdrawn ? '' : '<span class="comment__vote comment__vote--' + c.vote + '">' + voteLabel(c.vote) + '</span>';
    var adoptedBadge = c.adopted ? '<span class="badge badge--adopted">已采纳</span>' : '';
    var ops = '';
    if (isOwner && !c.withdrawn) {
      ops = '<span class="comment__ops">' +
        (card.status === 'ongoing' && !c.adopted
          ? '<button class="icon-btn icon-btn--adopt" type="button" data-adopt="' + esc(c.id) + '" aria-label="采纳' + esc(c.name) + '的评论" title="采纳">' + ((window.WishlistIcons && window.WishlistIcons.ICONS.adopt) || '') + '</button>'
          : '') +
        '<button class="icon-btn icon-btn--delete" type="button" data-delete-comment="' + esc(c.id) + '" aria-label="删除' + esc(c.name) + '的评论" title="删除">' + ((window.WishlistIcons && window.WishlistIcons.ICONS.del) || '') + '</button>' +
        '</span>';
    }
    var textHtml = c.withdrawn ? '该评论已撤回' : (c.text ? esc(c.text) : '<span class="comment__text--empty">（未写理由）</span>');

    return '' +
      '<article class="' + cls + '">' +
        '<header class="comment__head">' +
          avatarHtml(c.initial, c.color, 'avatar--sm') +
          '<div class="comment__who">' +
            '<div class="comment__line">' +
              '<span class="comment__name">' + esc(c.name) + '</span>' +
              commentMedalsHtml(c) +
              voteBadge +
            '</div>' +
            '<span class="comment__time">' + esc(c.time) + '</span>' +
          '</div>' +
          adoptedBadge +
          ops +
        '</header>' +
        '<p class="comment__text">' + textHtml + '</p>' +
      '</article>';
  }

  function renderCommentsHTML() {
    var active = comments.filter(function (c) { return !c.withdrawn; });
    if (!active.length) {
      if (isOwner) {
        return '<p class="comments__empty">' + (card.status === 'ended' ? '还没有评论' : '还没人支招，等路过的人来投一票') + '</p>';
      }
      return '<p class="comments__empty">还没人支招，来说两句？</p>';
    }
    return comments.map(renderComment).join('');
  }

  function renderHead() {
    var who =
      '<span class="card__who">' +
        '<span class="card__line"><span class="card__name">' + esc(card.author) + '</span></span>' +
        '<span class="card__time">' + esc(card.time) + '</span>' +
      '</span>';
    var info = avatarHtml(card.initial, card.color, '') + who;
    var head = isOwner
      ? info
      : '<button class="card__author" type="button" data-author="' + esc(card.owner_id) + '" aria-label="查看作者主页">' + info + '</button>';
    var ended = card.status === 'ended';
    return '' +
      '<header class="card__head">' +
        head +
        '<span class="badge ' + (ended ? 'badge--ended' : 'badge--ongoing') + '">' + (ended ? '已结束' : '进行中') + '</span>' +
      '</header>';
  }

  function renderDetail() {
    var ended = card.status === 'ended';
    var shareIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="18" cy="5.5" r="2.4"/><circle cx="6" cy="12" r="2.4"/><circle cx="18" cy="18.5" r="2.4"/>' +
      '<path d="m8.2 10.8 7.6-4.2M8.2 13.2l7.6 4.2"/></svg>';

    return '' +
      '<article class="detail-card">' +
        renderHead() +
        '<div class="card__well">' +
          (card.title ? '<h2 class="card__title">' + esc(card.title) + '</h2>' : '') +
          renderMedia() +
          renderTags() +
        '</div>' +
        '<section class="vote" id="vote" aria-label="投票区">' +
          '<p class="vote__caption" id="voteCaption"></p>' +
          '<div class="vote__list" role="group" aria-label="三选一">' + renderOptions() + '</div>' +
          (!isOwner && !ended ? renderForm() : '') +
          (!isOwner && !ended ? renderWithdrawAction() : '') +
          renderAdoptNote() +
          (isOwner ? renderBoxNote() : '') +
          (isOwner ? renderOwnerActions() : '') +
        '</section>' +
        '<footer class="detail-meta">' +
          '<span class="card__meta" id="detailMeta">' + metaHtml(totalVotes(), commentTotal()) + '</span>' +
          '<button class="link-btn" type="button" id="shareBtn" aria-label="分享卡片">' + shareIcon + '分享</button>' +
        '</footer>' +
      '</article>' +
      '<section class="comments" aria-label="评论区">' +
        '<h2 class="comments__head">评论<span id="commentCount">· ' + commentTotal() + '</span></h2>' +
        '<div id="commentList">' + renderCommentsHTML() + '</div>' +
      '</section>';
  }

  /* ---------- 更新 UI ---------- */

  function updateVoteUI(animate) {
    var voteEl = root.querySelector('#vote');
    var voteCaption = root.querySelector('#voteCaption');
    var submitBtn = root.querySelector('#submitBtn');
    var voteForm = root.querySelector('#voteForm');
    if (!voteEl) return;

    var total = totalVotes();
    var votesData = card.votes || { a: 0, b: 0, none: 0 };
    var ended = card.status === 'ended';
    var revealed = isOwner || ended || hasVoted;

    voteEl.classList.toggle('is-revealed', revealed);
    voteEl.classList.toggle('is-locked', revealed);

    if (voteCaption) {
      if (isOwner) {
        voteCaption.textContent = total + ' 人参与';
      } else if (ended) {
        voteCaption.textContent = total + ' 人参与 · 投票已结束';
      } else if (hasVoted) {
        voteCaption.textContent = total + ' 人参与 · 票数已解锁';
      } else {
        voteCaption.textContent = '已有 ' + total + ' 人参与';
      }
    }

    $$('.vote-opt', voteEl).forEach(function (row) {
      var key = row.dataset.vote;
      var count = votesData[key] || 0;
      var pct = total ? Math.round((count / total) * 100) : 0;

      row.disabled = revealed;
      row.classList.toggle('is-selected', !revealed && state.selected === key);
      row.classList.toggle('is-mine', revealed && !isOwner && myVote && myVote.vote === key);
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

    var withdrawBtn = root.querySelector('#withdrawVoteBtn');
    if (withdrawBtn) {
      withdrawBtn.hidden = !(revealed && !isOwner && card.status === 'ongoing' && hasVoted);
    }
  }

  function updateMeta() {
    var count = commentTotal();
    var detailMeta = root.querySelector('#detailMeta');
    var commentCountEl = root.querySelector('#commentCount');
    if (detailMeta) detailMeta.innerHTML = metaHtml(totalVotes(), count);
    if (commentCountEl) commentCountEl.textContent = '· ' + count;
  }

  function renderAll() {
    root.innerHTML = renderDetail();
    updateVoteUI(false);
    updateMeta();
  }

  /* ---------- 加载数据 ---------- */

  function load() {
    api.getFeed(cardId).then(function (view) {
      card = view;
      comments = view.comments || [];
      hasVoted = !!view.has_voted;
      myVote = view.my_vote || null;
      isOwner = !!account && view.owner_id === account.user_id;
      finalChoice = buildFinalChoice();

      var ids = comments.map(function (c) { return c.user_id; });
      var boxP = isOwner ? api.getMyBox() : Promise.resolve({ box_count: 0 });

      return Promise.all([api.getMedalsForUsers(ids), boxP]).then(function (results) {
        medalMap = results[0];
        boxCount = results[1].box_count || 0;
        renderAll();
      });
    }).catch(function (err) {
      showToast(err.message || '加载失败');
      root.innerHTML = '<p class="comments__empty">卡片加载失败，可能已被删除</p>';
    });
  }

  /* ---------- 写操作（调用后 reload） ---------- */

  function submitVote() {
    if (isOwner || card.status !== 'ongoing' || hasVoted || !state.selected) return;
    var key = state.selected;
    var reasonInput = root.querySelector('#reasonInput');
    var text = reasonInput ? reasonInput.value.trim() : '';

    api.vote(cardId, { vote: key, text: text }).then(function () {
      state.selected = null;
      showToast('已记下你这一票');
      load();
    }).catch(function (err) { showToast(err.message); });
  }

  function withdrawComment() {
    api.withdraw(cardId).then(function () {
      showToast('已撤回，可以重新选择');
      load();
    }).catch(function (err) { showToast(err.message); });
  }

  function doAdopt(id) {
    if (!isOwner || card.status !== 'ongoing') return;
    if (boxCount <= 0) {
      showToast('暂无盲盒可送，请先发帖获得盲盒');
      return;
    }
    api.adopt(cardId, id).then(function () {
      showToast('已采纳，盲盒已送出');
      load();
    }).catch(function (err) { showToast(err.message); });
  }

  function doFillResult(key) {
    if (!isOwner || card.status !== 'ongoing') return;
    api.fillResult(cardId, key).then(function () {
      showToast('已回填结果，卡片已结束');
      load();
    }).catch(function (err) { showToast(err.message); });
  }

  function doDeleteComment(id) {
    if (!isOwner) return;
    api.deleteComment(id).then(function () {
      showToast('评论已删除');
      load();
    }).catch(function (err) { showToast(err.message); });
  }

  function doDeleteCard() {
    api.deleteFeed(cardId).then(function () {
      api.setFlash('卡片已删除');
      window.location.href = 'index.html';
    }).catch(function (err) { showToast(err.message); });
  }

  /* ---------- Dialog ---------- */

  var dialog = $('#dialog');
  var dialogTitle = $('#dialogTitle');
  var dialogDesc = $('#dialogDesc');
  var dialogConfirm = $('#dialogConfirm');
  var dialogAction = null;
  var lastFocus = null;

  function openDialog(opts) {
    if (!dialog) return;
    dialogTitle.textContent = opts.title;
    dialogDesc.innerHTML = opts.desc;
    dialogConfirm.textContent = opts.confirmText;
    dialogConfirm.classList.toggle('btn--danger', !!opts.danger);
    dialogConfirm.classList.toggle('btn--primary', !opts.danger);
    dialogAction = opts.onConfirm || null;
    lastFocus = document.activeElement;
    dialog.hidden = false;
    dialogConfirm.focus();
  }

  function closeDialog() {
    if (!dialog || dialog.hidden) return;
    dialog.hidden = true;
    dialogAction = null;
    if (lastFocus && typeof lastFocus.focus === 'function' && document.contains(lastFocus)) {
      lastFocus.focus();
    }
  }

  function openAdoptDialog(id) {
    openDialog({
      title: '采纳这条评论？',
      desc: '采纳后卡片将结束，并向对方送出 1 个盲盒。',
      confirmText: '采纳',
      danger: false,
      onConfirm: function () { doAdopt(id); }
    });
  }

  function openFillResultDialog() {
    var selected = null;
    function buildDesc() {
      var opts = [['a', 'A ' + optionText('a')], ['b', 'B ' + optionText('b')], ['none', '都不选（维持现状）']];
      return '<div class="fill-options">' + opts.map(function (pair) {
        return '<button class="fill-opt' + (selected === pair[0] ? ' is-selected' : '') + '" type="button" data-fill="' + pair[0] + '">' + esc(pair[1]) + '</button>';
      }).join('') + '</div>';
    }
    openDialog({
      title: '回填最终选择？',
      desc: buildDesc(),
      confirmText: '确定',
      danger: false,
      onConfirm: function () { if (selected) doFillResult(selected); }
    });

    dialogConfirm.disabled = true;
    function onClick(e) {
      var btn = e.target.closest ? e.target.closest('[data-fill]') : null;
      if (!btn) return;
      selected = btn.getAttribute('data-fill');
      dialogDesc.innerHTML = buildDesc();
      dialogConfirm.disabled = false;
    }
    dialogDesc.addEventListener('click', onClick);
  }

  function openDeleteCommentDialog(id) {
    openDialog({
      title: '删除这条评论？',
      desc: '删除后不可恢复；已采纳的评论被删除后不追回盲盒。',
      confirmText: '删除',
      danger: true,
      onConfirm: function () { doDeleteComment(id); }
    });
  }

  function openDeleteCardDialog() {
    openDialog({
      title: '删除这张卡片？',
      desc: '删除后卡片不再出现在广场，评论与票数一并移除。',
      confirmText: '删除',
      danger: true,
      onConfirm: doDeleteCard
    });
  }

  /* ---------- 事件委托 ---------- */

  root.addEventListener('click', function (event) {
    var target = event.target;
    if (!target || !target.closest) return;

    var authorBtn = target.closest('[data-author]');
    if (authorBtn) {
      window.location.href = 'user.html?id=' + encodeURIComponent(authorBtn.getAttribute('data-author'));
      return;
    }

    if (target.closest('#shareBtn')) {
      showToast('分享图随后产出（P8）');
      return;
    }

    if (target.closest('#editCardBtn')) {
      window.location.href = 'publish.html?id=' + encodeURIComponent(cardId);
      return;
    }

    if (target.closest('#fillResultBtn')) {
      openFillResultDialog();
      return;
    }

    if (target.closest('#deleteCardBtn')) {
      openDeleteCardDialog();
      return;
    }

    var adoptBtn = target.closest('[data-adopt]');
    if (adoptBtn) {
      openAdoptDialog(adoptBtn.getAttribute('data-adopt'));
      return;
    }

    var deleteCommentBtn = target.closest('[data-delete-comment]');
    if (deleteCommentBtn) {
      openDeleteCommentDialog(deleteCommentBtn.getAttribute('data-delete-comment'));
      return;
    }

    if (target.closest('#withdrawVoteBtn')) {
      withdrawComment();
      return;
    }

    if (target.closest('#submitBtn')) {
      submitVote();
      return;
    }

    var row = target.closest('.vote-opt');
    if (row) {
      var voteEl = root.querySelector('#vote');
      if (isOwner || card.status !== 'ongoing' || hasVoted) return;
      if (voteEl && !voteEl.contains(row)) return;
      var key = row.dataset.vote;
      state.selected = state.selected === key ? null : key;
      updateVoteUI(false);
    }
  });

  root.addEventListener('input', function (event) {
    if (event.target && event.target.id === 'reasonInput') {
      var reasonCount = root.querySelector('#reasonCount');
      if (reasonCount) reasonCount.textContent = event.target.value.length + '/300';
    }
  });

  if (dialog) {
    dialog.addEventListener('click', function (event) {
      if (event.target.closest('[data-dialog-cancel]')) {
        closeDialog();
        return;
      }
      if (event.target.closest('#dialogConfirm')) {
        if (dialogConfirm.disabled) return;
        var action = dialogAction;
        closeDialog();
        if (action) action();
      }
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !dialog.hidden) closeDialog();
    });
  }

  var backBtn = $('#backBtn');
  if (backBtn) {
    backBtn.addEventListener('click', function () {
      window.location.href = 'index.html';
    });
  }

  $$('[data-toast]').forEach(function (el) {
    el.addEventListener('click', function () { showToast(el.dataset.toast); });
  });

  /* ---------- 启动 ---------- */

  load();
})();
