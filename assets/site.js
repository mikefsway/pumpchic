// Small behaviours shared by every page: the phone menu and the contact forms.
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.getElementById('nav-menu');
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Contact forms. This site is static, so a form cannot post to a server.
  // Instead it opens the visitor's own email app with the message filled in,
  // addressed to the organisation named on the page.
  Array.prototype.forEach.call(document.querySelectorAll('form[data-mailto]'), function (form) {
    var consent = form.querySelector('input[name=consent]');
    var button = form.querySelector('button[type=submit]');
    var note = form.querySelector('.form-note');
    function sync() { button.disabled = !consent.checked; }
    consent.addEventListener('change', sync); sync();

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var lines = [];
      Array.prototype.forEach.call(form.elements, function (el) {
        if (!el.name || el.name === 'consent') return;
        if (el.type === 'radio' && !el.checked) return;
        if (el.value) lines.push(el.name + ': ' + el.value);
      });
      var to = form.getAttribute('data-mailto');
      var who = form.getAttribute('data-who');
      var subject = 'Heat pump test drive enquiry (' + who + ')';
      var body = lines.join('\n\n') + '\n\nSent from ' + location.href;
      location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      note.hidden = false;
      note.textContent = '';
      note.appendChild(document.createTextNode('Your email app should now open with this message ready to send to ' + who + '. If nothing happened, email '));
      var a = document.createElement('a'); a.href = 'mailto:' + to; a.textContent = to;
      note.appendChild(a);
      note.appendChild(document.createTextNode(' directly.'));
    });
  });
})();
