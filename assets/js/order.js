/* فورمات الطلب — فورم لكل خدمة، وكلها بتطلع رسالة واتساب جاهزة، من غير سيرفر */
(function () {
  var WA = '201112097886';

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
    }
  ];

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
    form._status.textContent = '';
    var bad = validate(form);
    if (bad) {
      form._status.textContent = 'فيه خانة ناقصة أو غلط. صلّحها وجرب تاني.';
      bad._input.focus();
      return;
    }

    var phone = String(form._phone._input.value).trim();
    var name = String(form._name._input.value).trim();
    var lines = ['طلب أونلاين — ' + svc.label, ''];
    form._own.forEach(function (w) {
      var v = String(w._input.value || '').trim();
      if (v) lines.push(w._spec.label + ': ' + v);
    });
    lines.push('');
    lines.push('الاسم: ' + name);
    lines.push('الموبايل: ' + phone);
    lines.push('');
    lines.push('(الطلب ده جاي من موقع مكتبة الزعيم)');

    var url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));

    // نسخة تانية على الإيميل — بتروح في الخلفية، ولو وقعت مش بتأثر على واتساب
    try {
      var payload = {
        access_key: '5cbc3641-f062-4a60-a28e-d1d7bd6ef621',
        subject: 'طلب جديد من الموقع — ' + svc.label,
        from_name: 'موقع مكتبة الزعيم',
        botcheck: false
      };
      payload['الخدمة'] = svc.label;
      payload['الاسم'] = name;
      payload['الموبايل'] = phone;
      payload['وقت الطلب'] = new Date().toLocaleString('ar-EG', { timeZone: 'Africa/Cairo', dateStyle: 'full', timeStyle: 'short' });
      form._own.forEach(function (w) {
        var v = String(w._input.value || '').trim();
        if (v) payload[w._spec.label] = v;
      });
      payload['التفاصيل'] = lines.join('\n');
      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      }).catch(function () {});
    } catch (e) {}

    var box = form._linkBox;
    box.innerHTML = '';
    var a = el('a', { href: url, target: '_blank', rel: 'noopener' }, 'افتح واتساب بالطلب');
    var hint = el('p', { class: 'hint' }, 'لو واتساب ما فتحش لوحده، دوس على اللينك ده.');
    box.appendChild(a);
    box.appendChild(hint);
    box.hidden = false;
    form._status.textContent = 'فتحنا واتساب ومعاه رسالة فيها طلبك — دوس «إرسال» جوه واتساب وخلاص.';
    window.open(url, '_blank');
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
