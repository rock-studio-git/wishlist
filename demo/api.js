/* ============================================================
   愿望清单 · 统一数据访问层（第 10 步联调，03 v1.2）
   - 唯一运行时模式：http（fetch 后端 /api）
   - 字段映射：后端 snake_case → 前端 camelCase 视图，集中在本文档
   - 认证：token + user 存 localStorage，自动附带 Authorization
   - 401 时清 token 回领取页
   ============================================================ */

(function () {
  'use strict';

  var BASE = '/api';
  var KEY_AUTH = 'wishlist.auth'; // { token, user }

  /* ---------- 本地认证缓存 ---------- */

  function readAuth() {
    try {
      var raw = localStorage.getItem(KEY_AUTH);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function writeAuth(auth) {
    try { localStorage.setItem(KEY_AUTH, JSON.stringify(auth)); } catch (e) { /* ignore */ }
  }

  function clearAuth() {
    try { localStorage.removeItem(KEY_AUTH); } catch (e) { /* ignore */ }
  }

  /* ---------- 字段映射（后端 snake_case → 前端视图） ---------- */

  function parseAvatar(avatar) {
    try {
      var o = JSON.parse(avatar || '{}');
      return { initial: o.initial || '?', color: o.color || 1 };
    } catch (e) {
      return { initial: '?', color: 1 };
    }
  }

  function timeAgo(ts) {
    if (!ts) return '';
    var diff = Math.floor(Date.now() / 1000) - ts;
    if (diff < 60) return '刚刚';
    if (diff < 3600) return Math.floor(diff / 60) + ' 分钟前';
    if (diff < 86400) return Math.floor(diff / 3600) + ' 小时前';
    if (diff < 172800) return '昨天';
    return Math.floor(diff / 86400) + ' 天前';
  }

  function feedToView(f) {
    var owner = f.owner || {};
    var av = parseAvatar(owner.avatar);
    return {
      id: f.feed_id,
      owner_id: owner.user_id,
      author: owner.username || '匿名',
      initial: av.initial,
      color: av.color,
      time: timeAgo(f.created_at),
      status: f.status,
      title: f.title || '',
      options: { a: f.option_a || '', b: f.option_b || '' },
      images: (f.images || []).map(function (src) { return { src: src, alt: '' }; }),
      tags: f.tags || [],
      votes: f.votes || null,
      vote_count: f.vote_count || 0,
      reason_count: f.reason_count || 0,
      end_type: f.end_type,
      final_vote: f.final_vote
    };
  }

  function commentToView(c) {
    var author = c.author || {};
    var av = parseAvatar(author.avatar);
    return {
      id: c.comment_id,
      user_id: author.user_id,
      name: author.username || '匿名',
      initial: av.initial,
      color: av.color,
      vote: c.vote,
      text: c.text || '',
      time: timeAgo(c.created_at),
      adopted: !!c.is_adopted,
      withdrawn: c.status === 'withdrawn'
    };
  }

  function userToView(u) {
    var av = parseAvatar(u.avatar);
    return { user_id: u.user_id, name: u.username, initial: av.initial, color: av.color };
  }

  /* ---------- 请求封装 ---------- */

  function request(method, path, body) {
    var auth = readAuth();
    var headers = { 'Content-Type': 'application/json' };
    if (auth && auth.token) headers.Authorization = 'Bearer ' + auth.token;

    var opts = { method: method, headers: headers };
    if (body !== undefined) opts.body = JSON.stringify(body);

    return fetch(BASE + path, opts).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (json) {
        if (res.status === 401) {
          clearAuth();
          if (window.location.pathname.indexOf('claim.html') === -1) window.location.replace('claim.html');
          var authErr = new Error('登录已失效，请重新领取');
          authErr.code = 'UNAUTHORIZED';
          throw authErr;
        }
        if (!res.ok) {
          var errInfo = (json && json.error) || {};
          var err = new Error(errInfo.message || ('请求失败（' + res.status + '）'));
          err.code = errInfo.code;
          throw err;
        }
        return json.data;
      });
    });
  }

  /* ---------- 接口方法 ---------- */

  function claim() {
    return request('POST', '/auth/claim').then(function (data) {
      var user = userToView(data.user);
      writeAuth({ token: data.token, user: user });
      return user;
    });
  }

  function getAccount() {
    var auth = readAuth();
    return auth && auth.user ? auth.user : null;
  }

  function getMe() {
    return request('GET', '/users/me').then(userToView);
  }

  function listFeeds() {
    return request('GET', '/feeds').then(function (list) {
      return list.map(feedToView);
    });
  }

  function getFeed(id) {
    return request('GET', '/feeds/' + encodeURIComponent(id)).then(function (d) {
      var view = feedToView(d);
      view.has_voted = !!d.has_voted;
      view.my_vote = d.my_vote || null;
      view.comments = (d.comments || []).map(commentToView);
      return view;
    });
  }

  function createFeed(payload) {
    var images = (payload.images || []).map(function (img) { return img.src; });
    return request('POST', '/feeds', {
      title: payload.title,
      option_a: payload.a,
      option_b: payload.b,
      tags: payload.tags,
      images: images
    }).then(function (d) { return d.feed_id; });
  }

  function updateFeed(id, payload) {
    var images = (payload.images || []).map(function (img) { return img.src; });
    return request('PATCH', '/feeds/' + encodeURIComponent(id), {
      title: payload.title,
      option_a: payload.a,
      option_b: payload.b,
      tags: payload.tags,
      images: images
    });
  }

  function deleteFeed(id) {
    return request('DELETE', '/feeds/' + encodeURIComponent(id));
  }

  function vote(id, data) {
    return request('POST', '/feeds/' + encodeURIComponent(id) + '/votes', {
      vote: data.vote,
      text: data.text
    });
  }

  function withdraw(id) {
    return request('POST', '/feeds/' + encodeURIComponent(id) + '/votes/withdraw');
  }

  function adopt(id, commentId) {
    return request('POST', '/feeds/' + encodeURIComponent(id) + '/adopt', { comment_id: commentId });
  }

  function fillResult(id, vote) {
    return request('POST', '/feeds/' + encodeURIComponent(id) + '/fill', { vote: vote });
  }

  function deleteComment(commentId) {
    return request('DELETE', '/comments/' + encodeURIComponent(commentId));
  }

  function getMyBox() {
    return request('GET', '/me/box');
  }

  function openBox() {
    return request('POST', '/me/box/open');
  }

  function getMyMedals() {
    return request('GET', '/users/me/medals');
  }

  function getUserMedals(userId) {
    return request('GET', '/users/' + encodeURIComponent(userId) + '/medals');
  }

  function getUser(userId) {
    return request('GET', '/users/' + encodeURIComponent(userId)).then(function (d) {
      var av = parseAvatar(d.avatar);
      return {
        user_id: d.user_id,
        name: d.username,
        initial: av.initial,
        color: av.color,
        is_bot: d.is_bot,
        lit_medal_count: d.lit_medal_count,
        feed_count: d.feed_count
      };
    });
  }

  function getUserFeeds(userId) {
    return request('GET', '/users/' + encodeURIComponent(userId) + '/feeds').then(function (d) {
      return (d.feeds || []).map(feedToView);
    });
  }

  /* M-06：批量取评论作者已点亮勋章 id，返回 { userId: ['m1','m3',...] } */
  function getMedalsForUsers(userIds) {
    var unique = [];
    userIds.forEach(function (id) {
      if (id && unique.indexOf(id) === -1) unique.push(id);
    });
    var map = {};
    return Promise.all(unique.map(function (id) {
      return getUserMedals(id).then(function (list) {
        map[id] = (list || []).map(function (m) { return m.medal_id; });
      }).catch(function () {
        map[id] = [];
      });
    })).then(function () { return map; });
  }

  /* ---------- 跨页提示（发布成功 / 删除卡片等） ---------- */

  function setFlash(message) {
    try { localStorage.setItem('wishlist.flash', message); } catch (e) { /* ignore */ }
  }

  function takeFlash() {
    var m = null;
    try {
      m = localStorage.getItem('wishlist.flash');
      if (m) localStorage.removeItem('wishlist.flash');
    } catch (e) { /* ignore */ }
    return m;
  }

  window.WishlistApi = {
    claim: claim,
    getAccount: getAccount,
    getMe: getMe,
    listFeeds: listFeeds,
    getFeed: getFeed,
    createFeed: createFeed,
    updateFeed: updateFeed,
    deleteFeed: deleteFeed,
    vote: vote,
    withdraw: withdraw,
    adopt: adopt,
    fillResult: fillResult,
    deleteComment: deleteComment,
    getMyBox: getMyBox,
    openBox: openBox,
    getMyMedals: getMyMedals,
    getUserMedals: getUserMedals,
    getUser: getUser,
    getUserFeeds: getUserFeeds,
    getMedalsForUsers: getMedalsForUsers,
    setFlash: setFlash,
    takeFlash: takeFlash
  };
})();
