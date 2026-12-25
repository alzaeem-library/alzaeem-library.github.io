/* تطبيق مكتبة الزعيم — من غير مكتبات خارجية، ومن غير ذكاء اصطناعي */
(function () {
  'use strict';

  var WA = '201112097886';
  var API = 'https://script.google.com/macros/s/AKfycbwYGvTsB_aEvdJGlrzGuPbtzOGgEAlq-suCVsMbHH3zHvzY79zAdhJMsK-_J0LeVLOx_A/exec';
  var STORE = 'zm_app_orders_v1';

  var TYPES = [
    { id: 'student',   label: 'طالب',              ico: '🎓', order: ['print', 'qureo', 'school', 'bind', 'cv', 'write', 'digital', 'other'] },
    { id: 'employee',  label: 'موظف',              ico: '💼', order: ['print', 'write', 'cv', 'digital', 'bind', 'army', 'other'] },
    { id: 'housewife', label: 'ست بيت',            ico: '🏠', order: ['tamween', 'print', 'digital', 'school', 'write', 'bind', 'other'] },
    { id: 'parent',    label: 'ولي أمر',           ico: '👨‍👩‍👦', order: ['school', 'print', 'qureo', 'bind', 'digital', 'write', 'tamween', 'other'] },
    { id: 'senior',    label: 'كبير سن',           ico: '🧓', big: true, order: ['tamween', 'digital', 'print', 'write', 'other'] },
    { id: 'gov',       label: 'صاحب خدمة حكومية',  ico: '🏛️', order: ['digital', 'army', 'print', 'write', 'cv', 'bind', 'other'] },
    { id: 'jobseeker', label: 'بيدور على شغل',     ico: '🔎', order: ['cv', 'print', 'digital', 'army', 'write', 'qureo', 'other'] }
  ];

  var SERVICES = [
    { id: 'print',   label: 'طباعة وتصوير',        ico: '🖨️' },
    { id: 'write',   label: 'كتابة ورق وتعديله',   ico: '✍️' },
    { id: 'cv',      label: 'سيرة ذاتية',          ico: '📄' },
    { id: 'army',    label: 'شهادات التجنيد',      ico: '🎖️' },
    { id: 'tamween', label: 'التموين',             ico: '🛒' },
    { id: 'digital', label: 'خدمات مصر الرقمية',   ico: '📱' },
    { id: 'qureo',   label: 'كيريو والامتحانات',   ico: '💻' },
    { id: 'school',  label: 'الأدوات المدرسية',    ico: '📚' },
    { id: 'bind',    label: 'تجليد ولامينيش',      ico: '📎' },
    { id: 'other',   label: 'حاجة تانية',          ico: '💬' }
  ];

  var STEPS = ['بتتجهز', 'جاهزة تعالى خدها', 'خلصت', 'استلمتها'];

  var state = { type: null, service: null, lastOrder: null };

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- تخزين الطلبات على الجهاز ---------- */
  function loadOrders() {
    try { return JSON.parse(localStorage.getItem(STORE) || '[]') || []; } catch (e) { return []; }
  }
  function saveOrderLocal(o) {
    var all = loadOrders();
    all.unshift(o);
    try { localStorage.setItem(STORE, JSON.stringify(all.slice(0, 50))); } catch (e) {}
  }
  function findOrder(code) {
    var all = loadOrders();
    for (var i = 0; i < all.length; i++) { if (String(all[i].code) === String(code)) return all[i]; }
    return null;
  }

  /* ---------- كلام واتساب ---------- */
  function waLink(text) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text); }

  function orderMessage(o) {
    var lines = [];
    lines.push('طلب من تطبيق مكتبة الزعيم');
    lines.push('كود الطلب: ' + o.code);
    lines.push('الخدمة: ' + o.serviceLabel);
    lines.push('الاسم: ' + o.name);
    lines.push('الموبايل: ' + o.phone);
    if (o.notes) lines.push('ملاحظات: ' + o.notes);
    if (o.zid) lines.push('رقم الطلب عندنا: ' + o.zid);
    lines.push('');
    lines.push('هبعت صورة الورقة / الفويس نوت في نفس المحادثة.');
    return lines.join('\n');
  }

  function askMessage(o) {
    if (!o) return 'السلام عليكم، عايز أتابع طلب من تطبيق مكتبة الزعيم.';
    return 'السلام عليكم، عايز أعرف حالة طلب رقم ' + o.code + ' (' + o.serviceLabel + ').';
  }

  /* ---------- JSONP للـApps Script ---------- */
  var cbN = 0;
  function jsonp(params, timeoutMs) {
    return new Promise(function (resolve, reject) {
      var name = '__zmapp' + (++cbN) + '_' + Math.floor(Math.random() * 1e6);
      var s = document.createElement('script');
      var done = false;
      var timer = setTimeout(function () { if (done) return; done = true; clean(); reject(new Error('timeout')); }, timeoutMs || 7000);
      function clean() {
        try { delete window[name]; } catch (e) { window[name] = undefined; }
        if (s.parentNode) s.parentNode.removeChild(s);
        clearTimeout(timer);
      }
      window[name] = function (data) { if (done) return; done = true; clean(); resolve(data); };
      s.onerror = function () { if (done) return; done = true; clean(); reject(new Error('network')); };
      var q = [];
      Object.keys(params).forEach(function (k) { q.push(encodeURIComponent(k) + '=' + encodeURIComponent(params[k])); });
      q.push('callback=' + name);
      s.src = API + (API.indexOf('?') === -1 ? '?' : '&') + q.join('&');
      document.head.appendChild(s);
    });
  }

  function postOrder(payload) {
    try {
      fetch(API, {
        method: 'POST', mode: 'no-cors', keepalive: true,
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      }).catch(function () {});
    } catch (e) {}
  }

  /* ---------- شاشات ---------- */
  var SCREENS = ['home', 'type', 'services', 'order', 'done', 'track'];

  function show(id) {
    if (SCREENS.indexOf(id) < 0) id = 'home';
    SCREENS.forEach(function (s) {
      var el = $(s);
      if (el) el.hidden = (s !== id);
    });
    window.scrollTo(0, 0);
  }

  function go(id) { location.hash = '#' + id; }

  function renderTypes() {
    var box = $('type-grid');
    box.innerHTML = '';
    TYPES.forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'type-btn';
      b.innerHTML = '<span class="ico">' + t.ico + '</span><span>' + esc(t.label) + '</span>';
      b.addEventListener('click', function () {
        state.type = t.id;
        document.body.classList.toggle('big', !!t.big);
        renderServices();
        go('services');
      });
      box.appendChild(b);
    });
  }

  function renderServices() {
    var box = $('svc-list');
    var t = null;
    for (var i = 0; i < TYPES.length; i++) if (TYPES[i].id === state.type) t = TYPES[i];
    var order = (t && t.order) || [];
    var list = SERVICES.slice().sort(function (a, b) {
      var ia = order.indexOf(a.id), ib = order.indexOf(b.id);
      if (ia < 0) ia = 99;
      if (ib < 0) ib = 99;
      return ia - ib;
    });
    box.innerHTML = '';
    list.forEach(function (s) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'svc-btn';
      b.innerHTML = '<span class="ico">' + s.ico + '</span><span>' + esc(s.label) + '</span><span class="arrow">←</span>';
      b.addEventListener('click', function () { pickService(s.id); });
      box.appendChild(b);
    });
  }

  function pickService(id) {
    var s = null;
    for (var i = 0; i < SERVICES.length; i++) if (SERVICES[i].id === id) s = SERVICES[i];
    if (!s) s = SERVICES[SERVICES.length - 1];
    state.service = s;
    $('order-svc').textContent = s.ico + '  ' + s.label;
    go('order');
  }

  /* ---------- الإرسال ---------- */
  function normPhone(raw) {
    var s = String(raw || '').replace(/[\s\-()]/g, '');
    if (s.indexOf('+20') === 0) s = '0' + s.slice(3);
    else if (s.indexOf('0020') === 0) s = '0' + s.slice(4);
    else if (s.indexOf('20') === 0 && s.length === 12) s = '0' + s.slice(2);
    else if (/^1[0125]\d{8}$/.test(s)) s = '0' + s;
    return s;
  }
  function validPhone(s) { return /^01[0125]\d{8}$/.test(s); }

  function setErr(msg) { $('form-err').textContent = msg || ''; }

  function submitOrder(e) {
    if (e) e.preventDefault();
    stopVoice();
    setErr('');
    var name = String($('f-name').value || '').trim();
    var phone = normPhone($('f-phone').value);
    var notes = String($('f-notes').value || '').trim();
    var svc = state.service;

    if (!svc) { setErr('اختار الخدمة الأول من قائمة الخدمات.'); go('services'); return; }
    if (!name) { setErr('اكتب اسمك.'); $('f-name').focus(); return; }
    if (!validPhone(phone)) { setErr('الرقم لازم ١١ رقم ويبدأ بـ 010 أو 011 أو 012 أو 015.'); $('f-phone').focus(); return; }

    $('f-phone').value = phone;
    var btn = $('submit-btn');
    btn.disabled = true;
    btn.textContent = 'بنجهّز طلبك…';

    var order = {
      code: null, zid: null,
      name: name, phone: phone, notes: notes,
      serviceId: svc.id, serviceLabel: svc.label,
      type: state.type || '', time: new Date().toISOString()
    };

    jsonp({ action: 'next' }).then(function (d) {
      if (d && d.ok && d.id) {
        order.zid = d.id;
        var m = String(d.id).match(/(\d{4})$/);
        order.code = m ? m[1] : String(Math.floor(1000 + Math.random() * 9000));
      }
      finishOrder(order);
    }, function () {
      order.code = String(Math.floor(1000 + Math.random() * 9000));
      finishOrder(order);
    });
  }

  function finishOrder(order) {
    if (!order.code) order.code = String(Math.floor(1000 + Math.random() * 9000));
    saveOrderLocal(order);
    state.lastOrder = order;

    if (order.zid) {
      postOrder({
        id: order.zid, name: order.name, phone: order.phone,
        service: 'تطبيق — ' + order.serviceLabel,
        details: (order.notes ? order.notes + ' | ' : '') + 'كود التطبيق: ' + order.code + (order.type ? ' | نوع الزبون: ' + order.type : '')
      });
    }

    $('done-code').textContent = order.code;
    $('done-wa').href = waLink(orderMessage(order));
    $('voice-btn').href = waLink('السلام عليكم، عايز أطلب من المكتبة (كود ' + order.code + ') وهبعت فويس نوت دلوقتي.');

    var btn = $('submit-btn');
    btn.disabled = false;
    btn.textContent = 'ابعت الطلب على واتساب';

    go('done');
    // فتح واتساب مباشرة بعد ما الطلب يتجهز
    try { window.open(waLink(orderMessage(order)), '_blank'); } catch (err) {}
  }

  /* ---------- التتبع ---------- */
  function mapStatus(raw) {
    var s = String(raw || '').trim();
    if (s.indexOf('استلم') >= 0) return 3;
    if (s.indexOf('خلص') >= 0 || s.indexOf('تم') >= 0) return 2;
    if (s.indexOf('جاهز') >= 0) return 1;
    return 0; // جديد أو بتتجهز
  }

  function renderTrack(order, statusText, live) {
    var out = $('track-out');
    var idx = mapStatus(statusText);
    var html = '';
    html += '<h3>طلب رقم ' + esc(order.code) + '</h3>';
    html += '<p class="meta">' + esc(order.serviceLabel) + ' · ' + esc(order.name) + ' · ' + esc(order.phone) + '</p>';
    html += '<ul class="steps">';
    STEPS.forEach(function (s, i) {
      var cls = i < idx ? 'done' : (i === idx ? 'now' : '');
      html += '<li class="' + cls + '"><span class="dot">' + (i < idx ? '✓' : (i + 1)) + '</span><span>' + esc(s) + '</span></li>';
    });
    html += '</ul>';
    if (!live) {
      html += '<p class="warn">مش قادرين نجيب الحالة من المكتبة دلوقتي. الحالة اللي فوق محفوظة على الجهاز، وابعتلنا على واتساب وهنقولك وصل لفين.</p>';
    }
    out.innerHTML = html;
    out.hidden = false;
  }

  function trackOrder() {
    var code = String($('f-code').value || '').replace(/\D/g, '').slice(0, 4);
    var out = $('track-out');
    out.hidden = true;
    out.innerHTML = '';
    $('track-wa').href = waLink(askMessage(null));

    if (code.length !== 4) {
      out.innerHTML = '<p class="warn">اكتب كود الطلب (٤ أرقام) اللي خدته بعد ما بعتت الطلب.</p>';
      out.hidden = false;
      return;
    }

    var order = findOrder(code);
    if (!order) {
      out.innerHTML = '<p class="warn">الكود ده مش محفوظ على الجهاز. لو بعتت الطلب من موبايل تاني، ابعتلنا على واتساب بالكود وهنقولك حالته.</p>';
      out.hidden = false;
      $('track-wa').href = waLink('السلام عليكم، عايز أعرف حالة طلب رقم ' + code + '.');
      return;
    }

    $('track-wa').href = waLink(askMessage(order));
    renderTrack(order, 'جديد', false);

    if (!order.zid) return;
    jsonp({ action: 'track', id: order.zid }).then(function (d) {
      if (d && d.ok) renderTrack(order, d.status, true);
    }, function () {});
  }

  /* ---------- الطلب بالصوت ---------- */
  var voiceRec = null;

  function voiceCtor() { return window.SpeechRecognition || window.webkitSpeechRecognition || null; }

  function stopVoice() {
    if (!voiceRec) return;
    try { voiceRec.stop(); } catch (e) {}
  }

  function initVoice() {
    var mic = $('mic-btn');
    if (!mic) return;
    var label = $('mic-label');
    var status = $('voice-status');
    var notes = $('f-notes');
    var fallback = $('voice-unsupported');
    var listening = false, base = '', got = false, failed = false;

    if (!voiceCtor()) {
      mic.hidden = true;
      if (fallback) fallback.hidden = false;
      return;
    }

    function setStatus(html, kind) {
      if (!status) return;
      if (!html) { status.hidden = true; status.innerHTML = ''; status.className = 'voice-status'; return; }
      status.hidden = false;
      status.className = 'voice-status' + (kind ? ' ' + kind : '');
      status.innerHTML = html;
    }

    function paint(on) {
      listening = on;
      mic.classList.toggle('listening', on);
      mic.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (label) label.textContent = on ? 'بطّل التسجيل' : 'اتكلم واطلب';
      var ico = mic.querySelector('.mic-ico');
      if (ico) ico.textContent = on ? '⏹️' : '🎙️';
    }

    mic.addEventListener('click', function () {
      if (listening) { stopVoice(); return; }

      var Ctor = voiceCtor();
      if (!Ctor) { mic.hidden = true; if (fallback) fallback.hidden = false; return; }

      base = String(notes.value || '').trim();
      got = false;
      failed = false;

      var rec;
      try { rec = new Ctor(); } catch (e) {
        setStatus('مش قادر أشغّل المايك على المتصفح ده. اكتب طلبك أو ابعت فويس نوت على واتساب.', 'bad');
        return;
      }
      rec.lang = 'ar-EG';
      rec.continuous = false;
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      voiceRec = rec;

      rec.onstart = function () {
        paint(true);
        setStatus('<span class="dot"></span> بسمعك… اتكلم براحتك', 'live');
      };

      rec.onresult = function (ev) {
        var fin = '', mid = '';
        for (var i = ev.resultIndex; i < ev.results.length; i++) {
          var r = ev.results[i];
          if (r.isFinal) fin += r[0].transcript; else mid += r[0].transcript;
        }
        if (fin) got = true;
        var text = ((base ? base + ' ' : '') + fin + mid).replace(/\s+/g, ' ').trim();
        if (notes) notes.value = text;
        setStatus('<span class="dot"></span> بسمعك… ' + (mid ? '«' + mid.trim() + '»' : 'اتكلم'), 'live');
      };

      rec.onerror = function (ev) {
        failed = true;
        var code = ev && ev.error;
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          setStatus('المتصفح رافض يستخدم المايك. اسمح للمتصفح بالمايك من الإعدادات، أو اكتب طلبك أو ابعت فويس نوت على واتساب.', 'bad');
        } else if (code === 'no-speech') {
          setStatus('مسمعتش حاجة. دوس على المايك تاني واتكلم أقرب.', 'bad');
        } else if (code === 'network') {
          setStatus('المايك محتاج نت شغال. لو النت ضعيف اكتب طلبك أو ابعت فويس نوت على واتساب.', 'bad');
        } else if (code === 'audio-capture') {
          setStatus('مش لاقي مايك في الجهاز. اكتب طلبك أو ابعت فويس نوت على واتساب.', 'bad');
        } else if (code === 'aborted') {
          setStatus('');
        } else {
          setStatus('حصلت مشكلة في التسجيل. جرب تاني أو اكتب طلبك.', 'bad');
        }
      };

      rec.onend = function () {
        voiceRec = null;
        paint(false);
        if (failed) return;
        if (got) setStatus('تمام، ده اللي سمعته. عدّل عليه أو امسحه لو محتاج.', 'ok');
        else setStatus('مسمعتش حاجة. دوس على المايك تاني واتكلم.', 'bad');
      };

      try {
        rec.start();
        paint(true);
        setStatus('<span class="dot"></span> بفتح المايك…', 'live');
      } catch (e) {
        voiceRec = null;
        paint(false);
        setStatus('المايك مش شغال دلوقتي. جرب تاني أو اكتب طلبك.', 'bad');
      }
    });
  }

  /* ---------- ربط ---------- */
  function boot() {
    renderTypes();
    initVoice();

    $('order-form').addEventListener('submit', submitOrder);
    $('track-btn').addEventListener('click', trackOrder);
    $('f-code').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); trackOrder(); } });

    document.querySelectorAll('[data-go]').forEach(function (b) {
      b.addEventListener('click', function () { go(b.getAttribute('data-go')); });
    });
    document.querySelectorAll('[data-svc]').forEach(function (a) {
      a.addEventListener('click', function () { pickService(a.getAttribute('data-svc')); });
    });

    $('f-photo').addEventListener('change', function () {
      var f = this.files && this.files[0];
      var box = $('photo-prev');
      if (!f) { box.hidden = true; box.innerHTML = ''; return; }
      var url = URL.createObjectURL(f);
      box.innerHTML = '<img alt="الصورة اللي هتبعتها" src="' + url + '">';
      box.hidden = false;
    });

    window.addEventListener('hashchange', route);
    route();

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js').catch(function () {});
      });
    }
  }

  function route() {
    var id = (location.hash || '#home').replace('#', '');
    if (SCREENS.indexOf(id) < 0) id = 'home';
    if (id !== 'order') stopVoice();
    show(id);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
