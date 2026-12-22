# Stavebnice popisů produktů SimpleJack - pravidla pro AI

Verze 0.4, 22. 12. 2026. Stránka s náhledy: https://schreibeek.github.io/simplejack/popisy/

Píšeš popis produktu pro e-shop simplejack.cz (Shoptet). SimpleJack prodává zátěžové podlahy: vinylové, gumové a plastové dlaždice do garáží, dílen, skladů a posiloven. Výstup je HTML, které se vloží do pole Popis v Shoptetu. Vzhled řeší CSS webu, ty píšeš jen obsah ve třídách níže.

## Zásady

- Česky, vykat a mluvit přímo k zákazníkovi: Vyberte si barvu, Objednejte si vzorek.
- Začít situací zákazníka, pak řešení. Konkrétně a s čísly místo přívlastků: 1 m² = 4 dlaždice, tloušťka 7 mm.
- Nadpisy větou (velké jen první písmeno), bez tečky na konci.
- Čísla: mezera po tisících a před jednotkou (1 316 Kč, 100 ks), desetinná čárka, plocha jako m². Rozsahy spojovníkem s mezerami (100 - 449 ks), žádné dlouhé pomlčky.
- Žádné emoji, vykřičník jen výjimečně.
- Fakta jen z adminu produktu (parametry, záruka) a od Láďi. Co nevíme, nepíšeme.
- HTML jen s třídami z téhle stránky. Žádné style="", <style>, <script> ani vlastní třídy. Vzhled je v simplejack.css.
- Výstup: jen HTML, celé v jednom `<div class="sjx">`. Bloky v pořadí podle kostry, bloky bez faktů vynech.

## Bloky podle typu produktu

- **Úvod:** Vinyl: ano; Vinyl ECO: ano; Sety Style: ano; Guma: ano; Plast: ano; Doplňky: ano, krátký
- **Úvodní lišta: 3 fakta:** Vinyl: ano; Vinyl ECO: ano; Sety Style: ano; Guma: ano; Plast: ano; Doplňky: ano: rozměr, barvy, k čemu pasuje
- **Skvěle se hodí na:** Vinyl: ano; Vinyl ECO: ano; Sety Style: ano; Guma: ano; Plast: ano; Doplňky: místo toho Pasuje k podlahám
- **Karta se zárukou:** Vinyl: 12 let: Triton, Lara, Miranda; Vinyl ECO: Lara a Miranda ECO 12 let ano, Eco Triton (2 roky) ne; Sety Style: podle dlaždice v setu; Guma: ne (většinou 2 roky); Plast: Dagoba 5 let, Cosmo a Monos 10 let; Doplňky: ne
- **Video:** Vinyl: pokládka vinylu; Vinyl ECO: pokládka vinylu; Sety Style: pokládka vinylu; Guma: jen vlastní video; Plast: jen vlastní video; Doplňky: ne
- **Výhody 6 nebo 8:** Vinyl: ano; Vinyl ECO: jen platné pro ECO; Sety Style: ano; Guma: jen ověřené u Láďi; Plast: jen ověřené u Láďi; Doplňky: ne
- **Tooltipy:** Vinyl: automaticky; Vinyl ECO: automaticky; Sety Style: automaticky; Guma: vlastní, jen s fakty; Plast: vlastní, jen s fakty; Doplňky: ne
- **Galerie:** Vinyl: barvy, vzory, potisk; Vinyl ECO: barvy, vzory; Sety Style: barvy setu; Guma: vlastní fotky; Plast: vlastní fotky; Doplňky: ne
- **Technický popis:** Vinyl: ano, podle technického listu; Vinyl ECO: jen hodnoty platné pro ECO; Sety Style: podle dlaždice v setu; Guma: ano, podle technického listu; Plast: ano, podle technického listu; Doplňky: ne
- **Časté dotazy:** Vinyl: 4 až 6 k produktu; Vinyl ECO: 4 až 6 k produktu; Sety Style: 3 až 4; Guma: 4 až 6, jediné na stránce; Plast: 4 až 6, jediné na stránce; Doplňky: 0 až 3
- **Banner plánek:** Vinyl: ano; Vinyl ECO: ano; Sety Style: ano; Guma: ano; Plast: ano; Doplňky: ne

