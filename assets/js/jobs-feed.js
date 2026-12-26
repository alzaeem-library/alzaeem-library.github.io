/* وظائف حكومية — بيقرا من جامع Apps Script (نفس أسلوب track.js) */
(function () {
  // لينك Google Apps Script web app — بيتغيّر هنا لو اتعمل نشر جديد
  var API = 'https://script.google.com/macros/s/AKfycbwuK1NuKlCD0KVzOPbwAwCKpU-a23QdscZAGxpkQhtuZ4qalOIRYg2vFB5G7uHC3zjEPQ/exec';
  var box = document.getElementById('jobs-feed');
  var updatedEl = document.getElementById('jobs-updated');
  if (!box) return;

  var CACHE_KEY = 'zaeem_jobs_feed_v1';
  var CACHE_MS = 10 * 60 * 1000;
  var cbN = 0;

  function jsonp(params, timeoutMs) {
    return new Promise(function (resolve, reject) {
      if (!API || API.indexOf('http') !== 0) { reject(new Error('no_api')); return; }
      var name = '__zmj' + (++cbN) + '_' + Math.floor(Math.random() * 1e6);
      var s = document.createElement('script');
      var done = false;
      var timer = setTimeout(function () {
        if (done) return; done = true; clean(); reject(new Error('timeout'));
      }, timeoutMs || 12000);
      function clean() {
        try { delete window[name]; } catch (e) { window[name] = undefined; }
        if (s.parentNode) s.parentNode.removeChild(s);
        clearTimeout(timer);
      }
      window[name] = function (data) { if (done) return; done = true; clean(); resolve(data); };
      s.onerror = function () { if (done) return; done = true; clean(); reject(new Error('network')); };
      var q = [];
      Object.keys(params || {}).forEach(function (k) {
        q.push(encodeURIComponent(k) + '=' + encodeURIComponent(params[k]));
      });
      q.push('callback=' + name);
      s.src = API + (API.indexOf('?') === -1 ? '?' : '&') + q.join('&');
      document.head.appendChild(s);
    });
  }

  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { if (attrs[k] != null) n.setAttribute(k, attrs[k]); });
    if (text != null) n.textContent = text;
    return n;
  }

  function arNum(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }

  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

  function parseISO(s) {
    var str = String(s || '');
    var m = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
    var en = str.match(/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(\d{1,2})\s+(\d{4})/);
    if (en) {
      var mi = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].indexOf(en[1]);
      if (mi >= 0) return new Date(+en[3], mi, +en[2]);
    }
    var d = new Date(str);
    if (!isNaN(d.getTime())) return new Date(d.getFullYear(), d.getMonth(), d.getDate());
    return null;
  }

  var GOVS = ['القاهرة','الجيزة','الإسكندرية','الاسكندرية','القليوبية','الشرقية','الدقهلية','البحيرة','المنوفية','الغربية','كفر الشيخ','دمياط','بورسعيد','الإسماعيلية','الاسماعيلية','السويس','شمال سيناء','جنوب سيناء','الفيوم','بني سويف','المنيا','أسيوط','سوهاج','قنا','الأقصر','الاقصر','أسوان','اسوان','البحر الأحمر','الوادي الجديد','مطروح','حلوان','العياط','6 أكتوبر','السادس من أكتوبر','العاشر من رمضان','مدينة نصر','العاصمة الإدارية'];

  function guessGov(title) {
    var t = String(title || '');
    for (var i = 0; i < GOVS.length; i++) {
      if (t.indexOf(GOVS[i]) >= 0) return GOVS[i];
    }
    return '';
  }

  function fmtDate(s) {
    var d = parseISO(s);
    if (!d) return '';
    return arNum(d.getDate()) + ' ' + MONTHS[d.getMonth()] + ' ' + arNum(d.getFullYear());
  }

  function daysLeft(s) {
    var d = parseISO(s);
    if (!d) return null;
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.round((d - today) / 86400000);
  }

  function fmtUpdated(s) {
    if (!s) return '';
    var d = new Date(s);
    if (isNaN(d.getTime())) return '';
    var now = new Date();
    var mins = Math.round((now - d) / 60000);
    if (mins < 2) return 'آخر تحديث: دلوقتي';
    if (mins < 60) return 'آخر تحديث: قبل ' + arNum(mins) + ' دقيقة';
    var h = Math.round(mins / 60);
    if (h < 24) return 'آخر تحديث: قبل ' + arNum(h) + ' ساعة';
    return 'آخر تحديث: ' + fmtDate(d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2));
  }

  function card(item) {
    var a = el('article', { class: 'job-card' });
    var h = el('h3');
    var link = el('a', { href: item.u || '#', target: '_blank', rel: 'noopener' }, item.t || 'إعلان وظيفة');
    h.appendChild(link);
    a.appendChild(h);

    var meta = el('div', { class: 'job-meta' });
    if (item.s) meta.appendChild(el('span', { class: 'job-tag is-src' }, item.s));
    var gov = item.g || guessGov(item.t);
    if (gov) meta.appendChild(el('span', { class: 'job-tag' }, gov));
    var pub = fmtDate(item.d);
    if (pub) meta.appendChild(el('span', { class: 'job-tag' }, 'نُشر ' + pub));

    var pubD = parseISO(item.d);
    var dlD = item.e ? parseISO(item.e) : null;
    var dl = dlD ? daysLeft(item.e) : null;
    var dlOk = dlD && fmtDate(item.e) && (!pubD || (dlD - pubD) >= 86400000);
    if (dlOk) {
      var cls = 'job-tag is-deadline';
      var label = 'آخر ميعاد ' + fmtDate(item.e);
      if (dl !== null && dl < 0) { cls += ' is-over'; label = 'انتهى · آخر ميعاد كان ' + fmtDate(item.e); }
      else if (dl !== null && dl <= 7) { cls += ' is-soon'; label = 'آخر ميعاد ' + fmtDate(item.e) + (dl === 0 ? ' — النهاردة' : ' — فاضل ' + arNum(dl) + ' يوم'); }
      meta.appendChild(el('span', { class: cls }, label));
    }
    a.appendChild(meta);
    return a;
  }

  function render(data) {
    box.innerHTML = '';
    var items = ((data && data.items) || []).slice();
    items.sort(function (a, b) {
      var ea = daysLeft(a.e), eb = daysLeft(b.e);
      var oa = (ea !== null && ea < 0) ? 1 : 0, ob = (eb !== null && eb < 0) ? 1 : 0;
      if (oa !== ob) return oa - ob;
      var da = parseISO(a.d), db = parseISO(b.d);
      return (db ? db.getTime() : 0) - (da ? da.getTime() : 0);
    });
    if (!items.length) {
      var note = el('div', { class: 'empty-note' });
      note.appendChild(el('p', null, 'لسه مفيش إعلانات جديدة نزلت من المصدرين النهاردة.'));
      note.appendChild(el('p', null, 'القسم ده بيتحدّث لوحده كل ساعة، وأول ما ينزل إعلان حكومي جديد هتلاقيه هنا فوق. تقدر كمان تدخل المنصة الرسمية من الزرار اللي فوق.'));
      box.appendChild(note);
    } else {
      var grid = el('div', { class: 'jobs-grid' });
      items.forEach(function (it) { grid.appendChild(card(it)); });
      box.appendChild(grid);
    }
    if (updatedEl) {
      var u = fmtUpdated(data && data.updated);
      updatedEl.textContent = u || 'بيتحدّث كل ساعة';
    }
  }

  function renderError() {
    box.innerHTML = '';
    var note = el('div', { class: 'empty-note' });
    note.appendChild(el('p', null, 'التغذية التلقائية مش راضية تفتح دلوقتي.'));
    note.appendChild(el('p', null, 'مش مشكلة: الزراير اللي فوق بتوديك على المصدرين الرسميين على طول. جرّب تحدّث الصفحة بعد شوية.'));
    box.appendChild(note);
    if (updatedEl) updatedEl.textContent = '';
  }

  var cached = null;
  try {
    var raw = sessionStorage.getItem(CACHE_KEY);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && parsed.t && (Date.now() - parsed.t) < CACHE_MS) cached = parsed.v;
    }
  } catch (e) { }

  if (cached) {
    render(cached);
    return;
  }

  jsonp({ action: 'list' }).then(function (data) {
    render(data);
    try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), v: data })); } catch (e) { }
  }).catch(function () {
    renderError();
  });
})();
