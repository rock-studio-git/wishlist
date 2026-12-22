(function () {
  'use strict';

  /* ============================================================
     icons.js —— 全站线性图标库（02 v3.6：文字 icon 化）
     - 统一 24×24 网格、描边 1.8（视觉 2px）、round cap/join、继承 currentColor
     - 供 index / detail 等页面复用；缺图标按 02 7.1 规则补画
     ============================================================ */

  function svg(inner, cls) {
    return '<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
  }

  /* 各图标 inner 路径（共享，供 meta 等按需加 class 复用） */
  var INNER = {
    /* 用户（参与数） */
    user: '<circle cx="12" cy="8.2" r="3.4"/><path d="M5 20c.8-3.8 3.6-5.7 7-5.7s6.2 1.9 7 5.7"/>',
    /* 评论（评论数） */
    comment: '<path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-5 4V6z"/>',
    /* 编辑 */
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/>',
    /* 删除 */
    del: '<path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/>',
    /* 回填结果 */
    fill: '<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.5 2.5 2.5 4.5-5.5"/>',
    /* 采纳（呼应送盲盒） */
    adopt: '<rect x="3.5" y="9" width="17" height="11" rx="2"/><path d="M3.5 13h17M12 9v11"/><path d="M12 9c-1.2-2.4-3.2-3.2-4.3-2.2-1 1 .3 2.2 4.3 2.2Zm0 0c1.2-2.4 3.2-3.2 4.3-2.2 1 1-.3 2.2-4.3 2.2Z"/>'
  };

  var ICONS = {
    user: svg(INNER.user),
    comment: svg(INNER.comment),
    edit: svg(INNER.edit),
    del: svg(INNER.del),
    fill: svg(INNER.fill),
    adopt: svg(INNER.adopt)
  };

  /* 卡片 / 详情页底部摘要：参与数 icon + 数字 · 评论数 icon + 数字（02 v3.6） */
  function meta(votes, comments) {
    return '' +
      '<span class="meta-item" aria-label="' + votes + ' 人参与">' + svg(INNER.user, 'meta-item__ic') + '<span class="meta-item__num">' + votes + '</span></span>' +
      '<span class="meta-dot" aria-hidden="true">·</span>' +
      '<span class="meta-item" aria-label="' + comments + ' 条评论">' + svg(INNER.comment, 'meta-item__ic') + '<span class="meta-item__num">' + comments + '</span></span>';
  }

  window.WishlistIcons = {
    ICONS: ICONS,
    meta: meta,
    icon: function (name) { return ICONS[name] || ''; }
  };
})();
