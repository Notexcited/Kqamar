(function () {
  var KEY = 'kqamar-ataa-css';
  var SOURCES = [
    'https://raw.githubusercontent.com/Notexcited/Kqamar/main/ataa.css',
    'https://cdn.jsdelivr.net/gh/Notexcited/Kqamar@main/ataa.css'
  ];
  var style = document.createElement('style');
  style.id = KEY;
  document.head.appendChild(style);

  // Show the last saved styling at once, then refresh it from GitHub.
  try { style.textContent = localStorage.getItem(KEY) || ''; } catch (e) {}

  function load(i) {
    if (i >= SOURCES.length) return;
    fetch(SOURCES[i])
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      })
      .then(function (css) {
        style.textContent = css;
        try { localStorage.setItem(KEY, css); } catch (e) {}
      })
      .catch(function () { load(i + 1); });
  }
  load(0);
})();
