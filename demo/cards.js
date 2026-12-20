/* ============================================================
   愿望清单 · 6 张样本卡数据（P1 广场与 P2 详情共用）
   v3.2：从 detail.js 抽出，P5 他人主页也按作者读取
   ============================================================ */

(function () {
  'use strict';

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

  window.WISHLIST_CARDS = CARDS;
})();
