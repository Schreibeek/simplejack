/* SimpleJack - testovací verze. Načítá se jen v prohlížeči, kde je zapnutý test (?sjtest=1, viz js/simplejack.js).
   Teď v ní jsou doplňky k podlaze pod blokem Do košíku (od 29. 10. 2026), facelift popisů (od 7. 12. 2026), dostupnost
   a termín doručení před výběrem varianty (od 17. 12. 2026) a štítek Testovací verze s odkazem na vypnutí.
   Kalkulátor plochy a sleva jsou od 24. 10. 2026 pro všechny, záložka Časté dotazy a kratší názvy záložek
   od 28. 10. 2026. Obojí je v js/simplejack.js. */
(function () {
  'use strict';
  var d = document;
  function qs(sel, ctx) { return (ctx || d).querySelector(sel); }
  function qsa(sel, ctx) { return Array.prototype.slice.call((ctx || d).querySelectorAll(sel)); }
  function el(tag, cls, html) { var e = d.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function onReady(fn) { if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', fn); else fn(); }
  function log() { try { console.info.apply(console, ['[sj-test]'].concat([].slice.call(arguments))); } catch (x) {} }
  function track(data) { try { (window.dataLayer = window.dataLayer || []).push(data); } catch (x) {} }

  function badge() {
    if (qs('.sj-test-badge')) return;
    var url;
    try { var u = new URL(location.href); u.searchParams.set('sjtest', '0'); url = u.toString(); }
    catch (x) { url = location.pathname + '?sjtest=0'; }
    var b = el('div', 'sj-test-badge');
    b.appendChild(el('span', '', 'Testovací verze'));
    var a = el('a');
    a.href = url;
    a.textContent = 'vypnout';
    b.appendChild(a);
    d.body.appendChild(b);
  }

  /* ---------- Doplňky k podlaze pod Do košíku (komponenta Accessories v design systému, varianta A) ----------
     Rovnou zobrazený seznam: nájezd, roh a soklová lišta ve stejné barvě jako zvolená podlaha, množství a Přidat.
     Po přidání zůstane v tlačítku zelená fajfka místo textu a v poli počet kusů v košíku (bere se z košíku Shoptetu, takže platí
     i po obnovení stránky). Plus a minus pak počet v košíku rovnou mění, minus pod 1 ks díl z košíku odebere.
     Díly se berou z bloku Související produkty (co ke které podlaze patří, se nastavuje v adminu Shoptetu).
     Barvy, ceny, fotky a termíny se čtou z karet dílů. Stáhnou se, až je panel skoro na obrazovce, a do konce
     návštěvy zůstanou v sessionStorage. Do košíku se přidává bez vyskakovacího okna. */
  var ACC_CACHE = 'sjAcc:v1:';
  var ACC_TTL = 60 * 60 * 1000;
  var ACC_MAX = 4;
  var ACC_ORDER = ['ramp', 'corner', 'skirting'];
  var COLOR_STEMS = ['tmavě šed', 'světle šed', 'čern', 'šed', 'bíl', 'červen', 'modr', 'žlut', 'zelen', 'hněd', 'grafit', 'limetk', 'béž', 'oranž', 'fialov', 'burgund', 'terakot'];
  var ICON_CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  function norm(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function low(s) { return norm(s).toLowerCase(); }
  function num(s) {
    var m = /(\d[\d\s ]*(?:[,.]\d+)?)/.exec(String(s || ''));
    return m ? parseFloat(m[1].replace(/[\s ]/g, '').replace(',', '.')) : NaN;
  }
  function kc(n) {
    var opt = n % 1 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {};
    return n.toLocaleString('cs-CZ', opt).replace(/\s/g, ' ') + ' Kč';
  }
  function colorStem(s) {
    var t = low(s);
    for (var i = 0; i < COLOR_STEMS.length; i++) if (t.indexOf(COLOR_STEMS[i]) !== -1) return COLOR_STEMS[i];
    return null;
  }
  function accType(name) {
    var n = low(name);
    if (/značkovac|spojovac|podkladn|čistič|nátěr|lepidl|páska/.test(n)) return null;
    if (/rohov\S* nájezd|(^|\s)roh(\s|$)/.test(n)) return 'corner';
    if (/nájezd/.test(n)) return 'ramp';
    if (/soklov/.test(n) && /lišt/.test(n)) return 'skirting';
    return null;
  }
  // slova z názvu podlahy, podle kterých se pozná řada (Triton, Positron, Flexor, Checker, Dagoba, PG15)
  function lineWords(name) {
    return low(name).replace(/[^a-z0-9áčďéěíňóřšťúůýž+ ]/g, ' ').split(' ').map(function (w) { return w.replace(/\+/g, ''); }).filter(function (w) {
      return w.length > 2 && !/^\d/.test(w) && !colorStem(w) && !/^(vinyl|plast|gum|pvc|zátěž|průmysl|protiskluz|podlah|dlaž|desk|simplejack|pro|na|do|cm|mm)/.test(w);
    });
  }
  function shortName(name, tileName) {
    var tile = lineWords(tileName);
    var s = norm(name)
      .replace(/simplejack\s*/gi, '')
      .replace(/\s*-?\s*\d[\d,]*\s*x\s*[\d,]+(\s*x\s*[\d,]+)?\s*(cm|mm)\b/gi, '')
      .replace(/\((pvc)\)\s*/gi, '')
      .replace(/\b(vinylov|plastov|gumov)\S*\s+/gi, '')
      .replace(/\b(k dlaždicím|pro dlaždice|ke gumové podlaze|k podlaze)\b/gi, '')
      .replace(/["„“]/g, '');
    s = s.split(' ').filter(function (w) {
      var k = low(w).replace(/[^a-z0-9áčďéěíňóřšťúůýž]/g, '');
      return !(k && tile.indexOf(k) !== -1) && !(tile.length && colorStem(w) && colorStem(w) === colorStem(tileName));
    }).join(' ');
    s = norm(s.replace(/\s+-(\s+|$)/g, ' ').replace(/^-\s*/, ''));
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : norm(name);
  }

  function accessories(form) {
    var cartBlock = qs('.p-to-cart-block', form);
    var related = qsa('.products-related .product');
    if (!cartBlock || !related.length) return;
    var tileName = norm((qs('h1') || qs('.p-detail-inner-header-mobile .h1') || {}).textContent);
    var radios = function () { return qsa('input[type="radio"][name="priceId"]', form).filter(function (i) { return i.value; }); };
    // podlaha s barvami (varianty Barva: Grafit, ...); u Caladanu jsou varianty jiné, tam se barva dílu nepárují
    var hasVariants = radios().some(function (i) { var l = i.closest('label'); return l && /Barva:/i.test(l.textContent); });

    // díly ze Souvisejících produktů
    var seen = {}, items = [];
    related.forEach(function (p) {
      var idEl = qs('[data-micro-product-id]', p);
      var id = idEl ? idEl.getAttribute('data-micro-product-id') : '';
      var nameEl = qs('.name', p);
      var link = qs('a.name', p) || qs('a[href]', p);
      if (!id || seen[id] || !nameEl || !link) return;
      seen[id] = 1;
      var name = norm(nameEl.textContent), type = accType(name);
      if (!type) return;
      var img = qs('img', p);
      // cena z karty (u dílů s barvami od nejlevnější), v kartě je i skrytý strong.price-final s jinou částkou
      var pr = qs('.prices div.price', p) || qs('.prices .price:not(strong)', p);
      var pt = pr ? pr.textContent : '';
      items.push({ id: id, name: name, type: type, url: link.getAttribute('href').split('#')[0], img: img ? (img.getAttribute('data-src') || img.getAttribute('src') || '') : '', cardPrice: num(pt), cardFrom: /\bod\b/i.test(pt) });
    });
    if (!items.length) return;
    // víc dílů stejného druhu: nechat ty z řady podlahy (Flexor Checker má nájezdy i pro Planet a Crystal)
    var words = lineWords(tileName);
    function score(it) { var n = low(it.name); return words.filter(function (w) { return n.indexOf(w) !== -1; }).length; }
    ACC_ORDER.forEach(function (type) {
      var same = items.filter(function (it) { return it.type === type; });
      if (same.length < 2) return;
      var best = Math.max.apply(null, same.map(score));
      items = items.filter(function (it) { return it.type !== type || score(it) === best; });
    });
    // podlaha bez variant v jedné barvě (Dagoba - černá): díly ve stejné barvě
    var tileStem = hasVariants ? null : colorStem(tileName);
    if (tileStem) {
      var sameColor = items.filter(function (it) { return colorStem(it.name) === tileStem; });
      if (sameColor.length) items = sameColor;
    }
    items.forEach(function (it) { it.label = shortName(it.name, tileName); });
    // druh podle pořadí, stejné druhy podle názvu (Černý nájezd samec, Černý nájezd samice, Žlutý ...)
    items.sort(function (a, b) { return (ACC_ORDER.indexOf(a.type) - ACC_ORDER.indexOf(b.type)) || a.label.localeCompare(b.label, 'cs'); });
    items = items.slice(0, ACC_MAX);

    /* data z karet dílů */
    var loading = null;
    function cached(url) {
      try { var c = JSON.parse(sessionStorage.getItem(ACC_CACHE + url) || 'null'); if (c && Date.now() - c.t < ACC_TTL) return c.data; } catch (x) {}
      return null;
    }
    function parsePart(html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var f = doc.getElementById('product-detail-form');
      if (!f) return null;
      var rows = qsa('table.detail-parameters tr', doc);
      function row(re) { return rows.filter(function (tr) { var th = qs('th', tr); return th && re.test(th.textContent); })[0] || null; }
      function cell(tr, idx) {
        if (!tr) return '';
        var td = qs('td', tr);
        if (!td) return '';
        if (idx != null) { var s = qsa('.choose-variant', td).filter(function (e) { return e.classList.contains(String(idx)); })[0]; if (s) return norm(s.textContent); }
        return qsa('.choose-variant', td).length ? '' : norm(td.textContent);
      }
      var avRow = row(/dostupnost/i), dateRow = row(/doru[čc]it/i);
      var vars = qsa('input[type="radio"][name="priceId"]', f).filter(function (i) { return i.value; }).map(function (i) {
        var lab = i.closest('label'), t = lab ? norm(lab.textContent) : '', m = /Barva:\s*([^,]+)/i.exec(t);
        var idx = i.getAttribute('data-index');
        return { id: +i.value, color: m ? norm(m[1]) : '', price: parseFloat(i.getAttribute('data-customerprice')), img: i.getAttribute('data-detail_small') || '', avail: cell(avRow, idx), date: cell(dateRow, idx) };
      });
      var single = null;
      if (!vars.length) {
        var pid = qs('input[name="priceId"]', f), pf = qs('.price-final', f);
        if (pid && pid.value && pf) single = { id: +pid.value, price: num(pf.textContent), avail: cell(avRow), date: cell(dateRow) };
      }
      // délka dílu: parametr Délka, jinak nejdelší z vnějších rozměrů
      var len = NaN;
      qsa('table tr', doc).some(function (tr) {
        var th = qs('th', tr), td = qs('td', tr);
        if (!th || !td) return false;
        var k = low(th.textContent), v = norm(td.textContent);
        if (/^délka/.test(k)) { len = num(v) * (/mm/.test(v) ? 0.1 : /\bm\b/.test(v) && !/cm/.test(v) ? 100 : 1); return len > 0; }
        if (/vnější rozměry/.test(k) && !(len > 0)) {
          var nums = (v.match(/\d+(?:,\d+)?/g) || []).map(function (x) { return parseFloat(x.replace(',', '.')); });
          if (nums.length) len = Math.max.apply(null, nums) * (/mm/.test(v) ? 0.1 : 1);
        }
        return false;
      });
      return { vars: vars, single: single, len: len > 0 ? Math.round(len * 10) / 10 : null };
    }
    function load() {
      if (loading) return loading;
      loading = Promise.all(items.map(function (it) {
        var c = cached(it.url);
        if (c) { it.data = c; return null; }
        return fetch(it.url, { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); }).then(function (html) {
          it.data = parsePart(html);
          try { sessionStorage.setItem(ACC_CACHE + it.url, JSON.stringify({ t: Date.now(), data: it.data })); } catch (x) {}
        }).catch(function (e) { it.data = null; log('doplňky: díl se nenačetl', it.url, e); });
      })).then(function () { render(); });
      return loading;
    }

    /* barva podlahy */
    function tileColor() {
      var r = radios().filter(function (i) { return i.checked; })[0];
      if (!r) return null;
      var lab = r.closest('label'), m = /Barva:\s*([^,]+)/i.exec(lab ? lab.textContent : '');
      return m ? norm(m[1]).replace(/\s*\+\s*PU\s*lak.*$/i, '') : null;
    }
    // díl v košíku podle priceId (dataLayer košíku Shoptetu): { quantity, itemId }
    function cartItem(priceId) {
      try {
        var c = window.getShoptetDataLayer ? window.getShoptetDataLayer('cart') : null;
        var found = (c || []).filter(function (i) { return i.priceId === priceId; });
        if (!found.length) return null;
        return { quantity: found.reduce(function (sum, i) { return sum + (Number(i.quantity) || 0); }, 0), itemId: found[0].itemId };
      } catch (x) { return null; }
    }
    // co se u dílu ukáže teď: { ok, priceId, price, from, img, date, avail, missing }
    function state(it) {
      var dt = it.data, color = tileColor();
      if (!dt) return null;
      if (dt.single) return { ok: true, priceId: dt.single.id, price: dt.single.price, img: it.img, date: dt.single.date, avail: dt.single.avail };
      if (!dt.vars.length) return null;
      var min = Math.min.apply(null, dt.vars.map(function (v) { return v.price; }).filter(function (p) { return p > 0; }));
      // podlaha bez barev nebo díl s jinými variantami než barvou: vybírá se na kartě dílu
      if (!hasVariants || !dt.vars.some(function (v) { return v.color; })) return { ok: false, link: true, price: min, from: true, img: it.img };
      if (!color) return { ok: false, needColor: true, price: min, from: true, img: it.img };
      var v = dt.vars.filter(function (x) { return low(x.color) === low(color); })[0];
      if (!v) return { ok: false, missing: color, price: min, from: true, img: it.img };
      return { ok: true, priceId: v.id, price: v.price, img: v.img || it.img, date: v.date, avail: v.avail, color: v.color };
    }

    // dokud se karta dílu nenačetla, cena a fotka z karty v Souvisejících produktech
    function view(it) { return state(it) || { pending: true, price: it.cardPrice, from: it.cardFrom, img: it.img }; }

    /* vykreslení: hlavička a seznam rovnou zobrazený (komponenta Accessories, varianta A) */
    var box = el('div', 'sj-acc');
    var head = el('p', 'sj-acc__head');
    var warn = el('p', 'sj-acc__warn');
    warn.hidden = true;
    var list = el('ul', 'sj-acc__list');
    box.appendChild(head);
    box.appendChild(warn);
    box.appendChild(list);
    cartBlock.parentNode.insertBefore(box, cartBlock.nextSibling);

    function renderHead() {
      var color = hasVariants ? tileColor() : null;
      var states = items.map(state).filter(Boolean);
      var shown = states.filter(function (st) { return st.ok; });
      head.innerHTML = '<strong>Nepovinné doplňky k podlaze</strong>';
      if (hasVariants && !color) head.appendChild(d.createTextNode(' ve stejné barvě, jakou vyberete u podlahy'));
      else if (hasVariants && (!states.length || shown.length)) {
        head.appendChild(d.createTextNode(' ve stejné barvě: '));
        var b = el('b');
        b.textContent = color;
        head.appendChild(b);
      }
    }
    function row(it) {
      var s = view(it);
      var li = el('li', 'sj-acc__item');
      var img = el('span', 'sj-acc__img');
      if (s.img) { var im = el('img'); im.src = s.img; im.alt = ''; im.loading = 'lazy'; img.appendChild(im); }
      li.appendChild(img);
      var text = el('span', 'sj-acc__text');
      var a = el('a', 'sj-acc__name');
      a.href = it.url;
      a.textContent = it.label;
      text.appendChild(a);
      var sub = el('span', 'sj-acc__sub');
      if (s.missing) sub.textContent = 'V barvě ' + s.missing + ' není';
      else if (s.price > 0) {
        sub.innerHTML = (s.from ? 'od ' : '') + '<b></b> / ks';
        sub.querySelector('b').textContent = kc(s.price);
        var hint = it.type === 'corner' ? 'na roh nájezdu' : (it.data && it.data.len ? '1 ks = ' + String(it.data.len).replace('.', ',') + ' cm' : '');
        if (hint) { var h = el('span', 'sj-acc__hint'); h.textContent = hint; sub.appendChild(h); }
      }
      text.appendChild(sub);
      li.appendChild(text);
      var buy = el('span', 'sj-acc__buy');
      li.appendChild(buy);
      if (s.missing || s.link) {
        var o = el('a', 'sj-acc__other');
        o.href = it.url;
        o.textContent = s.missing ? 'Jiná barva' : 'Vybrat';
        buy.appendChild(o);
        return li;
      }
      var qty = el('span', 'sj-acc__qty');
      qty.innerHTML = '<button type="button" aria-label="Snížit množství">−</button><input type="number" min="1" step="1" value="1" inputmode="numeric"><button type="button" aria-label="Zvýšit množství">+</button>';
      var input = qs('input', qty);
      input.setAttribute('aria-label', 'Množství: ' + it.label);
      var btn = el('button', 'sj-acc__add');
      btn.type = 'button';
      buy.appendChild(qty);
      buy.appendChild(btn);
      var pending = false, timer = null;
      function value() { return Math.max(1, parseInt(input.value, 10) || 1); }
      function inCart() { var st = state(it); return st && st.ok ? cartItem(st.priceId) : null; }
      // díl v košíku: v tlačítku zelená fajfka místo textu (zelený i rámeček), jinak Přidat
      function show(done) {
        btn.classList.toggle('is-done', done);
        if (done) { btn.innerHTML = ICON_CHECK; btn.setAttribute('aria-label', 'V košíku ' + value() + ' ks'); }
        else { btn.textContent = 'Přidat'; btn.removeAttribute('aria-label'); }
      }
      // pole a fajfka podle košíku (po přidání, po změně košíku jinde, po načtení stránky)
      function sync(fromCart) {
        if (pending || timer) return;
        var ci = inCart();
        if (fromCart && ci) input.value = ci.quantity;
        show(!!ci);
      }
      li._sjSync = sync;
      // volání košíku Shoptetu: čeká na ShoptetCartUpdated, pak srovná pole a fajfku s košíkem
      function cartCall(fn, failText) {
        pending = true;
        var t;
        function done(ok) {
          clearTimeout(t);
          d.removeEventListener('ShoptetCartUpdated', onUpdated);
          pending = false;
          if (!ok) { warn.textContent = failText; warn.hidden = false; }
          else warn.hidden = true;
          // dataLayer košíku Shoptet obnoví spolu s událostí, proto chvilku počkat
          setTimeout(function () { sync(true); }, 150);
        }
        function onUpdated() { done(true); }
        d.addEventListener('ShoptetCartUpdated', onUpdated);
        t = setTimeout(function () { done(false); }, 10000);
        try { fn(); } catch (e) { log('doplňky: košík', e); done(false); }
      }
      // díl v košíku: změna počtu se do košíku propíše sama (po chvilce, ať se víc kliknutí sloučí do jednoho)
      function pushQty() {
        timer = null;
        var st = state(it), ci = inCart();
        if (!ci) { sync(true); return; }
        var q = value();
        if (q === ci.quantity) return;
        track({ event: 'sj_acc_qty', sj_acc_name: it.name, sj_acc_qty: q });
        cartCall(function () { window.shoptet.cartShared.updateQuantityInCart({ itemId: ci.itemId, priceId: st.priceId, amount: q }); }, 'Počet kusů se teď nepodařilo změnit. Zkuste to v košíku.');
      }
      function queue(ms) { clearTimeout(timer); timer = setTimeout(pushQty, ms); }
      qsa('button', qty).forEach(function (b, k) {
        b.addEventListener('click', function () {
          var ci = pending ? null : inCart(), next = value() + (k ? 1 : -1);
          // v košíku a minus pod 1 ks: díl z košíku odebrat
          if (ci && next < 1) {
            clearTimeout(timer); timer = null;
            track({ event: 'sj_acc_remove', sj_acc_name: it.name });
            cartCall(function () { window.shoptet.cartShared.removeFromCart({ itemId: ci.itemId }); }, 'Díl se teď nepodařilo odebrat. Zkuste to v košíku.');
            return;
          }
          input.value = Math.max(1, next);
          if (ci) { show(true); queue(400); }
        });
      });
      input.addEventListener('input', function () { if (!pending && inCart()) queue(800); });
      // Enter v poli by odeslal formulář produktu (přidal podlahu): díl v košíku hned uloží počet, jinak přidá díl
      input.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        if (inCart()) { clearTimeout(timer); pushQty(); } else btn.click();
      });
      btn.addEventListener('click', function () {
        if (pending || btn.classList.contains('is-done')) return;
        var st = state(it);
        if (!st) { load().then(function () { var fresh = qs('.sj-acc__item:nth-child(' + (items.indexOf(it) + 1) + ') .sj-acc__add', list); if (fresh) fresh.click(); }); return; }
        if (!st.ok) { if (st.needColor) promptColor(); return; }
        var q = value(), ci = cartItem(st.priceId);
        input.value = q;
        show(true);
        track({ event: 'sj_acc_add', sj_acc_name: it.name, sj_acc_qty: q });
        // díl už v košíku je: nastavit počet kusů, jinak přidat (bez vyskakovacího okna)
        cartCall(function () {
          if (ci && ci.itemId) window.shoptet.cartShared.updateQuantityInCart({ itemId: ci.itemId, priceId: st.priceId, amount: q });
          else window.shoptet.cartShared.addToCart({ priceId: st.priceId, amount: q }, true);
        }, 'Díl se teď nepodařilo přidat. Zkuste to na jeho kartě.');
      });
      sync(true);
      return li;
    }
    function render() {
      renderHead();
      list.innerHTML = '';
      items.forEach(function (it) { list.appendChild(row(it)); });
    }
    function promptColor() {
      warn.textContent = 'Nejdřív vyberte barvu podlahy.';
      warn.hidden = false;
      var v = qs('.p-variants-block', form) || form;
      var top = v.getBoundingClientRect().top + (window.pageYOffset || d.documentElement.scrollTop) - 100;
      try { window.scrollTo({ top: top, behavior: 'smooth' }); } catch (x) { window.scrollTo(0, top); }
    }

    // karty dílů stáhnout, až je panel skoro na obrazovce nebo na něj zákazník sáhne
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) { if (en.some(function (x) { return x.isIntersecting; })) { io.disconnect(); load(); } }, { rootMargin: '400px 0px' });
      io.observe(box);
    } else load();
    ['pointerdown', 'focusin'].forEach(function (ev) { box.addEventListener(ev, function () { load(); }, { passive: true }); });
    // karty dílů už uložené z dřívějška: načíst hned, ať je hned vidět i počet kusů v košíku
    if (items.every(function (it) { return cached(it.url); })) load();

    // změna barvy podlahy a změny košíku jinde (vyskakovací košík, jiný díl)
    function onVariant() { warn.hidden = true; render(); load(); }
    form.addEventListener('change', function (e) { if (e.target && e.target.name === 'priceId') setTimeout(onVariant, 30); });
    ['ShoptetVariantAvailable', 'ShoptetVariantUnavailable'].forEach(function (n) { d.addEventListener(n, function () { setTimeout(onVariant, 30); }); });
    d.addEventListener('ShoptetCartUpdated', function () { setTimeout(function () { qsa('.sj-acc__item', list).forEach(function (li) { if (li._sjSync) li._sjSync(true); }); }, 200); });
    render();
    log('doplňky: ' + items.map(function (it) { return it.label; }).join(', '));
  }

  /* ---------- Facelift popisů ze šablony sjx (od 7. 12. 2026 v testu) ----------
     Bez úprav HTML v Shoptetu. Rozložení i texty zůstávají, přibydou ikony (třídy sjx-i-* v test/sj-test.css):
     - úvodní lišta .sjx-strip: místo pruhu s oranžovým okrajem 3 dlaždice s ikonou podle textu,
     - karta Skvěle se hodí na: ikona podle místa místo šipky, ostatní seznamy v kartách fajfka,
     - výhody .sjx-benefit: ikona podle textu místo kroužku s fajfkou. Co nesedí na žádné slovo, má fajfku.
     Tooltip s vysvětlením u výhody pokládky (ne u gumy a plastu), u údržby jen když popis zmiňuje PUR lak, u odvětrávání jen když popis
     zmiňuje ventilační kanálky. Je to <details>: vpravo (i), na počítači bublina po najetí myší nebo kliknutí, na mobilu
     se rozbalí pod položkou. Popisy bez obalu <div class="sjx"> (35 setů Style) ho dostanou na .basic-description. */
  var SJX_STRIP = [
    [/pokladk|puzzle|zvladnete/, 'puzzle'], [/dlazdic|rozmer/, 'tiles'], [/vyrob/, 'factory'], [/zaruk/, 'warranty'],
    [/zatiz|nosnost/, 'weight'], [/tloust/, 'layers'], [/recykl|eco/, 'recycle']
  ];
  var SJX_BENEFIT = [
    [/pokladk|zamek|spar/, 'puzzle'], [/udrzb|prach/, 'sparkle'], [/vyrob/, 'factory'], [/protiskluz/, 'slip'],
    [/tepl/, 'heating'], [/vlhk|odvetr/, 'air'], [/vibrac|tlum/, 'damping'], [/zaruk/, 'warranty'],
    [/zivotnost/, 'clock'], [/eco|recykl/, 'recycle'], [/antistat/, 'bolt'], [/bakteri/, 'shield'],
    [/ohen|bfl/, 'flame'], [/odolnost/, 'shield']
  ];
  var SJX_USE = [
    [/garaz/, 'car'], [/autoservis|pneuservis|diln|hobby/, 'wrench'], [/posilovn/, 'dumbbell'],
    [/sklad|haly|manufaktur|vyrob/, 'warehouse'], [/prodejn|obchod|showroom|komercn|uceb|vystav|terminal|cekar/, 'users'],
    [/kancelar|pracovn|zasedac|chodb|pradel|zazemi|satn|hygien|recepc|vstup|sklep/, 'home']
  ];
  // [text výhody, podmínka v celém popisu (null = vždy), vysvětlení, výjimka (popis nebo název produktu, kde tooltip nebude)]
  var SJX_TIP = [
    [/pokladk/, null, 'Zámky do sebe zacvaknete bez lepení. Stačí rovný podklad a pokládáte postupně, prostor nemusíte odstavit.', /gumov|plastov|pryz/],
    [/udrzb/, /\bpur\b/, 'Do náročných provozů je varianta s matným PUR lakem. Zvedá odolnost povrchu a usnadňuje čištění.'],
    [/vlhk|odvetr/, /ventilacn/, 'Ventilační kanálky na spodní straně nechají podklad větrat. Vlhkost se nedrží, nic nezahnívá ani nezapáchá.']
  ];
  function plain(s) { return low(s).normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function pick(rules, text) { var t = plain(text); for (var i = 0; i < rules.length; i++) if (rules[i][0].test(t)) return rules[i][1]; return 'check'; }
  function sjxFacelift() {
    var n = 0, tips = 0;
    qsa('#description .basic-description').forEach(function (b) {
      if (b.getAttribute('data-sjx-face')) return;
      if (!qs('.sjx-strip, .sjx-benefits, .sjx-duo, .sjx-hero', b)) return;
      b.setAttribute('data-sjx-face', '1');
      if (!b.classList.contains('sjx') && !qs('.sjx', b) && !b.closest('.sjx')) b.classList.add('sjx');
      var h1 = qs('h1'), all = plain(b.textContent + ' ' + (h1 ? h1.textContent : ''));
      // ikonu, kterou autor popisu zadal sám (třída sjx-i-*), skript nemění; ručně napsaný tooltip (details.sjx-benefit) také ne
      function hasIco(e) { return /(^|\s)sjx-i-/.test(e.className); }
      // ikona lišty podle hlavního textu, malý text <small> rozhoduje, jen když hlavní nic nenajde
      qsa('.sjx-strip > div', b).forEach(function (e) {
        if (!hasIco(e)) {
          var sm = qs('small', e), k = pick(SJX_STRIP, sm ? e.textContent.replace(sm.textContent, '') : e.textContent);
          if (k === 'check' && sm) k = pick(SJX_STRIP, sm.textContent);
          e.classList.add('sjx-i-' + k);
        }
        n++;
      });
      qsa('.card', b).forEach(function (c) {
        var h = qs('h3, h4', c), use = h && /hodi/.test(plain(h.textContent));
        qsa('ul > li', c).forEach(function (li) { if (!hasIco(li)) li.classList.add('sjx-i-' + (use ? pick(SJX_USE, li.textContent) : 'check')); n++; });
      });
      qsa('.sjx-benefit', b).forEach(function (e) {
        if (e.tagName === 'DETAILS') { n++; return; }
        var own = (e.className.match(/(^|\s)(sjx-i-[a-z]+)/) || [])[2];
        var t = norm(e.textContent), ico = own || 'sjx-i-' + pick(SJX_BENEFIT, t), pt = plain(t), tip = null;
        SJX_TIP.forEach(function (r) { if (!tip && r[0].test(pt) && (!r[1] || r[1].test(all)) && !(r[3] && r[3].test(all))) tip = r[2]; });
        n++;
        if (!tip) { e.classList.add(ico); return; }
        var det = d.createElement('details'), sum = d.createElement('summary'), sp = d.createElement('span');
        det.className = 'sjx-benefit'; sum.className = ico; sum.textContent = t; sp.className = 'sjx-tip'; sp.textContent = tip;
        sum.appendChild(sp); det.appendChild(sum); e.parentNode.replaceChild(det, e); tips++;
      });
    });
    if (n) log('facelift popisu: ikony u ' + n + ' položek, tooltipy ' + tips);
  }

  /* ---------- Dostupnost a termín doručení před výběrem varianty (od 17. 12. 2026 v testu, Freelo 33265273) ----------
     Shoptet u produktu s variantami ukazuje v řádcích Dostupnost a Můžeme doručit do jen „Zvolte variantu“.
     Místo toho ukáže dostupnost a termín varianty, kterou můžeme doručit nejdřív (u většiny produktů Skladem).
     Upravuje jen výchozí text Shoptetu (.default-variant), takže po výběru varianty jsou vidět její skutečné hodnoty
     jako dřív. Řádek Kód zůstává do výběru varianty schovaný (js/simplejack.js). Když žádná varianta termín nemá
     (Na dotaz, Vyprodáno), zůstane Zvolte variantu. */
  function variantAvailability(form) {
    var rows = qsa('table.detail-parameters tr', form);
    function row(re) { return rows.filter(function (tr) { var th = qs('th', tr); return th && re.test(th.textContent); })[0] || null; }
    var avRow = row(/dostupnost/i), dtRow = qs('tr.delivery-time-row', form) || row(/doru[čc]it/i);
    var avDef = avRow && qs('.choose-variant.default-variant', avRow), dtDef = dtRow && qs('.choose-variant.default-variant', dtRow);
    if (!avDef || !dtDef) return;
    // číslo varianty je samostatná třída u .choose-variant (choose-variant no-display 3)
    function idx(e) { var m = /(?:^|\s)(\d+)(?=\s|$)/.exec(e.className); return m ? m[1] : null; }
    function day(s) { var m = /(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})/.exec(s); return m ? new Date(+m[3], +m[2] - 1, +m[1]).getTime() : NaN; }
    var best = null;
    qsa('.choose-variant', dtRow).forEach(function (s) {
      if (s === dtDef) return;
      var i = idx(s), t = day(s.textContent);
      if (i !== null && t > 0 && (!best || t < best.t)) best = { i: i, t: t, date: norm(s.textContent) };
    });
    if (!best) return;
    var av = qsa('.choose-variant', avRow).filter(function (s) { return s !== avDef && idx(s) === best.i; })[0];
    var label = av && qs('.availability-label', av);
    if (!label) return;
    avDef.innerHTML = '';
    avDef.appendChild(label.cloneNode(true));
    dtDef.textContent = best.date;
    avDef.classList.add('sj-av-preview');
    dtDef.classList.add('sj-av-preview');
    log('dostupnost před výběrem varianty: ' + norm(label.textContent) + ', doručení do ' + best.date + ' (varianta ' + best.i + ')');
  }

  onReady(function () {
    badge();
    try {
      var form = d.getElementById('product-detail-form');
      if (form && d.body.classList.contains('type-detail')) accessories(form);
    } catch (e) { log('doplňky: chyba', e); }
    try {
      var pform = d.getElementById('product-detail-form');
      if (pform && d.body.classList.contains('type-detail')) variantAvailability(pform);
    } catch (e) { log('dostupnost: chyba', e); }
    try { sjxFacelift(); } catch (e) { log('facelift popisu: chyba', e); }
  });
})();
