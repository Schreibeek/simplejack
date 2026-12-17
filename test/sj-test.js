/* SimpleJack - testovací verze. Načítá se jen v prohlížeči, kde je zapnutý test (?sjtest=1, viz js/simplejack.js).
   Teď v ní jsou doplňky k podlaze pod blokem Do košíku (od 29. 10. 2026), facelift popisů (od 7. 12. 2026),
   Časté dotazy po sekcích (od 17. 12. 2026, samostatný blok na konci souboru) a štítek Testovací verze s odkazem na vypnutí. Dostupnost a termín před výběrem varianty jsou od 17. 12. 2026
   pro všechny v js/simplejack.js.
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

  onReady(function () {
    badge();
    try {
      var form = d.getElementById('product-detail-form');
      if (form && d.body.classList.contains('type-detail')) accessories(form);
    } catch (e) { log('doplňky: chyba', e); }
    try { sjxFacelift(); } catch (e) { log('facelift popisu: chyba', e); }
  });
})();

/* ---------- Časté dotazy po sekcích (Freelo 33265503, test od 17. 12. 2026) ----------
   FAQ stránka (/caste-dotazy-podlaha-simplejack-faq/) se dělí nadpisy (h2 nebo h3) na sekce. Záložka Časté dotazy
   u produktu ukáže jen sekce, které se ho týkají:
   - nadpis s materiálem (vinyl / PVC, guma / pryž, plast / WPC) = jen produkty z toho materiálu,
   - nadpis s místem (hřiště, venkovní, terasa, garáž, dílna, posilovna, stáj, bazén, sklad...) = jen produkty pro to místo
     (parametr Umístění, název, kategorie); materiál i místo v jednom nadpisu = musí platit obojí,
   - nadpis bez materiálu a místa (Výběr podlahy, Nákup a služby) = obecná sekce, přidá se ke každé záložce.
   Záložka se ukáže, jen když produktu sedí aspoň jedna sekce s materiálem nebo místem. Obecné dotazy jsou o podlahách,
   samy o sobě se proto neukazují (rohože, podložky, příslušenství).
   Materiál se bere z názvu, drobečkové navigace a kategorie (jako dnes), když tam není, z parametru Materiál.
   Jen produkty, které mají hlavní kategorii ve větvi Podlahy (ne Rohože, Podložky a koberce, Střecha), a ne podložky pod motorku.
   Dokud na FAQ stránce nadpisy nejsou, použije se navržené rozdělení FAQ_DRAFT (podle textu otázky) a v testu ho ukáže
   i samotná FAQ stránka. Ostrou záložku z js/simplejack.js test odstraní a postaví tuhle.
   Ukázka pro Davida (17. 12.): FAQ_DRAFT má i ukázkové sekce Gumové podlahy, Plastové dlažby a Dětská hřiště se 3 vymyšlenými
   otázkami bez odpovědi, označenými štítkem Ukázka (na FAQ stránce i v záložce). Na FAQ stránce je nad sekcemi přepínač
   Všechny / Vinyl / Guma / Plast / Dětská hřiště, sestavený z nadpisů sekcí; vybraná podlaha ukáže svoje sekce a obecné.
   Adresa s #vinyl, #guma, #plast nebo #detska-hriste ho rovnou přepne. Až budou nadpisy na stránce, ukázky zmizí samy. */
