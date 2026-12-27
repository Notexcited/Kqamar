(function () {
  var FILES = ['https://raw.githubusercontent.com/Notexcited/Kqamar/main/', 'https://cdn.jsdelivr.net/gh/Notexcited/Kqamar@main/'];
  var style = document.createElement('style');
  style.id = 'kqamar-ataa-css';
  document.head.appendChild(style);

  // Brand fonts, loaded on their own so they never hold up the styling.
  var fonts = document.createElement('link');
  fonts.rel = 'stylesheet';
  fonts.href = 'https://fonts.googleapis.com/css2?family=Alexandria:wght@400;500;600;700&family=Gulzar&display=swap';
  document.head.appendChild(fonts);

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
  function link(it) {
    if (!/^\/(?!\/)/.test(it.href || '')) return null;
    var a = document.createElement('a'), s = document.createElement('span');
    a.href = it.href;
    s.textContent = it.label;
    a.appendChild(s);
    return a;
  }
  function menu(items) {
    var ul = document.querySelector('.store-header .main-menu');
    if (!ul || !Array.isArray(items)) return;
    ul.textContent = '';
    items.forEach(function (it) {
      var a = link(it), li = document.createElement('li'), here;
      if (!a) return;
      li.className = 'root-level';
      li.appendChild(a);
      here = it.href.indexOf('#') < 0 && a.pathname === location.pathname;
      if (Array.isArray(it.children) && it.children.length) {
        var sub = document.createElement('ul');
        sub.className = 'kq-sub';
        it.children.forEach(function (c) {
          var ca = link(c), cl = document.createElement('li');
          if (!ca) return;
          if (ca.pathname === location.pathname) here = true;
          cl.appendChild(ca);
          sub.appendChild(cl);
        });
        li.className += ' kq-parent';
        li.appendChild(sub);
        // The parent only opens its list; the choices are inside it.
        a.setAttribute('role', 'button');
        a.setAttribute('aria-haspopup', 'true');
        a.setAttribute('aria-expanded', 'false');
        a.addEventListener('click', function (e) {
          e.preventDefault();
          a.setAttribute('aria-expanded', String(li.classList.toggle('kq-open')));
        });
      }
      if (here) li.className += ' kq-active';
      ul.appendChild(li);
    });
  }

  // Marks a section so that a menu link such as /#kq-about can jump to it.
  function anchor(id, selector) {
    var el = document.querySelector(selector);
    if (!el || document.getElementById(id)) return;
    var mark = document.createElement('span');
    mark.id = id;
    el.insertBefore(mark, el.firstChild);
    if (location.hash === '#' + id) mark.scrollIntoView();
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
    anchor('kq-about', '.s-block--about-charity');
    anchor('kq-contact', '.store-footer');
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
