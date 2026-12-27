(function () {
  var FILES = ['https://raw.githubusercontent.com/Notexcited/Kqamar/main/', 'https://cdn.jsdelivr.net/gh/Notexcited/Kqamar@main/'];
  var style = document.createElement('style');
  style.id = 'kqamar-ataa-css';
  document.head.appendChild(style);

  // Loads a file from GitHub, showing the last saved copy straight away.
  function load(file, use) {
    var key = 'kqamar:' + file, last = null;
    try { last = localStorage.getItem(key); } catch (e) {}
    if (last) use(last);
    (function next(i) {
      if (i >= FILES.length) return;
      fetch(FILES[i] + file).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      }).then(function (text) {
        if (text === last) return;
        use(text);
        try { localStorage.setItem(key, text); } catch (e) {}
      }).catch(function () { next(i + 1); });
    })(0);
  }

  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn();
  }

  // Text and links only: the data file cannot run code or link to other sites.
  function menu(items) {
    var ul = document.querySelector('.store-header .main-menu');
    if (!ul || !Array.isArray(items)) return;
    ul.textContent = '';
    items.forEach(function (it) {
      if (!/^\/(?!\/)/.test(it.href || '')) return;
      var li = document.createElement('li'), a = document.createElement('a'), s = document.createElement('span');
      li.className = 'root-level';
      a.href = it.href;
      s.textContent = it.label;
      a.appendChild(s); li.appendChild(a); ul.appendChild(li);
      if (it.href.indexOf('#') < 0 && a.pathname === location.pathname) li.className += ' kq-active';
    });
  }

  var words = {};
  function reword(root) {
    var walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n, t;
    while ((n = walk.nextNode())) {
      t = n.nodeValue.trim();
      if (t && Object.prototype.hasOwnProperty.call(words, t)) n.nodeValue = n.nodeValue.replace(t, words[t]);
    }
  }

  function apply(cfg) {
    menu(cfg.nav);
    words = cfg.words || {};
    reword(document.body);
    var about = document.querySelector('.s-block--about-charity');
    if (about && !document.getElementById('kq-about')) {
      var mark = document.createElement('span');
      mark.id = 'kq-about';
      about.insertBefore(mark, about.firstChild);
      if (location.hash === '#kq-about') mark.scrollIntoView();
    }
    var bar = document.querySelector('.store-header .top-nav-inner');
    if (bar && cfg.strip) {
      var strip = bar.querySelector('.kq-strip') || bar.insertBefore(document.createElement('div'), bar.firstChild);
      strip.className = 'kq-strip';
      strip.textContent = cfg.strip;
    }
    if (/^\d{8,15}$/.test(cfg.whatsapp || '')) {
      var wa = document.querySelector('.kq-wa') || document.body.appendChild(document.createElement('a'));
      wa.className = 'kq-wa sicon-whatsapp2';
      wa.href = 'https://wa.me/' + cfg.whatsapp;
      wa.target = '_blank';
      wa.rel = 'noopener';
      wa.setAttribute('aria-label', 'تواصلي معنا عبر واتساب');
    }
  }

  load('ataa.css', function (css) { style.textContent = css; });
  ready(function () {
    load('ataa.json', function (text) {
      try { apply(JSON.parse(text)); } catch (e) {}
    });
    new MutationObserver(function (list) {
      list.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) reword(n); }); });
    }).observe(document.body, { childList: true, subtree: true });
  });
})();