(function () {
  'use strict';
  var d = document;
  var root = d.documentElement;
  function qs(sel, ctx) { return (ctx || d).querySelector(sel); }
  function qsa(sel, ctx) { return Array.prototype.slice.call((ctx || d).querySelectorAll(sel)); }
  function el(tag, cls, html) { var e = d.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function onReady(fn) { if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', fn); else fn(); }
  function log() { try { console.info.apply(console, ['[sj-test faq]'].concat([].slice.call(arguments))); } catch (x) {} }
  function track(data) { try { (window.dataLayer = window.dataLayer || []).push(data); } catch (x) {} }
  function norm(s) { return String(s || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim(); }
  function plain(s) { return norm(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }

  var FAQ_PATH = '/caste-dotazy-podlaha-simplejack-faq/';
  var FAQ_ID = 'sjFaq';
  var FAQ_LABEL = 'Časté dotazy';
  var CACHE_KEY = 'sjFaq:t2';
  var CACHE_MS = 6 * 60 * 60 * 1000;

  /* Navržené rozdělení stávajících 25 otázek, než budou nadpisy přímo na FAQ stránce (pořadí sekcí i otázek jako na stránce).
     Otázka se pozná podle začátku textu. Co tu není, jde do první obecné sekce. */
  var FAQ_DRAFT = [
    ['Výběr podlahy', [
      'Do jakých prostor jsou podlahy',
      'Je lepší na podlahu vinyl nebo guma',
      'Mohu SimpleJack položit i venku'
    ]],
    ['Vinylové podlahy', [
      'Jaké jsou hlavní výhody modulární podlahy',
      'Jaký je rozdíl mezi premiovým a recyklovaným vinylem',
      'Je SimpleJack vhodný jako podlaha do autoservisu',
      'Je lepší vinyl nebo epoxidový nátěr',
      'Je vinylová podlaha SimpleJack vhodná pro podlahové topení',
      'Jak dlouho podlaha vydrží'
    ]],
    ['Pokládka vinylu', [
      'Jak spočítám potřebný materiál',
      'Na jaký podklad lze podlahy',
      'Jak se SimpleJack pokládá',
      'Jaké nářadí budu k pokládce',
      'Jak řezat vinylové dlaždice',
      'Jak se podlaha zakončuje',
      'Jak dlouho trvá pokládka'
    ]],
    ['Odolnost a údržba vinylu', [
      'Je zámková PVC podlaha vodotěsná',
      'Jde udělat podlahu 100%',
      'Odolá SimpleJack oleji',
      'Je podlaha SimpleJack protiskluzová',
      'Jak čistit podlahu',
      'Dá se podlaha při poškození opravit'
    ]],
    // ukázky: vymyšlené otázky bez odpovědi, jen aby bylo vidět, jak bude stránka a záložka vypadat s víc materiály
    ['Gumové podlahy', [], [
      'Jak se pokládá gumová podlaha?',
      'Jak gumovou podlahu čistit?',
      'Vadí gumové podlaze olej nebo benzín?'
    ]],
    ['Plastové dlažby', [], [
      'Na jaký podklad se plastová dlažba pokládá venku?',
      'Odteče voda skrz plastovou dlažbu?',
      'Vydrží plastová dlažba mráz a slunce?'
    ]],
    ['Dětská hřiště', [], [
      'Pro jakou výšku pádu je dopadová dlažba vhodná?',
      'Jaký podklad potřebuje dopadová plocha?',
      'Má povrch certifikaci pro dětská hřiště?'
    ]],
    ['Nákup a služby', [
      'Mohu si podlahu před nákupem osahat',
      'Nabízíte montáž podlahy',
      'Jak objednat'
    ]]
  ];
  var EXAMPLE_A = '<p>Ukázková otázka. Skutečné otázky a odpovědi doplní SimpleJack.</p>';
  var MAT_LABEL = { vinyl: 'Vinyl', guma: 'Guma', plast: 'Plast' };

  /* ---------- pravidla: komu sekce patří ---------- */
  var MATERIALS = [
    { key: 'vinyl', title: /vinyl|pvc/ },
    { key: 'guma', title: /gum|pryz/ },
    { key: 'plast', title: /plast|wpc/ }
  ];
  // materiál produktu z textu (název, drobečková navigace, kategorie) nebo z parametru Materiál; vinyl má přednost (PVC je plast)
  function materialsOf(t) {
    if (/vinyl|pvc/.test(t)) return ['vinyl'];
    var out = [];
    if (/gum|pryz|epdm|sbr/.test(t)) out.push('guma');
    if (/plast|polypropyl|polyethyl|\(pp\)|\(pe\)|wpc/.test(t)) out.push('plast');
    return out;
  }
  // místo použití: slovo v nadpisu sekce -> co hledat v parametru Umístění, názvu a kategorii produktu
  var PLACES = [
    { title: /hrist|sportovist/, product: /hrist|sportovist|na sport/ },
    { title: /venk|exterier/, product: /venk|exterier|teras|balkon|hrist|sportovist|bazen|zahrad|prijezd/ },
    { title: /teras|balkon/, product: /teras|balkon/ },
    { title: /garaz/, product: /garaz/ },
    { title: /diln/, product: /diln/ },
    { title: /autoservis/, product: /autoservis/ },
    { title: /posil|fitness/, product: /posil|fitness/ },
    { title: /staj/, product: /staj/ },
    { title: /bazen/, product: /bazen/ },
    { title: /sklad/, product: /sklad/ },
    { title: /sklep/, product: /sklep/ },
    { title: /prumysl/, product: /prumysl/ },
    { title: /prodejn/, product: /prodejn/ },
    { title: /kancelar/, product: /kancelar/ }
  ];
  function ruleOf(title) {
    var t = plain(title);
    var mats = MATERIALS.filter(function (m) { return m.title.test(t); }).map(function (m) { return m.key; });
    var places = PLACES.filter(function (p) { return p.title.test(t); });
    return { general: !mats.length && !places.length, mats: mats, places: places };
  }
  function fits(rule, p) {
    if (rule.general) return true;
    if (rule.mats.length && !rule.mats.some(function (m) { return p.materials.indexOf(m) >= 0; })) return false;
    if (rule.places.length && !rule.places.some(function (x) { return x.product.test(p.place); })) return false;
    return true;
  }

  var product = null;
  function productFacts() {
    var h1 = qs('h1') || qs('.p-detail-inner-header-mobile .h1');
    var name = h1 ? h1.textContent : '';
    var crumbs = qsa('.breadcrumbs [itemprop="name"]').map(function (e) { return norm(e.textContent); });
    var cat = '';
    try {
      var dl = window.getShoptetDataLayer ? window.getShoptetDataLayer('product') : null;
      if (dl) { cat = dl.currentCategory || ''; name = name || dl.name || ''; }
    } catch (x) {}
    var params = {};
    qsa('table.detail-parameters tr').forEach(function (tr) {
      var th = qs('th', tr), td = qs('td', tr);
      if (!th || !td) return;
      var k = plain(th.textContent).replace(/:$/, '');
      params[k] = (params[k] ? params[k] + ' ' : '') + plain(td.textContent);
    });
    var text = plain(name + ' ' + crumbs.join(' ') + ' ' + cat);
    var materials = materialsOf(text);
    if (!materials.length) materials = materialsOf(params['material'] || '');
    var floor = (!crumbs.length || plain(crumbs[1] || '') === 'podlahy') && !/motocykl|motork/.test(plain(name));
    return { floor: floor, materials: materials, place: (params['umisteni'] || '') + ' ' + text };
  }

  /* ---------- data z FAQ stránky ---------- */
  function ownText(e) {
    return Array.prototype.some.call(e.childNodes, function (n) { return n.nodeType === 3 && norm(n.textContent); });
  }
  function answer(det) {
    var body = det.cloneNode(true);
    body.removeChild(qs('summary', body));
    qsa('script, style', body).forEach(function (s) { s.parentNode.removeChild(s); });
    while (body.children.length === 1 && body.firstElementChild.tagName === 'DIV' && !ownText(body)) body = body.firstElementChild;
    var last = body.lastElementChild;
    while (last && /^(P|DIV|BR)$/.test(last.tagName) && !norm(last.textContent) && !last.querySelector('img, iframe, video')) {
      body.removeChild(last);
      last = body.lastElementChild;
    }
    return body.innerHTML.trim();
  }
  function draftSection(q) {
    var t = plain(q);
    for (var i = 0; i < FAQ_DRAFT.length; i++) {
      for (var j = 0; j < FAQ_DRAFT[i][1].length; j++) {
        if (t.indexOf(plain(FAQ_DRAFT[i][1][j])) === 0) return { s: i, o: j };
      }
    }
    return null;
  }
  // sekce: [{ title, items: [{ q, a }] }] v pořadí stránky; dotazy před prvním nadpisem jsou obecná sekce bez názvu
  function parse(html) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    var first = qs('details', doc);
    if (!first) return [];
    var scope = first.closest('article') || qs('#content', doc) || doc.body;
    var sections = [], cur = null;
    qsa('h2, h3, details', scope).forEach(function (e) {
      if (e.tagName !== 'DETAILS') {
        if (e.closest('details')) return;
        cur = { title: norm(e.textContent), items: [] };
        sections.push(cur);
        return;
      }
      var sum = qs('summary', e);
      if (!sum) return;
      var it = { q: norm(sum.textContent), a: answer(e) };
      if (!it.q || !it.a) return;
      if (!cur) { cur = { title: '', items: [] }; sections.push(cur); }
      cur.items.push(it);
    });
    sections = sections.filter(function (s) { return s.items.length; });
    if (sections.some(function (s) { return s.title; })) return sections;
    // na stránce zatím nadpisy nejsou: navržené rozdělení
    var out = FAQ_DRAFT.map(function (s) { return { title: s[0], items: [] }; });
    var gen = 0;
    while (gen < out.length && !ruleOf(out[gen].title).general) gen++;
    sections.forEach(function (s) {
      s.items.forEach(function (it) {
        var m = draftSection(it.q);
        it.o = m ? m.o : 999;
        out[m ? m.s : gen].items.push(it);
      });
    });
    out.forEach(function (s, i) {
      s.items.sort(function (x, y) { return x.o - y.o; });
      (FAQ_DRAFT[i][2] || []).forEach(function (q) { s.items.push({ q: q, a: EXAMPLE_A, ex: 1 }); });
    });
    return out.filter(function (s) { return s.items.length; });
  }
  var loading = null;
  function fromCache() {
    try {
      var c = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
      if (c && c.sections && c.sections.length && Date.now() - c.t < CACHE_MS) return c.sections;
    } catch (x) {}
    return null;
  }
  function toCache(sections) { try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), sections: sections })); } catch (x) {} }
  function load() {
    if (loading) return loading;
    var cached = fromCache();
    if (cached) { loading = Promise.resolve(cached); return loading; }
    loading = fetch(FAQ_PATH, { credentials: 'same-origin' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .then(function (html) {
        var sections = parse(html);
        if (!sections.length) throw new Error('na stránce nejsou žádné dotazy');
        toCache(sections);
        return sections;
      });
    loading.catch(function (e) { loading = null; log('dotazy se nenačetly', e); });
    return loading;
  }
  function prefetch() { load().catch(function () {}); }
  // sekce pro tenhle produkt; prázdné pole, když mu nesedí žádná sekce s materiálem nebo místem
  function forProduct(sections) {
    var picked = sections.filter(function (s) { return fits(ruleOf(s.title), product); });
    return picked.some(function (s) { return !ruleOf(s.title).general; }) ? picked : [];
  }
  function count(sections) { return sections.reduce(function (n, s) { return n + s.items.length; }, 0); }

  /* ---------- vykreslení (jako ostrá záložka, navíc nadpisy sekcí) ---------- */
  var CHEVRON = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><path d="M4 2l4 4-4 4"/></svg>';
  var MAIL_ICON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="5" width="18" height="14"/><path d="M3 7l9 6 9-6"/></svg>';
  var PHONE_ICON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>';
  function contact(prefix, fallbackText, fallbackHref) {
    var t = qs('a[href^="' + prefix + '"]');
    if (!t && !fallbackHref) return null;
    return {
      text: t ? (norm(t.textContent) || t.getAttribute('href').replace(prefix, '')) : fallbackText,
      href: t ? t.getAttribute('href') : fallbackHref
    };
  }
  function contactLink(cls, icon, c, eventName) {
    var a = el('a', cls, icon + '<span></span>');
    a.href = c.href;
    a.lastChild.textContent = c.text;
    a.addEventListener('click', function () { track({ event: eventName }); });
    return a;
  }
  function help() {
    var aside = el('aside', 'sj-faq__aside');
    var box = el('div', 'sj-faq__help');
    var head = el('div', 'sj-faq__help-head');
    head.appendChild(el('div', 'sj-faq__help-title', 'Nenašli jste odpověď?'));
    head.appendChild(el('p', 'sj-faq__help-text', 'Zavolejte nám nebo napište, poradíme s výběrem i pokládkou.'));
    box.appendChild(head);
    var actions = el('div', 'sj-faq__help-actions');
    actions.appendChild(contactLink('sj-faq__contact sj-faq__contact--phone', PHONE_ICON, contact('tel:', '737 593 577', 'tel:+420737593577'), 'sj_faq_phone'));
    var mail = contact('mailto:');
    if (mail) actions.appendChild(contactLink('sj-faq__contact', MAIL_ICON, mail, 'sj_faq_email'));
    if (typeof window.smartsupp === 'function') {
      var chat = el('button', 'sj-faq__chat');
      chat.type = 'button';
      chat.textContent = 'Napsat do chatu';
      chat.addEventListener('click', function () {
        track({ event: 'sj_faq_chat' });
        try { window.smartsupp('chat:open'); } catch (x) {}
      });
      actions.appendChild(chat);
    }
    box.appendChild(actions);
    aside.appendChild(box);
    return aside;
  }
  function render(pane, sections) {
    var wrap = el('div', 'sj-faq');
    var list = el('div', 'sj-faq__list');
    var titled = sections.length > 1;
    sections.forEach(function (s) {
      if (titled && s.title) {
        var h = el('h3', 'sj-faq__group');
        h.textContent = s.title;
        list.appendChild(h);
      }
      s.items.forEach(function (it) {
        var det = el('details', 'sj-faq__item');
        var sum = el('summary', 'sj-faq__q', CHEVRON + '<span></span>');
        sum.lastChild.textContent = it.q;
        if (it.ex) sum.lastChild.appendChild(el('span', 'sj-faq-example', 'Ukázka'));
        var ans = el('div', 'sj-faq__a', it.a);
        qsa('iframe', ans).forEach(function (f) { f.setAttribute('loading', 'lazy'); });
        qsa('a[href]', ans).forEach(function (a) {
          if (/^https?:/i.test(a.getAttribute('href')) && a.hostname !== location.hostname) { a.target = '_blank'; a.rel = 'noopener'; }
        });
        det.appendChild(sum);
        det.appendChild(ans);
        det.addEventListener('toggle', function () { if (det.open) track({ event: 'sj_faq_question', sj_faq_question: it.q, sj_faq_section: s.title }); });
        list.appendChild(det);
      });
    });
    wrap.appendChild(list);
    wrap.appendChild(help());
    pane.innerHTML = '';
    pane.appendChild(wrap);
  }
  function fill(pane) {
    var st = pane.getAttribute('data-sj-state');
    if (st === 'done' || st === 'loading') return;
    pane.setAttribute('data-sj-state', 'loading');
    pane.innerHTML = '<div class="sj-faq"><p class="sj-faq__state">Načítám časté dotazy…</p></div>';
    track({ event: 'sj_faq_open' });
    load().then(function (sections) {
      render(pane, forProduct(sections));
      pane.setAttribute('data-sj-state', 'done');
    }, function () {
      pane.innerHTML = '<div class="sj-faq"><p class="sj-faq__state">Dotazy se teď nepodařilo načíst. Najdete je na stránce <a href="' + FAQ_PATH + '">Nejčastější dotazy</a>.</p></div>';
      pane.removeAttribute('data-sj-state');
    });
  }

  /* ---------- záložka a akordeon (stejně jako ostrá verze v js/simplejack.js) ---------- */
  function tabsNav() {
    var ul = d.getElementById('p-detail-tabs');
    return ul ? (ul.closest('.responsive-nav') || ul.parentElement) : null;
  }
  var tabOrder = null;
  function sortTabs() {
    var nav = tabsNav();
    if (!tabOrder || !nav) return;
    function idx(li) { var a = qs('a', li); var i = a ? tabOrder.indexOf(a.getAttribute('href')) : -1; return i < 0 ? 999 : i; }
    qsa('ul', nav).forEach(function (list) {
      qsa(':scope > li', list).sort(function (x, y) { return idx(x) - idx(y); }).forEach(function (li) { list.appendChild(li); });
    });
  }
  var relayoutTimer = null;
  function fixTabWidths() {
    var ul = d.getElementById('p-detail-tabs');
    var nav = tabsNav();
    if (!ul || !nav) return;
    if (!tabOrder) tabOrder = qsa('li > a', nav).map(function (a) { return a.getAttribute('href'); });
    qsa('li', nav).forEach(function (li) {
      if (!qs('a', li)) return;
      var probe = el('li', 'shp-tab');
      probe.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden';
      var pa = el('a', 'shp-tab-link');
      pa.textContent = norm(li.textContent);
      probe.appendChild(pa);
      ul.appendChild(probe);
      var w = Math.ceil(probe.getBoundingClientRect().width);
      ul.removeChild(probe);
      if (!w) return;
      li.setAttribute('data-width', String(w));
      if (window.jQuery) window.jQuery(li).data('width', w);
    });
    var n = 0;
    clearInterval(relayoutTimer);
    relayoutTimer = setInterval(function () {
      try { window.dispatchEvent(new Event('resize')); } catch (x) {}
      n++;
      if (n >= 6 || (n >= 2 && !qsa('.hidden-links li', nav).length)) {
        clearInterval(relayoutTimer);
        setTimeout(sortTabs, 100);
      }
    }, 250);
  }
  function addTab() {
    var ul = d.getElementById('p-detail-tabs');
    var content = d.getElementById('tab-content');
    if (!ul || !content) return null;
    var li = el('li', 'shp-tab');
    li.setAttribute('role', 'none');
    li.setAttribute('data-testid', 'tabSjFaq');
    var a = el('a', 'shp-tab-link');
    a.href = '#' + FAQ_ID;
    a.setAttribute('role', 'tab');
    a.setAttribute('data-toggle', 'tab');
    a.setAttribute('aria-controls', FAQ_ID);
    a.setAttribute('aria-expanded', 'false');
    a.textContent = FAQ_LABEL;
    li.appendChild(a);
    var first = qs(':scope > li', ul);
    ul.insertBefore(li, first ? first.nextSibling : null);
    var pane = el('div', 'tab-pane fade wide-tab');
    pane.id = FAQ_ID;
    pane.setAttribute('role', 'tabpanel');
    content.appendChild(pane);
    fixTabWidths();
    ['mouseenter', 'focus', 'touchstart'].forEach(function (ev) { a.addEventListener(ev, prefetch, { passive: true }); });
    a.addEventListener('click', function () { fill(pane); });
    if (window.jQuery) window.jQuery(a).on('shown.bs.tab', function () { fill(pane); });
    return {
      anchor: ul,
      link: a,
      relayout: fixTabWidths,
      open: function () {
        if (window.jQuery && window.jQuery.fn && window.jQuery.fn.tab) window.jQuery(a).tab('show');
        else a.click();
        fill(pane);
      }
    };
  }
  function addAccordion() {
    var ac = d.getElementById('accordion-content');
    if (!ac) return null;
    var item = el('div', 'shp-accordion');
    item.setAttribute('data-testid', 'tabSjFaq');
    var a = el('a', 'shp-accordion-link');
    a.href = '#' + FAQ_ID;
    a.setAttribute('aria-expanded', 'false');
    a.setAttribute('aria-controls', FAQ_ID);
    a.textContent = FAQ_LABEL;
    var box = el('div', 'shp-accordion-content');
    box.style.display = 'none';
    var pane = el('div', 'tab-pane fade active in wide-tab');
    pane.id = FAQ_ID;
    pane.setAttribute('role', 'tabpanel');
    box.appendChild(pane);
    item.appendChild(a);
    item.appendChild(box);
    var first = qs(':scope > .shp-accordion', ac);
    ac.insertBefore(item, first ? first.nextSibling : null);
    function set(open) {
      item.classList.toggle('active', open);
      a.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (window.jQuery) window.jQuery(box).stop(true, true)[open ? 'slideDown' : 'slideUp']();
      else box.style.display = open ? 'block' : 'none';
      if (open) fill(pane);
    }
    ['focus', 'touchstart'].forEach(function (ev) { a.addEventListener(ev, prefetch, { passive: true }); });
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var shoptet = window.jQuery && window.jQuery._data && (window.jQuery._data(a, 'events') || {}).click;
      if (!shoptet) { set(!item.classList.contains('active')); return; }
      setTimeout(function () {
        var open = item.classList.contains('active');
        a.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) fill(pane);
      }, 0);
    });
    return { anchor: item, link: a, open: function () { set(true); } };
  }
  // ostrá záložka z js/simplejack.js (všech 25 dotazů jen u vinylu) se v testu nahrazuje
  function removeLive() {
    var had = false;
    qsa('[data-testid="tabSjFaq"]').forEach(function (e) { e.parentNode.removeChild(e); had = true; });
    var pane = d.getElementById(FAQ_ID);
    while (pane) { pane.parentNode.removeChild(pane); pane = d.getElementById(FAQ_ID); had = true; }
    // ostrá záložka mohla při adrese s #faq schovat Popis, vrátíme ho
    if (had && !qs('#tab-content > .tab-pane.active')) {
      var desc = d.getElementById('description');
      var link = qs('#p-detail-tabs a[href="#description"]');
      if (desc) desc.classList.add('active', 'in');
      if (link && link.parentNode) link.parentNode.classList.add('active');
    }
    return had;
  }
  function whenLoaded(fn) { if (d.readyState === 'complete') fn(); else window.addEventListener('load', fn); }
  function whenIdle(fn) {
    whenLoaded(function () {
      if ('requestIdleCallback' in window) window.requestIdleCallback(fn, { timeout: 3000 });
      else setTimeout(fn, 1500);
    });
  }

  var ctl = null;
  function build(sections) {
    if (ctl) return;
    ctl = addTab() || addAccordion();
    if (!ctl) { log('na stránce nejsou záložky ani akordeon'); return; }
    var n = count(sections);
    ctl.link.textContent = FAQ_LABEL + ' (' + n + ')';
    if (ctl.relayout) ctl.relayout();
    log('záložka: ' + sections.map(function (s) { return (s.title || 'bez nadpisu') + ' ' + s.items.length; }).join(', '));
    function pageTop() { return window.pageYOffset || d.documentElement.scrollTop || 0; }
    function scrollToFaq(behavior) {
      var top = ctl.anchor.getBoundingClientRect().top + pageTop() - 100;
      try { window.scrollTo({ top: top, behavior: behavior }); } catch (x) { window.scrollTo(0, top); }
    }
    if (/^#(faq|caste-dotazy|sjfaq)$/i.test(location.hash)) {
      ctl.open();
      whenLoaded(function () { setTimeout(function () { if (pageTop() < 100) scrollToFaq('instant'); }, 200); });
    }
    ctl.openAndScroll = function () { ctl.open(); scrollToFaq('smooth'); };
  }
  function productPage() {
    product = productFacts();
    var had = removeLive();
    // odkaz na FAQ stránku v popisu otevře záložku; zachytí se dřív než ostrý skript (ten by otevíral odstraněnou záložku)
    // bez záložky vede odkaz normálně na FAQ stránku
    window.addEventListener('click', function (e) {
      var link = e.target && e.target.closest ? e.target.closest('a[href*="caste-dotazy-podlaha-simplejack-faq"]') : null;
      if (!link || !link.closest('#description')) return;
      e.stopPropagation();
      if (!ctl) return;
      e.preventDefault();
      ctl.openAndScroll();
    }, true);
    if (!product.floor) {
      log('produkt mimo podlahy, záložku nepřidávám' + (had ? ' (ostrou jsem odstranil)' : ''));
      return;
    }
    function go(sections) {
      var mine = forProduct(sections);
      if (mine.length) build(mine);
      else log('produktu nesedí žádná sekce, záložku nepřidávám' + (had ? ' (ostrou jsem odstranil)' : '') + '; materiál: ' + (product.materials.join(', ') || 'neznámý'));
    }
    // sekce rozhodují, jestli záložka vůbec bude: z uložených dat hned, jinak až je stránka načtená
    var cached = fromCache();
    if (cached) go(cached);
    else if (had) load().then(go, function () {});
    else whenIdle(function () { load().then(go, function () {}); });
  }

  /* ---------- FAQ stránka: v testu ukáže navržené sekce, dokud na ní nadpisy nejsou ---------- */
  function faqPage() {
    var first = qs('details');
    if (!first) return;
    var box = first.parentNode;
    if (qsa(':scope > h2, :scope > h3', box).length) { faqSwitch(box); return; }
    var all = qsa(':scope > details', box);
    var groups = FAQ_DRAFT.map(function () { return []; });
    var gen = 0;
    while (gen < FAQ_DRAFT.length && !ruleOf(FAQ_DRAFT[gen][0]).general) gen++;
    all.forEach(function (det) {
      var sum = qs('summary', det);
      var m = sum ? draftSection(sum.textContent) : null;
      det.setAttribute('data-sj-o', m ? m.o : 999);
      groups[m ? m.s : gen].push(det);
    });
    var before = d.createComment('sj-faq-sekce');
    box.insertBefore(before, all[0]);
    groups.forEach(function (g, i) {
      (FAQ_DRAFT[i][2] || []).forEach(function (q) {
        var det = el('details', 'sj-faq__item sj-faq__item--example');
        var sum = el('summary', 'sj-faq__q');
        sum.textContent = q;
        sum.appendChild(el('span', 'sj-faq-example', 'Ukázka'));
        det.appendChild(sum);
        det.appendChild(el('div', 'sj-faq__a', EXAMPLE_A));
        det.setAttribute('data-sj-o', 1000);
        g.push(det);
      });
      if (!g.length) return;
      g.sort(function (x, y) { return x.getAttribute('data-sj-o') - y.getAttribute('data-sj-o'); });
      var h = el('h2', 'sj-faq-section');
      h.textContent = FAQ_DRAFT[i][0];
      box.insertBefore(h, before);
      g.forEach(function (det) { box.insertBefore(det, before); });
    });
    log('FAQ stránka: navržené sekce ' + groups.map(function (g, i) { return FAQ_DRAFT[i][0] + ' ' + g.length; }).join(', '));
    faqSwitch(box);
  }

  /* Přepínač nad sekcemi FAQ stránky: Všechny + jedna volba za každý materiál a místo z nadpisů sekcí.
     Vybraná volba ukáže svoje sekce a obecné (bez materiálu a místa), ostatní schová. */
  function faqSwitch(box) {
    var secs = [];
    qsa(':scope > h2, :scope > h3, :scope > details', box).forEach(function (e) {
      if (e.tagName !== 'DETAILS') { secs.push({ h: e, rule: ruleOf(e.textContent), items: [] }); return; }
      if (secs.length) secs[secs.length - 1].items.push(e);
    });
    var opts = [];
    function add(key, label) { if (!opts.some(function (o) { return o.key === key; })) opts.push({ key: key, label: label }); }
    // místo (hřiště, terasa...) dostane volbu podle nadpisu první sekce s tím místem
    var placeKey = {};
    secs.forEach(function (s) {
      s.keys = [];
      s.rule.mats.forEach(function (m) { add(m, MAT_LABEL[m] || m); s.keys.push(m); });
      s.rule.places.forEach(function (p) {
        var i = PLACES.indexOf(p);
        if (!placeKey[i]) {
          placeKey[i] = plain(s.h.textContent).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          add(placeKey[i], norm(s.h.textContent));
        }
        s.keys.push(placeKey[i]);
      });
    });
    if (opts.length < 2) return;
    var wrap = el('div', 'sj-faq-switch');
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'Dotazy podle podlahy');
    wrap.appendChild(el('div', 'sj-faq-switch__label', 'Zobrazit dotazy k podlaze:'));
    var btns = [];
    [{ key: '', label: 'Všechny' }].concat(opts).forEach(function (o) {
      var b = el('button', 'sj-faq-switch__btn');
      b.type = 'button';
      b.textContent = o.label;
      b.addEventListener('click', function () { pick(o.key, true); });
      b.setAttribute('data-key', o.key);
      btns.push(b);
      wrap.appendChild(b);
    });
    function pick(key, user) {
      btns.forEach(function (b) {
        var on = b.getAttribute('data-key') === key;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      secs.forEach(function (s) {
        var show = !key || s.rule.general || s.keys.indexOf(key) >= 0;
        [s.h].concat(s.items).forEach(function (e) { e.style.display = show ? '' : 'none'; });
      });
      if (user) {
        try { history.replaceState(null, '', location.pathname + location.search + (key ? '#' + key : '')); } catch (x) {}
        track({ event: 'sj_faq_filter', sj_faq_filter: key || 'vse' });
      }
    }
    box.insertBefore(wrap, secs[0].h);
    var h = location.hash.replace('#', '');
    pick(opts.some(function (o) { return o.key === h; }) ? h : '', false);
  }

  onReady(function () {
    if (location.pathname === FAQ_PATH) { try { faqPage(); } catch (e) { log('FAQ stránka: chyba', e); } return; }
    if (!d.body.classList.contains('type-detail')) return;
    if (!getComputedStyle(root).getPropertyValue('--sj-faq-css').trim()) { log('chybí styly v simplejack.css, nic neměním'); return; }
    root.classList.add('sj-tabs');
    try { productPage(); } catch (e) { log('chyba', e); }
  });
})();
