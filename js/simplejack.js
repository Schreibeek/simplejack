// Testovací verze pro úpravy, které má vidět jen David
// ?sjtest=1 v adrese ji zapne, ?sjtest=0 vypne. Platí jen v prohlížeči, kde se zapnula.
// Bez zapnutí se nic dalšího nenačte a web je pro zákazníky beze změny. Soubory jsou ve složce test/.

(function () {
  var on = false;
  try {
    var m = /[?&]sjtest=([01])(?:&|$)/.exec(location.search);
    if (m) {
      if (m[1] === '1') localStorage.setItem('sjtest', '1');
      else localStorage.removeItem('sjtest');
    }
    on = localStorage.getItem('sjtest') === '1';
  } catch (e) {}
  if (!on) return;

  var base = 'https://schreibeek.github.io/simplejack/test/';
  var t = Date.now();
  document.documentElement.classList.add('sj-test');
  var css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = base + 'sj-test.css?t=' + t;
  document.head.appendChild(css);
  var js = document.createElement('script');
  js.src = base + 'sj-test.js?t=' + t;
  document.body.appendChild(js);
})();

// Detail produktu: dostupnost a termín doručení před výběrem varianty (Freelo 33265273).
// Pro všechny od 17. 12. 2026 (předtím testovací verze).
// Shoptet u produktu s variantami ukazuje v řádcích Dostupnost a Můžeme doručit do jen „Zvolte variantu“.
// Místo toho ukáže dostupnost a termín varianty, kterou můžeme doručit nejdřív (u většiny produktů Skladem).
// Mění jen výchozí text Shoptetu (.default-variant), po výběru varianty jsou vidět její skutečné hodnoty jako dřív.
// Řádek Kód zůstává do výběru varianty schovaný. Když žádná varianta termín nemá (Na dotaz, Vyprodáno), zůstane
// Zvolte variantu. Běží hned při načtení skriptu v zápatí (ne až po DOMContentLoaded), aby text neproblikl.
(function () {
  var d = document;
  function qs(sel, ctx) { return (ctx || d).querySelector(sel); }
  function qsa(sel, ctx) { return Array.prototype.slice.call((ctx || d).querySelectorAll(sel)); }
  function norm(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  // číslo varianty je samostatná třída u .choose-variant (choose-variant no-display 3)
  function idx(e) { var m = /(?:^|\s)(\d+)(?=\s|$)/.exec(e.className); return m ? m[1] : null; }
  function day(s) { var m = /(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})/.exec(s); return m ? new Date(+m[3], +m[2] - 1, +m[1]).getTime() : NaN; }
  function run(table) {
    var rows = qsa('tr', table);
    function row(re) { return rows.filter(function (tr) { var th = qs('th', tr); return th && re.test(th.textContent); })[0] || null; }
    var avRow = row(/dostupnost/i), dtRow = qs('tr.delivery-time-row', table) || row(/doru[čc]it/i);
    var avDef = avRow && qs('.choose-variant.default-variant', avRow), dtDef = dtRow && qs('.choose-variant.default-variant', dtRow);
    if (!avDef || !dtDef) return;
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
    try { console.info('[sj-detail] dostupnost před výběrem varianty: ' + norm(label.textContent) + ', doručení do ' + best.date + ' (varianta ' + best.i + ')'); } catch (x) {}
  }
  var table = qs('#product-detail-form table.detail-parameters');
  if (!table) return;
  try { run(table); } catch (e) {}
  table.classList.add('sj-av-done');
})();

// Filtr v parametrických kategoriích defaultně zavřený
// Shoptet bere přednastavený filtr parametrické kategorie jako aktivní, a proto filtr sám otevře.
// Běžné kategorie a stránky, kde si zákazník už něco vyfiltroval, se nemění.

document.addEventListener('DOMContentLoaded', function () {
  if (!document.body.classList.contains('subtype-category-parametric')) return;

  var filters = document.getElementById('filters');
  var btn = document.querySelector('.filters-unveil-button-wrapper .unveil-button');

  if (!filters || !btn || !filters.classList.contains('visible')) return;

  var openText = btn.getAttribute('data-text');

  if (!openText) return;

  filters.classList.remove('visible');
  btn.setAttribute('data-text', btn.textContent);
  btn.textContent = openText;
});

// Detail produktu: kalkulátor plochy, množstevní sleva, cena v bloku Do košíku a řádek Kód
// Pro všechny od 24. 10. 2026 (předtím testovací verze). Styly jsou v css/simplejack.css pod html.sj-detail.
// Podle design systému SimpleJack: AreaCalculator, QuantityDiscount, CartBlock, DetailParameters.
// - kalkulátor plochy místo #measure-banner ze sj.js (jen u produktů, kde sj.js kalkulačku ukazuje),
//   přepočítá m² na kusy a zapíše je do pole množství v bloku Do košíku. Kusy na m² a krok bere ze sj.js,
//   takže stará kalkulačka ve sj.js se nesmí vypnout, dokud nová nebude mít vlastní zdroj,
// - množstevní sleva místo tabulky Shoptetu (jen kde je .quantity-discounts),
// - v bloku Do košíku cena jako dřív (za kus, po zadání plochy celkem, pod ní za m²), jen spočítaná přesně se slevou,
// - řádek Kód v parametrech až po výběru varianty.

