# Generuje stránku Stavebnice popisů (popisy/index.html), pravidla pro AI (popisy/pravidla.md)
# a kopii pro náhled v artifactu (popisy/_artifact, necommitovat). Spuštění: python3 popisy/build_popisy.py
import html, os, shutil, urllib.parse

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(REPO, 'popisy', '_artifact')  # náhled pro Claude artifact, do repozitáře nepatří
SHOTS = os.path.join(REPO, 'popisy', 'ukazka')
DATUM = '22. 12. 2026'
VERZE = '0.3'
RAW = 'https://raw.githubusercontent.com/Schreibeek/simplejack/main/popisy/pravidla.md'
PAGE = 'https://schreibeek.github.io/simplejack/popisy/'
TRITON = 'https://www.simplejack.cz/vinylova-prumyslova-dlazdice-simplejack-triton-positron/?sjtest=1'

def esc(s): return html.escape(s, quote=False)

def ph(label, w=800, h=600):
    svg = (f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {w} {h}'><rect width='100%' height='100%' fill='#dfe5e8'/>"
           f"<text x='50%' y='50%' fill='#5d6b70' font-family='Georgia,serif' font-size='{int(h/9)}' text-anchor='middle' dominant-baseline='middle'>{label}</text></svg>")
    return 'data:image/svg+xml,' + urllib.parse.quote(svg)

# ---------- bloky: kód pro autory (code) a náhled (preview = code s náhradními obrázky) ----------
FAQ_ARROW = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2"/></svg>'