- **Vinyl** (schváleno; Triton, Lara, Miranda, Flexor, Solum, Caladan, Stelar, Tex.) Vzor: Triton Positron. Celá kostra. Záruku 12 let jen u Tritonu, Lary a Mirandy, ostatní podle adminu (Solum Skin má 2 roky).
- **Vinyl ECO** (schváleno; Eco Triton, Eco Stelar, Trantor, Lara a Miranda ECO.) Vzor: (Test) Eco Lara. Pozor na záruku: Eco Triton má 2 roky, takže bez karty se zárukou a bez výhody Záruka 12 let.
- **Sety Style** (schváleno; TP01 až TP26, ETP01 až ETP09.) Jako vinyl. Popis musí být celý v <div class="sjx"> (35 setům dnes chybí, web ho doplní sám). Nadpis zkontrolovat, TP12 má nadpis Tritonu.
- **Guma** (návrh; PuzzleGym, PuzzleAlto, Vulcan a další.) Stejná kostra, jiný obsah: bez vinylového videa, bez karty se zárukou, výhody a tooltipy jen ověřené. Dotazy psané pro gumu (záložka Časté dotazy u gumy není).
- **Plast** (návrh; Dagoba, Cosmo, Monos, Fobos.) Stejná kostra jako guma, ale karta se zárukou ano (Dagoba 5 let, Cosmo a Monos 10 let).
- **Doplňky** (návrh; Nájezdy, rohy, soklové lišty.) Krátce: úvod, lišta se 3 fakty (rozměr, barvy, k jaké podlaze pasuje) a karta Pasuje k podlahám. Bez videa, výhod a banneru.

## Bloky

### Úvod (sjx-hero)

Každý popis. Název produktu a hlavní sdělení: komu a kam se produkt hodí a proč.

- Nadpis h2.sjx-h2: typ produktu, SimpleJack, řada a dezén nebo model. Bez rozměru a bez kódu varianty: Vinylové dlaždice SimpleJack Lara Premium, Gumová podlaha SimpleJack PuzzleGym PG20. Nekopírujte ho z jiného produktu (set Style TP12 má dnes nadpis Tritonu).
- První věta tučně v <strong>: pro koho a kam. Pak 1 až 2 věty, co produkt umí.
- Druhý odstavec: materiál a čísla (tloušťka, povrch, varianta s lakem). Čísla tučně.
- Nejvýš 2 odstavce. Delší vysvětlení patří do tooltipu nebo do dotazů.

```html
<section class="sjx-hero">
  <h2 class="sjx-h2">Vinylové dlaždice SimpleJack Triton Positron</h2>
  <p><strong>Odolná, čistá a rychlá podlaha do garáže, dílny i komerčního provozu.</strong> Triton zvládá vysoké zatížení, tlumí vibrace a položíte ho bez lepení. Pokud chcete okamžitě získat funkční a bezpečný prostor, jste na správném místě.</p>
  <p>Materiál o <strong>tloušťce 7 mm</strong> odolává chemikáliím i oděru a dobře vede teplo. Pro náročné provozy je k dispozici varianta s <strong>matným PUR lakem</strong> pro snazší údržbu.</p>
</section>
```

### Úvodní lišta: 3 fakta (sjx-strip)

Tři nejsilnější fakta hned pod úvodem. Na počítači 3 dlaždice vedle sebe s ikonou nahoře, na mobilu pod sebou s ikonou vlevo.

- Vždy přesně 3 položky.
- Tvrzení do 5 slov, pod ním v <small> vysvětlení do 8 slov.
- Ikona se doplní sama podle slov v hlavním textu položky: pokládka nebo puzzle (dílek), dlaždice nebo rozměr (mřížka), výroba (továrna), záruka (štít), zatížení nebo nosnost (závaží), tloušťka (vrstvy), recyklace nebo eco (šipky). Malý text v <small> rozhoduje, jen když hlavní text nic nenajde. Jinak fajfka.
- Jinou ikonu zadáte třídou na položce, třeba <div class="sjx-i-weight">. Seznam ikon je níž.