(function () {
  'use strict';

  var VERSION = '2026-10-24';
  var CHIPS = [10, 20, 30, 50, 100];
  var M2_STEP = 0.5; // krok tlačítek - a + u plochy (i šipek na klávesnici)
  var CUT = 1.1;
  var d = document;
  var root = d.documentElement;

  /* ---------- pomocné funkce ---------- */
  function qs(sel, ctx) { return (ctx || d).querySelector(sel); }
  function qsa(sel, ctx) { return Array.prototype.slice.call((ctx || d).querySelectorAll(sel)); }
  function el(tag, cls, html) { var e = d.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function txt(e) { return e ? String(e.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function parseNum(s) {
    var m = String(s || '').replace(/[\u00a0\u202f]/g, ' ').match(/\d[\d ]*(?:,\d+)?/);
    return m ? parseFloat(m[0].replace(/ /g, '').replace(',', '.')) : NaN;
  }
  function round2(n) { return Math.round(n * 100) / 100; }
  function fmt(n) { return n.toLocaleString('cs-CZ', { maximumFractionDigits: 2 }); }
  // plocha v poli kalkulátoru vždy aspoň s jednou desetinou (10,0 / 10,5), ať číslo neskáče
  function fmtM2(n) { return n.toLocaleString('cs-CZ', { minimumFractionDigits: 1, maximumFractionDigits: 2 }); }
  function kc(n) {
    var dec = Math.round(n * 100) % 100 !== 0;
    return n.toLocaleString('cs-CZ', { minimumFractionDigits: dec ? 2 : 0, maximumFractionDigits: dec ? 2 : 0 }) + '\u00a0Kč';
  }
  function ks(n) { return fmt(n) + '\u00a0ks'; }
  // zapisovat jen změny, ať opakované překreslení nehýbe stránkou
  function setText(e, v) { if (e.textContent !== v) e.textContent = v; }
  function setHtml(e, v) { if (e.__sjHtml !== v) { e.__sjHtml = v; e.innerHTML = v; } }
  function shown(e) { return !!e && !e.classList.contains('noDisplay') && !e.classList.contains('no-display'); }
  function fire(e, type) {
    var ev;
    try { ev = new Event(type, { bubbles: true }); } catch (x) { ev = d.createEvent('Event'); ev.initEvent(type, true, true); }
    e.dispatchEvent(ev);
  }
  function onReady(fn) { if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', fn); else fn(); }
  function log() { try { console.info.apply(console, ['[sj-detail]'].concat([].slice.call(arguments))); } catch (x) {} }

  /* ---------- karta produktu ---------- */
  function product() {
    var form = qs('#product-detail-form');
    if (!form || !d.body.classList.contains('type-detail')) return;
    var cart = qs('.p-to-cart-block', form);
    var amount = cart && qs('[data-testid="cartAmount"], input[name="amount"]', cart);
    if (!cart || !amount) return;
    var priceWrap = qs('.p-final-price-wrapper', cart);
    var params = qs('table.detail-parameters', form);
    var variants = qs('.p-variants-block', form);
    var nativeQd = qs('.quantity-discounts', form);

    var S = { m2: null, cut: false, qdOpen: false, lastSet: null, calcSet: null, seenQty: null, userAt: 0, reapply: 0, chosenAt: 0, warned: false };

    /* data produktu */
    function dl() { try { return window.getShoptetDataLayer ? window.getShoptetDataLayer('product') : null; } catch (x) { return null; } }
    // nativní cena Shoptetu: .price-final, který nepřidalo sj.js (u akčních cen má i nativní cena třídu price-action)
    function priceFinal() {
      return qsa('.price-final', priceWrap || cart).filter(function (e) { return !qs('#price-final-measure', e) && !e.classList.contains('sj-old-price'); })[0] || null;
    }
    function markOldPrice() { var m = d.getElementById('price-final-measure'); if (m && m.parentElement && m.parentElement !== priceWrap) m.parentElement.classList.add('sj-old-price'); }
    // varianta je vybraná, když je u ceny vidět span konkrétní varianty (ne výchozí "od ... Kč")
    function variantState() {
      var pf = priceFinal();
      var perVariant = pf ? qsa('.choose-variant', pf).filter(function (h) { return !h.classList.contains('default-variant'); }) : [];
      var visible = perVariant.filter(shown);
      var chosen = perVariant.length ? visible.length > 0 : true;
      var holders = visible.length ? visible : (pf ? qsa('.price-final-holder', pf).filter(function (h) { return shown(h) && !h.classList.contains('default-variant'); }) : []);
      var base = chosen ? (holders.length ? parseNum(txt(holders[0])) : parseNum(txt(pf))) : NaN;
      return { chosen: chosen, base: base };
    }
    function minPrice() {
      var p = dl(), v = p && parseFloat(p.priceWithVatMin);
      if (v > 0) return v;
      var pf = priceFinal(), def = pf && qs('.default-variant', pf);
      return parseNum(txt(def || pf));
    }
    function samePrices() { var p = dl(); return !!p && parseFloat(p.priceWithVatMin) === parseFloat(p.priceWithVatMax); }

    // kusů na m²: sj.js (globální quantityInMeter, plní se po výběru varianty), jinak parametr Počet dlaždic na 1 m²
    function sjQim() { try { return (typeof quantityInMeter === 'number' && quantityInMeter > 0) ? quantityInMeter : NaN; } catch (x) { return NaN; } }
    function paramQim() {
      var rows = qsa('table.detail-parameters tr');
      for (var i = 0; i < rows.length; i++) {
        var th = qs('th', rows[i]);
        if (th && /dlaždic\s+na\s+1\s*m/i.test(txt(th))) { var v = parseNum(txt(qs('td', rows[i]))); if (v > 0) return v; }
      }
      return NaN;
    }
    function qim() {
      var a = sjQim(), b = paramQim();
      if (a > 0 && b > 0 && a !== b && !S.warned) { S.warned = true; log('kusů na m² se liší: sj.js', a, 'parametr', b, '- beru sj.js'); }
      return a > 0 ? a : b;
    }
    // přepočet ceny za kus na cenu za m² stejně jako sj.js (cena za m² / cena za kus), jinak kusy na m²
    function m2Factor() {
      try { if (typeof measureUnit === 'number' && typeof measurePriceSolid === 'number' && measureUnit > 0 && measurePriceSolid > 0) return measureUnit / measurePriceSolid; } catch (x) {}
      return qim();
    }
    function step() { var s = parseFloat(amount.getAttribute('step')); return s > 0 ? s : 1; }
    function minQty() { var m = parseFloat(amount.getAttribute('min')); return m > 0 ? m : 1; }
    function qty() { var v = parseFloat(String(amount.value).replace(',', '.')); return v > 0 ? v : minQty(); }
    function pieces(m2) {
      var q = qim();
      if (!(m2 > 0) || !(q > 0)) return null;
      var raw = Math.ceil(m2 * q * (S.cut ? CUT : 1) - 1e-9);
      var st = step();
      return Math.max(Math.ceil(raw / st - 1e-9) * st, minQty());
    }

    /* cenové hladiny z tabulky Shoptetu */
    var tiers = nativeQd ? qsa('.quantity-discounts__item', nativeQd).map(function (it) {
      return { min: parseInt(it.getAttribute('data-amount'), 10), ratio: parseFloat(it.getAttribute('data-price-ratio')) };
    }).filter(function (t) { return t.min > 0 && t.ratio > 0 && t.ratio <= 1; }).sort(function (a, b) { return a.min - b.min; }) : [];
    if (tiers.length && tiers[0].min > 1) tiers.unshift({ min: 1, ratio: 1 });
    if (tiers.length < 2) tiers = [];
    function tierIdx(q) { var i = 0; for (var k = 0; k < tiers.length; k++) if (q >= tiers[k].min) i = k; return i; }
    function ratio(q) { return tiers.length ? tiers[tierIdx(q)].ratio : 1; }
    function offOf(r) { return Math.round((1 - r) * 100); }
    function unit(base, q) { return round2(base * ratio(q)); }

    /* zápis množství do bloku Do košíku */
    function setQty(n, fromGuard) {
      if (!(n > 0)) return;
      if (!fromGuard) S.reapply = 0;
      S.lastSet = n;
      amount.value = String(n);
      fire(amount, 'input');
      fire(amount, 'change');
      S.seenQty = n;
      render();
    }

    /* ---------- cena v bloku Do košíku ---------- */
    var price = el('div', 'sj-price');
    var priceFinalEl = el('strong', 'sj-price__final');
    var priceMeasureEl = el('span', 'sj-price__measure');
    price.appendChild(priceFinalEl);
    price.appendChild(priceMeasureEl);
    markOldPrice();
    var nativePf = priceFinal();
    if (nativePf && nativePf.parentNode) nativePf.parentNode.insertBefore(price, nativePf);
    else (priceWrap || cart).insertBefore(price, (priceWrap || cart).firstChild);

    /* ---------- řádek Kód ---------- */
    var codeRow = null;
    if (params) qsa('tr', params).forEach(function (tr) { var th = qs('th', tr); if (!codeRow && th && /^kód\b/i.test(txt(th))) codeRow = tr; });
    if (codeRow) codeRow.classList.add('sj-code-row');

    /* ---------- kalkulátor plochy ---------- */
    var calcOn = false, teaser, open, m2Input, ksOut, cutBox, tipM2, chipBtns = [];
    function buildCalc() {
      var host = el('div', 'sj-calc-host');
      teaser = el('button', 'sj-calc sj-calc--teaser',
        '<span class="sj-calc__icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17"></rect><path d="M3.5 9.5h17M9.5 9.5v11"></path></svg></span>' +
        '<span class="sj-calc__copy"><span class="sj-calc__title">Spočítejte si cenu a množství</span><span class="sj-calc__text">Vyberte <b>barvu výše</b> a doplníme cenu i počet kusů.</span></span>' +
        '<span class="sj-calc__arrow" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 20V5M6 11l6-6 6 6"></path></svg></span>');
      teaser.type = 'button';
      open = el('section', 'sj-calc sj-calc--open',
        '<div class="sj-calc__body"><div class="sj-calc__ask">' +
          '<label class="sj-calc__q" for="sj-calc-m2">Kolik m² potřebujete?</label>' +
          '<span class="sj-calc__infowrap"><button type="button" class="sj-calc__info" aria-label="Nápověda k ploše" aria-describedby="sj-tip-m2">i</button><span class="sj-calc__tip sj-calc__tip--left" role="tooltip" id="sj-tip-m2"></span></span>' +
          '<span class="sj-calc__in"><span class="sj-calc__stepper">' +
            '<button type="button" class="sj-calc__step" data-d="-1" aria-label="Ubrat 0,5 m²"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1 6h10"></path></svg></button>' +
            '<input id="sj-calc-m2" class="sj-calc__m2" type="text" inputmode="decimal" autocomplete="off" placeholder="0,0">' +
            '<span class="sj-calc__unit">m²</span>' +
            '<button type="button" class="sj-calc__step" data-d="1" aria-label="Přidat 0,5 m²"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1 6h10M6 1v10"></path></svg></button>' +
          '</span><span class="sj-calc__ks" aria-live="polite"></span></span>' +
        '</div></div>' +
        '<div class="sj-calc__row2"><div class="sj-calc__chips" role="group" aria-label="Rychlá volba plochy"></div>' +
          '<span class="sj-calc__opt"><label class="sj-calc__check"><input type="checkbox"> Přidat 10% prořez</label>' +
          '<span class="sj-calc__infowrap"><button type="button" class="sj-calc__info" aria-label="Nápověda k prořezu" aria-describedby="sj-tip-cut">i</button><span class="sj-calc__tip" role="tooltip" id="sj-tip-cut">Prořez je rezerva na dořezání u stěn, sloupů a v rozích. Bez něj vám může pár kusů chybět.</span></span></span>' +
        '</div>');
      open.setAttribute('aria-label', 'Kalkulátor plochy');
      host.appendChild(teaser);
      host.appendChild(open);

      m2Input = qs('.sj-calc__m2', open);
      ksOut = qs('.sj-calc__ks', open);
      cutBox = qs('.sj-calc__check input', open);
      tipM2 = qs('#sj-tip-m2', open);
      var chips = qs('.sj-calc__chips', open);
      CHIPS.forEach(function (v) {
        var b = el('button', 'sj-calc__chip');
        b.type = 'button';
        b.textContent = fmt(v) + ' m²';
        b.addEventListener('click', function () { S.m2 = v; m2Input.value = fmtM2(v); applyCalc(); });
        chips.appendChild(b);
        chipBtns.push({ v: v, b: b });
      });

      // zavřená výzva: posunout na varianty a krátce je zvýraznit
      teaser.addEventListener('click', function () {
        var target = variants || params || form;
        var top = target.getBoundingClientRect().top + (window.pageYOffset || d.documentElement.scrollTop) - 100;
        try { window.scrollTo({ top: top, behavior: 'smooth' }); } catch (x) { window.scrollTo(0, top); }
        // rámeček končí kousek pod vzorky, ne až na konci bloku (Shoptet má pod variantami volné místo a rámeček by zasahoval do parametrů)
        var r = target.getBoundingClientRect();
        var bottoms = qsa('.advanced-parameter, select, .variant-label', target).map(function (e) { return e.getBoundingClientRect().bottom; }).filter(function (v) { return v > 0; });
        var gap = bottoms.length ? Math.max(0, Math.round(r.bottom - Math.max.apply(null, bottoms))) : 0;
        target.style.setProperty('--sj-hint-gap', gap + 'px');
        target.classList.add('sj-variants-hint');
        setTimeout(function () { target.classList.remove('sj-variants-hint'); }, 1600);
      });

      m2Input.addEventListener('input', function () {
        var x = parseFloat(String(m2Input.value).replace(/\s/g, '').replace(',', '.'));
        S.m2 = x > 0 ? round2(x) : null;
        applyCalc();
      });
      m2Input.addEventListener('keydown', function (e) {
        // Enter nesmí odeslat formulář (přidat do košíku)
        if (e.key === 'Enter') { e.preventDefault(); m2Input.blur(); }
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); stepM2(e.key === 'ArrowUp' ? 1 : -1); }
      });
      m2Input.addEventListener('blur', function () { m2Input.value = S.m2 ? fmtM2(S.m2) : ''; });
      qsa('.sj-calc__step', open).forEach(function (b) {
        b.addEventListener('click', function () { stepM2(parseFloat(b.getAttribute('data-d'))); });
      });
      cutBox.addEventListener('change', function () { S.cut = cutBox.checked; applyCalc(); });

      // tooltipy: najetí myší a klávesnice řeší CSS, klepnutí na mobilu přepíná
      qsa('.sj-calc__info', open).forEach(function (b) {
        b.addEventListener('click', function (e) {
          e.preventDefault();
          var tip = b.nextElementSibling, vis = !tip.classList.contains('is-visible');
          closeTips();
          tip.classList.toggle('is-visible', vis);
        });
      });
      d.addEventListener('click', function (e) { if (!(e.target.closest && e.target.closest('.sj-calc__infowrap'))) closeTips(); });
      d.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeTips(); });

      var anchor = params || variants;
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(host, anchor.nextSibling);
      else cart.parentNode.insertBefore(host, cart);
      calcOn = true;
      root.classList.add('sj-calc-on');
    }
    function closeTips() { qsa('.sj-calc__tip.is-visible').forEach(function (t) { t.classList.remove('is-visible'); }); }
    function stepM2(dir) {
      // po půl metru; z hodnoty mimo krok (např. 10,3) jde + na 10,5 a - na 10
      var cur = S.m2 || 0, k = cur / M2_STEP;
      var nx = round2((dir > 0 ? Math.floor(k + 1e-9) + 1 : Math.ceil(k - 1e-9) - 1) * M2_STEP);
      if (nx < M2_STEP) nx = dir > 0 ? M2_STEP : cur;
      if (nx === cur) return;
      S.m2 = nx;
      m2Input.value = fmtM2(nx);
      applyCalc();
    }
    function applyCalc() { var n = pieces(S.m2); S.calcSet = n || null; if (n) setQty(n); else render(); }

    function renderCalc(v) {
      if (!calcOn) return;
      var q = qim();
      teaser.hidden = v.chosen;
      open.hidden = !v.chosen;
      if (!v.chosen) return;
      var m2Val = S.m2 ? fmtM2(S.m2) : '';
      if (d.activeElement !== m2Input && m2Input.value !== m2Val) m2Input.value = m2Val;
      var n = pieces(S.m2);
      setText(ksOut, n ? '= ' + ks(n) : '');
      cutBox.checked = S.cut;
      chipBtns.forEach(function (c) { c.b.classList.toggle('is-active', S.m2 === c.v); });
      setText(tipM2, 'Plocha je délka × šířka v metrech, třeba 4 × 6 m = 24 m².' + (q > 0 ? ' Na 1 m² vychází ' + ks(q) + '.' : ''));
    }

    /* ---------- množstevní sleva ---------- */
    var qdOn = false, qdEl, qdBar, qdBadge, qdMsg, qdToggleText, qdPanel, qdTiers, qdNudge, qdNudgeText, qdSet, qdNote, nudgeTarget = null;
    function buildQd() {
      qdEl = el('div', 'sj-qd',
        '<button type="button" class="sj-qd__bar" aria-expanded="false" aria-controls="sj-qd-panel">' +
          '<span class="sj-qd__badge" aria-hidden="true">%</span><span class="sj-qd__msg"></span>' +
          '<span class="sj-qd__toggle"><span class="sj-qd__toggle-text">Zobrazit ceny</span> <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4"></path></svg></span>' +
        '</button>' +
        '<div class="sj-qd__panel" id="sj-qd-panel" hidden><ol class="sj-qd__tiers"></ol>' +
          '<div class="sj-qd__nudge" hidden><span class="sj-qd__nudge-text"></span><button type="button" class="sj-qd__set"></button></div>' +
          '<p class="sj-qd__note"></p></div>');
      qdBar = qs('.sj-qd__bar', qdEl);
      qdBadge = qs('.sj-qd__badge', qdEl);
      qdMsg = qs('.sj-qd__msg', qdEl);
      qdToggleText = qs('.sj-qd__toggle-text', qdEl);
      qdPanel = qs('.sj-qd__panel', qdEl);
      qdTiers = qs('.sj-qd__tiers', qdEl);
      qdNudge = qs('.sj-qd__nudge', qdEl);
      qdNudgeText = qs('.sj-qd__nudge-text', qdEl);
      qdSet = qs('.sj-qd__set', qdEl);
      qdNote = qs('.sj-qd__note', qdEl);
      qdBar.addEventListener('click', function () { S.qdOpen = !S.qdOpen; render(); });
      qdSet.addEventListener('click', function () { if (nudgeTarget) { S.calcSet = null; setQty(nudgeTarget); } });
      cart.parentNode.insertBefore(qdEl, cart);
      qdOn = true;
      root.classList.add('sj-qd-on');
    }
    function renderQd(v, q) {
      if (!qdOn) return;
      var chosen = v.chosen && v.base > 0;
      var i = tierIdx(q), cur = tiers[i], next = tiers[i + 1], off = offOf(cur.ratio);
      var maxOff = offOf(tiers[tiers.length - 1].ratio);
      var near = chosen && !!next && (next.min - q) <= Math.ceil(next.min * 0.2);
      var ok = chosen && off > 0;

      qdBadge.classList.toggle('sj-qd__badge--ok', ok);
      setHtml(qdBadge, ok ? '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>' : '%');
      if (ok) {
        var saving = round2(q * v.base - q * unit(v.base, q));
        setHtml(qdMsg, 'Máte slevu <strong>' + off + '\u00a0%</strong> - ušetříte <span class="is-save">' + kc(saving) + '</span>');
      } else if (near) {
        setHtml(qdMsg, 'Ještě <strong>' + ks(next.min - q) + '</strong> a máte slevu ' + offOf(next.ratio) + '\u00a0%');
      } else {
        setHtml(qdMsg, '<strong>Množstevní sleva až ' + maxOff + '\u00a0%</strong> - už od ' + ks(tiers[1].min));
      }

      qdEl.classList.toggle('is-open', S.qdOpen);
      qdBar.setAttribute('aria-expanded', S.qdOpen ? 'true' : 'false');
      setText(qdToggleText, S.qdOpen ? 'Skrýt' : 'Zobrazit ceny');
      qdPanel.hidden = !S.qdOpen;
      if (!S.qdOpen) return;

      var exact = chosen || samePrices();
      var base = chosen ? v.base : minPrice();
      setHtml(qdTiers, tiers.map(function (t, k) {
        var to = tiers[k + 1] ? tiers[k + 1].min - 1 : null;
        var label = to ? fmt(t.min) + ' - ' + fmt(to) + '\u00a0ks' : fmt(t.min) + '+\u00a0ks';
        var o = offOf(t.ratio), current = chosen && k === i;
        var p = base > 0 ? (exact ? '' : 'od ') + kc(round2(base * t.ratio)) + ' <small>/ ks</small>' : '';
        return '<li class="sj-qd__tier' + (current ? ' is-current' : '') + '">' +
          (current ? '<span class="sj-qd__you">Váš počet</span>' : '') +
          '<span class="sj-qd__qty">' + label + '</span>' +
          '<span class="sj-qd__off' + (o ? '' : ' sj-qd__off--base') + '">' + (o ? 'sleva ' + o + '\u00a0%' : 'základní cena') + '</span>' +
          '<span class="sj-qd__price">' + p + '</span></li>';
      }).join(''));

      if (near) {
        var total = round2(q * unit(v.base, q)), nextTotal = round2(next.min * unit(v.base, next.min));
        nudgeTarget = next.min;
        setHtml(qdNudgeText, '<b>' + ks(next.min) + '</b> vyjde na <b>' + kc(nextTotal) + '</b>' +
          (nextTotal < total ? ' - <span class="is-save">o ' + kc(round2(total - nextTotal)) + ' méně</span> než ' + ks(q) : ' se slevou ' + offOf(next.ratio) + '\u00a0%') + '.');
        setText(qdSet, 'Nastavit ' + ks(next.min));
        qdNudge.hidden = false;
      } else {
        nudgeTarget = null;
        qdNudge.hidden = true;
      }
      setText(qdNote, exact ? 'Sleva se v košíku započítá sama.' : 'Ceny za kus se liší podle barvy, přesné uvidíte po jejím výběru.');
    }

    /* ---------- cena ---------- */
    // jako na webu bez testu: cena za kus, po zadání plochy cena celkem, pod ní cena za m².
    // Jen se počítá přesně: se slevou podle množství a cena celkem vždy podle množství v košíku.
    function renderPrice(v, q) {
      var active = v.chosen && v.base > 0 && (calcOn || qdOn);
      cart.classList.toggle('sj-price-on', !!active);
      if (!active) return;
      var u = unit(v.base, q), qm = m2Factor();
      setText(priceFinalEl, S.m2 && q > 1 ? kc(round2(u * q)) : kc(u) + ' / ks');
      setText(priceMeasureEl, qm > 0 ? kc(round2(u * qm)) + ' / m2' : '');
      cart.classList.toggle('sj-measure-on', qm > 0);
    }

    function renderCode() {
      if (!codeRow) return;
      var def = qs('.default-variant', codeRow);
      codeRow.classList.toggle('is-empty', !!(def && shown(def)));
    }

    function render() {
      markOldPrice();
      ensureCalc();
      // přesná data ze sj.js (kusy na m², krok) můžou dorazit až po zadání plochy: přepočítat kusy, pokud je mezitím nikdo neměnil
      if (S.m2 && S.calcSet && qty() === S.calcSet) {
        var nq = pieces(S.m2);
        if (nq && nq !== S.calcSet) { S.calcSet = nq; setQty(nq); return; }
      }
      var v = variantState(), q = qty();
      if (v.chosen && !S.chosenAt) S.chosenAt = Date.now();
      if (!v.chosen) S.chosenAt = 0;
      renderCalc(v);
      renderQd(v, q);
      renderPrice(v, q);
      renderCode();
    }

    /* ---------- události ---------- */
    function onVariant() {
      S.chosenAt = 0;
      render();
      // sj.js donačítá data varianty se zpožděním, chvíli překreslovat
      var n = 0, t = setInterval(function () { render(); if (++n > 30) clearInterval(t); }, 300);
    }
    ['ShoptetVariantAvailable', 'ShoptetVariantUnavailable', 'ShoptetSurchargesPriceUpdated'].forEach(function (name) { d.addEventListener(name, onVariant); });
    form.addEventListener('change', function (e) { if (e.target && e.target.name === 'priceId') setTimeout(onVariant, 30); });

    // ruční změna množství v bloku Do košíku: přepočítat jen cenu, m² v kalkulátoru zůstanou
    function userQty() { S.userAt = Date.now(); S.lastSet = null; S.calcSet = null; }
    amount.addEventListener('input', function (e) { if (e.isTrusted) userQty(); render(); });
    amount.addEventListener('keydown', userQty);
    cart.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.increase, .decrease')) { userQty(); setTimeout(render, 0); setTimeout(render, 150); }
    }, true);
    // množství mohl změnit i skript Shoptetu nebo sj.js (třeba po změně varianty) - hlídat a vrátit hodnotu z kalkulátoru
    setInterval(function () {
      var q = qty();
      if (S.seenQty === null) { S.seenQty = q; return; }
      if (q === S.seenQty) return;
      if (S.lastSet && q !== S.lastSet && Date.now() - S.userAt > 1500 && S.reapply < 2) {
        S.reapply++;
        log('množství změnil jiný skript na', q, '- vracím', S.lastSet);
        setQty(S.lastSet, true);
        return;
      }
      S.seenQty = q;
      render();
    }, 400);

    /* ---------- spuštění ---------- */
    if (tiers.length) buildQd();
    // kalkulátor hned, když má produkt parametr Počet dlaždic na 1 m² (je přímo ve stránce, nečeká se na sj.js),
    // jinak až sj.js přidá svůj banner a pošle kusy na m². U nájezdů a rohů se neukáže.
    function ensureCalc() { if (!calcOn && (paramQim() > 0 || (d.getElementById('measure-banner') && sjQim() > 0))) buildCalc(); }
    render();
    if (!calcOn) {
      // sj.js přidává banner a data až po odpovědi svého API
      var mo = new MutationObserver(function () { if (!calcOn) render(); if (calcOn) mo.disconnect(); });
      mo.observe(form, { childList: true });
      var bootN = 0, boot = setInterval(function () { render(); if (calcOn || ++bootN > 24) { clearInterval(boot); mo.disconnect(); } }, 500);
    }
    // data ze sj.js (kusy na m², cena za m², krok) dorazí až po jeho API: když se změní, překreslit
    var lastSig = '', sigN = 0, sigT = setInterval(function () {
      var sig = [sjQim(), step(), minQty(), m2Factor()].join('|');
      if (sig !== lastSig) { lastSig = sig; render(); }
      if (++sigN > 40) clearInterval(sigT);
    }, 300);

    window.sjDetail = { version: VERSION, state: S, render: render, qim: qim, tiers: tiers };
    log('verze', VERSION, '- kalkulátor', calcOn ? 'ano' : 'čeká na sj.js', '- sleva', qdOn ? 'ano' : 'ne');
  }

  if (!d.body || !d.body.classList.contains('type-detail')) return;
  root.classList.add('sj-detail');
  // styly jsou v css/simplejack.css; když prohlížeč má z mezipaměti starší verzi bez nich, nechat detail beze změny
  if (!getComputedStyle(root).getPropertyValue('--sj-detail-css').trim()) {
    root.classList.remove('sj-detail');
    log('chybí styly v simplejack.css, nic neměním');
    return;
  }
  function start() { try { product(); } catch (e) { root.classList.add('sj-calc-fallback'); log('chyba', e); } }
  // skript je v zápatí, formulář produktu už je ve stránce: spustit hned, ať se kalkulátor a sleva ukážou spolu se stránkou
  if (d.getElementById('product-detail-form')) start(); else onReady(start);
})();

