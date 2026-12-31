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

  // Brand pages open inside the theme at /?kq=about until they are published in Salla.
  var pageName = (/[?&]kq=([a-z]+)/.exec(location.search) || [])[1] || '';
  if (pageName) {
    var hide = document.createElement('style');
    hide.textContent = '#main-content > :not(.kp) { display: none !important; } #main-content { min-height: 70vh; } .store-footer { margin-top: 0 !important; }';
    document.head.appendChild(hide);
  }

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
  // Links start from the theme's own home address, so they also work in Salla's preview.
  function home() {
    var logo = document.querySelector('.store-header a.navbar-brand');
    return (logo ? logo.href : location.origin).split(/[?#]/)[0].replace(/\/$/, '');
  }
  function link(it) {
    if (!/^\/(?!\/)/.test(it.href || '')) return null;
    var a = document.createElement('a'), s = document.createElement('span');
    a.href = home() + it.href;
    s.textContent = it.label;
    a.appendChild(s);
    return a;
  }
  function same(a) {
    var path = function (p) { return p.replace(/\/$/, ''); };
    return !a.hash && path(a.pathname) === path(location.pathname) && a.search === (pageName ? '?kq=' + pageName : '');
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
      here = same(a);
      if (Array.isArray(it.children) && it.children.length) {
        var sub = document.createElement('ul');
        sub.className = 'kq-sub';
        it.children.forEach(function (c) {
          var ca = link(c), cl = document.createElement('li');
          if (!ca) return;
          if (same(ca)) here = true;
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

  // Salla writes some links (footer, products, breadcrumbs) with the store's live address, which
  // leaves the preview and opens the live theme. Point them back at the theme being viewed.
  var conf = {};
  function stay(a) {
    if (!a || !a.href || !/^https?:$/.test(a.protocol)) return;
    var base = home(), to = a.host + a.pathname, path = null;
    [base.replace(/^https?:\/\//, '')].concat(conf.store || []).forEach(function (s) {
      if (path === null && (to === s || to.indexOf(s + '/') === 0)) path = to.slice(s.length);
    });
    if (path === null || /^\/(checkout|login|logout|payment)/.test(path)) return;
    Object.keys(conf.pages || {}).forEach(function (k) {
      var p = conf.pages[k];
      if (p.instead_of && path.split('/').pop() === p.instead_of && /^\/(?!\/)/.test(p.href)) path = p.href;
    });
    var url = base + path.replace(/%25/g, '%') + (path.indexOf('?') < 0 ? a.search : '') + a.hash;
    if (a.href !== url) a.href = url;
  }
  ['pointerdown', 'focusin', 'click', 'auxclick'].forEach(function (type) {
    document.addEventListener(type, function (e) {
      (e.composedPath ? e.composedPath() : [e.target]).some(function (n) {
        if (n.nodeName !== 'A') return false;
        stay(n);
        return true;
      });
    }, true);
  });

  var words = {};
  function reword(root) {
    var walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n, t;
    while ((n = walk.nextNode())) {
      t = n.nodeValue.trim();
      if (t && Object.prototype.hasOwnProperty.call(words, t)) n.nodeValue = n.nodeValue.replace(t, words[t]);
    }
  }

  function apply(cfg) {
    conf = cfg;
    document.documentElement.classList.add('kq-stay');
    document.querySelectorAll('a[href]').forEach(stay);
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
      wa.setAttribute('aria-label', 'تواصل معنا عبر واتساب');
    }
  }

  // Puts a page's text into the theme. Anything that could run code is removed first.
  function showPage(html, cfg) {
    var main = document.getElementById('main-content');
    var info = (cfg.pages || {})[pageName];
    if (!main || !info) return;
    html = html.replace(/\{\{(\w+)\}\}/g, function (m, key) {
      if (key === 'img') return FILES[0] + 'images';
      return cfg.pages[key] ? cfg.pages[key].href : '#';
    });
    var doc = new DOMParser().parseFromString(html, 'text/html');
    doc.querySelectorAll('script, iframe, object, embed, form, link, meta, base, style').forEach(function (el) { el.remove(); });
    doc.querySelectorAll('*').forEach(function (el) {
      Array.prototype.slice.call(el.attributes).forEach(function (at) {
        if (at.name === 'href' && at.value.charAt(0) === '/' && at.value.charAt(1) !== '/') { el.setAttribute('href', home() + at.value); return; }
        if (/^on/i.test(at.name) || (/^(href|src|xlink:href)$/i.test(at.name) && !/^(https:|mailto:|tel:|#|\/(?!\/))/.test(at.value.trim()))) el.removeAttribute(at.name);
      });
    });
    var old = main.querySelector('.kp'), box = document.createElement('div');
    box.className = 'kp';
    while (doc.body.firstChild) box.appendChild(doc.body.firstChild);
    if (old) old.remove();
    main.appendChild(box);
    // Some header styles float over the page; keep the banner text clear of them.
    var head = document.querySelector('.store-header .main-nav__inner');
    var gap = head ? head.getBoundingClientRect().bottom - main.getBoundingClientRect().top : 0;
    if (gap > 0 && scrollY < 10) box.style.setProperty('--kq-gap', Math.round(gap) + 'px');
    document.title = info.title + ' | خلطات قمر';
    lively(box);
  }

  // ---- Movement: gentle, once per element, and off for people who ask for less motion ----
  var calm = !window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches;
  var RISE = '.kp-rise, .s-block__title, .s-slider-block__title-right, .slide--cat-entry, .s-product-card-entry, .product-entry, .s-block--about-charity h2, .s-block--about-charity p, .s-block--about-charity img, .s-block--about-charity .grid > div, .statistics-list__item, .s-block--wide-banner .banner-inner, .s-block--features .grid > *, .store-footer .footer-logo, .store-footer .grid > *';
  var CARD = '.slide--cat-entry, .s-product-card-entry, .product-entry, .kp-card, .kp-day, .kp-prod, .s-block--about-charity .grid > div';
  var seen, centre;

  function countUp(el) {
    var node = el.querySelector('strong'), m = node && /[\d,]+(\.\d+)?/.exec(node.textContent);
    if (!m) return;
    var full = node.textContent, end = parseFloat(m[0].replace(/,/g, '')), dec = (m[1] || '').length - 1, t0 = null;
    function step(t) {
      t0 = t0 || t;
      var k = Math.min((t - t0) / 1300, 1), v = end * (1 - Math.pow(1 - k, 3));
      node.textContent = k === 1 ? full : full.replace(m[0], dec > 0 ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US'));
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function lively(root) {
    if (calm) return;
    if (!seen) {
      document.documentElement.classList.add('kq-live');
      seen = new IntersectionObserver(function (list) {
        var n = 0;
        list.forEach(function (e) {
          if (!e.isIntersecting) return;
          seen.unobserve(e.target);
          e.target.style.setProperty('--kq-wait', Math.min(n++, 5) * 80 + 'ms');
          e.target.classList.add('kq-in');
          if (e.target.classList.contains('statistics-list__item')) countUp(e.target);
          setTimeout(function () { e.target.classList.remove('kq-rise', 'kq-in'); }, 1500);
        });
      }, { rootMargin: '0px 0px -8% 0px' });
      // Phones have no hover, so the card in the middle of the screen gets the effect instead.
      if (matchMedia('(hover: none)').matches) {
        centre = new IntersectionObserver(function (list) {
          list.forEach(function (e) { e.target.classList.toggle('kq-focus', e.isIntersecting); });
        }, { rootMargin: '-38% 0px -38% 0px' });
      }
    }
    var all = function (sel) { return (root.matches && root.matches(sel) ? [root] : []).concat(Array.prototype.slice.call(root.querySelectorAll(sel))); };
    all(RISE).forEach(function (el) {
      if (el.kqSeen) return;
      el.kqSeen = true;
      // Only things still below the screen are hidden, so nothing visible ever blinks out.
      if (el.getBoundingClientRect().top < innerHeight * 0.92) return;
      el.classList.add('kq-rise');
      seen.observe(el);
    });
    if (centre) all(CARD).forEach(function (el) { centre.observe(el); });
  }

  // A soft ripple where a button is pressed, for mouse and touch alike.
  document.addEventListener('pointerdown', function (e) {
    var b = !calm && e.target.closest && e.target.closest('.btn, .s-button-btn, .kp-btn');
    if (!b) return;
    var r = b.getBoundingClientRect(), dot = document.createElement('i');
    dot.className = 'kq-dot';
    dot.style.left = e.clientX - r.left + 'px';
    dot.style.top = e.clientY - r.top + 'px';
    b.classList.add('kq-press');
    b.appendChild(dot);
    setTimeout(function () { dot.remove(); }, 650);
  }, { passive: true });

  // The cart icon hops when something is added.
  function cartHop() {
    var c = document.querySelector('.store-header salla-cart-summary, .store-header .s-cart-summary-wrapper');
    if (!c || calm) return;
    c.classList.remove('kq-hop');
    void c.offsetWidth;
    c.classList.add('kq-hop');
  }
  try { window.salla.event.on('cart::item.added', cartHop); } catch (e) {}

  load('ataa.css', function (css) { style.textContent = css; });
  function pageStyles() {
    if (document.getElementById('kqamar-pages-css')) return;
    var el = document.createElement('style');
    el.id = 'kqamar-pages-css';
    document.head.appendChild(el);
    load('pages/pages.css', function (css) { el.textContent = css; });
  }
  if (pageName) pageStyles();

  ready(function () {
    load('ataa.json', function (text) {
      var cfg;
      try { cfg = JSON.parse(text); apply(cfg); } catch (e) { return; }
      // Brand pages saved in Salla itself: style them and link them to each other.
      var saved = !pageName && document.querySelector('.kp');
      if (saved) {
        document.documentElement.classList.add('kq-saved');
        pageStyles();
        saved.querySelectorAll('a[href*="?kq="]').forEach(function (a) {
          var to = (cfg.pages || {})[a.getAttribute('href').split('?kq=')[1]];
          if (to && /^\/(?!\/)/.test(to.href)) a.href = home() + to.href;
        });
      }
      if (pageName && (cfg.pages || {})[pageName]) load('pages/src/' + pageName + '.html', function (html) { showPage(html, cfg); });
    });
    lively(document.body);
    new MutationObserver(function (list) {
      list.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) { reword(n); lively(n); if (n.matches('a[href]')) stay(n); n.querySelectorAll('a[href]').forEach(stay); } }); });
    }).observe(document.body, { childList: true, subtree: true });
  });
})();
