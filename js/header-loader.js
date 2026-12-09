/* ============================================================
   header-loader.js — вставляет /header.html в #header-placeholder
   и переисполняет вложенные <script> (innerHTML их не запускает).
   Если header.html уже включён серверным include — плейсхолдера нет,
   лоадер молча выходит, дублирования не будет.
   ============================================================ */
(function () {
  var placeholder = document.getElementById('header-placeholder');
  if (!placeholder) return;               // header уже инлайнён SSI

  fetch('/header.html', { credentials: 'same-origin' })
    .then(function (r) {
      if (!r.ok) throw new Error('Header load failed: ' + r.status);
      return r.text();
    })
    .then(function (html) {
      var temp = document.createElement('div');
      temp.innerHTML = html;

      // 1. Вырезаем <script> — при innerHTML они не исполнятся
      var scripts = Array.prototype.slice.call(temp.querySelectorAll('script'));
      scripts.forEach(function (s) { s.parentNode.removeChild(s); });

      // 2. Вставляем разметку на место плейсхолдера (без обёртки — сохраняем body > header)
      var frag = document.createDocumentFragment();
      while (temp.firstChild) frag.appendChild(temp.firstChild);
      placeholder.parentNode.replaceChild(frag, placeholder);

      // 3. Пересоздаём скрипты — теперь они исполнятся и найдут свои DOM-узлы
      scripts.forEach(function (oldScript) {
        var s = document.createElement('script');
        for (var i = 0; i < oldScript.attributes.length; i++) {
          s.setAttribute(oldScript.attributes[i].name, oldScript.attributes[i].value);
        }
        s.textContent = oldScript.textContent;
        document.body.appendChild(s);
      });
    })
    .catch(function (err) {
      console.error('[header-loader]', err);
    });
})();
