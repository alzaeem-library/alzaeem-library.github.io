/* فورمات الطلب — فورم لكل خدمة، وكلها بتطلع رسالة واتساب جاهزة، من غير سيرفر */
(function () {
  var WA = '201112097886';
  // لينك Google Apps Script web app (الطلبات + تتبع الطلب). لو فاضي، الطلب بيفتح واتساب بس.
  var API = 'https://script.google.com/macros/s/AKfycbyOVSx_BkTVl7dnxAbF8JizWLmg9d5havZfnLuPY0VBpk642plY6qiVo3eVf9rsSfm8yQ/exec';
  var TRACK = 'track.html';

  var SERVICES = [
    {
      slug: 'cv', label: 'سيرة ذاتية',
      fields: [
        { id: 'job', label: 'الوظيفة اللي بتقدّم عليها', type: 'text', required: true, placeholder: 'مثال: محاسب في شركة مقاولات' },
        { id: 'exp', label: 'سنوات الخبرة', type: 'select', required: true, options: ['أقل من سنة', 'من سنة لـ ٣ سنين', 'من ٣ لـ ٥ سنين', 'من ٥ لـ ١٠ سنين', 'أكتر من ١٠ سنين'] },
        { id: 'old', label: 'عندك سيرة قديمة؟', type: 'select', required: true, options: ['عندي سيرة قديمة ونعدّلها', 'عايز أعملها من الأول'] },
        { id: 'copies', label: 'عدد النسخ', type: 'select', required: true, options: ['نسخة واحدة', '٢', '٣', '٥', 'أكتر من ٥'] },
        { id: 'notes', label: 'ملاحظات', type: 'textarea', required: false, placeholder: 'حاجة تحب نقولها؟ (اختياري)' }
      ]
    },
    {
      slug: 'print', label: 'كتابة وطباعة وتصوير المستندات',
      fields: [
        { id: 'doc', label: 'نوع المستند', type: 'text', required: true, placeholder: 'مثال: مذكرة، ورق حكومي، ملف شغل' },
        { id: 'pages', label: 'عدد الصفحات', type: 'number', required: true, placeholder: 'مثال: 24', min: 1 },
        { id: 'mode', label: 'الطباعة', type: 'select', required: true, options: ['أبيض وأسود — وجه واحد', 'أبيض وأسود — وشين', 'ألوان — وجه واحد', 'ألوان — وشين'] },
        { id: 'size', label: 'مقاس الورق', type: 'select', required: true, options: ['A4', 'A3', 'A5', 'مقاس تاني'] },
        { id: 'bind', label: 'تجليد ولا لأ', type: 'select', required: true, options: ['لأ', 'تجليد عادي', 'تجليد حلزوني'] }
      ]
    },
    {
      slug: 'bind', label: 'تجليد وتغليف',
      fields: [
        { id: 'kind', label: 'نوع الملف', type: 'text', required: true, placeholder: 'مثال: مذكرة، ملف شغل، أوراق رسمية' },
        { id: 'pages', label: 'عدد الصفحات', type: 'number', required: true, placeholder: 'مثال: 60', min: 1 },
        { id: 'how', label: 'نوع التجليد', type: 'select', required: true, options: ['حلزوني', 'حراري', 'خياطة', 'تغليف سيلوفان'] },
        { id: 'cover', label: 'غلاف ولا لأ', type: 'select', required: true, options: ['بدون غلاف', 'غلاف شفاف', 'غلاف كرتون'] }
      ]
    },
    {
      slug: 'school', label: 'أدوات مدرسية',
      fields: [
        { id: 'items', label: 'الأصناف المطلوبة والكميات', type: 'textarea', required: true, placeholder: 'مثال: ٥ كشاكيل ٦٠ ورقة، ٣ أقلام جاف أزرق، مسطرة' },
        { id: 'school', label: 'المدرسة أو السنة الدراسية', type: 'text', required: false, placeholder: 'لو بتفرق في المقاس (اختياري)' }
      ]
    },
    {
      slug: 'pc', label: 'صيانة كمبيوتر',
      fields: [
        { id: 'device', label: 'نوع الجهاز', type: 'select', required: true, options: ['لابتوب', 'كمبيوتر مكتبي', 'طابعة', 'حاجة تانية'] },
        { id: 'when', label: 'المشكلة بتحصل امتى؟', type: 'select', required: true, options: ['على طول', 'لما بيسخن', 'لما بفتح برنامج معين', 'مش عارف'] },
        { id: 'since', label: 'من امتى؟', type: 'select', required: true, options: ['النهاردة', 'آخر أسبوع', 'آخر شهر', 'أقدم من كده'] },
        { id: 'tried', label: 'حاجة جرّبتها؟', type: 'textarea', required: false, placeholder: 'مثال: عملت إعادة تشغيل، شلت برنامج (اختياري)' }
      ]
    },
    {
      slug: 'jobs', label: 'تقديم على الوظائف',
      fields: [
        { id: 'jobtitle', label: 'اسم الوظيفة', type: 'text', required: true, placeholder: 'مثال: أمين مخزن' },
        { id: 'employer', label: 'الجهة', type: 'text', required: true, placeholder: 'اسم الشركة أو المكان' },
        { id: 'deadline', label: 'آخر ميعاد للتقديم', type: 'text', required: false, placeholder: 'مثال: ٣١ ديسمبر (لو معروف)' },
        { id: 'cvv', label: 'عندك سيرة جاهزة؟', type: 'select', required: true, options: ['عندي سيرة جاهزة', 'محتاج نساعدني فيها'] }
      ]
    },
    {
      slug: 'digital', label: 'خدمات مصر الرقمية',
      fields: [
        { id: 'service', label: 'الخدمة المطلوبة', type: 'text', required: true, placeholder: 'مثال: طلب تجديد بطاقة، شهادة ميلاد' },
        { id: 'details', label: 'التفاصيل', type: 'textarea', required: false, placeholder: 'أي تفاصيل تحب تقولها' },
        { id: 'docs', label: 'محتاج مستند معين؟', type: 'text', required: false, placeholder: 'مثال: صورة البطاقة (اختياري)' }
      ]
    },
    {
      slug: 'tax', label: 'منظومة الضرائب والإقرار الضريبي',
      fields: [
        { id: 'kind', label: 'نوع الطلب', type: 'select', required: true, options: ['تسجيل على منظومة الضرائب', 'عمل إقرار ضريبي', 'متابعة إقرار قديم', 'مش متأكد — عايز أعرف'] },
        { id: 'activity', label: 'النشاط أو المهنة', type: 'text', required: true, placeholder: 'مثال: محل أدوات مكتبية، محاسب حر' },
        { id: 'account', label: 'عندك حساب على المنظومة؟', type: 'select', required: true, options: ['عندي حساب', 'مش عندي حساب', 'مش متأكد'] },
        { id: 'period', label: 'الفترة الضريبية', type: 'text', required: false, placeholder: 'مثال: ٢٠٢٥ (لو معروف)' },
        { id: 'notes', label: 'ملاحظات', type: 'textarea', required: false, placeholder: 'أي حاجة تحب تقولها (اختياري)' }
      ]
    },
    {
      slug: 'property', label: 'الضريبة العقارية والإعفاء السكني',
      fields: [
        { id: 'kind', label: 'نوع الطلب', type: 'select', required: true, options: ['إعفاء وحدة سكنية', 'متابعة ملف ضريبة عقارية', 'استعلام عن الموقف'] },
        { id: 'unit', label: 'عنوان الوحدة', type: 'text', required: true, placeholder: 'مثال: العياط، شارع العبارة، عمارة ٥ — شقة ٣' },
        { id: 'own', label: 'الوحدة ملكك؟', type: 'select', required: true, options: ['ملك', 'إيجار', 'تبعية أو ورث'] },
        { id: 'file', label: 'عندك ملف ضريبة عقارية قبل كده؟', type: 'select', required: true, options: ['عندي ملف', 'مش عندي', 'مش متأكد'] },
        { id: 'notes', label: 'ملاحظات', type: 'textarea', required: false, placeholder: 'أي حاجة تحب تقولها (اختياري)' }
      ]
    },
    {
      slug: 'scan', label: 'المسح الضوئي (سكانر)',
      fields: [
        { id: 'doc', label: 'الورق اللي عايز تمسحه', type: 'select', required: true, options: ['أوراق ومستندات', 'صور فوتوغرافية', 'كتب أو مذكرات', 'حاجة تانية'] },
        { id: 'count', label: 'عدد الورق (تقريبًا)', type: 'number', required: true, placeholder: 'مثال: 30', min: 1 },
        { id: 'format', label: 'عايز الملف بأي صيغة؟', type: 'select', required: true, options: ['PDF', 'صور JPG', 'PDF وصور مع بعض'] },
        { id: 'how', label: 'عايز تستلمه إزاي؟', type: 'select', required: true, options: ['على واتساب', 'على فلاشة', 'مطبوع ورقي'] },
        { id: 'notes', label: 'ملاحظات', type: 'textarea', required: false, placeholder: 'مثال: المسح أبيض وأسود، أو دقة عالية (اختياري)' }
      ]
    },
    {
      slug: 'projects', label: 'الأبحاث والمشاريع',
      fields: [
        { id: 'stage', label: 'المرحلة الدراسية', type: 'select', required: true, options: ['ابتدائي', 'إعدادي', 'ثانوي', 'جامعة'] },
        { id: 'subject', label: 'المادة والموضوع', type: 'text', required: true, placeholder: 'مثال: علوم — الطاقة المتجددة' },
        { id: 'pages', label: 'عدد الصفحات المطلوب', type: 'text', required: false, placeholder: 'مثال: ١٠ صفحات (لو محدد)' },
        { id: 'deadline', label: 'آخر ميعاد للتسليم', type: 'text', required: false, placeholder: 'مثال: الخميس الجاي' },
        { id: 'format', label: 'عايزه إزاي؟', type: 'select', required: true, options: ['مطبوع ورق', 'ملف Word', 'PDF', 'مطبوع + ملف'] },
        { id: 'notes', label: 'ملاحظات', type: 'textarea', required: false, placeholder: 'مثال: محتاج فهرس ومصادر (اختياري)' }
      ]
    },
    {
      slug: 'discs', label: 'نسخ الأسطوانات (CD/DVD)',
      fields: [
        { id: 'kind', label: 'نوع الأسطوانة', type: 'select', required: true, options: ['CD', 'DVD', 'نوع تاني أو مش متأكد'] },
        { id: 'count', label: 'عدد الأسطوانات', type: 'number', required: true, placeholder: 'مثال: 3', min: 1 },
        { id: 'copies', label: 'عايز كام نسخة من كل واحدة؟', type: 'select', required: true, options: ['نسخة واحدة', '٢', '٣', '٥', 'أكتر من ٥'] },
        { id: 'label', label: 'نكتب اسم على الأسطوانة؟', type: 'select', required: false, options: ['لأ', 'أيوه — اسم بسيط', 'أيوه — اسم وتاريخ'] },
        { id: 'notes', label: 'ملاحظات', type: 'textarea', required: false, placeholder: 'أي حاجة تحب تقولها (اختياري)' }
      ]
    },
    {
      slug: 'drives', label: 'تحميل الفلاشات والهاردات',
      fields: [
        { id: 'device', label: 'اللي عايز تحمّل عليه', type: 'select', required: true, options: ['فلاشة', 'هارد ديسك', 'كارت ميموري', 'حاجة تانية'] },
        { id: 'capacity', label: 'مساحة الفلاشة أو الهارد', type: 'text', required: false, placeholder: 'مثال: ٣٢ جيجا (لو معروف)' },
        { id: 'what', label: 'عايز تحمّل إيه؟', type: 'textarea', required: true, placeholder: 'مثال: أفلام، برامج، ملفات شغل، صور' },
        { id: 'sort', label: 'نرتّبهم في فولدرات؟', type: 'select', required: true, options: ['أيوه، رتّبهم', 'لأ، سيبه زي ما هو'] },
        { id: 'notes', label: 'ملاحظات', type: 'textarea', required: false, placeholder: 'أي حاجة تحب تقولها (اختياري)' }
      ]
    },
    {
      slug: 'medical', label: 'حجز اللجان الطبية والتأمين الصحي (مجانًا)',
      fields: [
        { id: 'kind', label: 'عايز إيه؟', type: 'select', required: true, options: ['حجز لجنة طبية', 'التأمين الصحي', 'مش متأكد — عايز أعرف'] },
        { id: 'who', label: 'الحجز لك ولا لحد تاني؟', type: 'select', required: true, options: ['ليا أنا', 'لحد من أهلي', 'لحد تاني'] },
        { id: 'docs', label: 'معاك ورق أو تقرير طبي؟', type: 'select', required: true, options: ['معايا الورق كله', 'معايا بعضه', 'مش معايا حاجة'] },
        { id: 'when', label: 'محتاجها امتى؟', type: 'text', required: false, placeholder: 'مثال: في أقرب وقت (اختياري)' },
        { id: 'notes', label: 'ملاحظات', type: 'textarea', required: false, placeholder: 'أي حاجة تحب تقولها (اختياري)' }
      ]
    },
    {
      slug: 'flights', label: 'حجز تذاكر الطيران',
      fields: [
        { id: 'destination', label: 'الوجهة', type: 'text', required: true, placeholder: 'البلد أو المدينة' },
        { id: 'departure', label: 'تاريخ السفر', type: 'date', required: true },
        { id: 'return', label: 'تاريخ العودة', type: 'date', required: false },
        { id: 'passengers', label: 'عدد المسافرين', type: 'number', required: true, min: 1, placeholder: 'مثال: ١' },
        { id: 'notes', label: 'ملاحظات على الرحلة', type: 'textarea', required: false, placeholder: 'أي تفضيلات أو تفاصيل (اختياري)' }
      ]
    },
    {
      slug: 'travel-permits', label: 'تصاريح السفر',
      fields: [
        { id: 'request', label: 'نوع الطلب أو التصريح', type: 'text', required: true, placeholder: 'اكتب نوع التصريح اللي محتاجه' },
        { id: 'destination', label: 'جهة السفر', type: 'text', required: false, placeholder: 'البلد أو الجهة (اختياري)' },
        { id: 'travel_date', label: 'تاريخ السفر', type: 'date', required: false },
        { id: 'notes', label: 'ملاحظات', type: 'textarea', required: false, placeholder: 'أي تفاصيل تحب تقولها (اختياري)' }
      ]
    }
  ];

  /* ---------- رقم الطلب + الحفظ في الشيت ---------- */
  var cbN = 0;
  function jsonp(params, timeoutMs) {
    return new Promise(function (resolve, reject) {
      if (!API) { reject(new Error('no_api')); return; }
      var name = '__zmcb' + (++cbN) + '_' + Math.floor(Math.random() * 1e6);
      var s = document.createElement('script');
      var done = false;
      var timer = setTimeout(function () {
        if (done) return; done = true; clean(); reject(new Error('timeout'));
      }, timeoutMs || 8000);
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

  var readyId = null;     // رقم محجوز وجاهز للاستخدام
  var waiting = null;     // طلب حجز شغال
  function reserve() {
    if (readyId) return Promise.resolve(readyId);
    if (waiting) return waiting;
    waiting = jsonp({ action: 'next' }).then(function (d) {
      waiting = null;
      if (d && d.ok && d.id) { readyId = d.id; return d.id; }
      throw new Error('bad');
    }, function (e) { waiting = null; throw e; });
    return waiting;
  }
  function warm() { reserve().catch(function () {}); }

  function saveOrder(payload) {
    if (!API) return false;
    try {
      fetch(API, {
        method: 'POST',
        mode: 'no-cors',
        keepalive: true,
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      }).catch(function () {});
      return true;
    } catch (e) { return false; }
  }

  var picker = document.getElementById('order-picker');
  var holder = document.getElementById('order-forms');
  var status = document.getElementById('order-status');
  if (!picker || !holder) return;

  function normPhone(raw) {
    var s = String(raw || '').replace(/[\s\-()]/g, '');
    if (s.indexOf('+20') === 0) s = '0' + s.slice(3);
    else if (s.indexOf('0020') === 0) s = '0' + s.slice(4);
    else if (s.indexOf('20') === 0 && s.length === 12) s = '0' + s.slice(2);
    else if (/^1[0125]\d{8}$/.test(s)) s = '0' + s;
    return s;
  }
  function validPhone(s) { return /^01[0125]\d{8}$/.test(s); }

  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (text != null) n.textContent = text;
    return n;
  }

  function buildField(slug, f, index) {
    var wrap = el('div', { class: 'field' + (f.type === 'textarea' ? ' field-full' : '') });
    var id = 'f-' + slug + '-' + f.id;
    var label = el('label', { for: id }, f.label + (f.required ? ' *' : ''));
    wrap.appendChild(label);

    var input;
    if (f.type === 'select') {
      input = el('select', { id: id, name: f.id, required: f.required ? 'required' : null });
      input.appendChild(el('option', { value: '' }, 'اختار…'));
      (f.options || []).forEach(function (o) {
        input.appendChild(el('option', { value: o }, o));
      });
    } else if (f.type === 'textarea') {
      input = el('textarea', { id: id, name: f.id, rows: '3', placeholder: f.placeholder || '' });
    } else {
      input = el('input', {
        id: id, name: f.id, type: f.type || 'text',
        placeholder: f.placeholder || '',
        min: f.min != null ? String(f.min) : null,
        inputmode: f.type === 'number' ? 'numeric' : null,
        autocomplete: f.id === 'name' ? 'name' : null
      });
    }
    if (f.required) input.setAttribute('aria-required', 'true');
    wrap.appendChild(input);
    var err = el('p', { class: 'err', 'aria-live': 'polite' });
    wrap.appendChild(err);
    wrap._input = input;
    wrap._err = err;
    wrap._spec = f;
    return wrap;
  }

  function buildForm(svc) {
    var form = el('form', { class: 'order-form', id: 'form-' + svc.slug, 'data-slug': svc.slug, novalidate: 'novalidate', hidden: 'hidden' });
    var grid = el('div', { class: 'order-grid' });

    // phone first, then name, then the service's own questions
    var phoneWrap = buildField(svc.slug, { id: 'phone', label: 'الموبايل', type: 'tel', required: true, placeholder: '01xxxxxxxxx' }, 0);
    phoneWrap._input.setAttribute('inputmode', 'tel');
    phoneWrap._input.setAttribute('autocomplete', 'tel');
    phoneWrap._input.setAttribute('dir', 'ltr');
    phoneWrap._input.classList.add('ltr');
    grid.appendChild(phoneWrap);

    var nameWrap = buildField(svc.slug, { id: 'name', label: 'الاسم', type: 'text', required: true, placeholder: 'اسمك زي ما تحب ننادي بيه' }, 1);
    grid.appendChild(nameWrap);

    var own = [];
    svc.fields.forEach(function (f, i) {
      var w = buildField(svc.slug, f, i + 2);
      grid.appendChild(w);
      own.push(w);
    });

    form.appendChild(grid);

    var actions = el('div', { class: 'form-actions' });
    var btn = el('button', { class: 'btn btn-gold', type: 'submit' }, 'ابعت الطلب على واتساب');
    actions.appendChild(btn);
    actions.appendChild(el('p', { class: 'form-note' }, 'الزرار بيفتح واتساب على رقم المكتبة ومكتوب جواه طلبك. مش بيتبعت لوحده — انت اللي بتدوس إرسال.'));
    form.appendChild(actions);

    var st = el('p', { class: 'order-status', 'aria-live': 'polite' });
    form.appendChild(st);
    var linkBox = el('div', { class: 'order-link', hidden: 'hidden' });
    form.appendChild(linkBox);

    form._phone = phoneWrap; form._name = nameWrap; form._own = own;
    form._status = st; form._linkBox = linkBox;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      onSubmit(svc, form);
    });
    form.addEventListener('focusin', warm);
    form.addEventListener('input', warm);

    return form;
  }

  function clearErrors(form) {
    [form._phone, form._name].concat(form._own).forEach(function (w) {
      w._err.textContent = '';
      w._input.removeAttribute('aria-invalid');
    });
  }

  function validate(form) {
    var bad = null;
    var checks = [form._phone, form._name].concat(form._own);
    checks.forEach(function (w) {
      var v = String(w._input.value || '').trim();
      if (w._spec.required && !v) {
        w._err.textContent = 'الخانة دي مطلوبة.';
        w._input.setAttribute('aria-invalid', 'true');
        if (!bad) bad = w;
        return;
      }
      if (w._spec.id === 'phone') {
        var p = normPhone(v);
        if (!validPhone(p)) {
          w._err.textContent = 'الرقم لازم يكون ١١ رقم ويبدأ بـ 010 أو 011 أو 012 أو 015.';
          w._input.setAttribute('aria-invalid', 'true');
          if (!bad) bad = w;
        } else {
          w._input.value = p;
        }
      }
    });
    return bad;
  }

  function onSubmit(svc, form) {
    clearErrors(form);
    form._linkBox.hidden = true;
    form._linkBox.innerHTML = '';
    form._status.textContent = '';
    var bad = validate(form);
    if (bad) {
      form._status.textContent = 'فيه خانة ناقصة أو غلط. صلّحها وجرب تاني.';
      bad._input.focus();
      return;
    }

    var phone = String(form._phone._input.value).trim();
    var name = String(form._name._input.value).trim();
    var lines = [];
    form._own.forEach(function (w) {
      var v = String(w._input.value || '').trim();
      if (v) lines.push(w._spec.label + ': ' + v);
    });

    var payload = {
      name: name,
      phone: phone,
      service: svc.label,
      details: lines.join(' | '),
      lines: lines
    };

    if (readyId) {
      var id = readyId; readyId = null;
      finish(svc, form, payload, id, null);
      warm();                       // جهّز رقم للي بعده
      return;
    }

    // مفيش رقم جاهز: نفتح النافذة في نفس لحظة الدوس عشان المتصفح ميمنعش البوب أب
    var win = null;
    try { win = window.open('about:blank', '_blank'); } catch (e) { win = null; }
    var btn = form.querySelector('button[type=submit]');
    if (btn) btn.disabled = true;
    form._status.textContent = 'بنجهّز رقم الطلب…';
    reserve().then(function (got) {
      if (btn) btn.disabled = false;
      finish(svc, form, payload, got, win);
      warm();
    }, function () {
      if (btn) btn.disabled = false;
      finish(svc, form, payload, null, win);
    });
  }

  function finish(svc, form, payload, id, win) {
    var lines = [];
    if (id) lines.push('رقم الطلب: ' + id);
    lines.push('طلب أونلاين — ' + svc.label);
    lines.push('');
    payload.lines.forEach(function (l) { lines.push(l); });
    lines.push('');
    lines.push('الاسم: ' + payload.name);
    lines.push('الموبايل: ' + payload.phone);
    lines.push('');
    lines.push('(الطلب ده جاي من موقع مكتبة الزعيم)');

    var url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));

    // واتساب الأول — المسار الأساسي، مينفعش يتعطل
    var opened = false;
    if (win && !win.closed) {
      try { win.location.href = url; opened = true; } catch (e) { opened = false; }
    }
    if (!opened) {
      try { opened = !!window.open(url, '_blank'); } catch (e) { opened = false; }
    }

    // الحفظ في الشيت في الخلفية — لو وقع، واتساب مفتوح خلاص
    var saved = false;
    if (id) {
      saved = saveOrder({
        id: id,
        name: payload.name,
        phone: payload.phone,
        service: payload.service,
        details: payload.details
      });
    }

    // نسخة على الإيميل (زي الأول) — في الخلفية برضه
    try {
      var ep = {
        access_key: '5cbc3641-f062-4a60-a28e-d1d7bd6ef621',
        subject: 'طلب جديد من الموقع — ' + svc.label + (id ? ' — ' + id : ''),
        from_name: 'موقع مكتبة الزعيم',
        botcheck: false
      };
      if (id) ep['رقم الطلب'] = id;
      ep['الخدمة'] = svc.label;
      ep['الاسم'] = payload.name;
      ep['الموبايل'] = payload.phone;
      ep['وقت الطلب'] = new Date().toLocaleString('ar-EG', { timeZone: 'Africa/Cairo', dateStyle: 'full', timeStyle: 'short' });
      payload.lines.forEach(function (l) {
        var i = l.indexOf(': ');
        if (i > 0) ep[l.slice(0, i)] = l.slice(i + 2);
      });
      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(ep)
      }).catch(function () {});
    } catch (e) {}

    showConfirmation(form, { id: id, svc: svc, url: url, opened: opened, saved: saved });
  }

  function showConfirmation(form, info) {
    var box = form._linkBox;
    box.innerHTML = '';

    var card = el('div', { class: 'order-confirm' });
    card.appendChild(el('p', { class: 'eyebrow' }, info.id ? 'تم تجهيز الطلب' : 'الطلب جاهز على واتساب'));

    if (info.id) {
      card.appendChild(el('p', { class: 'order-confirm-id' }, info.id));
      card.appendChild(el('p', { class: 'order-confirm-note' }, 'احتفظ بالرقم ده. تقدر تتابع بيه حالة طلبك في أي وقت من صفحة «تتبع الطلب».'));
    } else {
      card.appendChild(el('p', { class: 'order-confirm-note' }, 'النت قطع معانا ورقم الطلب ما اتولدش. ابعت الطلب على واتساب وهنرد عليك برقم الطلب.'));
    }

    var acts = el('div', { class: 'order-confirm-actions' });
    acts.appendChild(el('a', { class: 'btn btn-gold', href: info.url, target: '_blank', rel: 'noopener' }, 'افتح واتساب وابعت الطلب'));
    if (info.id) {
      acts.appendChild(el('a', { class: 'btn btn-ghost', href: TRACK + '?id=' + encodeURIComponent(info.id) }, 'تابع حالة الطلب'));
    }
    card.appendChild(acts);

    var hint = 'دوس «إرسال» جوه واتساب وخلاص. لو واتساب ما فتحش لوحده، دوس الزرار اللي فوق.';
    if (info.id && info.saved) hint += ' الطلب اتسجل عندنا بالرقم ' + info.id + '.';
    card.appendChild(el('p', { class: 'hint' }, hint));

    box.appendChild(card);
    box.hidden = false;
    form._status.textContent = info.id
      ? 'رقم طلبك ' + info.id + ' — دوس «إرسال» جوه واتساب.'
      : 'افتح واتساب من الزرار وابعت الطلب.';
  }

  var forms = {};
  SERVICES.forEach(function (svc) {
    var btn = el('button', { type: 'button', class: 'chip', 'data-slug': svc.slug, 'aria-pressed': 'false' }, svc.label);
    btn.addEventListener('click', function () { activate(svc.slug, true); });
    picker.appendChild(btn);

    var form = buildForm(svc);
    holder.appendChild(form);
    forms[svc.slug] = form;
  });

  function activate(slug, scroll) {
    if (!forms[slug]) slug = SERVICES[0].slug;
    Object.keys(forms).forEach(function (k) { forms[k].hidden = (k !== slug); });
    Array.prototype.forEach.call(picker.querySelectorAll('button'), function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-slug') === slug ? 'true' : 'false');
    });
    status.textContent = '';
    if (scroll) {
      var top = holder.getBoundingClientRect().top + window.pageYOffset - 90;
      window.scrollTo({ top: top, behavior: 'smooth' });
    }
  }

  function fromHash() {
    var h = (location.hash || '').replace('#', '');
    if (h.indexOf('order-') === 0) activate(h.slice(6), true);
    else if (h === 'order') activate(SERVICES[0].slug, false);
  }

  window.addEventListener('hashchange', fromHash);
  fromHash();
  if (!location.hash || location.hash === '#order') activate(SERVICES[0].slug, false);
})();