BLOCKS = [
 dict(id='uvod', name='Úvod', cls='sjx-hero',
  what='Každý popis. Název produktu a hlavní sdělení: komu a kam se produkt hodí a proč.',
  rules=['Nadpis h2.sjx-h2: typ produktu, SimpleJack, řada a dezén nebo model. Bez rozměru a bez kódu varianty: Vinylové dlaždice SimpleJack Lara Premium, Gumová podlaha SimpleJack PuzzleGym PG20. Nekopírujte ho z jiného produktu (set Style TP12 má dnes nadpis Tritonu).',
         'První věta tučně v &lt;strong&gt;: pro koho a kam. Pak 1 až 2 věty, co produkt umí.',
         'Druhý odstavec: materiál a čísla (tloušťka, povrch, varianta s lakem). Čísla tučně.',
         'Nejvýš 2 odstavce. Delší vysvětlení patří do tooltipu nebo do dotazů.'],
  code='''<section class="sjx-hero">
  <h2 class="sjx-h2">Vinylové dlaždice SimpleJack Triton Positron</h2>
  <p><strong>Odolná, čistá a rychlá podlaha do garáže, dílny i komerčního provozu.</strong> Triton zvládá vysoké zatížení, tlumí vibrace a položíte ho bez lepení. Pokud chcete okamžitě získat funkční a bezpečný prostor, jste na správném místě.</p>
  <p>Materiál o <strong>tloušťce 7 mm</strong> odolává chemikáliím i oděru a dobře vede teplo. Pro náročné provozy je k dispozici varianta s <strong>matným PUR lakem</strong> pro snazší údržbu.</p>
</section>'''),
 dict(id='lista', name='Úvodní lišta: 3 fakta', cls='sjx-strip',
  what='Tři nejsilnější fakta hned pod úvodem. Na počítači 3 dlaždice vedle sebe s ikonou nahoře, na mobilu pod sebou s ikonou vlevo.',
  rules=['Vždy přesně 3 položky.',
         'Tvrzení do 5 slov, pod ním v &lt;small&gt; vysvětlení do 8 slov.',
         'Ikona se doplní sama podle slov v hlavním textu položky: pokládka nebo puzzle (dílek), dlaždice nebo rozměr (mřížka), výroba (továrna), záruka (štít), zatížení nebo nosnost (závaží), tloušťka (vrstvy), recyklace nebo eco (šipky). Malý text v &lt;small&gt; rozhoduje, jen když hlavní text nic nenajde. Jinak fajfka.',
         'Jinou ikonu zadáte třídou na položce, třeba &lt;div class="sjx-i-weight"&gt;. Seznam ikon je níž.'],
  code='''<section class="sjx-strip">
  <div>Pokládku zvládnete sami<small>puzzle systém zvládnete bez pomoci</small></div>
  <div>1 m² = 4 dlaždice<small>rozměr 51 × 51 cm</small></div>
  <div>Kvalitní česká výroba<small>rozdíl zpracování poznáte na dotek</small></div>
</section>'''),
 dict(id='karty', name='Karty: kde se hodí a záruka', cls='sjx-duo, card, sjx-badge',
  what='Vlevo, kam produkt patří. Vpravo jeden výrazný argument s číslem, nejčastěji záruka.',
  rules=['Karta Skvěle se hodí na: 3 až 5 řádků, každý začíná hlavním typem prostoru. Ikona se doplní podle prvního slova, které pozná: garáž (auto), dílna, servis, hobby (klíč), posilovna (činka), sklad, hala, výroba (hala), prodejna, komerční (lidé), kancelář, pracovna, sklep (dům).',
         'Druhá karta jen tam, kde je fakt s číslem: záruka 12 let (Triton, Lara, Miranda, Lara a Miranda ECO), 10 let (Cosmo, Monos), 5 let (Dagoba). Číslo jde do sjx-badge-pill, text do sjx-badge-text.',
         'Karta se zárukou je vždy celá: nadpis, odznak s číslem, 2 až 3 body a poznámka. Samotný odznak nestačí, karta pak vedle první působí prázdně.',
         'U záruky 12 let zkopírujte kartu z ukázky. Texty jsou ze schválených popisů Tritonu a Lary. Třetí bod přidejte, jen když ho potvrdí Láďa.',
         'U plastu (10 a 5 let) dodá body a poznámku Láďa. Dokud je nemáte, kartu se zárukou vynechte.',
         'Záruku 2 roky (Eco Triton, většina gumy) nezvýrazňujte. Druhou kartu pak vynechte, první se sama roztáhne přes celou šířku.',
         'Záruku vždy ověřte v adminu produktu nebo u Láďi.'],
  code='''<section class="sjx-duo">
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
</section>'''),
 dict(id='video', name='Video', cls='sjx-fullvideo, sjx-video',
  what='Návod k pokládce nebo ukázka produktu z YouTube přes celou šířku popisu, v poměru 16 : 9.',
  rules=['Jen video, které ukazuje tenhle typ produktu. Video o pokládce vinylu patří ke všem vinylovým dlaždicím a setům, ke gumě ani plastu ne.',
         'Bez vlastního videa blok vynechte.',
         'Iframe z YouTube (Sdílet, Vložit) bez width a height, rozměr řídí CSS.',
         'Nadpis říká, co video ukazuje: Jak položit vinylovou podlahu?'],
  code='''<section class="sjx-fullvideo">
  <h3 class="sjx-h3">Jak položit vinylovou podlahu?</h3>
  <div class="sjx-video">
    <iframe src="https://www.youtube.com/embed/ID-VIDEA" title="Jak položit vinylovou podlahu SimpleJack" loading="lazy" allowfullscreen></iframe>
  </div>
</section>'''),
 dict(id='vyhody', name='Výhody s ikonami a tooltipy', cls='sjx-benefits, sjx-benefit',
  what='Krátký výčet, který se dá přelétnout očima. Na počítači dva sloupce, na mobilu jeden.',
  rules=['6 nebo 8 výhod, aby mřížka neměla díru. 3 až 6 slov, bez tečky.',
         'Jen výhody, které produkt opravdu má. Záruka 12 let jen u řad, které ji mají.',
         'Ikona se doplní sama podle slov: pokládka (dílek), údržba (jiskra), výroba (továrna), protiskluz (bota), teplo (topení), vlhkost nebo odvětrání (vzduch), vibrace (vlna), záruka (štít), životnost (hodiny), recyklace (šipky), antistatické (blesk), oheň (plamen), odolnost (štít). Jinak fajfka. Jinou zadáte třídou: &lt;div class="sjx-benefit sjx-i-shield"&gt;.',
         'Tooltip (i) se doplní sám: u pokládky jen u vinylu (text je o zámcích vinylu, u gumy a plastu se nepřidá), u údržby když popis zmiňuje PUR lak, u odvětrávání když zmiňuje ventilační kanálky. Na počítači bublina po najetí myší, na mobilu se rozbalí pod položkou.',
         'Vlastní tooltip napište jako &lt;details&gt; (poslední položka v ukázce). Text 1 až 2 věty, jen fakta, která jsou na stránce nebo v adminu. Nejvýš 3 tooltipy na popis.'],
  code='''<section>
  <h3 class="sjx-h3">Proč podlahy SimpleJack?</h3>
  <div class="sjx-benefits">
    <div class="sjx-benefit">Záruka 12 let na odolnost</div>
    <div class="sjx-benefit">Tlumení vibrací pro komfort</div>
    <div class="sjx-benefit">Snadná pokládka bez podlahářů</div>
    <div class="sjx-benefit">Efektivní přenos tepla</div>
    <div class="sjx-benefit">Snadná a rychlá údržba</div>
    <div class="sjx-benefit">Kvalitní česká výroba</div>
    <div class="sjx-benefit">Bezpečný protiskluzový povrch</div>
    <details class="sjx-benefit"><summary class="sjx-i-air">Odvětrávaná podlaha proti vlhkosti<span class="sjx-tip">Ventilační kanálky na spodní straně nechají podklad větrat. Vlhkost se nedrží, nic nezahnívá ani nezapáchá.</span></summary></details>
  </div>
</section>'''),
 dict(id='galerie', name='Galerie a přizpůsobení', cls='sjx-gallery',
  what='Barvy, vzory, potisk, detail zámku nebo realizace. 4 fotky, na počítači vedle sebe, na mobilu 2 × 2.',
  rules=['Nadpis a jedna věta nad fotkami, jedna věta pod nimi.',
         'Přesně 4 fotky stejného poměru stran, ideálně čtverec. Každá s alt textem, co je na ní.',
         'U gumy a plastu vlastní fotky produktu, ne vinylové.'],
  code='''<section>
  <h3 class="sjx-h3">Maximální přizpůsobení</h3>
  <p>Dlaždice SimpleJack <strong>snadno seříznete</strong>. Barvy můžete kombinovat do vzorů, zón a pruhů, včetně loga na přání.</p>
  <div class="sjx-gallery">
    <div class="plus-gallery-item"><a href="FOTKA-1.jpg"><img src="FOTKA-1.jpg" alt="Detail zámku dlaždic"></a></div>
    <div class="plus-gallery-item"><a href="FOTKA-2.jpg"><img src="FOTKA-2.jpg" alt="Spoj dvou barev"></a></div>
    <div class="plus-gallery-item"><a href="FOTKA-3.jpg"><img src="FOTKA-3.jpg" alt="Pruh v jiné barvě"></a></div>
    <div class="plus-gallery-item"><a href="FOTKA-4.jpg"><img src="FOTKA-4.jpg" alt="Zakončení nájezdem"></a></div>
  </div>
  <p><strong>Barvy</strong> lze libovolně kombinovat a vytvořit originální vzor nebo lem. Zakázkový potisk vyrobíme na přání.</p>
</section>'''),
 dict(id='technicky', name='Technický popis', cls='sjx-specs',
  what='Přesná data pro toho, kdo porovnává nebo projektuje: složení, rozměry, zatížení, normy. Tabulka o dvou sloupcích před častými dotazy.',
  rules=['Jen s daty z technického listu výrobce nebo od Láďi. Aspoň 6 řádků, jinak blok vynechte, na pár údajů stačí Doplňkové parametry ze Shoptetu.',
         'Jeden řádek je jeden údaj. Vlevo název do 4 slov, vpravo hodnota s jednotkou, norma za ní v &lt;small&gt;.',
         'Pořadí řádků: materiál a složení, rozměry, hmotnost, zatížení a odolnost, protiskluz a oheň, pokládka a podklad, certifikace. Řádek bez údaje vynechte.',
         'Hodnoty musí sedět s Doplňkovými parametry u stejného produktu. Když se liší, zeptejte se Láďi, která platí, a opravte i druhé místo.',
         'Technický list výrobce mívá vedle sebe víc řad. Berte jen sloupec, který sedí tloušťkou i rozměrem.',
         'Vinyl ECO: technický list Fortelock negarantuje u recyklátu hmotnost, oblast užití, rozměrovou stálost, protiskluz, pevnost v tlaku ani elektrostatické vlastnosti. Tyto řádky jen s hodnotou od Láďi.',
         'Co třída nebo norma znamená, vysvětlete v častých dotazech (Co znamená Bfl-s1?). Cena, dostupnost a záruka do tabulky nepatří.'],
  code='''<section>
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
</section>'''),
 dict(id='dotazy', name='Časté dotazy', cls='sjx-faq, sjx-faq-item, sjx-morefaq',
  what='Otázky, které zákazníci k produktu opravdu kladou. Zavřené, otevírají se kliknutím.',
  rules=['4 až 6 otázek k tomuto produktu. Otázka tak, jak by ji napsal zákazník, odpověď 1 až 3 věty s číslem.',
         'U vinylu je pod popisem i záložka Časté dotazy (25 obecných otázek). V popisu nechte jen dotazy k tomuto produktu, obecné neopakujte.',
         'U gumy a plastu záložka není, dotazy v popisu jsou jediné.',
         'Na konec odkaz na stránku Nejčastější dotazy.'],
  code='''<h3 class="sjx-h3">Nejčastější dotazy k podlaze</h3>
<section class="sjx-faq">
  <div class="sjx-faq-item">
    <button class="sjx-faq-q" aria-expanded="false">''' + FAQ_ARROW + '''Jak dlaždice pokládat? Musím lepit?</button>
    <div class="sjx-faq-a"><p>Lepení není potřeba. Zámky Fortelock do sebe přesně zapadnou, stačí rovný podklad. Pokládku zvládnete postupně bez odstávky prostoru.</p></div>
  </div>
  <div class="sjx-faq-item">
    <button class="sjx-faq-q" aria-expanded="false">''' + FAQ_ARROW + '''Kolik dlaždic potřebuji na 1 m²?</button>
    <div class="sjx-faq-a"><p>Na 1 m² vychází 4 ks (rozměr 51 × 51 cm).</p></div>
  </div>
  <div class="sjx-faq-item">
    <button class="sjx-faq-q" aria-expanded="false">''' + FAQ_ARROW + '''Zvládnu to sám, nebo zajistíte montáž?</button>
    <div class="sjx-faq-a"><p>Většina zákazníků to zvládne svépomocí. Pokud chcete, nabízíme i profesionální realizaci na klíč.</p></div>
  </div>
  <div class="sjx-morefaq">Další často kladené otázky <a href="/caste-dotazy-podlaha-simplejack-faq/">najdete zde</a>.</div>
</section>'''),
 dict(id='banner', name='Banner Dispoziční plánek', cls='sjx-banner',
  what='Výzva na konci popisu: dispoziční plánek a kalkulace zdarma.',
  rules=['U všech podlah stejný banner a odkaz. U doplňků ne.',
         'Obrázek s alt textem, který říká, co banner nabízí.'],
  code='''<section class="sjx-banner">
  <a href="ODKAZ-NA-KALKULACI"><img src="BANNER.jpg" alt="Dispoziční plánek a kalkulace zdarma"></a>
</section>'''),
]

