/* عرض المنشورات من ملف data/posts.js — مش محتاج تلمس الصفحات */
(function () {
  var ADDRESS_TEXT = "شارع العبارة، جنب مسجد الشيخ حمزة، قرية المتانيا، مركز العياط، محافظة الجيزة";
  var ADDRESS_MAP_URL = "https://www.google.com/maps/search/?api=1&query=%D9%85%D9%83%D8%AA%D8%A8%D8%A9+%D8%A7%D9%84%D8%B2%D8%B9%D9%8A%D9%85+%D9%84%D9%84%D8%AE%D8%AF%D9%85%D8%A7%D8%AA+%D8%A7%D9%84%D8%A5%D9%84%D9%83%D8%AA%D8%B1%D9%88%D9%86%D9%8A%D8%A9&query_place_id=ChIJO4wWVXW5WRQRJ86dEeyZ8Kw";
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
    if (post.text) {
      var postText = el('p', null, post.text);
      var textNode = postText.firstChild;
      var addressAt = textNode && textNode.nodeValue ? textNode.nodeValue.indexOf(ADDRESS_TEXT) : -1;
      if (addressAt >= 0) {
        var markerAt = textNode.nodeValue.lastIndexOf('📍', addressAt);
        var mapLink = el('a', 'address-map-link', '📍');
        mapLink.href = ADDRESS_MAP_URL;
        mapLink.target = '_blank';
        mapLink.rel = 'noopener';
        mapLink.setAttribute('aria-label', 'افتح موقع المكتبة على خرائط Google Maps');
        mapLink.title = 'افتح موقع المكتبة على خرائط Google Maps';
        if (markerAt >= 0 && textNode.nodeValue.slice(markerAt + 1, addressAt).trim() === '') {
          var markerNode = textNode.splitText(markerAt);
          markerNode.splitText(1);
          postText.replaceChild(mapLink, markerNode);
        } else {
          var afterAddress = textNode.splitText(addressAt + ADDRESS_TEXT.length);
          postText.insertBefore(mapLink, afterAddress);
        }
      }
      body.appendChild(postText);
    }
    var btns = post.buttons && post.buttons.length
      ? post.buttons
      : (post.link ? [{ href: post.link, text: post.linkText || 'افتح اللينك' }] : []);
    btns.forEach(function (b, i) {
      var cta = el('a', 'btn ' + (b.style === 'soft' ? 'btn-soft' : 'btn-gold'), b.text);
      if (b.style === 'soft') {
        cta.style.background = '#fff';
        cta.style.color = 'var(--navy)';
        cta.style.border = '2px solid rgba(11,43,76,.35)';
      }
      cta.href = b.href;
      cta.style.marginTop = i === 0 ? '14px' : '10px';
      cta.style.display = 'inline-block';
      body.appendChild(cta);
    });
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



  // قائمة الموبايل
  function bindMenu() {
    var panel = document.getElementById('menu-panel');
    var t = document.querySelector('.nav-toggle');
    var mb = document.querySelector('.mobile-menu-btn');
    if (!panel) return;
    function setOpen(open) {
      panel.hidden = !open;
      if (t) t.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (mb) mb.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    }
    function toggle() { setOpen(panel.hidden); }
    if (t) t.addEventListener('click', toggle);
    if (mb) mb.addEventListener('click', toggle);
    panel.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') setOpen(false);
      else if (e.target === panel) setOpen(false);
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindMenu);
  else bindMenu();

  // صفحات المصادر: وظائف، خدمات حكومية، أدوات ذكاء اصطناعي
  function srcCard(it, badge) {
    var card = document.createElement('article');
    card.className = 'src-card';
    var h = document.createElement('h3');
    var a = document.createElement('a');
    a.href = it.url; a.target = '_blank'; a.rel = 'noopener';
    a.textContent = it.name;
    h.appendChild(a);
    if (badge) {
      var b = document.createElement('span');
      b.className = 'src-badge ' + (badge === 'free' ? 'is-free' : badge === 'paid' ? 'is-paid' : 'is-mix');
      b.textContent = badge === 'free' ? 'مجاني' : badge === 'paid' ? 'مدفوع' : 'فيه مجاني';
      h.appendChild(b);
    }
    card.appendChild(h);
    var p2 = document.createElement('p');
    p2.textContent = it.line;
    card.appendChild(p2);
    return card;
  }

  function fillList(id, items, badgeKey) {
    var box = document.getElementById(id);
    if (!box) return;
    items.forEach(function (it) { box.appendChild(srcCard(it, badgeKey ? it[badgeKey] : null)); });
    var chk = document.getElementById(id + '-checked');
    if (chk) chk.textContent = (window.JOBS || window.GOV || window.AI || {}).checked || '';
  }

  fillList('jobs-list', (window.JOBS || {}).sources || []);
  fillList('gov-list', (window.GOV || {}).sources || []);
  fillList('ai-list', (window.AI || {}).tools || [], 'price');

  var courseBox = document.getElementById('courses-list');
  if (courseBox) {
    var lessons = (window.COURSES || {}).lessons || [];
    if (!lessons.length) {
      var n = document.createElement('div');
      n.className = 'empty-note';
      n.innerHTML = '<p><strong>الدروس لسه بتتكتب.</strong></p><p>أول ما تخلص أول دورة، هتنزل هنا بشرح مبسّط بالعربي، خطوة خطوة. لو عندك سؤال بخصوص حاجة معينة، ابعتلنا على واتساب وإحنا نجاوبك.</p>';
      courseBox.appendChild(n);
    } else {
      lessons.forEach(function (l) {
        var c = document.createElement('article');
        c.className = 'src-card';
        var h3 = document.createElement('h3');
        if (l.url) {
          var la = document.createElement('a');
          la.href = l.url;
          la.textContent = l.title;
          h3.appendChild(la);
        } else {
          h3.textContent = l.title;
        }
        if (l.track) {
          var tb = document.createElement('span');
          tb.className = 'src-badge';
          tb.textContent = l.track;
          h3.appendChild(tb);
        }
        c.appendChild(h3);
        var p3 = document.createElement('p');
        p3.textContent = l.line;
        c.appendChild(p3);
        if (l.time) {
          var t = document.createElement('span');
          t.className = 'src-badge is-mix';
          t.textContent = l.status === 'live' ? l.time : 'قريبًا';
          c.appendChild(t);
        }
        courseBox.appendChild(c);
      });
    }
  }

  var all = window.POSTS || [];
  var published = all.filter(function (p) { return p.status !== 'ready'; });
  render(document.getElementById('posts-latest'), published.length ? published : all, 3);
  render(document.getElementById('posts-list'), published);
})();