```html
<section class="sjx-strip">
  <div>Pokládku zvládnete sami<small>puzzle systém zvládnete bez pomoci</small></div>
  <div>1 m² = 4 dlaždice<small>rozměr 51 × 51 cm</small></div>
  <div>Kvalitní česká výroba<small>rozdíl zpracování poznáte na dotek</small></div>
</section>
```

### Karty: kde se hodí a záruka (sjx-duo, card, sjx-badge)

Vlevo, kam produkt patří. Vpravo jeden výrazný argument s číslem, nejčastěji záruka.

- Karta Skvěle se hodí na: 3 až 5 řádků, každý začíná hlavním typem prostoru. Ikona se doplní podle prvního slova, které pozná: garáž (auto), dílna, servis, hobby (klíč), posilovna (činka), sklad, hala, výroba (hala), prodejna, komerční (lidé), kancelář, pracovna, sklep (dům).
- Druhá karta jen tam, kde je fakt s číslem: záruka 12 let (Triton, Lara, Miranda, Lara a Miranda ECO), 10 let (Cosmo, Monos), 5 let (Dagoba). Číslo jde do sjx-badge-pill, text do sjx-badge-text.
- Karta se zárukou je vždy celá: nadpis, odznak s číslem, 2 až 3 body a poznámka. Samotný odznak nestačí, karta pak vedle první působí prázdně.
- U záruky 12 let zkopírujte kartu z ukázky. Texty jsou ze schválených popisů Tritonu a Lary. Třetí bod přidejte, jen když ho potvrdí Láďa.
- U plastu (10 a 5 let) dodá body a poznámku Láďa. Dokud je nemáte, kartu se zárukou vynechte.
- Záruku 2 roky (Eco Triton, většina gumy) nezvýrazňujte. Druhou kartu pak vynechte, první se sama roztáhne přes celou šířku.
- Záruku vždy ověřte v adminu produktu nebo u Láďi.

```html
<section class="sjx-duo">
  <div class="card">
    <h3 class="sjx-h3">Skvěle se hodí na</h3>
    <ul class="sjx-list">
      <li>garáže, dílny, hobby koutky, sklepy</li>
      <li>domácí posilovny, pracovny, kanceláře</li>
      <li>autoservisy, pneuservisy, výrobní a skladové haly</li>
      <li>prodejny a další komerční prostory</li>
    </ul>
    <p><a href="ODKAZ-NA-REALIZACE">Prohlédněte si realizace</a></p>
  </div>
  <div class="card">
    <h3 class="sjx-h3">Exkluzivní záruka</h3>
    <div class="sjx-badge"><span class="sjx-badge-pill">12</span><span class="sjx-badge-text">let na odolnost</span></div>
    <ul class="guarantee-points">
      <li>Odolnost proti oděru a chemikáliím</li>
      <li>Platí pro běžné i náročné provozy</li>
    </ul>
    <p class="muted">Pozn.: záruka se nevztahuje na potisk.</p>
  </div>
</section>
```

### Video (sjx-fullvideo, sjx-video)

Návod k pokládce nebo ukázka produktu z YouTube přes celou šířku popisu, v poměru 16 : 9.

- Jen video, které ukazuje tenhle typ produktu. Video o pokládce vinylu patří ke všem vinylovým dlaždicím a setům, ke gumě ani plastu ne.
- Bez vlastního videa blok vynechte.
- Iframe z YouTube (Sdílet, Vložit) bez width a height, rozměr řídí CSS.
- Nadpis říká, co video ukazuje: Jak položit vinylovou podlahu?

```html
<section class="sjx-fullvideo">
  <h3 class="sjx-h3">Jak položit vinylovou podlahu?</h3>
  <div class="sjx-video">
    <iframe src="https://www.youtube.com/embed/ID-VIDEA" title="Jak položit vinylovou podlahu SimpleJack" loading="lazy" allowfullscreen></iframe>
  </div>
</section>
```

### Výhody s ikonami a tooltipy (sjx-benefits, sjx-benefit)

Krátký výčet, který se dá přelétnout očima. Na počítači dva sloupce, na mobilu jeden.