def preview(code):
    p = code
    for i in range(1, 5):
        p = p.replace(f'href="FOTKA-{i}.jpg"', 'href="#"').replace(f'src="FOTKA-{i}.jpg"', f'src="{ph("fotka " + str(i), 600, 600)}"')
    p = p.replace('src="BANNER.jpg"', f'src="{ph("banner Dispoziční plánek a kalkulace zdarma", 1200, 600)}"')
    p = p.replace('href="ODKAZ-NA-KALKULACI"', 'href="#"').replace('href="ODKAZ-NA-REALIZACE"', 'href="#"').replace('href="/caste-dotazy-podlaha-simplejack-faq/"', 'href="#"')
    if '<iframe' in p:
        s = p.index('<iframe'); e = p.index('</iframe>') + 9
        p = p[:s] + '<div class="ds-video">Video z YouTube, 16 : 9</div>' + p[e:]
    return p

# ---------- typy produktů ----------
TYPES = ['Vinyl', 'Vinyl ECO', 'Sety Style', 'Guma', 'Plast', 'Doplňky']
STATUS = ['schváleno', 'schváleno', 'schváleno', 'návrh', 'návrh', 'návrh']
MATRIX = [
 ('Úvod', ['ano', 'ano', 'ano', 'ano', 'ano', 'ano, krátký']),
 ('Úvodní lišta: 3 fakta', ['ano', 'ano', 'ano', 'ano', 'ano', 'ano: rozměr, barvy, k čemu pasuje']),
 ('Skvěle se hodí na', ['ano', 'ano', 'ano', 'ano', 'ano', 'místo toho Pasuje k podlahám']),
 ('Karta se zárukou', ['12 let: Triton, Lara, Miranda', 'Lara a Miranda ECO 12 let ano, Eco Triton (2 roky) ne', 'podle dlaždice v setu', 'ne (většinou 2 roky)', 'Dagoba 5 let, Cosmo a Monos 10 let', 'ne']),
 ('Video', ['pokládka vinylu', 'pokládka vinylu', 'pokládka vinylu', 'jen vlastní video', 'jen vlastní video', 'ne']),
 ('Výhody 6 nebo 8', ['ano', 'jen platné pro ECO', 'ano', 'jen ověřené u Láďi', 'jen ověřené u Láďi', 'ne']),
 ('Tooltipy', ['automaticky', 'automaticky', 'automaticky', 'vlastní, jen s fakty', 'vlastní, jen s fakty', 'ne']),
 ('Galerie', ['barvy, vzory, potisk', 'barvy, vzory', 'barvy setu', 'vlastní fotky', 'vlastní fotky', 'ne']),
 ('Technický popis', ['ano, podle technického listu', 'jen hodnoty platné pro ECO', 'podle dlaždice v setu', 'ano, podle technického listu', 'ano, podle technického listu', 'ne']),
 ('Časté dotazy', ['4 až 6 k produktu', '4 až 6 k produktu', '3 až 4', '4 až 6, jediné na stránce', '4 až 6, jediné na stránce', '0 až 3']),
 ('Banner plánek', ['ano', 'ano', 'ano', 'ano', 'ano', 'ne']),
]
TYPE_NOTES = [
 ('Vinyl', 'schváleno', 'Triton, Lara, Miranda, Flexor, Solum, Caladan, Stelar, Tex.', 'Vzor: Triton Positron. Celá kostra. Záruku 12 let jen u Tritonu, Lary a Mirandy, ostatní podle adminu (Solum Skin má 2 roky).'),
 ('Vinyl ECO', 'schváleno', 'Eco Triton, Eco Stelar, Trantor, Lara a Miranda ECO.', 'Vzor: (Test) Eco Lara. Pozor na záruku: Eco Triton má 2 roky, takže bez karty se zárukou a bez výhody Záruka 12 let.'),
 ('Sety Style', 'schváleno', 'TP01 až TP26, ETP01 až ETP09.', 'Jako vinyl. Popis musí být celý v &lt;div class="sjx"&gt; (35 setům dnes chybí, facelift ho doplní sám). Nadpis zkontrolovat, TP12 má nadpis Tritonu.'),
 ('Guma', 'návrh', 'PuzzleGym, PuzzleAlto, Vulcan a další.', 'Stejná kostra, jiný obsah: bez vinylového videa, bez karty se zárukou, výhody a tooltipy jen ověřené. Dotazy psané pro gumu (záložka Časté dotazy u gumy není).'),
 ('Plast', 'návrh', 'Dagoba, Cosmo, Monos, Fobos.', 'Stejná kostra jako guma, ale karta se zárukou ano (Dagoba 5 let, Cosmo a Monos 10 let).'),
 ('Doplňky', 'návrh', 'Nájezdy, rohy, soklové lišty.', 'Krátce: úvod, lišta se 3 fakty (rozměr, barvy, k jaké podlaze pasuje) a karta Pasuje k podlahám. Bez videa, výhod a banneru.'),
]

