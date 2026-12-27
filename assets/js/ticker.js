/* ============================================================
   شريط آخر الجديد — بيتجمع لوحده من بيانات الموقع
   ------------------------------------------------------------
   المصادر:
     data/posts.js     ← المنشورات اللي اتنشرت
     تغذية الوظائف      ← نفس مصدر صفحة الوظائف (Apps Script)
     data/ai.js        ← أدوات الذكاء الاصطناعي
     data/courses.js   ← الدروس اللي بقت متاحة

   أي حاجة تتحط في الملفات دي بتظهر في الشريط لوحدها.
   مش محتاج تعدّل الشريط ولا الصفحة.
   ============================================================ */
(function () {
  'use strict';

  var root = document.getElementById('ticker');
  if (!root) return;

  var viewport = root.querySelector('.tk-viewport');
  var track = root.querySelector('.tk-track');
  var btnPrev = root.querySelector('.tk-prev');
  var btnNext = root.querySelector('.tk-next');
  if (!viewport || !track) return;

  /* نفس اللينك اللي في assets/js/jobs-feed.js — لو اتغيّر هناك يتغيّر هنا */
  var JOBS_API = 'https://script.google.com/macros/s/AKfycbwuK1NuKlCD0KVzOPbwAwCKpU-a23QdscZAGxpkQhtuZ4qalOIRYg2vFB5G7uHC3zjEPQ/exec';
  var JOBS_CACHE_KEY = 'zaeem_ticker_jobs_v1';
  var JOBS_CACHE_MS = 30 * 60 * 1000;

  var MAX_POSTS = 5;
  var MAX_JOBS = 5;
  var MAX_TOOLS = 3;
  var MAX_LESSONS = 3;

  function today() {
    var d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  function parseISO(s) {
    var str = String(s || '');
    var m = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
    var d = new Date(str);
    if (!isNaN(d.getTime())) return new Date(d.getFullYear(), d.getMonth(), d.getDate());
    return null;
  }

  function clean(s) {
    return String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  }

  var items = [];

  function cut(s, n) {
    s = clean(s);
    return s.length > n ? s.slice(0, n - 1).replace(/[\s،.\-]+$/, '') + '…' : s;
  }

  function add(o) {
    var text = cut(o.text, 90);
    if (!text || !o.href) return;
    var d = o.date ? parseISO(o.date) : null;
    items.push({
      tag: o.tag,
      text: text,
      href: o.href,
      external: !!o.external,
      ts: d ? d.getTime() : 0
    });
  }

  /* الأحدث الأول، واللي ملهوش تاريخ في الآخر */
  function sortItems() {
    items.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
  }

  /* ---------- المنشورات ---------- */
  var t0 = today();
  var posts = (window.POSTS || []).filter(function (p) {
    if (p.status === 'ready') return false;
    var d = parseISO(p.date);
    return !d || d <= t0;
  }).sort(function (a, b) {
    return String(b.date || '').localeCompare(String(a.date || ''));
  });
  posts.slice(0, MAX_POSTS).forEach(function (p) {
    add({ tag: 'منشور جديد', text: p.title || (p.text || '').slice(0, 80), href: 'posts.html', date: p.date });
  });

  /* ---------- الوظائف ---------- */
  function renderJobs(list) {
    var now = today();
    var jobs = (list || []).filter(function (it) {
      if (!it || !it.t || !it.u) return false;
      var dl = it.e ? parseISO(it.e) : null;
      if (dl && dl < now) return false;       /* آخر ميعاد عدّى */
      return true;
    }).sort(function (a, b) {
      var da = parseISO(a.d), db = parseISO(b.d);
      return (db ? db.getTime() : 0) - (da ? da.getTime() : 0);
    });
    jobs.slice(0, MAX_JOBS).forEach(function (it) {
      add({ tag: 'وظيفة شاغرة', text: it.t, href: it.u, external: true, date: it.d });
    });
  }

  /* ---------- أدوات الذكاء الاصطناعي ---------- */
  var tools = ((window.AI || {}).tools || []);
  tools.slice(Math.max(0, tools.length - MAX_TOOLS)).reverse().forEach(function (t) {
    add({ tag: 'أداة ذكاء اصطناعي', text: t.name, href: t.url, external: true });
  });

  /* ---------- الدروس ---------- */
  var lessons = ((window.COURSES || {}).lessons || []).filter(function (l) {
    return l && l.title && l.status !== 'soon';
  }).sort(function (a, b) {
    return String(b.date || '').localeCompare(String(a.date || ''));
  });
  lessons.slice(0, MAX_LESSONS).forEach(function (l) {
    add({ tag: 'درس جديد', text: l.title, href: l.url || l.href || 'courses.html' });
  });

  sortItems();

  if (!items.length) {
    root.hidden = true;      /* ممكن الوظائف تملّيه بعد شوية */
  }

  /* ---------- بناء الشريط ---------- */
  function build() {
    var frag = document.createDocumentFragment();
    items.forEach(function (it) {
      var a = document.createElement('a');
      a.className = 'tk-item';
      a.href = it.href;
      if (it.external) {
        a.target = '_blank';
        a.rel = 'noopener';
      }
      var tag = document.createElement('span');
      tag.className = 'tk-tag';
      tag.textContent = it.tag;
      var txt = document.createElement('span');
      txt.className = 'tk-text';
      txt.textContent = it.text;
      a.appendChild(tag);
      a.appendChild(txt);
      frag.appendChild(a);
      var dot = document.createElement('span');
      dot.className = 'tk-dot';
      dot.setAttribute('aria-hidden', 'true');
      dot.textContent = '◆';
      frag.appendChild(dot);
    });
    return frag;
  }

  track.appendChild(build());

  /* نسخة تانية عشان الحركة تلف من غير ما تقطع */
  var dup = document.createElement('div');
  dup.className = 'tk-dup';
  dup.setAttribute('aria-hidden', 'true');
  dup.appendChild(build());
  track.appendChild(dup);

  /* ---------- سرعة الحركة ---------- */
  function speed() {
    return window.innerWidth < 760 ? 35 : 50;   /* بكسل في الثانية */
  }

  var startedAt = 0;

  function measure() {
    if (root.classList.contains('is-static')) return 0;
    var w = track.scrollWidth / 2;
    if (!w) return 0;
    var dur = w / speed();
    track.style.setProperty('--tk-dur', dur.toFixed(1) + 's');
    return dur;
  }

  function start() {
    if (startedAt || root.classList.contains('is-static')) return;
    if (!measure()) return;
    startedAt = Date.now();
    root.classList.add('is-live');
  }

  /* ---------- «تقليل الحركة» ---------- */
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  function applyMotion() {
    var reduce = !!(mq && mq.matches);
    root.classList.toggle('is-static', reduce);
    if (reduce) {
      track.style.removeProperty('--tk-dur');
      track.style.removeProperty('animation-delay');
      startedAt = 0;
    } else if (startedAt) {
      measure();
    } else {
      start();
    }
  }

  if (mq) {
    if (mq.addEventListener) mq.addEventListener('change', applyMotion);
    else if (mq.addListener) mq.addListener(applyMotion);
  }

  /* ---------- أزرار التنقل (وضع الثبات) ---------- */
  var idx = 0;

  function goTo(i) {
    var links = track.querySelectorAll('.tk-item');
    if (!links.length) return;
    idx = (i + links.length) % links.length;
    var it = links[idx];
    var d = it.getBoundingClientRect().left - viewport.getBoundingClientRect().left;
    if (viewport.scrollBy) {
      try { viewport.scrollBy({ left: d, behavior: 'smooth' }); }
      catch (e) { viewport.scrollLeft += d; }
    } else {
      viewport.scrollLeft += d;
    }
  }

  if (btnNext) btnNext.addEventListener('click', function () { goTo(idx + 1); });
  if (btnPrev) btnPrev.addEventListener('click', function () { goTo(idx - 1); });

  /* ---------- أول عرض ---------- */
  applyMotion();

  /* بنقيس تاني بعد ما الخطوط تحمّل، عشان السرعة تطلع مظبوطة */
  (function () {
    var done = false;
    function go() {
      if (done) return;
      done = true;
      if (!startedAt) start();
      else if (!root.classList.contains('is-static')) {
        var elapsed = (Date.now() - startedAt) / 1000;
        var dur = measure();
        if (dur) track.style.animationDelay = '-' + (elapsed % dur).toFixed(2) + 's';
      }
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(go).catch(go);
      setTimeout(go, 1500);
    } else {
      go();
    }
  })();

  var rz;
  window.addEventListener('resize', function () {
    clearTimeout(rz);
    rz = setTimeout(measure, 150);
  });

  /* ---------- الوظائف: بنجيبها بعد ما الشريط يبان ---------- */
  function jsonp(params, timeoutMs) {
    return new Promise(function (resolve, reject) {
      if (!JOBS_API || JOBS_API.indexOf('http') !== 0) { reject(new Error('no_api')); return; }
      var name = '__zmt' + Math.floor(Math.random() * 1e9);
      var s = document.createElement('script');
      var done = false;
      var timer = setTimeout(function () {
        if (done) return;
        done = true;
        clean();
        reject(new Error('timeout'));
      }, timeoutMs || 9000);
      function clean() {
        try { delete window[name]; } catch (e) { window[name] = undefined; }
        if (s.parentNode) s.parentNode.removeChild(s);
        clearTimeout(timer);
      }
      window[name] = function (data) {
        if (done) return;
        done = true;
        clean();
        resolve(data);
      };
      s.onerror = function () {
        if (done) return;
        done = true;
        clean();
        reject(new Error('network'));
      };
      var q = [];
      Object.keys(params || {}).forEach(function (k) {
        q.push(encodeURIComponent(k) + '=' + encodeURIComponent(params[k]));
      });
      q.push('callback=' + name);
      s.src = JOBS_API + (JOBS_API.indexOf('?') === -1 ? '?' : '&') + q.join('&');
      document.head.appendChild(s);
    });
  }

  function cachedJobs() {
    try {
      var raw = sessionStorage.getItem(JOBS_CACHE_KEY);
      if (!raw) return null;
      var p = JSON.parse(raw);
      if (p && p.t && (Date.now() - p.t) < JOBS_CACHE_MS) return p.v;
    } catch (e) {}
    return null;
  }

  function withJobs(data) {
    var before = track.querySelectorAll('.tk-item').length;
    renderJobs((data && data.items) || []);
    if (items.length === before) return;      /* مفيش وظائف جديدة */
    sortItems();
    var elapsed = startedAt ? (Date.now() - startedAt) / 1000 : 0;
    track.innerHTML = '';
    track.appendChild(build());
    var dup2 = document.createElement('div');
    dup2.className = 'tk-dup';
    dup2.setAttribute('aria-hidden', 'true');
    dup2.appendChild(build());
    track.appendChild(dup2);
    root.hidden = false;
    if (!root.classList.contains('is-static')) {
      var dur = measure();
      if (startedAt && dur) {
        track.style.animationDelay = '-' + (elapsed % dur).toFixed(2) + 's';
      } else {
        start();
      }
    }
  }

  var cached = cachedJobs();
  if (cached) {
    withJobs(cached);
  } else {
    jsonp({ action: 'list' }).then(function (data) {
      try { sessionStorage.setItem(JOBS_CACHE_KEY, JSON.stringify({ t: Date.now(), v: data })); } catch (e) {}
      withJobs(data);
    }).catch(function () {
      /* التغذية مش راضية تفتح — الشريط بيكمّل بباقي الأقسام */
    });
  }
})();