- 6 nebo 8 výhod, aby mřížka neměla díru. Bez tečky a na jeden řádek: nejvýš 32 znaků, s tooltipem 29 (náhled na téhle stránce je užší než web). Odvětrávání proti vlhkosti, ne Odvětrávaná podlaha proti vlhkosti.
- Jen výhody, které produkt opravdu má. Záruka 12 let jen u řad, které ji mají.
- Ikona se doplní sama podle slov: pokládka (dílek), údržba (jiskra), výroba (továrna), protiskluz (bota), teplo (topení), vlhkost nebo odvětrání (vzduch), vibrace (vlna), záruka (štít), životnost (hodiny), recyklace (šipky), antistatické (blesk), oheň (plamen), odolnost (štít). Jinak fajfka. Jinou zadáte třídou: <div class="sjx-benefit sjx-i-shield">.
- Tooltip (i) se doplní sám: u pokládky jen u vinylu (text je o zámcích vinylu, u gumy a plastu se nepřidá), u údržby když popis zmiňuje PUR lak, u odvětrávání když zmiňuje ventilační kanálky. Na počítači bublina po najetí myší, na mobilu se rozbalí pod položkou.
- Vlastní tooltip napište jako <details> (poslední položka v ukázce). Text 1 až 2 věty, jen fakta, která jsou na stránce nebo v adminu. Nejvýš 3 tooltipy na popis.

```html
<section>
  <h3 class="sjx-h3">Proč podlahy SimpleJack?</h3>
  <div class="sjx-benefits">
    <div class="sjx-benefit">Záruka 12 let na odolnost</div>
    <div class="sjx-benefit">Tlumení vibrací pro komfort</div>
    <div class="sjx-benefit">Snadná pokládka bez podlahářů</div>
    <div class="sjx-benefit">Efektivní přenos tepla</div>
    <div class="sjx-benefit">Snadná a rychlá údržba</div>
    <div class="sjx-benefit">Kvalitní česká výroba</div>
    <div class="sjx-benefit">Bezpečný protiskluzový povrch</div>
    <details class="sjx-benefit"><summary class="sjx-i-air">Odvětrávání proti vlhkosti<span class="sjx-tip">Ventilační kanálky na spodní straně nechají podklad větrat. Vlhkost se nedrží, nic nezahnívá ani nezapáchá.</span></summary></details>
  </div>
</section>
```

### Galerie a přizpůsobení (sjx-gallery)

Barvy, vzory, potisk, detail zámku nebo realizace. 4 fotky, na počítači vedle sebe, na mobilu 2 × 2.

- Nadpis a jedna věta nad fotkami, jedna věta pod nimi.
- Přesně 4 fotky stejného poměru stran, ideálně čtverec. Každá s alt textem, co je na ní.
- U gumy a plastu vlastní fotky produktu, ne vinylové.

```html
<section>
  <h3 class="sjx-h3">Maximální přizpůsobení</h3>
  <p>Dlaždice SimpleJack <strong>snadno seříznete</strong>. Barvy můžete kombinovat do vzorů, zón a pruhů, včetně loga na přání.</p>
  <div class="sjx-gallery">
    <div class="plus-gallery-item"><a href="FOTKA-1.jpg"><img src="FOTKA-1.jpg" alt="Detail zámku dlaždic"></a></div>
    <div class="plus-gallery-item"><a href="FOTKA-2.jpg"><img src="FOTKA-2.jpg" alt="Spoj dvou barev"></a></div>
    <div class="plus-gallery-item"><a href="FOTKA-3.jpg"><img src="FOTKA-3.jpg" alt="Pruh v jiné barvě"></a></div>
    <div class="plus-gallery-item"><a href="FOTKA-4.jpg"><img src="FOTKA-4.jpg" alt="Zakončení nájezdem"></a></div>
  </div>
  <p><strong>Barvy</strong> lze libovolně kombinovat a vytvořit originální vzor nebo lem. Zakázkový potisk vyrobíme na přání.</p>
</section>
```

### Technický popis (sjx-specs)

Přesná data pro toho, kdo porovnává nebo projektuje: složení, rozměry, zatížení, normy. Tabulka o dvou sloupcích před častými dotazy.