ICONS = [('puzzle', 'pokládka, zámek'), ('tiles', 'dlaždice, plocha, rozměr'), ('factory', 'výroba'), ('warranty', 'záruka'),
 ('weight', 'zátěž, nosnost'), ('layers', 'tloušťka'), ('recycle', 'recyklace, ECO'), ('sparkle', 'údržba, čištění'),
 ('slip', 'protiskluz'), ('heating', 'přenos tepla, topení'), ('air', 'odvětrání, vlhkost'), ('damping', 'tlumení vibrací'),
 ('clock', 'životnost, rychlost'), ('bolt', 'antistatické'), ('shield', 'odolnost, ochrana'), ('flame', 'oheň, teplo pneumatik'),
 ('car', 'garáž'), ('wrench', 'dílna, servis'), ('dumbbell', 'posilovna'), ('warehouse', 'sklad, hala, výroba'),
 ('users', 'prodejna, komerční prostor'), ('home', 'kancelář, domácnost, sklep'), ('check', 'obecná výhoda')]

TONE = ['Česky, vykat a mluvit přímo k zákazníkovi: Vyberte si barvu, Objednejte si vzorek.',
 'Začít situací zákazníka, pak řešení. Konkrétně a s čísly místo přívlastků: 1 m² = 4 dlaždice, tloušťka 7 mm.',
 'Nadpisy větou (velké jen první písmeno), bez tečky na konci.',
 'Čísla: mezera po tisících a před jednotkou (1 316 Kč, 100 ks), desetinná čárka, plocha jako m². Rozsahy spojovníkem s mezerami (100 - 449 ks), žádné dlouhé pomlčky.',
 'Žádné emoji, vykřičník jen výjimečně.',
 'Fakta jen z adminu produktu (parametry, záruka) a od Láďi. Co nevíme, nepíšeme.',
 'HTML jen s třídami z téhle stránky. Žádné style="", &lt;style&gt;, &lt;script&gt; ani vlastní třídy. Vzhled je v simplejack.css.']

STEPS = [('Najděte typ produktu', 'V tabulce níž je, které bloky k němu patří a co v nich hlídat.'),
 ('Zkopírujte kostru', 'Celý popis jedním tlačítkem, pak blok po bloku přepište texty. Bloky, ke kterým nejsou fakta, smažte.'),
 ('Ověřte fakta', 'Parametry a záruka z adminu produktu, co tam není, u Láďi. Nic nedomýšlet.'),
 ('Vložte do Shoptetu', 'V editoru popisu přepněte na zdrojový kód (HTML) a vložte. Pak zkontrolujte produkt na počítači i na mobilu.')]

def full_skeleton():
    return '<div class="sjx">\n' + '\n'.join(b['code'] for b in BLOCKS) + '\n</div>'

ACC_SKELETON = '''<div class="sjx">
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
</div>'''