// Detail produktu: kratší text u Vzorku podlahy ZDARMA, ať se na počítači vejde na jeden řádek (od 22. 12. 2026).
// Blok vkládá skript v HTML kódu Shoptetu (zápatí, insertSampleBox). Až se text změní tam, tohle se může smazat.
// Styly jsou v css/simplejack.css (VZOREK ZDARMA).
(function () {
  var TEXT = 'Nemůžete se rozhodnout? Objednejte si ukázkový díl.';
  var cart = document.querySelector('#product-detail-form .p-to-cart-block');
  if (!cart || !window.MutationObserver) return;
  function fix() {
    var s = cart.parentNode.querySelector('.sj-sample-box__copy span');
    if (s && s.textContent !== TEXT) s.textContent = TEXT;
  }
  fix();
  // blok se vloží až po načtení stránky, text se vymění hned při vložení, takže starý není vidět
  new MutationObserver(fix).observe(cart.parentNode, { childList: true });
})();

// Detail produktu: záložka Časté dotazy a kratší názvy záložek
// Pro všechny od 28. 10. 2026 (předtím testovací verze), po sekcích od 21. 12. 2026 (Freelo 33265503).
// Styly jsou v css/simplejack.css pod html.sj-tabs.
// - záložka Časté dotazy hned za Popisem: otázky a odpovědi ze stránky Nejčastější dotazy
//   (/caste-dotazy-podlaha-simplejack-faq/, rozbalovací <details>), spravují se jen tam,
// - FAQ stránka je nadpisy h2 rozdělená na sekce, záložka ukáže jen sekce, které se produktu týkají (pravidla níže),
// - rozvržení jako Popis (2/3 dotazy, 1/3 panel s kontaktem), na mobilu položka v akordeonu,
// - kratší názvy záložek Soubory a SimpleJack (Shoptet je v administraci měnit nedovolí) a přepočet řádku záložek,
// - na FAQ stránce přepínač podle podlahy nad sekcemi, jakmile tam budou sekce aspoň pro dva materiály nebo místa.
(function () {
  'use strict';
  var d = document;
  var root = d.documentElement;
  function qs(sel, ctx) { return (ctx || d).querySelector(sel); }
  function qsa(sel, ctx) { return Array.prototype.slice.call((ctx || d).querySelectorAll(sel)); }
  function el(tag, cls, html) { var e = d.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function onReady(fn) { if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', fn); else fn(); }
  function log() { try { console.info.apply(console, ['[sj-tabs]'].concat([].slice.call(arguments))); } catch (x) {} }
  function track(data) { try { (window.dataLayer = window.dataLayer || []).push(data); } catch (x) {} }
  function norm(s) { return String(s || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim(); }
  // malými písmeny a bez diakritiky, pro porovnávání textů
  function plain(s) { return norm(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }

  var FAQ_PATH = '/caste-dotazy-podlaha-simplejack-faq/';
  var FAQ_ID = 'sjFaq';
  var FAQ_LABEL = 'Časté dotazy';
  var CACHE_KEY = 'sjFaq:v3'; // při změně zpracování dotazů zvýšit, ať se nepoužijí stará uložená data
  var CACHE_MS = 6 * 60 * 60 * 1000;
  var CHEVRON = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><path d="M4 2l4 4-4 4"/></svg>';
  var MAIL_ICON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="5" width="18" height="14"/><path d="M3 7l9 6 9-6"/></svg>';
  var PHONE_ICON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>';


  /* ---------- Sekce FAQ stránky: komu která patří ----------
     Nadpis h2 (nebo h3) na FAQ stránce začíná sekci, patří do ní dotazy pod ním až k dalšímu nadpisu. Podle nadpisu:
     - materiál (vinyl / PVC, guma / pryž, plast / WPC) = jen produkty z toho materiálu,
     - místo (hřiště, venkovní, terasa, garáž, dílna, autoservis, posilovna, stáj, bazén, sklad...) = jen produkty pro to
       místo (parametr Umístění, název, kategorie); materiál i místo v jednom nadpisu = musí platit obojí,
     - bez materiálu a místa (Výběr podlahy, Nákup a služby) = obecná sekce, přidá se ke každé záložce.
     Záložka se ukáže, jen když produktu sedí aspoň jedna sekce s materiálem nebo místem. Obecné dotazy jsou o podlahách,
     samy o sobě se proto neukazují (rohože, podložky, příslušenství). */
  var MATERIALS = [
    { key: 'vinyl', title: /vinyl|pvc/ },
    { key: 'guma', title: /gum|pryz/ },
    { key: 'plast', title: /plast|wpc/ }
  ];
  var MAT_LABEL = { vinyl: 'Vinyl', guma: 'Guma', plast: 'Plast' };
  // materiál produktu z textu; vinyl má přednost (PVC je taky plast)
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
  // produkt: materiál z názvu, drobečkové navigace a kategorie, když tam není, z parametru Materiál; místo z parametru
  // Umístění a stejných textů. Podlaha = hlavní kategorie ve větvi Podlahy (ne Rohože, Podložky a koberce, Střecha)
  // a ne podložka pod motorku.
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

  /* ---------- data z FAQ stránky ----------
     Stránka s dotazy se stáhne jednou za návštěvu, až je produkt načtený a prohlížeč nic nedělá, nebo dřív při najetí
     na záložku či kliknutí. Pak zůstane uložená v sessionStorage. */
  var loading = null;
  function fromCache() {
    try {
      var c = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
      if (c && c.sections && c.sections.length && Date.now() - c.t < CACHE_MS) return c.sections;
    } catch (x) {}
    return null;
  }
  function toCache(sections) { try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), sections: sections })); } catch (x) {} }
  // text přímo v prvku (mimo vnořené prvky)
  function ownText(e) {
    return Array.prototype.some.call(e.childNodes, function (n) { return n.nodeType === 3 && norm(n.textContent); });
  }
  function answer(det) {
    var body = det.cloneNode(true);
    body.removeChild(qs('summary', body));
    qsa('script, style', body).forEach(function (s) { s.parentNode.removeChild(s); });
    // odpověď je na FAQ stránce zabalená v jednom <div> (s vlastním odsazením), obal vynecháme
    while (body.children.length === 1 && body.firstElementChild.tagName === 'DIV' && !ownText(body)) body = body.firstElementChild;
    // prázdné odstavce na konci (jen mezery nebo &nbsp;) by dělaly zbytečnou mezeru
    var last = body.lastElementChild;
    while (last && /^(P|DIV|BR)$/.test(last.tagName) && !norm(last.textContent) && !last.querySelector('img, iframe, video')) {
      body.removeChild(last);
      last = body.lastElementChild;
    }
    return body.innerHTML.trim();
  }
  // sekce [{ title, items: [{ q, a }] }] v pořadí stránky; dotazy před prvním nadpisem jsou obecná sekce bez názvu.
  // Stránka bez nadpisů (stav do 21. 12. 2026): dotazy jsou psané pro vinyl, jsou jedna sekce jen pro vinyl.
  function parse(html) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    var first = qs('details', doc);
    if (!first) return [];
    var sections = [], cur = null;
    qsa('h2, h3, details', first.parentNode).forEach(function (e) {
      if (e.parentNode.closest('details')) return;
      if (e.tagName !== 'DETAILS') {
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
    if (sections.length && !sections.some(function (s) { return s.title; })) {
      return [{ title: 'Vinyl', items: [].concat.apply([], sections.map(function (s) { return s.items; })) }];
    }
    return sections;
  }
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

  /* vykreslení obsahu záložky */
  // telefon a e-mail bereme z odkazů na stránce (patička), ať platí to, co má e-shop nastavené
  function contact(prefix, fallbackText, fallbackHref) {
    var t = qs('a[href^="' + prefix + '"]');
    if (!t && !fallbackHref) return null;
    return {
      text: t ? (t.textContent.replace(/\s+/g, ' ').trim() || t.getAttribute('href').replace(prefix, '')) : fallbackText,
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
    var tel = contact('tel:', '737 593 577', 'tel:+420737593577');
    actions.appendChild(contactLink('sj-faq__contact sj-faq__contact--phone', PHONE_ICON, tel, 'sj_faq_phone'));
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
  // víc sekcí: nad každou nadpis sekce z FAQ stránky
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
      var mine = forProduct(sections);
      if (!mine.length) throw new Error('produktu nesedí žádná sekce');
      render(pane, mine);
      pane.setAttribute('data-sj-state', 'done');
    }).catch(function () {
      pane.innerHTML = '<div class="sj-faq"><p class="sj-faq__state">Dotazy se teď nepodařilo načíst. Najdete je na stránce <a href="' + FAQ_PATH + '">Nejčastější dotazy</a>.</p></div>';
      pane.removeAttribute('data-sj-state');
    });
  }

  /* ---------- záložky na detailu produktu: šířky a kratší názvy ---------- */
  // řádek záložek: div.responsive-nav s ul#p-detail-tabs, tlačítkem menu a ul.hidden-links pro to, co se nevejde
  function tabsNav() {
    var ul = d.getElementById('p-detail-tabs');
    return ul ? (ul.closest('.responsive-nav') || ul.parentElement) : null;
  }
  // původní pořadí záložek (Shoptet je při schovávání do menu a vracení přeskládá)
  var tabOrder = null;
  function rememberTabOrder() {
    var nav = tabsNav();
    if (tabOrder || !nav) return;
    tabOrder = qsa('li > a', nav).map(function (a) { return a.getAttribute('href'); });
  }
  function sortTabs() {
    var nav = tabsNav();
    if (!tabOrder || !nav) return;
    function idx(li) { var a = qs('a', li); var i = a ? tabOrder.indexOf(a.getAttribute('href')) : -1; return i < 0 ? 999 : i; }
    qsa('ul', nav).forEach(function (list) {
      qsa(':scope > li', list).sort(function (x, y) { return idx(x) - idx(y); }).forEach(function (li) { list.appendChild(li); });
    });
  }
  // Shoptet podle data-width u každé záložky počítá, které se vejdou do řádku a které schová do menu
  // (shpResponsiveNavigation při každém resize okna). Po přidání záložky nebo změně názvu proto šířky
  // změříme znovu a přepočet spustíme několikrát po sobě, dokud se řádek neustálí.
  var relayoutTimer = null;
  function fixTabWidths() {
    var ul = d.getElementById('p-detail-tabs');
    var nav = tabsNav();
    if (!ul || !nav) return;
    rememberTabOrder();
    qsa('li', nav).forEach(function (li) {
      if (!qs('a', li)) return;
      var probe = el('li', 'shp-tab');
      probe.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden';
      var pa = el('a', 'shp-tab-link');
      pa.textContent = li.textContent.replace(/\s+/g, ' ').trim();
      probe.appendChild(pa);
      ul.appendChild(probe);
      var w = Math.ceil(probe.getBoundingClientRect().width);
      ul.removeChild(probe);
      if (!w) return;
      li.setAttribute('data-width', String(w));
      // Shoptet čte šířku přes jQuery .data('width'), která si hodnotu po prvním čtení pamatuje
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
  // Názvy záložek Shoptet v administraci měnit nedovolí (v Zobrazení produktů jde jen vypnout Popis značky),
  // proto je zkracujeme tady. Na desktopu i v akordeonu na mobilu, počet v závorce zůstane.
  var TAB_NAMES = [
    { href: '#relatedFiles', re: /^Související soubory/, to: 'Soubory' },
    { href: '#manufacturerDescription', re: /^Značka\s+/, to: '' }
  ];
  function shortTabNames() {
    rememberTabOrder();
    var changed = false;
    [tabsNav(), d.getElementById('accordion-content')].forEach(function (scope) {
      if (!scope) return;
      TAB_NAMES.forEach(function (r) {
        qsa('a[href="' + r.href + '"]', scope).forEach(function (a) {
          var t = a.textContent.replace(/\s+/g, ' ').trim();
          var n = t.replace(r.re, r.to).trim();
          if (n && n !== t) { a.textContent = n; changed = true; }
        });
      });
    });
    if (changed) fixTabWidths();
  }

  /* záložka na desktopu (Shoptet vykreslí ul#p-detail-tabs a panely v #tab-content) */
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
    var pane = el('div', 'tab-pane fade wide-tab'); // wide-tab jako Popis: přes celou šířku
    pane.id = FAQ_ID;
    pane.setAttribute('role', 'tabpanel');
    content.appendChild(pane);
    fixTabWidths();
    ['mouseenter', 'focus', 'touchstart'].forEach(function (ev) { a.addEventListener(ev, prefetch, { passive: true }); });
    a.addEventListener('click', function () { fill(pane); });
    if (window.jQuery) window.jQuery(a).on('shown.bs.tab', function () { fill(pane); });
    return {
      pane: pane,
      anchor: ul,
      link: a,
      // po doplnění počtu je záložka širší, Shoptet musí znovu spočítat, co se vejde
      relayout: fixTabWidths,
      open: function () {
        if (window.jQuery && window.jQuery.fn && window.jQuery.fn.tab) window.jQuery(a).tab('show');
        else a.click();
        fill(pane);
      },
      // produktu po načtení dotazů nesedí žádná sekce: záložku zase odebrat (a byla-li otevřená, vrátit Popis)
      remove: function () {
        var open = pane.classList.contains('active');
        if (li.parentNode) li.parentNode.removeChild(li);
        if (pane.parentNode) pane.parentNode.removeChild(pane);
        var desc = qs('#p-detail-tabs a[href="#description"]');
        if (open && desc) {
          if (window.jQuery && window.jQuery.fn && window.jQuery.fn.tab) window.jQuery(desc).tab('show');
          else desc.click();
        }
        fixTabWidths();
      }
    };
  }

  /* akordeon na mobilu (Shoptet místo záložek vykreslí #accordion-content) */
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
      // Shoptet váže rozbalování na odkazy akordeonu při document.ready. Když jsme položku přidali dřív,
      // rozbalí ji Shoptet sám a my jen počkáme na výsledek; když později, rozbalujeme sami.
      var shoptet = window.jQuery && window.jQuery._data && (window.jQuery._data(a, 'events') || {}).click;
      if (!shoptet) { set(!item.classList.contains('active')); return; }
      setTimeout(function () {
        var open = item.classList.contains('active');
        a.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) fill(pane);
      }, 0);
    });
    return {
      pane: pane,
      anchor: item,
      link: a,
      open: function () { set(true); },
      remove: function () { if (item.parentNode) item.parentNode.removeChild(item); }
    };
  }

  /* záložka: u vinylu hned (dotazy pro vinyl na FAQ stránce jsou), u ostatních až podle sekcí z FAQ stránky */
  var ctl = null;
  function pageTop() { return window.pageYOffset || d.documentElement.scrollTop || 0; }
  function scrollToFaq(behavior) {
    if (!ctl) return;
    var top = ctl.anchor.getBoundingClientRect().top + pageTop() - 100;
    try { window.scrollTo({ top: top, behavior: behavior }); } catch (x) { window.scrollTo(0, top); }
  }
  function build() {
    if (ctl) return;
    ctl = addTab() || addAccordion();
    if (!ctl) { log('časté dotazy: na stránce nejsou záložky ani akordeon'); return; }
    // adresa produktu s #faq: záložka se otevře hned, posun až po načtení stránky (dřív se na webu neudrží)
    // a jen když zákazník mezitím sám neposunul stránku
    if (/^#(faq|caste-dotazy|sjfaq)$/i.test(location.hash)) {
      ctl.open();
      whenLoaded(function () {
        setTimeout(function () { if (pageTop() < 100) scrollToFaq('instant'); }, 200);
      });
    }
    log('časté dotazy: záložka přidaná');
  }
  // po načtení dotazů: počet v názvu záložky, nebo záložku nepřidat (odebrat), když produktu nesedí žádná sekce
  function decide(sections) {
    var mine = forProduct(sections);
    if (!mine.length) {
      if (ctl) { ctl.remove(); ctl = null; }
      log('časté dotazy: produktu nesedí žádná sekce, záložka není; materiál: ' + (product.materials.join(', ') || 'neznámý'));
      return;
    }
    build();
    if (!ctl) return;
    ctl.link.textContent = FAQ_LABEL + ' (' + count(mine) + ')';
    // po doplnění počtu je záložka širší, Shoptet musí znovu spočítat, co se vejde
    if (ctl.relayout) ctl.relayout();
    log('časté dotazy: ' + mine.map(function (s) { return (s.title || 'bez nadpisu') + ' ' + s.items.length; }).join(', '));
  }
  function faq() {
    if (!d.body.classList.contains('type-detail') || d.getElementById(FAQ_ID)) return;
    product = productFacts();
    // odkaz na stránku s dotazy v popisu produktu otevře záložku, místo aby vedl pryč z produktu; bez záložky vede normálně
    d.addEventListener('click', function (e) {
      var link = e.target && e.target.closest ? e.target.closest('a[href*="caste-dotazy-podlaha-simplejack-faq"]') : null;
      if (!link || !link.closest('#description') || !ctl) return;
      e.preventDefault();
      ctl.open();
      scrollToFaq('smooth');
    });
    if (!product.floor) { log('časté dotazy: produkt není z větve Podlahy, záložku nepřidávám'); return; }
    var cached = fromCache();
    if (cached) { decide(cached); return; }
    if (product.materials.indexOf('vinyl') >= 0) build();
    whenIdle(function () { load().then(decide, function () {}); });
  }
  function whenLoaded(fn) { if (d.readyState === 'complete') fn(); else window.addEventListener('load', fn); }
  function whenIdle(fn) {
    whenLoaded(function () {
      if ('requestIdleCallback' in window) window.requestIdleCallback(fn, { timeout: 3000 });
      else setTimeout(fn, 1500);
    });
  }

  /* ---------- FAQ stránka: přepínač podle podlahy ----------
     Nad sekcemi Všechny + jedna volba za každý materiál a místo z nadpisů sekcí. Vybraná volba ukáže svoje sekce
     a obecné (bez materiálu a místa), ostatní schová. Adresa s #vinyl, #guma, #plast nebo místem (#detska-hriste)
     ho rovnou přepne. S jediným materiálem (do doplnění gumy, plastu...) se přepínač neukáže. */
  function faqSwitch() {
    var first = qs('details');
    if (!first) return;
    var box = first.parentNode;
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
      b.setAttribute('data-key', o.key);
      b.addEventListener('click', function () { pick(o.key, true); });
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

  if (location.pathname.replace(/\/?$/, '/') === FAQ_PATH) {
    onReady(function () { try { faqSwitch(); } catch (e) { log('FAQ stránka: chyba', e); } });
    return;
  }
  if (!d.body || !d.body.classList.contains('type-detail')) return;
  // styly jsou v css/simplejack.css; když prohlížeč má z mezipaměti starší verzi bez nich, nic neměnit
  if (!getComputedStyle(root).getPropertyValue('--sj-faq-css').trim()) { log('chybí styly v simplejack.css, nic neměním'); return; }
  root.classList.add('sj-tabs');
  onReady(function () {
    try { faq(); } catch (e) { log('časté dotazy: chyba', e); }
    try { shortTabNames(); } catch (e) { log('názvy záložek: chyba', e); }
  });
})();