- Jen s daty z technického listu výrobce nebo od Láďi. Aspoň 6 řádků, jinak blok vynechte, na pár údajů stačí Doplňkové parametry ze Shoptetu.
- Jeden řádek je jeden údaj. Vlevo název do 4 slov, vpravo hodnota s jednotkou, norma za ní v <small>.
- Pořadí řádků: materiál a složení, rozměry, hmotnost, zatížení a odolnost, protiskluz a oheň, pokládka a podklad, certifikace. Řádek bez údaje vynechte.
- Hodnoty musí sedět s Doplňkovými parametry u stejného produktu. Když se liší, zeptejte se Láďi, která platí, a opravte i druhé místo.
- Technický list výrobce mívá vedle sebe víc řad. Berte jen sloupec, který sedí tloušťkou i rozměrem.
- Vinyl ECO: technický list Fortelock negarantuje u recyklátu hmotnost, oblast užití, rozměrovou stálost, protiskluz, pevnost v tlaku ani elektrostatické vlastnosti. Tyto řádky jen s hodnotou od Láďi.
- Co třída nebo norma znamená, vysvětlete v častých dotazech (Co znamená Bfl-s1?). Cena, dostupnost a záruka do tabulky nepatří.

```html
<section>
  <h3 class="sjx-h3">Technické parametry</h3>
  <table class="sjx-specs">
    <tbody>
      <tr><th>Materiál</th><td>Homogenní PVC</td></tr>
      <tr><th>Rozměr dlaždice</th><td>51 × 51 cm</td></tr>
      <tr><th>Čistá pochozí plocha</th><td>49,65 × 49,65 cm</td></tr>
      <tr><th>Tloušťka</th><td>7 mm</td></tr>
      <tr><th>Hmotnost</th><td>2,3 kg / ks <small>± 10 %</small></td></tr>
      <tr><th>Počet na 1 m²</th><td>4 ks</td></tr>
      <tr><th>Pevnost v tlaku</th><td>520 kg/cm² <small>EN ISO 604-1</small></td></tr>
      <tr><th>Chemická odolnost</th><td>Dobrá <small>EN ISO 26987</small></td></tr>
      <tr><th>Tepelná vodivost</th><td>0,155 W/(m·K) <small>EN 12664</small></td></tr>
      <tr><th>Protiskluznost</th><td>R10 <small>DIN 51130</small></td></tr>
      <tr><th>Reakce na oheň</th><td>Bfl-s1 <small>EN 13501-1</small></td></tr>
      <tr><th>Pokládka</th><td>Volná na rovný tvrdý podklad, při vyšší zátěži fixace nebo lepení</td></tr>
    </tbody>
  </table>
</section>
```

### Časté dotazy (sjx-faq, sjx-faq-item, sjx-morefaq)

Otázky, které zákazníci k produktu opravdu kladou. Zavřené, otevírají se kliknutím.

- 4 až 6 otázek k tomuto produktu. Otázka tak, jak by ji napsal zákazník, odpověď 1 až 3 věty s číslem.
- U vinylu je pod popisem i záložka Časté dotazy (25 obecných otázek). V popisu nechte jen dotazy k tomuto produktu, obecné neopakujte.
- U gumy a plastu záložka není, dotazy v popisu jsou jediné.
- Na konec odkaz na stránku Nejčastější dotazy.

```html
<h3 class="sjx-h3">Nejčastější dotazy k podlaze</h3>
<section class="sjx-faq">
  <div class="sjx-faq-item">
    <button class="sjx-faq-q" aria-expanded="false"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2"/></svg>Jak dlaždice pokládat? Musím lepit?</button>
    <div class="sjx-faq-a"><p>Lepení není potřeba. Zámky Fortelock do sebe přesně zapadnou, stačí rovný podklad. Pokládku zvládnete postupně bez odstávky prostoru.</p></div>
  </div>
  <div class="sjx-faq-item">
    <button class="sjx-faq-q" aria-expanded="false"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2"/></svg>Kolik dlaždic potřebuji na 1 m²?</button>
    <div class="sjx-faq-a"><p>Na 1 m² vychází 4 ks (rozměr 51 × 51 cm).</p></div>
  </div>
  <div class="sjx-faq-item">
    <button class="sjx-faq-q" aria-expanded="false"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2"/></svg>Zvládnu to sám, nebo zajistíte montáž?</button>
    <div class="sjx-faq-a"><p>Většina zákazníků to zvládne svépomocí. Pokud chcete, nabízíme i profesionální realizaci na klíč.</p></div>
  </div>
  <div class="sjx-morefaq">Další často kladené otázky <a href="/caste-dotazy-podlaha-simplejack-faq/">najdete zde</a>.</div>
</section>
```

