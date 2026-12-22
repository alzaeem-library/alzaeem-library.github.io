/* عرض المنشورات من ملف data/posts.js — مش محتاج تلمس الصفحات */
(function () {
  var MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

  function fmt(iso) {
    var p = String(iso || '').split('-');
    if (p.length !== 3) return '';
    var d = parseInt(p[2], 10), m = parseInt(p[1], 10) - 1, y = p[0];
    if (isNaN(d) || isNaN(m) || m < 0 || m > 11) return '';
    return ar(d + ' ' + MONTHS[m] + ' ' + y);
  }

  function ar(s) {
    return String(s).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function build(post) {
    var card = el('article', 'post-card');

    var imgs = post.images && post.images.length ? post.images : (post.image ? [post.image] : []);
    if (imgs.length === 1) {
      var media = el('a', 'post-media');
      media.href = imgs[0];
      var img = el('img');
      img.src = imgs[0];
      img.alt = post.alt || post.title || '';
      img.loading = 'lazy';
      img.width = 1080; img.height = 1350;
      media.appendChild(img);
      card.appendChild(media);
    } else if (imgs.length > 1) {
      var strip = el('div', 'post-strip');
      imgs.forEach(function (src, i) {
        var a = el('a');
        a.href = src;
        var im = el('img');
        im.src = src;
        im.alt = (post.alt || post.title || '') + ' — ' + (i + 1) + ' من ' + imgs.length;
        im.loading = 'lazy';
        im.width = 1080; im.height = 1350;
        a.appendChild(im);
        strip.appendChild(a);
      });
      card.appendChild(strip);
    }

    var body = el('div', 'post-body');
    var t = el('time', null, fmt(post.date) + (post.status === 'ready' ? ' · جاهز للنشر' : ''));
    t.setAttribute('datetime', post.date || '');
    body.appendChild(t);
    if (post.title) body.appendChild(el('h2', null, post.title));
    if (post.text) body.appendChild(el('p', null, post.text));
    card.appendChild(body);
    return card;
  }

  function render(target, posts, limit) {
    if (!target) return;
    var list = (posts || []).slice().sort(function (a, b) {
      return String(b.date || '').localeCompare(String(a.date || ''));
    });
    if (limit) list = list.slice(0, limit);
    target.innerHTML = '';
    list.forEach(function (p) { target.appendChild(build(p)); });
    if (!list.length) {
      var empty = el('p', 'section-sub', 'مفيش منشورات لسه.');
      target.appendChild(empty);
    }
  }


  // شغلنا: بيرسم الصور من data/work.js، ولو مفيش صور بيسيب القسم مخفي
  var workGrid = document.getElementById('work-grid');
  if (workGrid) {
    var items = window.WORK || [];
    var empty = document.getElementById('work-empty');
    if (!items.length) {
      if (empty) empty.hidden = false;
    } else {
      if (empty) empty.hidden = true;
      items.forEach(function (it) {
        var fig = document.createElement('figure');
        fig.className = 'work-item';
        var img = document.createElement('img');
        img.src = it.image;
        img.alt = it.caption || 'صورة من شغل المكتبة';
        img.loading = 'lazy';
        img.width = 1200; img.height = 900;
        fig.appendChild(img);
        if (it.caption) {
          var cap = document.createElement('figcaption');
          cap.textContent = it.caption;
          fig.appendChild(cap);
        }
        workGrid.appendChild(fig);
      });
    }
  }

  var all = window.POSTS || [];
  var published = all.filter(function (p) { return p.status !== 'ready'; });
  render(document.getElementById('posts-latest'), published.length ? published : all, 3);
  render(document.getElementById('posts-list'), all);
})();