// Popisy ze šablony sjx: ikony, dlaždice v úvodní liště a tooltipy u výhod
// Pro všechny od 22. 12. 2026 (předtím testovací verze). Styly jsou v css/simplejack.css pod html.sj-sjx.
// Bez úprav HTML v Shoptetu, rozložení zůstává, přibydou ikony (třídy sjx-i-*):
// - úvodní lišta .sjx-strip: místo pruhu s oranžovým okrajem 3 dlaždice s ikonou podle textu,
// - karta Skvěle se hodí na: ikona podle místa místo šipky, ostatní seznamy v kartách fajfka,
// - výhody .sjx-benefit: ikona podle textu místo kroužku s fajfkou. Co nesedí na žádné slovo, má fajfku. Dlouhé texty zkrátí SJX_SHORT.
// Tooltip s vysvětlením u výhody pokládky (ne u gumy a plastu), u údržby jen když popis zmiňuje PUR lak, u odvětrávání jen když popis
// zmiňuje ventilační kanálky. Je to <details>: vpravo (i), na počítači bublina po najetí myší nebo kliknutí, na mobilu
// se rozbalí pod položkou. Popisy bez obalu <div class="sjx"> (35 setů Style) ho dostanou na .basic-description.
// Stavebnice popisů (popisy/build_popisy.py) si odsud bere kód od SJX_STRIP po konec sjxFacelift.

