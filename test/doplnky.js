// Detail produktu: nepovinné doplňky k podlaze pod blokem Do košíku (Freelo 33265706, komponenta Accessories v design systému).
// __STAV__
// Styly jsou v css/__CSS__ pod html.sj-accs, tooltip (i) je společný s kalkulátorem plochy (sj-calc__info, sj-calc__tip).
// Co se ke které podlaze nabídne, je napevno v rule() podle názvu podlahy (sadu potvrdil Láďa 22. 12. 2026), na párování
// Souvisejících produktů v adminu nezáleží:
// - Triton, Lara, Miranda a jejich Granit: nájezd, soklová a podkladní lišta,
// - Eco a Eco+ varianty a Solum: nájezd a metrážové lišty QL a SL, Ganima jen lišty (nájezd nemá),
// - Flexor, Dagoba, Trantor: nájezdy řady a lišty QL a SL,
// - guma PuzzleGym, PuzzlePro, PuzzleAlto: nájezd na stejnou tloušťku, kde není, gumová lišta (PP k PP, PA k PA), k tomu QL a SL.
// Ostatní produkty panel nemají. Rohy, nůž, čistič a lepidlo se v něm nenabízí.
// Barvy, ceny, fotky, minimální odběr a dostupnost se čtou z karet dílů. Stáhnou se, až je panel skoro na obrazovce, a hodinu
// zůstanou v sessionStorage. Díl, jehož karta se nenačte nebo je vyprodaný, se neukáže.
// Do košíku se přidává bez vyskakovacího okna. Po přidání je v tlačítku zelená fajfka a v poli počet kusů v košíku (z košíku
// Shoptetu, platí i po obnovení stránky). Plus a minus pak počet v košíku rovnou mění, minus pod nejmenší odběr díl odebere.
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  function qs(sel, ctx) { return (ctx || d).querySelector(sel); }
  function qsa(sel, ctx) { return Array.prototype.slice.call((ctx || d).querySelectorAll(sel)); }
  function el(tag, cls) { var e = d.createElement(tag); if (cls) e.className = cls; return e; }
  function onReady(fn) { if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', fn); else fn(); }
  function log() { try { console.info.apply(console, ['[sj-doplnky]'].concat([].slice.call(arguments))); } catch (x) {} }
  function track(data) { try { (window.dataLayer = window.dataLayer || []).push(data); } catch (x) {} }

  var CACHE = 'sjAcc:v2:', TTL = 60 * 60 * 1000;
  var ICON_CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  /* ---------- díly: u adresa, l popisek (jinak popisek řádku), plus díl pro barvy Eco+, pick varianta, která se nabízí,
     choose vybírá se na kartě dílu, any náhradní barva, unit jednotka ceny, hint poznámka za cenou (na mobilu se neukazuje),
     imgs fotky barev, když je varianty nemají ---------- */
  var P = {
    triPos: { u: '/vinylovy-najezd-simplejack-triton-positron/' },
    triCry: { u: '/vinylovy-najezd-simplejack-triton-crystal/' },
    triPla: { u: '/vinylovy-najezd-simplejack-triton-planet/' },
    ecoPos: { u: '/vinylovy-najezd-simplejack-eco-triton-positron/' },
    plusPos: { u: '/vinylovy-najezd-simplejack-triton-eco--positron/', plus: true },
    plusCry: { u: '/vinylovy-najezd-simplejack-triton-eco--crystal/', plus: true, imgs: { 'grafit': '19412-5_', 'černá': '19412-3_', 'šedá': '19412-4_' } },
    plusPla: { u: '/vinylovy-najezd-simplejack-triton-eco--planet/', plus: true },
    lara: { u: '/vinylovy-najezd-simplejack-lara-negatron/' },
    miranda: { u: '/vinylovy-najezd-simplejack-miranda-negatron/', choose: 'Vybrat typ' },
    solum: { u: '/vinylovy-najezd-simplejack-triton-solum/' },
    sTriPos: { u: '/soklova-lista-simplejack-triton-positron/' },
    sTriCry: { u: '/soklova-lista-simplejack-triton-crystal/' },
    sTriPla: { u: '/soklova-lista-simplejack-triton-planet/' },
    sLara: { u: '/soklova-lista-simplejack-lara-negatron/', imgs: { 'grafit': '16826-4_', 'černá': '16826-2_', 'šedá': '16826-6_', 'modrá': '16826-3_', 'červená': '16826-7_', 'žlutá': '16826-8_', 'zelená': '16826-5_' } },
    sMiranda: { u: '/soklova-lista-simplejack-miranda-negatron/' },
    base: { u: '/podkladni-lista-simplejack/', any: 'černá' },
    ql: { u: '/vinylova-soklova-lista-simplejack-ql-50x20-mm/', pick: /délka:\s*5 m/i, unit: 'role 5 m', hint: 'samolepicí' },
    sl: { u: '/vinylova-soklova-lista-simplejack-sl-47x18-mm/', unit: 'm' },
    fChM: { u: '/cerny--pvc--vinylovy-najezd--samec--pro-dlazdice-tenax-48-x-7-x-0-8-cm/' },
    fChF: { u: '/cerny--pvc--vinylovy-najezd--samice--pro-dlazdice-tenax-48-x-5-1-x-0-8-cm/' },
    fPlM: { u: '/cerny--pvc--vinylovy-najezd--samec--pro-dlazdice-tenax-48-x-7-x-0-8-cm-2/' },
    fPlF: { u: '/cerny--pvc--vinylovy-najezd--samice--pro-dlazdice-tenax-48-x-5-1-x-0-8-cm-2/' },
    fCrM: { u: '/cerny--pvc--vinylovy-najezd--samec--pro-dlazdice-tenax-48-x-7-x-0-8-cm-3/' },
    fCrF: { u: '/cerny--pvc--vinylovy-najezd--samice--pro-dlazdice-tenax-48-x-5-1-x-0-8-cm-3/' },
    dCeM: { u: '/plastovy-najezd-k-dlazdicim-simplejack-dagoba-cerna-m-/' },
    dCeF: { u: '/plastovy-najezd-k-dlazdicim-simplejack-dagoba-cerna-f-/' },
    dSeM: { u: '/plastovy-najezd-k-dlazdicim-simplejack-dagoba-seda-m-/' },
    dSeF: { u: '/plastovy-najezd-k-dlazdicim-simplejack-dagoba-seda-f-/' },
    dTsM: { u: '/plastovy-najezd-k-dlazdicim-simplejack-dagoba-tmave-seda-m-/' },
    dTsF: { u: '/plastovy-najezd-k-dlazdicim-simplejack-dagoba-tmave-seda-f-/' },
    t22pod: { u: '/vinylovy-recyklovany-najezd-simplejack-trantor-22/', pick: /pod desku/i },
    t22nad: { u: '/vinylovy-recyklovany-najezd-simplejack-trantor-22/', pick: /nad desku/i },
    t43pod: { u: '/vinylovy-recyklovany-najezd-simplejack-trantor-43/', pick: /pod desku/i },
    t43nad: { u: '/vinylovy-recyklovany-najezd-simplejack-trantor-43/', pick: /nad desku/i },
    pg15: { u: '/najezd-ke-gumove-podlaze-simplejack-puzzlegym-pg15-100-x-15-x-1-5-cm/' },
    pg20: { u: '/najezd-ke-gumove-podlaze-simplejack-puzzlegym-pg20-x-2-cm/' },
    pp15: { u: '/gumovy-najezd-k-dlazdici-simplejack-puzzlepro-pp15-100-x-15-x-1-5-cm/' },
    pp15m: { u: '/gumovy-najezd-k-dlazdici-simplejack-puzzlepro-pp15-100-x-15-x-1-5-cm-seda-mozaika/' },
    pp20: { u: '/gumovy-najezd-k-dlazdici-simplejack-puzzlepro-pp20-100-x-15-x-2-cm/' },
    pp25: { u: '/gumovy-najezd-k-dlazdici-simplejack-puzzlepro-pp25-100-x-15-x-2-5-cm/' },
    sPP: { u: '/gumova-soklova-podlahova-lista-simplejack-puzzlepro-pp10-100-x-7-x-1-cm/', l: 'Gumová lišta' },
    sPA: { u: '/gumova-soklova-podlahova-lista-simplejack-pa8-198-x-7-x-0-8-cm/', l: 'Gumová lišta' }
  };
  function slot(l, parts, more) { var s = { l: l, parts: parts }, k; for (k in (more || {})) s[k] = more[k]; return s; }
  function strips() { return [slot('Soklová lišta QL', ['ql'], { strip: true }), slot('Soklová lišta SL', ['sl'], { strip: true })]; }

  /* podlaha podle názvu -> { slots: řádky panelu, color: pevná barva dílů (podlaha bez výběru barvy), own: false = díly jsou v jiné barvě
     než podlaha, barva se napíše k názvu dílu }, nebo null = bez panelu */
  function rule(name) {
    var n = ' ' + low(name).replace(/[^a-z0-9áčďéěíňóřšťúůýž+]+/g, ' ') + ' ';
    if (/ (nájezd\S*|lišta|roh|rohov\S*|okraj|značkovací|spojovací|vzorek|podložka|set) /.test(n)) return null;
    var eco = / eco\+? /.test(n);
    if (/ triton /.test(n)) {
      var t = / crystal /.test(n) ? 'Cry' : / planet /.test(n) ? 'Pla' : / (positron|granit) /.test(n) ? 'Pos' : '';
      if (!t) return null;
      if (!eco) return { slots: [slot('Nájezd', ['tri' + t]), slot('Soklová lišta', ['sTri' + t], { skirt: true }), slot('Podkladní lišta', ['base'], { base: true })] };
      return { slots: [slot('Nájezd', (t === 'Pos' ? ['ecoPos'] : ['tri' + t]).concat('plus' + t))].concat(strips()) };
    }
    if (/ (lara|miranda) /.test(n)) {
      var m = / miranda /.test(n);
      return { slots: [slot('Nájezd', [m ? 'miranda' : 'lara'])].concat(eco ? strips() : [slot('Soklová lišta', [m ? 'sMiranda' : 'sLara'], { skirt: true }), slot('Podkladní lišta', ['base'], { base: true })]) };
    }
    if (/ solum /.test(n)) return { slots: [slot('Nájezd', ['solum'])].concat(strips()) };
    if (/ ganima /.test(n)) return { slots: strips() };
    if (/ flexor /.test(n)) {
      // Bubble vlastní nájezd nemá, zámek je stejný, vzorem je nejblíž Planet
      var f = / checker /.test(n) ? 'fCh' : / crystal /.test(n) ? 'fCr' : 'fPl';
      return { color: 'Černá', slots: [slot('Nájezd samec', [f + 'M']), slot('Nájezd samice', [f + 'F'])].concat(strips()) };
    }
    if (/ dagoba /.test(n) && !/ lite /.test(n)) {
      var c = / tmavě šedá /.test(n) ? ['dTs', 'Grafit'] : / šedá /.test(n) ? ['dSe', 'Šedá'] : ['dCe', 'Černá'];
      var own = c[0] !== 'dCe' || / černá /.test(n);
      return { color: c[1], own: own, slots: [slot('Nájezd samec' + (own ? '' : ', černý'), [c[0] + 'M']), slot('Nájezd samice' + (own ? '' : ', černá'), [c[0] + 'F'])].concat(strips()) };
    }
    if (/ trantor ?\d/.test(n)) {
      var h = / trantor ?22/.test(n) ? 't22' : / trantor ?43/.test(n) ? 't43' : '';
      return { color: 'Černá', slots: (h ? [slot('Nájezd pod desku', [h + 'pod']), slot('Nájezd nad desku', [h + 'nad'])] : []).concat(strips()) };
    }
    var g = / puzzle(?:gym|pro|alto) (pg|pp|pa)(\d+)m? /.exec(n);
    if (g) {
      var r = g[1] + g[2] + (g[1] === 'pp' && g[2] === '15' && / mozaika /.test(n) ? 'm' : '');
      return { color: 'Černá', slots: [slot('Nájezd', (P[r] ? [r] : []).concat(g[1] === 'pp' ? 'sPP' : g[1] === 'pa' ? 'sPA' : []))].filter(function (s) { return s.parts.length; }).concat(strips()) };
    }
    return null;
  }

  function norm(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function low(s) { return norm(s).toLowerCase(); }
  function num(s) {
    var m = /(\d[\d\s]*(?:[,.]\d+)?)/.exec(String(s || ''));
    return m ? parseFloat(m[1].replace(/\s/g, '').replace(',', '.')) : NaN;
  }
  function kc(n) {
    var opt = n % 1 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {};
    return n.toLocaleString('cs-CZ', opt).replace(/\s/g, ' ') + ' Kč';
  }
  function colorOf(text) { var m = /Barva:\s*([^,]+)/i.exec(norm(text)); return m ? norm(m[1].split(/\s-\s/)[0]) : ''; }

  function panel(form, R, tileName) {
    var cartBlock = qs('.p-to-cart-block', form);
    if (!cartBlock) return;
    var radios = function () { return qsa('input[type="radio"][name="priceId"]', form).filter(function (i) { return i.value; }); };
    function radioColor(i) { var l = i.closest('label'); return l ? colorOf(l.textContent).replace(/\s*\+\s*PU\s*lak.*$/i, '') : ''; }
    var colors = radios().map(radioColor).filter(function (c, i, a) { return c && a.indexOf(c) === i; });
    var byColor = !R.color && colors.length > 0;
    var data = {}, ready = false, loading = null;

    /* data z karet dílů */
    function cached(url) {
      try { var c = JSON.parse(sessionStorage.getItem(CACHE + url) || 'null'); if (c && Date.now() - c.t < TTL) return c.data; } catch (x) {}
      return null;
    }
    function parsePart(html, url) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var f = doc.getElementById('product-detail-form');
      if (!f) return null;
      function src(i) { return i ? i.getAttribute('data-src') || i.getAttribute('src') || '' : ''; }
      var thumbs = qsa('.p-thumbnails img, .p-image img', doc).map(src);
      var avRow = qsa('table.detail-parameters tr', doc).filter(function (tr) { var th = qs('th', tr); return th && /dostupnost/i.test(th.textContent); })[0];
      function avail(idx) {
        var td = avRow && qs('td', avRow);
        if (!td) return '';
        var s = qsa('.choose-variant', td);
        if (!s.length) return norm(td.textContent);
        return norm((s.filter(function (e) { return e.classList.contains(String(idx)); })[0] || {}).textContent);
      }
      // varianty jsou podle nastavení produktu přepínače, nebo rozbalovací seznam
      var vars = qsa('input[type="radio"][name="priceId"], select[name="priceId"] option', f).filter(function (i) { return i.value; }).map(function (i) {
        var lab = i.tagName === 'OPTION' ? i : i.closest('label');
        var text = lab ? norm(lab.textContent) : '';
        return { id: +i.value, text: text, color: colorOf(text), price: parseFloat(i.getAttribute('data-customerprice')), min: parseInt(i.getAttribute('data-min'), 10) || 1, img: i.getAttribute('data-detail_small') || '', sold: /vyprod/i.test(avail(i.getAttribute('data-index'))) || i.getAttribute('data-disable-button') === '1' };
      });
      var imgs = Object.keys(P).map(function (k) { return P[k].u === url && P[k].imgs; }).filter(Boolean)[0];
      if (imgs) vars.forEach(function (v) {
        var pre = imgs[low(v.color)];
        if (pre && !v.img) v.img = thumbs.filter(function (s) { return s.indexOf('/' + pre) !== -1; })[0] || '';
      });
      var single = null;
      if (!vars.length) {
        var pid = qs('input[name="priceId"]', f), pf = qs('.price-final', f), am = qs('input[name="amount"]', f);
        if (pid && pid.value && pf) single = { id: +pid.value, price: num(pf.textContent), min: parseInt(am && am.getAttribute('min'), 10) || 1, sold: /vyprod/i.test(avail()) };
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
      return { name: norm((qs('h1', doc) || {}).textContent), img: src(qs('.p-image img', doc)) || thumbs[0] || '', vars: vars, single: single, len: len > 0 ? Math.round(len * 10) / 10 : null };
    }
    var urls = [];
    R.slots.forEach(function (s) { s.parts.forEach(function (k) { if (urls.indexOf(P[k].u) === -1) urls.push(P[k].u); }); });
    function load() {
      if (loading) return loading;
      loading = Promise.all(urls.map(function (u) {
        var c = cached(u);
        if (c) { data[u] = c; return null; }
        return fetch(u, { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); }).then(function (html) {
          data[u] = parsePart(html, u);
          if (data[u]) try { sessionStorage.setItem(CACHE + u, JSON.stringify({ t: Date.now(), data: data[u] })); } catch (x) {}
        }).catch(function (e) { log('díl se nenačetl', u, e); });
      })).then(function () { ready = true; render(); });
      return loading;
    }

    /* barva podlahy: pevná podle pravidla, jediná, nebo zvolená */
    function tileColor() {
      if (R.color) return R.color;
      if (colors.length === 1) return colors[0];
      var r = radios().filter(function (i) { return i.checked; })[0];
      return r ? radioColor(r) || null : null;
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
    // díl v barvě podlahy: { ok, priceId, price, from, img, min, color, missing, link, needColor }
    function partState(k, color) {
      var p = P[k], dt = data[p.u], out = { url: p.u, l: p.l, unit: p.unit || 'ks', price: NaN, img: dt && dt.img, min: 1 };
      function set(o) { for (var x in o) out[x] = o[x]; return out; }
      if (!dt) return null;
      out.name = dt.name;
      out.hint = p.hint || (p.unit || !dt.len ? '' : '1 ks = ' + (dt.len >= 100 ? dt.len / 100 + ' m' : dt.len + ' cm').replace('.', ','));
      if (dt.single) return dt.single.sold ? null : set({ ok: true, priceId: dt.single.id, price: dt.single.price, min: dt.single.min });
      var vars = dt.vars.filter(function (v) { return !v.sold; });
      if (p.pick) { var pv = vars.filter(function (v) { return p.pick.test(v.text); }); if (pv.length) vars = pv; }
      if (!vars.length) return null;
      var min = Math.min.apply(null, vars.map(function (v) { return v.price; }).filter(function (x) { return x > 0; }));
      function pickVar(v) { return p.choose ? set({ link: p.choose, price: v.price, from: false, img: v.img || dt.img }) : set({ ok: true, priceId: v.id, price: v.price, from: false, img: v.img || dt.img, min: v.min, color: v.color }); }
      set({ price: min, from: vars.some(function (v) { return v.price !== min; }) });
      // varianty jinak než barvou (Trantor: pod desku, nad desku)
      if (!vars.some(function (v) { return v.color; })) return vars.length === 1 ? pickVar(vars[0]) : set({ link: 'Vybrat' });
      if (!color) return p.choose ? set({ link: p.choose }) : set({ needColor: true });
      function find(c) { return vars.filter(function (v) { return low(v.color) === low(c); })[0]; }
      var v = find(color) || (p.any && find(p.any));
      return v ? pickVar(v) : set({ missing: true });
    }
    // řádek: první díl, který v barvě podlahy je. Barvy Eco+ (Grafit Eco+) mají vlastní díly, barva se u nich jmenuje jen Grafit
    function state(s) {
      var full = tileColor(), plus = !!full && /eco\+/i.test(full), color = full && norm(full.replace(/eco\+/i, ''));
      var keys = s.parts, own = full ? keys.filter(function (k) { return !!P[k].plus === plus; }) : [];
      if (keys.some(function (k) { return P[k].plus; }) && own.length) keys = own;
      var all = keys.map(function (k) { return partState(k, color); }).filter(Boolean);
      var st = all.filter(function (x) { return !x.missing; })[0] || all[0] || null;
      if (st) {
        st.tile = full;
        st.label = st.l || s.l;
        if (st.ok && st.color && low(st.color) !== low(color)) st.label += ', ' + low(st.color);
        else if (st.ok && st.color && R.own === false) st.label += ', ' + low(st.color);
      }
      return st;
    }
    // řádky, které se teď ukážou. Dokud nejsou karty dílů načtené, všechny jen s názvem.
    // Z lišt QL a SL jen ty, které v barvě podlahy jsou; když není žádná, zůstane jedna s odkazem na jiné barvy
    function visible() {
      if (!ready) return R.slots.map(function (s) { return { s: s, st: null }; });
      var rows = R.slots.map(function (s) { return { s: s, st: state(s) }; }).filter(function (r) { return r.st; });
      var strip = rows.filter(function (r) { return r.s.strip; }), good = strip.filter(function (r) { return !r.st.missing; });
      var keep = good.length ? good : strip.slice(0, 1);
      // podkladní lišta drží soklovou, bez soklové v barvě podlahy se nenabízí
      var skirt = rows.filter(function (r) { return r.s.skirt; })[0], noBase = !skirt || !!skirt.st.missing;
      return rows.filter(function (r) { return r.s.strip ? keep.indexOf(r) !== -1 : !(r.s.base && noBase); });
    }

    /* vykreslení: hlavička a seznam rovnou zobrazený (varianta A) */
    var box = el('div', 'sj-acc'), head = el('p', 'sj-acc__head'), warn = el('p', 'sj-acc__warn'), list = el('ul', 'sj-acc__list');
    warn.hidden = true;
    box.appendChild(head);
    box.appendChild(warn);
    box.appendChild(list);
    cartBlock.parentNode.insertBefore(box, cartBlock.nextSibling);

    // hlavička se staví jednou a pak se mění jen text tooltipu, ať se otevřený tooltip při načtení karet dílů nezavře
    head.innerHTML = '<strong>Nepovinné doplňky k podlaze</strong><span class="sj-calc__infowrap" hidden><button type="button" class="sj-calc__info" aria-label="Nápověda k doplňkům" aria-describedby="sj-tip-acc">i</button><span class="sj-calc__tip" role="tooltip" id="sj-tip-acc"></span></span>';
    var info = qs('.sj-calc__infowrap', head), tip = qs('.sj-calc__tip', head);
    qs('.sj-calc__info', head).addEventListener('click', function (e) {
      e.preventDefault();
      var vis = !tip.classList.contains('is-visible');
      qsa('.sj-calc__tip.is-visible').forEach(function (t) { t.classList.remove('is-visible'); });
      tip.classList.toggle('is-visible', vis);
    });
    d.addEventListener('click', function (e) { if (!info.contains(e.target)) tip.classList.remove('is-visible'); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') tip.classList.remove('is-visible'); });
    function renderHead(rows) {
      var color = tileColor(), hasBase = rows.some(function (r) { return r.s.base; });
      // podlaha bez výběru barvy nebo žádný díl v její barvě: bez tooltipu
      info.hidden = !byColor || (ready && !!color && rows.every(function (r) { return r.st.missing; }));
      var who = hasBase ? 'Nájezd a soklová lišta' : 'Doplňky';
      tip.textContent = who + (color ? ' jsou ve stejné barvě jako podlaha: ' + color + '.' : ' budou ve stejné barvě, jakou vyberete u podlahy.') + (hasBase ? ' Podkladní lišta se lepí nebo šroubuje na stěnu pod soklovou lištu.' : '');
    }
    function row(s, st) {
      var v = st || {}, label = v.label || s.l;
      var li = el('li', 'sj-acc__item');
      var img = el('span', 'sj-acc__img');
      if (v.img) { var im = el('img'); im.src = v.img; im.alt = ''; im.loading = 'lazy'; img.appendChild(im); }
      li.appendChild(img);
      var text = el('span', 'sj-acc__text');
      var a = el('a', 'sj-acc__name');
      a.href = v.url || P[s.parts[0]].u;
      a.textContent = label;
      text.appendChild(a);
      var sub = el('span', 'sj-acc__sub');
      if (v.missing) sub.textContent = 'V barvě ' + v.tile + ' není';
      else if (v.price > 0) {
        sub.innerHTML = (v.from ? 'od ' : '') + '<b></b> / <span></span>';
        qs('b', sub).textContent = kc(v.price);
        qs('span', sub).textContent = v.unit + (v.min > 1 ? ', min. ' + v.min + ' ks' : '');
        if (v.hint && !(v.min > 1)) { var h = el('span', 'sj-acc__hint'); h.textContent = v.hint; sub.appendChild(h); }
      }
      text.appendChild(sub);
      li.appendChild(text);
      var buy = el('span', 'sj-acc__buy');
      li.appendChild(buy);
      if (v.missing || v.link) {
        var o = el('a', 'sj-acc__other');
        o.href = a.href;
        o.textContent = v.missing ? 'Jiná barva' : v.link;
        buy.appendChild(o);
        return li;
      }
      var MIN = v.min || 1;
      var qty = el('span', 'sj-acc__qty');
      qty.innerHTML = '<button type="button" aria-label="Snížit množství">−</button><input type="number" step="1" inputmode="numeric"><button type="button" aria-label="Zvýšit množství">+</button>';
      var input = qs('input', qty);
      input.min = MIN;
      input.value = MIN;
      input.setAttribute('aria-label', 'Množství: ' + label);
      var btn = el('button', 'sj-acc__add');
      btn.type = 'button';
      buy.appendChild(qty);
      buy.appendChild(btn);
      var pending = false, timer = null;
      function value() { return Math.max(MIN, parseInt(input.value, 10) || MIN); }
      function inCart() { return v.ok ? cartItem(v.priceId) : null; }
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
        try { fn(); } catch (e) { log('košík', e); done(false); }
      }
      // díl v košíku: změna počtu se do košíku propíše sama (po chvilce, ať se víc kliknutí sloučí do jednoho)
      function pushQty() {
        timer = null;
        var ci = inCart();
        if (!ci) { sync(true); return; }
        var q = value();
        input.value = q;
        if (q === ci.quantity) return;
        track({ event: 'sj_acc_qty', sj_acc_name: v.name, sj_acc_qty: q });
        cartCall(function () { window.shoptet.cartShared.updateQuantityInCart({ itemId: ci.itemId, priceId: v.priceId, amount: q }); }, 'Počet kusů se teď nepodařilo změnit. Zkuste to v košíku.');
      }
      function queue(ms) { clearTimeout(timer); timer = setTimeout(pushQty, ms); }
      qsa('button', qty).forEach(function (b, k) {
        b.addEventListener('click', function () {
          var ci = pending ? null : inCart(), next = value() + (k ? 1 : -1);
          // v košíku a minus pod nejmenší odběr: díl z košíku odebrat
          if (ci && next < MIN) {
            clearTimeout(timer); timer = null;
            track({ event: 'sj_acc_remove', sj_acc_name: v.name });
            cartCall(function () { window.shoptet.cartShared.removeFromCart({ itemId: ci.itemId }); }, 'Díl se teď nepodařilo odebrat. Zkuste to v košíku.');
            return;
          }
          input.value = Math.max(MIN, next);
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
        // karty dílů se ještě načítají: přidat, až bude jasná barva a cena
        if (!st) {
          load().then(function () {
            var fresh = qsa('.sj-acc__item', list).filter(function (x) { return x._sjSlot === s; })[0], b = fresh && qs('.sj-acc__add', fresh);
            if (b) b.click();
          });
          return;
        }
        if (!v.ok) { if (v.needColor) promptColor(); return; }
        var q = value(), ci = cartItem(v.priceId);
        input.value = q;
        show(true);
        track({ event: 'sj_acc_add', sj_acc_name: v.name, sj_acc_qty: q });
        // díl už v košíku je: nastavit počet kusů, jinak přidat (bez vyskakovacího okna)
        cartCall(function () {
          if (ci && ci.itemId) window.shoptet.cartShared.updateQuantityInCart({ itemId: ci.itemId, priceId: v.priceId, amount: q });
          else window.shoptet.cartShared.addToCart({ priceId: v.priceId, amount: q }, true);
        }, 'Díl se teď nepodařilo přidat. Zkuste to na jeho kartě.');
      });
      sync(true);
      return li;
    }
    function render() {
      var rows = visible();
      box.hidden = !rows.length;
      renderHead(rows);
      list.innerHTML = '';
      rows.forEach(function (r) { var li = row(r.s, r.st); li._sjSlot = r.s; list.appendChild(li); });
    }
    function promptColor() {
      warn.textContent = 'Nejdřív vyberte barvu podlahy.';
      warn.hidden = false;
      var v = qs('.p-variants-block', form) || form;
      var top = v.getBoundingClientRect().top + (window.pageYOffset || root.scrollTop) - 100;
      try { window.scrollTo({ top: top, behavior: 'smooth' }); } catch (x) { window.scrollTo(0, top); }
    }

    render();
    // karty dílů stáhnout, až je panel skoro na obrazovce nebo na něj zákazník sáhne; uložené z dřívějška rovnou
    if ('IntersectionObserver' in window && !urls.every(cached)) {
      var io = new IntersectionObserver(function (en) { if (en.some(function (x) { return x.isIntersecting; })) { io.disconnect(); load(); } }, { rootMargin: '400px 0px' });
      io.observe(box);
    } else load();
    ['pointerdown', 'focusin'].forEach(function (ev) { box.addEventListener(ev, function () { load(); }, { passive: true }); });

    // změna barvy podlahy a změny košíku jinde (vyskakovací košík, jiný díl)
    function onVariant() { warn.hidden = true; render(); load(); }
    form.addEventListener('change', function (e) { if (e.target && e.target.name === 'priceId') setTimeout(onVariant, 30); });
    ['ShoptetVariantAvailable', 'ShoptetVariantUnavailable'].forEach(function (n) { d.addEventListener(n, function () { setTimeout(onVariant, 30); }); });
    d.addEventListener('ShoptetCartUpdated', function () { setTimeout(function () { qsa('.sj-acc__item', list).forEach(function (li) { if (li._sjSync) li._sjSync(true); }); }, 200); });
    log(tileName + ': ' + R.slots.map(function (s) { return s.l; }).join(', '));
  }

  if (!d.body || !d.body.classList.contains('type-detail')) return;
  onReady(function () {
    try {
      var form = d.getElementById('product-detail-form');
      var name = norm((qs('h1') || qs('.p-detail-inner-header-mobile .h1') || {}).textContent), R = form && rule(name);
      if (!R || qs('.sj-acc', form)) return;
      // styly jsou v css/simplejack.css; když prohlížeč má z mezipaměti starší verzi bez nich, panel nevkládat
      if (!getComputedStyle(root).getPropertyValue('--sj-acc-css').trim()) { log('chybí styly, nic neměním'); return; }
      root.classList.add('sj-accs');
      panel(form, R, name);
    } catch (e) { log('chyba', e); }
  });
})();
