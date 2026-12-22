/* فورم الطلب — بيبني رسالة واتساب من اللي اتكتب، من غير سيرفر ولا قاعدة بيانات */
(function () {
  var WA = '201112097886';
  var form = document.getElementById('order-form');
  if (!form) return;

  var nameEl = document.getElementById('o-name');
  var phoneEl = document.getElementById('o-phone');
  var serviceEl = document.getElementById('o-service');
  var detailsEl = document.getElementById('o-details');
  var errName = document.getElementById('err-name');
  var errPhone = document.getElementById('err-phone');
  var status = document.getElementById('order-status');
  var linkBox = document.getElementById('order-link');

  function normPhone(raw) {
    var s = String(raw || '').replace(/[\s\-()]/g, '');
    if (s.indexOf('+20') === 0) s = '0' + s.slice(3);
    else if (s.indexOf('0020') === 0) s = '0' + s.slice(4);
    else if (s.indexOf('20') === 0 && s.length === 12) s = '0' + s.slice(2);
    else if (/^1[0125]\d{8}$/.test(s)) s = '0' + s;
    return s;
  }

  function validPhone(s) { return /^01[0125]\d{8}$/.test(s); }

  function buildMessage(name, phone, service, details) {
    var lines = [];
    lines.push('طلب أونلاين من موقع المكتبة');
    lines.push('');
    lines.push('الاسم: ' + name);
    lines.push('الموبايل: ' + phone);
    lines.push('الخدمة: ' + service);
    lines.push('التفاصيل: ' + (details ? details : '—'));
    lines.push('');
    lines.push('(الطلب ده جاي من موقع مكتبة الزعيم)');
    return lines.join('\n');
  }

  function setError(el, msg) {
    el.textContent = msg || '';
    return !msg;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = nameEl.value.trim();
    var phone = normPhone(phoneEl.value);
    var service = serviceEl.value;
    var details = detailsEl.value.trim();

    var okName = setError(errName, name ? '' : 'اكتب اسمك الأول.');
    nameEl.setAttribute('aria-invalid', okName ? 'false' : 'true');

    var phoneMsg = '';
    if (!phone) phoneMsg = 'اكتب رقم الموبايل.';
    else if (!validPhone(phone)) phoneMsg = 'الرقم لازم يكون ١١ رقم ويبدأ بـ 010 أو 011 أو 012 أو 015.';
    var okPhone = setError(errPhone, phoneMsg);
    phoneEl.setAttribute('aria-invalid', okPhone ? 'false' : 'true');

    if (!okName || !okPhone) {
      status.textContent = 'فيه حاجة ناقصة فوق. صلّحها وجرب تاني.';
      (okName ? phoneEl : nameEl).focus();
      linkBox.hidden = true;
      return;
    }

    phoneEl.value = phone;
    var msg = buildMessage(name, phone, service, details);
    var url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);

    linkBox.hidden = false;
    linkBox.innerHTML = '';
    var a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = 'افتح واتساب بالطلب';
    var hint = document.createElement('p');
    hint.className = 'hint';
    hint.textContent = 'لو واتساب ما فتحش لوحده، دوس على اللينك ده.';
    linkBox.appendChild(a);
    linkBox.appendChild(hint);
    status.textContent = 'فتحنا واتساب ومعاه رسالة فيها طلبك — دوس «إرسال» جوه واتساب وخلاص.';

    window.open(url, '_blank');
  });
})();