(function () {
  'use strict';
  var d = document;
  var root = d.documentElement;
  function qs(sel, ctx) { return (ctx || d).querySelector(sel); }
  function qsa(sel, ctx) { return Array.prototype.slice.call((ctx || d).querySelectorAll(sel)); }
  function norm(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function low(s) { return norm(s).toLowerCase(); }
  function log() { try { console.info.apply(console, ['[sj-popisy]'].concat([].slice.call(arguments))); } catch (x) {} }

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
  // delší výhody, které se na počítači lámaly na dva řádky (David 22. 12. 2026). V Shoptetu je u hotových popisů původní text,
  // nové popisy mají rovnou krátký ze stavebnice. Na počítači se vejde 32 znaků, s tooltipem 29.
  var SJX_SHORT = {
    'Odvětrávaná podlaha proti vlhkosti': 'Odvětrávání proti vlhkosti',
    'Suchá pokládka bez lepidel a čekání': 'Pokládka bez lepidel a čekání',
    'Eco řešení z recyklovaných materiálů': 'Eco řešení z recyklátu',
    'Skrytý zámek — žádné viditelné spáry': 'Skrytý zámek bez viditelných spár',
    'Antistatická — vhodná do kanceláří s elektronikou': 'Antistatická, vhodná do kanceláří'
  };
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
        var full = norm(e.textContent), t = SJX_SHORT[full] || full, ico = own || 'sjx-i-' + pick(SJX_BENEFIT, t), pt = plain(t), tip = null;
        SJX_TIP.forEach(function (r) { if (!tip && r[0].test(pt) && (!r[1] || r[1].test(all)) && !(r[3] && r[3].test(all))) tip = r[2]; });
        n++;
        if (!tip) { if (t !== full) e.textContent = t; e.classList.add(ico); return; }
        var det = d.createElement('details'), sum = d.createElement('summary'), sp = d.createElement('span');
        det.className = 'sjx-benefit'; sum.className = ico; sum.textContent = t; sp.className = 'sjx-tip'; sp.textContent = tip;
        sum.appendChild(sp); det.appendChild(sum); e.parentNode.replaceChild(det, e); tips++;
      });
    });
    if (n) log('facelift popisu: ikony u ' + n + ' položek, tooltipy ' + tips);
  }

  if (!d.body || !d.body.classList.contains('type-detail')) return;
  // styly jsou v css/simplejack.css; když prohlížeč má z mezipaměti starší verzi bez nich, nic neměnit
  if (!getComputedStyle(root).getPropertyValue('--sj-sjx-css').trim()) { log('chybí styly v simplejack.css, nic neměním'); return; }
  root.classList.add('sj-sjx');
  function run() { try { sjxFacelift(); } catch (e) { log('chyba', e); } }
  // skript je v zápatí, popis už na stránce je: hned, ať vzhled neproblikne
  run();
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', run);
})();