def build_page(css_prefix, shot_prefix):
    nav = [('postup', 'Postup'), ('ukazka', 'Ukázka'), ('typy', 'Podle typu produktu'), ('kostra', 'Kostra'), ('bloky', 'Bloky'),
           ('ikony', 'Ikony'), ('ton', 'Tón a pravidla'), ('ai', 'Pro AI'), ('dal', 'Co chybí')]
    o = []
    o.append(f'''<!DOCTYPE html>
<html lang="cs" class="sj-test">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Stavebnice popisů SimpleJack</title>
<meta name="claude:search" content="Příručka pro psaní popisů produktů e-shopu SimpleJack: které bloky použít podle typu produktu, živé ukázky bloků, HTML ke zkopírování, ikony a pravidla tónu. Funguje jako design systém obsahu a podklad pro AI. Vypadá jako firemní styleguide v petrolejové a oranžové.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif:wght@400;600;700;900&display=swap">
<link rel="stylesheet" href="{css_prefix}css/simplejack.css">
<link rel="stylesheet" href="{css_prefix}test/sj-test.css">
<style>
/* VOICE: věcná řemeslná příručka, jako list ze vzorníku podlah
   IDEA: vzorník: každý blok leží na bílém podkladu jako vzorek, vedle štítek s pravidly
   PICTURE: skutečná stránka Tritonu v novém vzhledu, počítač a mobil
   COLOUR and TYPE: petrolejová #0b5668, oranžová #f08a3c jen pro akci, šedá #f6f8f9; Noto Serif jako web
   LAYOUT: úzký text, ukázky přes celou šířku, hranaté plochy bez stínů */
:root{{color-scheme:light;--p:#0b5668;--o:#f08a3c;--oi:#b64702;--g:#f6f8f9;--l:#e6eaed;--ink:#222;--mut:#5f6b70}}
*{{box-sizing:border-box;min-width:0}}
html{{scroll-padding-top:64px;background:#fff}}
body{{margin:0;background:#fff;color:var(--ink);font:16px/1.6 "Noto Serif",Georgia,serif;overflow-x:clip}}
a{{color:var(--oi)}}
.ds-wrap{{max-width:1180px;margin:0 auto;padding:0 max(4vw,16px)}}
.ds-top{{background:var(--p);color:#fff;padding:clamp(32px,5vw,64px) 0 clamp(28px,4vw,48px)}}
.ds-top h1{{margin:0 0 12px;font-size:clamp(30px,4.4vw,48px);line-height:1.08;font-weight:700;text-wrap:balance}}
.ds-top p{{margin:0;max-width:720px;font-size:18px;color:#dbe9ec}}
.ds-meta{{margin-top:18px!important;font-size:14px!important;color:#b9d3d9!important}}
.ds-nav{{position:sticky;top:0;z-index:20;background:#fff;border-bottom:1px solid var(--l)}}
.ds-nav .ds-wrap{{display:flex;gap:4px 22px;overflow-x:auto;white-space:nowrap;padding-top:12px;padding-bottom:12px}}
.ds-nav a{{flex:none;color:var(--p);text-decoration:none;font-weight:600;font-size:15px}}
.ds-nav a:hover{{color:var(--oi)}}
@media(max-width:900px){{.ds-nav{{position:static}}}}
.ds-sec{{padding:clamp(36px,5vw,64px) 0;border-bottom:1px solid var(--l)}}
.ds-sec>.ds-wrap>h2{{margin:0 0 8px;font-size:clamp(26px,3vw,34px);line-height:1.15;color:var(--p)}}
.ds-lead{{margin:0 0 28px;max-width:760px;color:var(--mut);font-size:17px}}
.ds-steps{{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:0;padding:0;list-style:none;counter-reset:s}}
.ds-steps li{{background:var(--g);padding:18px;counter-increment:s}}
.ds-steps li::before{{content:counter(s);display:block;font-size:30px;font-weight:900;color:var(--o);line-height:1;margin-bottom:10px}}
.ds-steps b{{display:block;color:var(--p);margin-bottom:4px}}
@media(max-width:900px){{.ds-steps{{grid-template-columns:repeat(2,minmax(0,1fr))}}}}
@media(max-width:520px){{.ds-steps{{grid-template-columns:1fr}}}}
.ds-shots{{display:grid;grid-template-columns:minmax(0,2.2fr) minmax(0,1fr);gap:20px;align-items:start}}
.ds-shots figure{{margin:0}}
.ds-shots img{{display:block;width:100%;height:auto;border:1px solid var(--l)}}
.ds-shots figcaption{{font-size:14px;color:var(--mut);margin-top:8px}}
.ds-frame{{max-height:900px;overflow:auto;border:1px solid var(--l)}}
.ds-frame img{{border:0}}
@media(max-width:760px){{.ds-shots{{grid-template-columns:1fr}}}}
.ds-note{{background:var(--g);border-left:4px solid var(--o);padding:14px 18px;margin:20px 0 0;max-width:860px}}
.ds-table{{width:100%;border-collapse:collapse;font-size:15px}}
.ds-table th,.ds-table td{{text-align:left;vertical-align:top;padding:10px 12px;border-bottom:1px solid var(--l)}}
.ds-table thead th{{color:var(--p);border-bottom:2px solid var(--p);white-space:nowrap}}
.ds-table tbody th{{color:var(--p);font-weight:700;white-space:nowrap}}
.ds-table td.no{{color:#9aa4a8}}
.ds-st{{display:inline-block;margin-top:4px;padding:1px 7px;font-size:12px;font-weight:600;background:#e3f0e6;color:#2f6b19}}
.ds-st.n{{background:#fdeee2;color:var(--oi)}}
.ds-types{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:28px}}
.ds-types div{{background:var(--g);padding:16px 18px}}
.ds-types h3{{margin:0;font-size:19px;color:var(--p)}}
.ds-types p{{margin:6px 0 0;font-size:15px}}
.ds-types .w{{color:var(--mut)}}
@media(max-width:900px){{.ds-types{{grid-template-columns:repeat(2,minmax(0,1fr))}}}}
@media(max-width:560px){{.ds-types{{grid-template-columns:1fr}}}}
.ds-block{{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.6fr);gap:28px;padding:36px 0;border-top:1px solid var(--l)}}
.ds-block:first-of-type{{border-top:0}}
.ds-block h3{{margin:0 0 4px;font-size:22px;color:var(--p)}}
.ds-cls{{font-size:13px;color:var(--mut);margin:0 0 10px}}
.ds-block ul.r{{margin:12px 0 0;padding-left:18px;font-size:15px}}
.ds-block ul.r li{{margin:0 0 6px}}
.ds-prev{{border:1px solid var(--l);padding:22px;background:#fff}}
.ds-prev .sjx{{max-width:none}}
.ds-prev .sjx>section:first-child,.ds-prev .sjx>h3:first-child,.ds-prev .sjx>section:first-child>h3:first-child{{margin-top:0}}
.ds-prev .sjx>section:last-child{{margin-bottom:0}}
.ds-prev .sjx>section:last-child>:last-child{{margin-bottom:0}}
.ds-prev button{{font-family:inherit;font-size:inherit;color:inherit}}
.ds-video{{aspect-ratio:16/9;background:#1f2a2e;color:#cfd8db;display:flex;align-items:center;justify-content:center;font-size:15px}}
.ds-prev .sjx-video{{padding:0;height:auto}}
@media(max-width:900px){{.ds-block{{grid-template-columns:1fr;gap:16px}}}}
.ds-code{{margin-top:12px}}
.ds-code summary{{cursor:pointer;color:var(--p);font-weight:600;font-size:15px;padding:6px 0}}
.ds-pre{{position:relative;margin:8px 0 0}}
pre{{margin:0;overflow:auto;max-height:560px;background:#10272d;color:#e4eef0;padding:16px 18px;font:13px/1.55 ui-monospace,Menlo,Consolas,monospace;white-space:pre}}
.ds-copy{{position:absolute;top:8px;right:8px;min-height:36px;padding:0 14px;border:0;background:var(--o);color:#1a1a1a;font:600 14px "Noto Serif",serif;cursor:pointer}}
.ds-copy:hover{{background:#f5a061}}
.ds-copy:focus-visible,.ds-nav a:focus-visible{{outline:3px solid var(--p);outline-offset:2px}}
.ds-big{{display:inline-flex;align-items:center;min-height:44px;padding:0 20px;background:var(--o);color:#1a1a1a;border:0;font:700 16px "Noto Serif",serif;cursor:pointer;text-decoration:none}}
.ds-icons{{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px}}
.ds-icons div{{display:grid;grid-template-columns:28px minmax(0,1fr);gap:4px 12px;align-items:center;background:var(--g);padding:12px 14px}}
.ds-icons i{{grid-row:span 2;display:block;width:26px;height:26px}}
.ds-icons i::before{{width:26px!important;height:26px!important}}
.ds-icons code{{font-size:13px;color:var(--p);font-weight:600}}
.ds-icons span{{font-size:14px;color:var(--mut)}}
.ds-list{{max-width:860px;padding-left:20px}}
.ds-list li{{margin:0 0 8px}}
.ds-two{{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:28px}}
@media(max-width:900px){{.ds-two{{grid-template-columns:1fr}}}}
.ds-foot{{padding:28px 0 48px;font-size:14px;color:var(--mut)}}
@media(max-width:600px){{.ds-table{{font-size:14px}}.stack thead{{display:none}}.stack tr{{display:grid;padding-block:10px;border-bottom:1px solid var(--l)}}.stack th,.stack td{{border:0;padding:3px 0}}.stack td{{display:flow-root;padding-inline-start:7.5em}}.stack td::before{{content:attr(data-l);float:inline-start;width:7em;margin-inline-start:-7.5em;color:var(--p);font-weight:600}}}}
</style>
</head>
<body>
<header class="ds-top"><div class="ds-wrap">
<h1>Stavebnice popisů produktů SimpleJack</h1>
<p>Z jakých bloků se skládá popis produktu, které bloky patří ke kterému typu produktu a jak je napsat. Pro agenturu, SimpleJack i AI, které popisy píše.</p>
<p class="ds-meta">Verze {VERZE}, {DATUM}. Nově blok <a href="#b-technicky" style="color:#fff">Technický popis</a>. Vinylová šablona je schválená, guma, plast a doplňky jsou návrh. Ikony, tooltipy a vzhled technického popisu zatím běží jen v testovací verzi webu.</p>
</div></header>
<nav class="ds-nav" aria-label="Obsah"><div class="ds-wrap">''' + ''.join(f'<a href="#{i}">{t}</a>' for i, t in nav) + '''</div></nav>
<main>''')
    # postup
    o.append('<section class="ds-sec" id="postup"><div class="ds-wrap"><h2>Jak popis napsat</h2><p class="ds-lead">Popis se neskládá od nuly. Vezme se kostra, nechají se jen bloky, ke kterým máme fakta, a přepíšou se texty.</p><ol class="ds-steps">'
             + ''.join(f'<li><b>{a}</b>{b}</li>' for a, b in STEPS) + '</ol></div></section>')
    # ukázka
    o.append(f'''<section class="ds-sec" id="ukazka"><div class="ds-wrap"><h2>Ukázka: Triton Positron</h2>
<p class="ds-lead">Skutečná stránka z webu v novém vzhledu. Rozložení a texty jsou stejné jako dnes, přibyly ikony a tooltipy (otevřený u odvětrávané podlahy) a úvodní lišta je ze tří dlaždic.</p>
<div class="ds-shots">
<figure><img src="{shot_prefix}triton-novy-design-pocitac.jpg" alt="Popis Triton Positron v novém vzhledu na počítači" width="1208" height="2554" loading="lazy"><figcaption>Počítač</figcaption></figure>
<figure><div class="ds-frame"><img src="{shot_prefix}triton-novy-design-mobil.jpg" alt="Popis Triton Positron v novém vzhledu na mobilu" width="519" height="3888" loading="lazy"></div><figcaption>Mobil (posouvá se, končí galerií; dotazy a banner jsou stejné jako na počítači)</figcaption></figure>
</div>
<p class="ds-note">Naživo: <a href="{TRITON}">Triton Positron s ?sjtest=1</a>. Odkaz zapne v prohlížeči testovací verzi, vypíná se odkazem ve štítku vlevo dole. Zákazníci zatím vidí popis bez ikon.</p>
</div></section>''')
    # typy
    th = ''.join(f'<th>{t}<br><span class="ds-st{"" if s == "schváleno" else " n"}">{s}</span></th>' for t, s in zip(TYPES, STATUS))
    rows = ''
    for name, vals in MATRIX:
        rows += f'<tr><th>{name}</th>' + ''.join(f'<td{" class=no" if v == "ne" else ""} data-l="{t}">{v}</td>' for t, v in zip(TYPES, vals)) + '</tr>'
    notes = ''.join(f'<div><h3>{t}</h3><span class="ds-st{"" if s == "schváleno" else " n"}">{s}</span><p class="w">{w}</p><p>{n}</p></div>' for t, s, w, n in TYPE_NOTES)
    o.append(f'''<section class="ds-sec" id="typy"><div class="ds-wrap"><h2>Které bloky podle typu produktu</h2>
<p class="ds-lead">Všechny popisy mají stejné pořadí bloků. Liší se tím, které bloky se použijí a co v nich je. Blok, ke kterému nejsou fakta, se vynechá.</p>
<table class="ds-table stack"><thead><tr><th>Blok</th>{th}</tr></thead><tbody>{rows}</tbody></table>
<div class="ds-types">{notes}</div>
</div></section>''')
    # kostra
    o.append(f'''<section class="ds-sec" id="kostra"><div class="ds-wrap"><h2>Kostra celého popisu</h2>
<p class="ds-lead">Vinylová dlaždice se všemi bloky v pořadí, jak jdou za sebou. Pro gumu, plast a sety z ní smažte, co podle tabulky nepatří. Doplňky mají vlastní krátkou kostru.</p>
<div class="ds-two"><div><h3 style="margin:0 0 4px;color:var(--p)">Podlaha (vinyl)</h3><div class="ds-pre"><button class="ds-copy" type="button">Kopírovat</button><pre>{esc(full_skeleton())}</pre></div></div>
<div><h3 style="margin:0 0 4px;color:var(--p)">Doplněk (nájezd, roh, lišta) <span class="ds-st n">návrh</span></h3><div class="ds-pre"><button class="ds-copy" type="button">Kopírovat</button><pre>{esc(ACC_SKELETON)}</pre></div>
<div class="ds-prev" style="margin-top:12px"><div class="sjx">{preview(ACC_SKELETON[len('<div class="sjx">'):-len('</div>')])}</div></div></div></div>
</div></section>''')
    # bloky
    o.append('<section class="ds-sec" id="bloky"><div class="ds-wrap"><h2>Bloky</h2><p class="ds-lead">Každý blok s pravidly, náhledem v pravém vzhledu webu a kódem ke zkopírování. Celý popis je vždy v jednom &lt;div class="sjx"&gt;.</p>')
    for b in BLOCKS:
        rules = ''.join(f'<li>{r}</li>' for r in b['rules'])
        o.append(f'''<article class="ds-block" id="b-{b['id']}"><div><h3>{b['name']}</h3><p class="ds-cls">{b['cls']}</p><p>{b['what']}</p><ul class="r">{rules}</ul></div>
<div><div class="ds-prev"><div class="sjx">{preview(b['code'])}</div></div>
<details class="ds-code"><summary>HTML ke zkopírování</summary><div class="ds-pre"><button class="ds-copy" type="button">Kopírovat</button><pre>{esc(b['code'])}</pre></div></details></div></article>''')
    o.append('</div></section>')
    # ikony
    ic = ''.join(f'<div><i class="sjx-i-{n}"></i><code>sjx-i-{n}</code><span>{m}</span></div>' for n, m in ICONS)
    o.append(f'''<section class="ds-sec" id="ikony"><div class="ds-wrap"><h2>Ikony</h2>
<p class="ds-lead">Obrysové ikony v oranžové jako lišta výhod na webu. V liště, v kartě Skvěle se hodí na a u výhod se doplní samy podle textu. Jinou ikonu zadáte třídou na položce. Do popisu se nikdy nevkládá &lt;svg&gt;, obrázek ani emoji.</p>
<div class="sjx"><div class="ds-icons">{ic}</div></div>
<p class="ds-note">Chybí ikona, kterou potřebujete? Napište Davidovi, dokreslí se ve stejném stylu. Ikony z jiných sad nepoužívejte.</p>
</div></section>''')
    # tón
    o.append('<section class="ds-sec" id="ton"><div class="ds-wrap"><h2>Tón a pravidla psaní</h2><ul class="ds-list">' + ''.join(f'<li>{t}</li>' for t in TONE) + '</ul></div></section>')
    # AI
    o.append(f'''<section class="ds-sec" id="ai"><div class="ds-wrap"><h2>Pro AI</h2>
<p class="ds-lead">Pravidla jsou i jako čistý text, který AI přečte celý. Dejte ho AI s fakty o produktu (název, parametry, záruka, k čemu slouží) a nechte ji napsat HTML podle kostry. Výsledek vždy zkontroluje člověk.</p>
<p><a class="ds-big" href="{RAW}">Pravidla pro AI (pravidla.md)</a></p>
<p style="font-size:15px;color:var(--mut)">Adresa pro AI nástroje: <code>{RAW}</code></p>
<div class="ds-pre"><button class="ds-copy" type="button">Kopírovat zadání</button><pre>{esc(PROMPT)}</pre></div>
</div></section>''')
    # dál
    o.append('''<section class="ds-sec" id="dal"><div class="ds-wrap"><h2>Co ještě chybí</h2><ul class="ds-list">
<li>Pustit ikony, tooltipy a vzhled technického popisu všem zákazníkům (dnes jen testovací verze). Do té doby nové výhody na webu nebudou mít ikonu a technický popis bude jako obyčejná tabulka.</li>
<li>Potvrdit s Láďou obsah pro gumu, plast a doplňky: platné výhody, záruky, videa a dotazy.</li>
<li>Bloky pro články na blogu.</li>
<li>Upozornění, kde výrobek nepoužívat (hlavně guma).</li>
</ul></div></section>
</main>''')
    o.append(f'<footer class="ds-foot"><div class="ds-wrap">Stavebnice popisů SimpleJack, verze {VERZE}, {DATUM}. Vzhled bloků je v souborech css/simplejack.css a test/sj-test.css v repozitáři Schreibeek/simplejack.</div></footer>')
    o.append('''<script>
{
  document.querySelectorAll('.ds-copy').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.parentNode.querySelector('pre').textContent, old = b.textContent;
      function done(ok) { b.textContent = ok ? 'Zkopírováno' : 'Označte a zkopírujte ručně'; setTimeout(function () { b.textContent = old; }, 1800); }
      try { navigator.clipboard.writeText(t).then(function () { done(true); }, function () { done(false); }); } catch (e) { done(false); }
    });
  });
  // dotazy v náhledu: na webu to obstará skript v HTML kódu Shoptetu
  document.querySelectorAll('.ds-prev .sjx-faq-q').forEach(function (q) {
    q.addEventListener('click', function () {
      var open = q.getAttribute('aria-expanded') === 'true', a = q.nextElementSibling;
      q.setAttribute('aria-expanded', open ? 'false' : 'true'); if (a) a.style.display = open ? 'none' : 'block';
    });
  });
  FACELIFT
  document.querySelectorAll('.ds-prev a[href="#"]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); }); });
}
</script>
</body>
</html>''')
    js = open(f'{REPO}/test/sj-test.js').read()
    a = js.index('  var SJX_STRIP'); b = js.index("    if (n) log('facelift popisu")
    b = js.index('\n  }', b) + 4
    code = js[a:b].replace("qsa('#description .basic-description')", "qsa('.ds-prev')")
    helpers = ("  var d = document;\n  function qs(s, c) { return (c || d).querySelector(s); }\n  function qsa(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }\n"
               "  function norm(s) { return String(s || '').replace(/\\s+/g, ' ').trim(); }\n  function low(s) { return norm(s).toLowerCase(); }\n  function log() {}\n")
    page = '\n'.join(o)
    return page.replace('  FACELIFT\n', '  // ikony a tooltipy v náhledech: stejný kód jako facelift na webu (test/sj-test.js)\n' + helpers + code + '\n  sjxFacelift();\n')

