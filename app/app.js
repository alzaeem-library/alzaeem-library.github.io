/* تطبيق مكتبة الزعيم — من غير مكتبات خارجية، ومن غير ذكاء اصطناعي */
(function () {
  'use strict';

  var WA = '201112097886';
  var API = 'https://script.google.com/macros/s/AKfycbyOVSx_BkTVl7dnxAbF8JizWLmg9d5havZfnLuPY0VBpk642plY6qiVo3eVf9rsSfm8yQ/exec';
  var STORE = 'zm_app_orders_v1';

  var TYPES = [
    { id: 'student',   label: 'طالب',              ico: '🎓', order: ['print', 'scan', 'drives', 'discs', 'qureo', 'school', 'research', 'bind', 'cv', 'write', 'digital', 'flight', 'permits', 'medical', 'other'] },
    { id: 'employee',  label: 'موظف',              ico: '💼', order: ['print', 'scan', 'drives', 'discs', 'research', 'write', 'cv', 'digital', 'flight', 'permits', 'medical', 'bind', 'army', 'other'] },
    { id: 'housewife', label: 'ست بيت',            ico: '🏠', order: ['medical', 'tamween', 'print', 'scan', 'drives', 'discs', 'digital', 'flight', 'permits', 'school', 'research', 'write', 'bind', 'other'] },
    { id: 'parent',    label: 'ولي أمر',           ico: '👨‍👩‍👦', order: ['medical', 'school', 'research', 'print', 'scan', 'drives', 'discs', 'qureo', 'bind', 'digital', 'flight', 'permits', 'write', 'tamween', 'other'] },
    { id: 'senior',    label: 'كبير سن',           ico: '🧓', big: true, order: ['medical', 'tamween', 'digital', 'flight', 'permits', 'research', 'print', 'scan', 'drives', 'discs', 'write', 'other'] },
    { id: 'gov',       label: 'صاحب خدمة حكومية',  ico: '🏛️', order: ['medical', 'digital', 'flight', 'permits', 'army', 'research', 'print', 'scan', 'drives', 'discs', 'write', 'cv', 'bind', 'other'] },
    { id: 'jobseeker', label: 'بيدور على شغل',     ico: '🔎', order: ['cv', 'print', 'research', 'scan', 'drives', 'discs', 'digital', 'flight', 'permits', 'medical', 'army', 'write', 'qureo', 'other'] }
  ];

  var SERVICES = [
    { id: 'print',   label: 'طباعة وتصوير',        ico: '🖨️' },
    { id: 'scan',    label: 'مسح ضوئي (سكانر)',    ico: '📠' },
    { id: 'drives',  label: 'تحميل فلاشة/هارد',    ico: '💾' },
    { id: 'discs',   label: 'نسخ أسطوانات',        ico: '💿' },
    { id: 'medical', label: 'لجان طبية وتأمين صحي (مجانًا)', ico: '🩺' },
    { id: 'write',   label: 'كتابة ورق وتعديله',   ico: '✍️' },
    { id: 'cv',      label: 'سيرة ذاتية',          ico: '📄' },
    { id: 'army',    label: 'شهادات التجنيد',      ico: '🎖️' },
    { id: 'tamween', label: 'التموين',             ico: '🛒' },
    { id: 'digital', label: 'خدمات مصر الرقمية',   ico: '📱' },
    { id: 'flight',  label: 'حجز تذاكر الطيران',   ico: '✈️' },
    { id: 'permits', label: 'تصاريح السفر',        ico: '🛂' },
    { id: 'qureo',   label: 'كيريو والامتحانات',   ico: '💻' },
    { id: 'school',  label: 'الأدوات المدرسية',    ico: '📚' },
    { id: 'research',label: 'أبحاث ومشاريع',       ico: '📑' },
    { id: 'bind',    label: 'تجليد ولامينيش',      ico: '📎' },
    { id: 'other',   label: 'حاجة تانية',          ico: '💬' }
  ];

  var STEPS = ['بتتجهز', 'جاهزة تعالى خدها', 'خلصت', 'استلمتها'];

  var state = { type: null, service: null, lastOrder: null, photos: [] };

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
    if (o.offline) lines.push('(الطلب اتبعت من الأبلكيشن وقت مشكلة في الاتصال، فمحتاج يتسجل عندكم)');
    if (o.photoUrls && o.photoUrls.length) {
      lines.push('');
      lines.push('صور الورق (' + o.photoUrls.length + '):');
      o.photoUrls.forEach(function (u, i) { lines.push('صورة ' + (i + 1) + ': ' + u); });
    } else if (o.photoCount) {
      lines.push('');
      lines.push('معايا ' + o.photoCount + ' ورقات هبعتهم هنا في المحادثة.');
    }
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
      type: state.type || '', time: new Date().toISOString(),
      uid: uidNew(), sentAt: new Date().toISOString(),
      photoCount: state.photos.length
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
      order.offline = true;
      enqueueOrder(order).then(function () { finishOrder(order); }, function () { finishOrder(order); });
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

    var warn = $('done-warn');
    if (warn) {
      if (order.offline) {
        warn.textContent = 'طلبك محفوظ على موبايلك، وهيتسجل في المكتبة أول ما النت يرجع. الكود اللي فوق مؤقت، ولو حبيت ابعته على واتساب دلوقتي عشان يوصلنا فورًا.';
        warn.hidden = false;
      } else {
        warn.hidden = true;
        warn.textContent = '';
      }
    }

    go('done');

    var photos = state.photos.slice();
    var up = $('done-upload');
    if (up) {
      if (photos.length) { up.hidden = false; up.textContent = 'بترفع الصور… 0 من ' + photos.length; }
      else { up.hidden = true; up.textContent = ''; }
    }

    function openWa() {
      $('done-wa').href = waLink(orderMessage(order));
      if (up && photos.length) {
        up.textContent = (order.photoUrls && order.photoUrls.length)
          ? ('الصور اترفعت للمكتبة (' + order.photoUrls.length + ' صورة) ومربوطة بالطلب.')
          : 'رفع الصور مشي مش تمام. ابعت الصور في محادثة واتساب اللي فتحتلك.';
      }
      try { window.open(waLink(orderMessage(order)), '_blank'); } catch (err) {}
    }

    if (photos.length && !order.offline) {
      // نستنى شوية عشان صف الطلب يتسجل في الشيت قبل ما نربط الصور بيه
      setTimeout(function () { uploadAll(order, photos).then(openWa, openWa); }, 1800);
    } else {
      openWa();
    }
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
    if (order.metaOnly) html += '<p class="meta">حالة الطلب من المكتبة</p>';
    else html += '<p class="meta">' + esc(order.serviceLabel) + ' · ' + esc(order.name) + ' · ' + esc(order.phone) + '</p>';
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
      // مش محفوظ على الجهاز (موبايل تاني): بنسأل المكتبة بالكود نفسه
      $('track-wa').href = waLink('السلام عليكم، عايز أعرف حالة طلب رقم ' + code + '.');
      out.innerHTML = '<p class="warn">بندوّر على طلبك في المكتبة…</p>';
      out.hidden = false;
      jsonp({ action: 'track', id: code }).then(function (d) {
        if (d && d.ok) {
          renderTrack({ code: code, metaOnly: true }, d.status, true);
        } else {
          out.innerHTML = '<p class="warn">مفيش طلب بالكود ده عند المكتبة. اتأكد من الكود، أو ابعتلنا على واتساب بالكود وهنقولك حالته.</p>';
        }
      }, function () {
        out.innerHTML = '<p class="warn">مش قادرين نوصل للمكتبة دلوقتي. جرّب تاني بعد شوية، أو ابعتلنا على واتساب بالكود.</p>';
      });
      return;
    }

    $('track-wa').href = waLink(askMessage(order));
    renderTrack(order, 'جديد', false);

    if (!order.zid) return;
    jsonp({ action: 'track', id: order.zid }).then(function (d) {
      if (d && d.ok) renderTrack(order, d.status, true);
    }, function () {});
  }

  /* ---------- طابور الطلبات وقت انقطاع النت ---------- */
  var QKEY = 'zm_queue_v1';
  var qBusy = false;

  function uidNew() {
    try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (e) {}
    return 'q' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  }

  function loadQueue() {
    try { return JSON.parse(localStorage.getItem(QKEY) || '[]') || []; } catch (e) { return []; }
  }

  function saveQueue(a) {
    try { localStorage.setItem(QKEY, JSON.stringify((a || []).slice(0, 20))); } catch (e) {}
  }

  function queuePatch(item) {
    saveQueue(loadQueue().map(function (x) { return x.uid === item.uid ? item : x; }));
  }

  function postOrderSync(p) {
    return fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(p)
    }).then(function (r) { return r.json(); });
  }

  function toastApp(msg, ms) {
    var t = document.createElement('div');
    t.className = 'app-toast';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, ms || 5000);
  }

  function updateQueueUI() {
    var el = $('queue-note');
    var n = loadQueue().length;
    if (!el) return;
    if (n) {
      el.textContent = 'عندك ' + (n === 1 ? 'طلب محفوظ' : n + ' طلبات محفوظة') + ' على الموبايل، هيتسجل في المكتبة أول ما النت يرجع.';
      el.hidden = false;
    } else {
      el.hidden = true;
    }
  }

  function enqueueOrder(order) {
    var item = {
      uid: order.uid,
      sentAt: order.sentAt,
      name: order.name,
      phone: order.phone,
      notes: order.notes,
      serviceId: order.serviceId,
      serviceLabel: order.serviceLabel,
      type: order.type,
      code: order.code,
      tries: 0,
      photos: []
    };
    var q = loadQueue();
    q.push(item);
    saveQueue(q);
    updateQueueUI();

    // نحفظ الصور كمان لو الحجم يسمح (أقصى ١.٨ ميجا للطابور كله)
    var budget = 1800000;
    var used = 0;
    var photos = state.photos.slice();
    var chain = Promise.resolve();
    photos.forEach(function (ph) {
      chain = chain.then(function () {
        return compressImage(ph.file, 1000, 0.6).then(function (d) {
          if (!d || used + d.length > budget) return;
          used += d.length;
          item.photos.push(d);
          queuePatch(item);
        });
      });
    });
    return chain;
  }

  function flushQueue() {
    var q = loadQueue();
    if (!q.length || qBusy) return Promise.resolve(0);
    if (navigator.onLine === false) return Promise.resolve(0);
    qBusy = true;
    var sent = 0;

    function step(i) {
      if (i >= q.length) return Promise.resolve(sent);
      var it = loadQueue()[i];
      if (!it) return step(i + 1);
      return jsonp({ action: 'next' }).then(function (d) {
        if (!d || !d.ok || !d.id) throw new Error('no id');
        var zid = d.id;
        var m = String(zid).match(/(\d{4})$/);
        var code = m ? m[1] : it.code;
        return postOrderSync({
          id: zid,
          name: it.name,
          phone: it.phone,
          service: 'تطبيق — ' + it.serviceLabel,
          details: (it.notes ? it.notes + ' | ' : '') + 'كود التطبيق: ' + code +
            (it.type ? ' | نوع الزبون: ' + it.type : '') +
            ' | أُرسل: ' + it.sentAt + (it.photos && it.photos.length ? ' | صور: ' + it.photos.length : '')
        }).then(function (res) {
          if (!res || !res.ok) throw new Error('post failed');
          // اتسجل: نشيله من الطابور ونحفظه في طلبات الموبايل بالكود الحقيقي
          saveQueue(loadQueue().filter(function (x) { return x.uid !== it.uid; }));
          var rec = {
            code: code, zid: zid, name: it.name, phone: it.phone, notes: it.notes,
            serviceId: it.serviceId, serviceLabel: it.serviceLabel, type: it.type,
            time: it.sentAt, photoCount: (it.photos || []).length
          };
          var all = loadOrders().filter(function (x) { return !(String(x.code) === String(it.code) && !x.zid); });
          all.unshift(rec);
          try { localStorage.setItem(STORE, JSON.stringify(all.slice(0, 50))); } catch (e) {}
          sent++;
          updateQueueUI();
          toastApp('طلبك اللي كان محفوظ اتسجل في المكتبة، كودك ' + code, 7000);
          return step(i + 1);
        });
      }, function () {
        it.tries = (it.tries || 0) + 1;
        queuePatch(it);
        return step(i + 1);
      });
    }

    return step(0).then(function (n) {
      qBusy = false;
      updateQueueUI();
      return n;
    }, function () {
      qBusy = false;
      return 0;
    });
  }

  /* ---------- صور الورق ---------- */
  var MAX_PHOTOS = 6;

  function compressImage(file, maxSide, quality) {
    return new Promise(function (resolve) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        try {
          var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
          var scale = Math.min(1, maxSide / Math.max(w, h));
          var cw = Math.max(1, Math.round(w * scale)), ch = Math.max(1, Math.round(h * scale));
          var cv = document.createElement('canvas');
          cv.width = cw; cv.height = ch;
          cv.getContext('2d').drawImage(img, 0, 0, cw, ch);
          URL.revokeObjectURL(url);
          var data = null;
          try { data = cv.toDataURL('image/jpeg', quality); } catch (e) { data = null; }
          resolve(data);
        } catch (e) { resolve(null); }
      };
      img.onerror = function () { URL.revokeObjectURL(url); resolve(null); };
      img.src = url;
    });
  }

  function addPhotos(fileList) {
    var files = Array.prototype.slice.call(fileList || []);
    var skipped = 0;
    files.forEach(function (f) {
      if (!f || !/^image\//.test(f.type)) return;
      if (state.photos.length >= MAX_PHOTOS) { skipped++; return; }
      state.photos.push({ file: f, url: URL.createObjectURL(f), uploaded: null });
    });
    renderPhotos();
    if (skipped) setErr('أقصى عدد صور ' + MAX_PHOTOS + ' في الطلب الواحد.');
  }

  function removePhoto(i) {
    var p = state.photos[i];
    if (p && p.url) URL.revokeObjectURL(p.url);
    state.photos.splice(i, 1);
    renderPhotos();
  }

  function clearPhotos() {
    state.photos.forEach(function (p) { if (p.url) URL.revokeObjectURL(p.url); });
    state.photos = [];
    renderPhotos();
  }

  function photosWord(n) {
    if (n === 1) return 'صورة واحدة';
    if (n === 2) return 'صورتين';
    if (n <= 10) return n + ' صور';
    return n + ' صورة';
  }

  function renderPhotos() {
    var box = $('photo-prev'), count = $('photo-count');
    if (!box) return;
    box.innerHTML = '';
    state.photos.forEach(function (p, i) {
      var d = document.createElement('div');
      d.className = 'photo-thumb';
      d.innerHTML = '<img alt="صورة ' + (i + 1) + '" src="' + p.url + '">' +
        '<button type="button" class="photo-del" data-del="' + i + '" aria-label="امسح الصورة">✕</button>' +
        (p.uploaded ? '<span class="up">اترفعت</span>' : '');
      box.appendChild(d);
    });
    box.hidden = state.photos.length === 0;
    if (count) {
      var n = state.photos.length;
      count.hidden = n === 0;
      count.textContent = n ? ('معاك ' + photosWord(n) + '، هتبعتها للمكتبة في نفس المحادثة.') : '';
    }
    Array.prototype.forEach.call(box.querySelectorAll('[data-del]'), function (b) {
      b.addEventListener('click', function () { removePhoto(parseInt(b.getAttribute('data-del'), 10)); });
    });
  }

  function uploadPhoto(order, p, n) {
    return compressImage(p.file, 1400, 0.72).then(function (dataUrl) {
      if (!dataUrl) return null;
      var b64 = String(dataUrl).split(',')[1] || '';
      if (!b64) return null;
      return fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'photo',
          id: order.zid || '',
          code: order.code || '',
          n: n, mime: 'image/jpeg', data: b64
        })
      }).then(function (r) { return r.json(); }).then(function (d) {
        return (d && d.ok && d.url) ? d.url : null;
      }).catch(function () { return null; });
    }).catch(function () { return null; });
  }

  function uploadAll(order, photos) {
    var i = 0;
    function step() {
      if (i >= photos.length) return Promise.resolve();
      var p = photos[i], n = i + 1;
      return uploadPhoto(order, p, n).then(function (url) {
        if (url) {
          p.uploaded = url;
          order.photoUrls = order.photoUrls || [];
          order.photoUrls.push(url);
        }
        i++;
        renderPhotos();
        var st = $('done-upload');
        if (st) { st.hidden = false; st.textContent = 'بترفع الصور… ' + i + ' من ' + photos.length; }
        return step();
      });
    }
    return step();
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

    ['f-photo', 'f-photo-multi'].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener('change', function () {
        addPhotos(this.files);
        try { this.value = ''; } catch (e) {}
      });
    });
    renderPhotos();

    updateQueueUI();
    flushQueue();
    window.addEventListener('online', function () { flushQueue(); });
    setInterval(function () {
      if (document.visibilityState === 'visible') flushQueue();
    }, 60000);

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
