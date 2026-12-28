/* صفحة تتبع الطلب — بتقرأ الحالة من Apps Script بالرقم بس */
(function () {
  // لينك Google Apps Script web app — نفس اللينك اللي في order.js
  var API = 'https://script.google.com/macros/s/AKfycbwYGvTsB_aEvdJGlrzGuPbtzOGgEAlq-suCVsMbHH3zHvzY79zAdhJMsK-_J0LeVLOx_A/exec';
  var STEPS = ['وصلنا', 'شغالين عليه', 'خلص'];
  var STATUS = {
    'جديد': { label: 'وصلنا', step: 1, note: 'طلبك وصل المكتبة ومستني دوره. هنبدأ فيه في أقرب وقت.' },
    'شغال': { label: 'شغالين عليه', step: 2, note: 'إحنا بنشتغل على طلبك دلوقتي. لو احتجنا حاجة هنكلّمك على الموبايل.' },
    'تم': { label: 'خلص وجاهز', step: 3, note: 'طلبك خلص. تعال خده من المكتبة في مواعيد العمل.' }
  };

  // الكلمات اللي المكتبة بتكتبها فعلاً في عمود «حالة الطلب»
  var ALIASES = {
    'جديد': ['جديد', 'وصلنا', 'مستلم'],
    'شغال': ['شغال', 'جاري', 'جارى', 'بيتعمل', 'قيد التنفيذ', 'تحت التنفيذ', 'شغالين عليه'],
    'تم': ['تم', 'خلصت', 'خلص', 'جاهز', 'اتسلمت', 'استلمت', 'اتنفذ', 'تنفذ', 'اتسليم']
  };

  function statusKey(raw) {
    var s = String(raw || '').trim().replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/\s+/g, ' ');
    for (var k in ALIASES) {
      if (ALIASES[k].indexOf(s) >= 0) return k;
    }
    return null;
  }

  var form = document.getElementById('track-form');
  var input = document.getElementById('track-id');
  var err = document.getElementById('track-err');
  var statusEl = document.getElementById('track-status');
  var out = document.getElementById('track-result');
  if (!form || !input || !out) return;

  var cbN = 0;
  function jsonp(params, timeoutMs) {
    return new Promise(function (resolve, reject) {
      if (!API) { reject(new Error('no_api')); return; }
      var name = '__zmt' + (++cbN) + '_' + Math.floor(Math.random() * 1e6);
      var s = document.createElement('script');
      var done = false;
      var timer = setTimeout(function () {
        if (done) return; done = true; clean(); reject(new Error('timeout'));
      }, timeoutMs || 10000);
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

  function normalize(v) {
    var s = String(v || '').toUpperCase();
    s = s.replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); });
    s = s.replace(/[\s\u200f\u200e]/g, '');
    var m = s.match(/^ZM-?(\d{4})-?(\d{1,6})$/);
    if (m) s = 'ZM-' + m[1] + '-' + ('0000' + m[2]).slice(-4);
    return s;
  }

  function showSteps(active) {
    var ul = el('ul', { class: 'track-steps' });
    STEPS.forEach(function (label, i) {
      var n = i + 1;
      var cls = n < active ? 'is-done' : (n === active ? 'is-now' : '');
      ul.appendChild(el('li', { class: cls || null }, label));
    });
    return ul;
  }

  function renderFound(id, raw) {
    var key = statusKey(raw);
    var meta = key ? STATUS[key] : null;
    var card = el('div', { class: 'track-card' });
    card.appendChild(el('p', { class: 'track-id' }, id));
    card.appendChild(el('p', { class: 'track-status' }, meta ? meta.label : raw));
    if (meta) card.appendChild(showSteps(meta.step));
    card.appendChild(el('p', { class: 'track-msg' }, meta ? meta.note : 'حالة الطلب دلوقتي: ' + raw + '. لو محتاج تفاصيل، كلّمنا على واتساب.'));
    var acts = el('div', { class: 'order-confirm-actions' });
    acts.appendChild(el('a', { class: 'btn btn-gold', href: 'https://wa.me/201112097886?text=' + encodeURIComponent('استفسار عن الطلب ' + id), target: '_blank', rel: 'noopener' }, 'كلّمنا على واتساب'));
    card.appendChild(acts);
    out.innerHTML = '';
    out.appendChild(card);
  }

  function renderMissing(id) {
    var card = el('div', { class: 'track-card' });
    card.appendChild(el('p', { class: 'track-status' }, 'مفيش طلب بالرقم ده'));
    card.appendChild(el('p', { class: 'track-msg' }, 'راجع الرقم تاني — لازم يكون زي ZM-2026-0001. لو متأكد إنه صح، كلّمنا على واتساب وقولنا الاسم والموبايل.'));
    var acts = el('div', { class: 'order-confirm-actions' });
    acts.appendChild(el('a', { class: 'btn btn-gold', href: 'https://wa.me/201112097886?text=' + encodeURIComponent('استفسار عن الطلب ' + (id || '')), target: '_blank', rel: 'noopener' }, 'كلّمنا على واتساب'));
    card.appendChild(acts);
    out.innerHTML = '';
    out.appendChild(card);
  }

  function renderError() {
    var card = el('div', { class: 'track-card' });
    card.appendChild(el('p', { class: 'track-status' }, 'الخدمة مش رادة دلوقتي'));
    card.appendChild(el('p', { class: 'track-msg' }, 'جرّب تاني بعد شوية، أو كلّمنا على واتساب وقولنا رقم الطلب وهنقولك حالته.'));
    out.innerHTML = '';
    out.appendChild(card);
  }

  function lookup(raw) {
    var id = normalize(raw);
    if (!id) {
      err.textContent = 'اكتب رقم الطلب الأول.';
      input.focus();
      return;
    }
    err.textContent = '';
    statusEl.textContent = 'بندور على طلبك…';
    out.innerHTML = '';
    jsonp({ action: 'track', id: id }).then(function (d) {
      statusEl.textContent = '';
      if (d && d.ok && d.id) {
        input.value = d.id;
        renderFound(d.id, String(d.status || 'جديد'));
      } else if (d && d.ok === false && d.error === 'not_found') {
        renderMissing(id);
      } else {
        renderError();
      }
    }, function () {
      statusEl.textContent = '';
      renderError();
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    lookup(input.value);
  });

  var q = (location.search || '').replace(/^\?/, '').split('&');
  for (var i = 0; i < q.length; i++) {
    var kv = q[i].split('=');
    if (kv[0] === 'id' || kv[0] === 'order') {
      var v = decodeURIComponent((kv[1] || '').replace(/\+/g, ' '));
      if (v) { input.value = v; lookup(v); }
      break;
    }
  }
})();