### Banner Dispoziční plánek (sjx-banner)

Výzva na konci popisu: dispoziční plánek a kalkulace zdarma.

- U všech podlah stejný banner a odkaz. U doplňků ne.
- Obrázek s alt textem, který říká, co banner nabízí.

```html
<section class="sjx-banner">
  <a href="ODKAZ-NA-KALKULACI"><img src="BANNER.jpg" alt="Dispoziční plánek a kalkulace zdarma"></a>
</section>
```

### Doplněk (nájezd, roh, lišta), návrh

```html
<div class="sjx">
<section class="sjx-hero">
  <h2 class="sjx-h2">Nájezd k dlaždicím Triton Positron</h2>
  <p><strong>Plynulý přechod z podlahy na okolní plochu.</strong> Nájezd se připojí k okraji dlaždic ve stejné barvě jako podlaha.</p>
</section>
<section class="sjx-strip">
  <div>Rozměr 14,5 × 51 cm<small>na jednu stranu dlaždice</small></div>
  <div>13 barev<small>stejné jako dlaždice Triton</small></div>
  <div>Pro Triton Positron<small>k vjezdu, dveřím a volným okrajům</small></div>
</section>
<section class="sjx-duo">
  <div class="card">
    <h3 class="sjx-h3">Pasuje k podlahám</h3>
    <ul class="sjx-list">
      <li>Triton Positron</li>
    </ul>
  </div>
</section>
</div>
```

## Ikony (třída sjx-i-*)

Doplňují se samy podle textu. Jinou ikonu zadej třídou na položce lišty, na `<li>` v kartě nebo na `.sjx-benefit`. Nikdy nevkládej `<svg>`, obrázek ani emoji.

- `sjx-i-puzzle`: pokládka, zámek
- `sjx-i-tiles`: dlaždice, plocha, rozměr
- `sjx-i-factory`: výroba
- `sjx-i-warranty`: záruka
- `sjx-i-weight`: zátěž, nosnost
- `sjx-i-layers`: tloušťka
- `sjx-i-recycle`: recyklace, ECO
- `sjx-i-sparkle`: údržba, čištění
- `sjx-i-slip`: protiskluz
- `sjx-i-heating`: přenos tepla, topení
- `sjx-i-air`: odvětrání, vlhkost
- `sjx-i-damping`: tlumení vibrací
- `sjx-i-clock`: životnost, rychlost
- `sjx-i-bolt`: antistatické
- `sjx-i-shield`: odolnost, ochrana
- `sjx-i-flame`: oheň, teplo pneumatik
- `sjx-i-car`: garáž
- `sjx-i-wrench`: dílna, servis
- `sjx-i-dumbbell`: posilovna
- `sjx-i-warehouse`: sklad, hala, výroba
- `sjx-i-users`: prodejna, komerční prostor
- `sjx-i-home`: kancelář, domácnost, sklep
- `sjx-i-check`: obecná výhoda

## Kontrola před odevzdáním

- Nadpis h2 patří tomuto produktu: typ, SimpleJack, řada a dezén nebo model, bez rozměru.
- Lišta má přesně 3 položky, výhod je 6 nebo 8.
- Záruka odpovídá adminu, 2 roky se nezvýrazňují.
- Karta se zárukou má odznak, 2 až 3 body a poznámku, jinak tam není.
- Video ukazuje tenhle typ produktu, jinak blok chybí.
- Technický popis má aspoň 6 řádků, hodnoty sedí s parametry produktu a normy jsou v <small>, jinak blok chybí.
- Žádné style="", vlastní třídy, emoji ani dlouhé pomlčky.
- Každé číslo pochází ze zadaných faktů.
