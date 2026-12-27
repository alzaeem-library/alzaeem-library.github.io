/* ============================================================
   الرئيسية: عنوان اليوم + إعلان اليوم
   ------------------------------------------------------------
   نفس منطق التاريخ اللي في شريط «آخر الجديد» (assets/js/ticker.js):
   اليوم بيتحسب من منتصف الليل بتوقيت الزائر، فالعنوان والإعلان
   بيتغيّروا مع بعض كل يوم من غير أي جدولة تانية.
   البيانات في data/home-daily.js — زوّد فيها براحتك.
   لو الجافاسكريبت متقفل، الصفحة بتفضل شغالة بالعنوان والإعلان
   اللي مكتوبين في الـ HTML.
   ============================================================ */
(function () {
  'use strict';

  var data = window.HOME_DAILY;
  if (!data) return;

  var heads = data.headline || [];
  var ads = data.ads || [];

  /* زي ticker.js: منتصف ليل اليوم بتوقيت الزائر */
  function today() {
    var d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  /* رقم اليوم من أول ١٩٧٠ — Math.round عشان فرق التوقيت الصيفي */
  function dayNumber() {
    return Math.round((today() - new Date(1970, 0, 1)) / 86400000);
  }

  var n = dayNumber();

  function pick(list, offset) {
    if (!list.length) return null;
    var i = ((n + offset) % list.length + list.length) % list.length;
    return list[i];
  }

  var head = pick(heads, 0);
  var titleEl = document.querySelector('[data-daily-title]');
  var leadEl = document.querySelector('[data-daily-lead]');
  if (head) {
    if (titleEl && head.t) titleEl.textContent = head.t;
    if (leadEl && head.s) leadEl.textContent = head.s;
  }

  var ad = pick(ads, 0);
  if (!ad) return;
  var img = document.querySelector('[data-daily-img]');
  var cap = document.querySelector('[data-daily-cap]');
  var link = document.querySelector('[data-daily-link]');
  if (img) {
    img.src = ad.img;
    if (ad.alt) img.alt = ad.alt;
  }
  if (cap && ad.cap) cap.textContent = ad.cap;
  if (link && ad.href) link.setAttribute('href', ad.href);
})();