PROMPT = f'''Napiš popis produktu pro e-shop simplejack.cz jako HTML podle pravidel na {RAW}

Produkt: [název]
Typ: [vinyl / vinyl ECO / set Style / guma / plast / doplněk]
Fakta z adminu: [parametry, záruka, rozměr, tloušťka, barvy]
Technický list: [údaje s normami pro tenhle produkt, nebo žádný]
K čemu slouží a kam se hodí: [...]
Video na YouTube: [adresa, nebo žádné]
Dotazy zákazníků k produktu: [...]

Použij jen fakta výše. Co chybí, vynech, nic si nedomýšlej. Vrať jen HTML v jednom <div class="sjx">.'''

def pravidla():
    L = []
    L.append(f'# Stavebnice popisů produktů SimpleJack - pravidla pro AI\n\nVerze {VERZE}, {DATUM}. Stránka s náhledy: {PAGE}\n')
    L.append('Píšeš popis produktu pro e-shop simplejack.cz (Shoptet). SimpleJack prodává zátěžové podlahy: vinylové, gumové a plastové dlaždice do garáží, dílen, skladů a posiloven. Výstup je HTML, které se vloží do pole Popis v Shoptetu. Vzhled řeší CSS webu, ty píšeš jen obsah ve třídách níže.\n')
    L.append('## Zásady\n')
    L += [f'- {html.unescape(t)}' for t in TONE]
    L.append('- Výstup: jen HTML, celé v jednom `<div class="sjx">`. Bloky v pořadí podle kostry, bloky bez faktů vynech.\n')
    L.append('## Bloky podle typu produktu\n')
    for name, vals in MATRIX:
        L.append(f'- **{name}:** ' + '; '.join(f'{t}: {v}' for t, v in zip(TYPES, vals)))
    L.append('')
    for t, s, w, n in TYPE_NOTES:
        L.append(f'- **{t}** ({s}; {w}) {html.unescape(n)}')
    L.append('\n## Bloky\n')
    for b in BLOCKS:
        L.append(f'### {b["name"]} ({b["cls"]})\n\n{b["what"]}\n')
        L += [f'- {html.unescape(r)}' for r in b['rules']]
        L.append('\n```html\n' + b['code'].replace(FAQ_ARROW, '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2"/></svg>') + '\n```\n')
    L.append('### Doplněk (nájezd, roh, lišta), návrh\n\n```html\n' + ACC_SKELETON + '\n```\n')
    L.append('## Ikony (třída sjx-i-*)\n\nDoplňují se samy podle textu. Jinou ikonu zadej třídou na položce lišty, na `<li>` v kartě nebo na `.sjx-benefit`. Nikdy nevkládej `<svg>`, obrázek ani emoji.\n')
    L += [f'- `sjx-i-{n}`: {m}' for n, m in ICONS]
    L.append('\n## Kontrola před odevzdáním\n')
    L += ['- Nadpis h2 patří tomuto produktu: typ, SimpleJack, řada a dezén nebo model, bez rozměru.', '- Lišta má přesně 3 položky, výhod je 6 nebo 8.',
          '- Záruka odpovídá adminu, 2 roky se nezvýrazňují.', '- Karta se zárukou má odznak, 2 až 3 body a poznámku, jinak tam není.', '- Video ukazuje tenhle typ produktu, jinak blok chybí.',
          '- Technický popis má aspoň 6 řádků, hodnoty sedí s parametry produktu a normy jsou v <small>, jinak blok chybí.',
          '- Žádné style="", vlastní třídy, emoji ani dlouhé pomlčky.', '- Každé číslo pochází ze zadaných faktů.']
    return '\n'.join(L) + '\n'

def main():
    os.makedirs(f'{REPO}/popisy/ukazka', exist_ok=True)
    open(f'{REPO}/popisy/index.html', 'w').write(build_page('../', 'ukazka/'))
    open(f'{REPO}/popisy/pravidla.md', 'w').write(pravidla())
    os.makedirs(f'{ART}/css', exist_ok=True); os.makedirs(f'{ART}/ukazka', exist_ok=True)
    # do náhledu jen styly popisů: :root a sekce sjx ze simplejack.css + facelift ze sj-test.css
    a = open(f'{REPO}/css/simplejack.css').read().split('\n'); b = open(f'{REPO}/test/sj-test.css').read()
    i = a.index('/* Base */'); j = next(k for k in range(i, len(a)) if 'sjx-morefaq a:hover' in a[k])
    open(f'{ART}/css/sjx-nahled.css', 'w').write(a[0] + '\n' + '\n'.join(a[i:j + 1]) + '\n' + b[b.index('/* --- Facelift'):])
    for f in ('triton-novy-design-pocitac.jpg', 'triton-novy-design-mobil.jpg'):
        shutil.copy(f'{SHOTS}/{f}', f'{ART}/ukazka/{f}')
    open(f'{ART}/index.html', 'w').write(build_page('', 'ukazka/').replace('<link rel="stylesheet" href="css/simplejack.css">\n<link rel="stylesheet" href="test/sj-test.css">', '<link rel="stylesheet" href="css/sjx-nahled.css">'))
    print('ok')

main()
