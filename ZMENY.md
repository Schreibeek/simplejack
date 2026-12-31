# Změny na e-shopu simplejack.cz

Co se na webu změnilo a kdy. Nové záznamy patří nahoru. Drobné úpravy vzhledu (mezery, odsazení) se sem nepíšou.

## 31. 12. 2026

- Nepovinné doplňky k podlaze pod Do košíku pro všechny zákazníky (Freelo 33265706, schválil David), předtím jen v testovací verzi. Ukazují se u 64 podlah.
- Co se ke které podlaze nabídne, je teď napevno podle řady (sadu potvrdil Láďa) a nezávisí na párování Souvisejících produktů. Triton, Lara, Miranda: nájezd, soklová a podkladní lišta. Eco varianty a Solum: nájezd a lišty QL a SL, Ganima jen lišty. Flexor, Dagoba, Trantor: nájezdy a lišty QL a SL. Guma Puzzle: nájezd, kde není, gumová lišta (PP k PP, PA k PA), k tomu QL a SL. Rohy se nenabízí.
- Oprava barev: soklová lišta Lara šla do košíku vždycky v grafitu, teď v barvě podlahy a s její cenou a fotkou. U barev Eco+ (Eco Triton) se nabízí nájezd z řady Eco+ místo hlášky, že v barvě není.
- Panel hlídá minimální odběr (nájezdy PP20 a PP25 4 ks, gumové lišty 50 a 20 ks), neukáže vyprodaný díl ani díl, jehož stránka nejde načíst. U nájezdu Miranda je místo Přidat odkaz Vybrat typ, protože má typy A až D (dřív se vždy přidal typ A).
- Testovací verze (?sjtest=1) je prázdná, jen se štítkem.

## 22. 12. 2026

- Nový vzhled popisů ze šablony sjx pro všechny zákazníky (schválil David), předtím jen v testovací verzi od 7. 12. Týká se 47 vinylů: 12 dlaždic a 35 setů Style. Úvodní lišta jsou 3 dlaždice s ikonou, v kartách a u výhod jsou ikony místo šipek a fajfek, u pokládky, údržby a odvětrávání tooltip (i). Sety Style mají petrolejové nadpisy místo černých. Kód je v js/simplejack.js, styly v css/simplejack.css pod html.sj-sjx, i s tabulkou technického popisu (sjx-specs). HTML v Shoptetu beze změny. Vrácení: v js/simplejack.js vypnout řádek root.classList.add('sj-sjx') a volání run().
- Kratší výhody v popisech, ať jsou na počítači na jednom řádku: Odvětrávání proti vlhkosti (39 produktů), Pokládka bez lepidel a čekání a Eco řešení z recyklátu (po jednom produktu), Skrytý zámek bez viditelných spár a Antistatická, vhodná do kanceláří (Kaitan Premium). V Shoptetu zůstává původní text, vyměňuje ho js/simplejack.js (SJX_SHORT).
- Stavebnice popisů 0.4: kratší výhoda o vlhkosti v bloku i v kostře, pravidlo na délku výhod (32 znaků, s tooltipem 29).
- V testovací verzi (?sjtest=1) zůstává jen panel doplňků.
- Vzorek podlahy ZDARMA na kartě produktu má pro všechny zákazníky kratší text: Nemůžete se rozhodnout? Objednejte si ukázkový díl. Na počítači od 1280 px se vejde na jeden řádek (do 1440 px menším písmem a užším tlačítkem). Původní text zůstává v HTML kódu Shoptetu (zápatí), vyměňuje ho js/simplejack.js.
- Testovací verze (?sjtest=1): panel Nepovinné doplňky k podlaze má kratší nadpis (Freelo 33265706). Text o stejné barvě jako u podlahy se přesunul do tooltipu (i), stejného jako u kalkulátoru plochy.
- Stavebnice popisů 0.3 (Freelo 31627114): nový blok Technický popis (třída sjx-specs), tabulka údajů z technického listu před častými dotazy. Je v blocích, v kostře, v tabulce podle typu produktu i v pravidlech pro AI. Předlohou byly tabulky u Dynasty KG20 a Ganima Skin, vzhled je podle šablony sjx.
- Testovací verze (?sjtest=1): styl tabulky sjx-specs v test/sj-test.css. Bez něj je to obyčejná tabulka bez linek, takže pro zákazníky ho pustit spolu s faceliftem popisů. Na webu blok zatím žádný produkt nemá.

## 21. 12. 2026

- Časté dotazy po sekcích pro všechny zákazníky (Freelo 33265503, schválil David). Na FAQ stránce (admin, Stránky, Nejčastější dotazy) je 25 otázek rozdělených pod 5 nadpisů h2: Výběr podlahy 3, Vinylové podlahy 6, Pokládka vinylu 7, Odolnost a údržba vinylu 6, Nákup a služby 3. Texty otázek a odpovědí beze změny, jen pořadí. Původní stav je v zalohy/2026-12-21-faq-stranka.html.
- Záložka Časté dotazy u produktu ukazuje sekce FAQ stránky podle nadpisů: s materiálem (vinyl, guma, plast) nebo místem (hřiště, venkovní, terasa, garáž, stáj...) jen u produktů z toho materiálu nebo pro to místo, sekce bez nich u každé záložky. Záložka jen u produktů z větve Podlahy, kterým sedí aspoň jedna sekce s materiálem nebo místem. Proti dosavadní verzi ji nově mají vinylové soklové lišty, nemají ji vinylové rohože z kategorie Rohože. Nová sekce pro gumu, plast nebo hřiště stačí přidat na FAQ stránku jako nadpis s otázkami, kód se nemění.
- Na FAQ stránce je připravený přepínač podle podlahy (Všechny / Vinyl / Guma...). Ukáže se sám, až tam budou sekce aspoň pro dva materiály nebo místa. Ukázkové sekce a otázky z testu naostro nejsou, blok z test/sj-test.js je odstraněný.

## 17. 12. 2026

- Testovací verze (?sjtest=1): Časté dotazy po sekcích (Freelo 33265503). Záložka u produktu ukáže jen sekce FAQ stránky, které se produktu týkají. Sekce s materiálem v nadpisu (vinyl, guma, plast) nebo místem (hřiště, venkovní, terasa, garáž, stáj...) jen u produktů z toho materiálu nebo pro to místo, sekce bez nich (Výběr podlahy, Nákup a služby) u každé záložky. Záložka jen u produktů z větve Podlahy, kterým sedí aspoň jedna sekce s materiálem nebo místem. Dokud na FAQ stránce nejsou nadpisy, bere se navržené rozdělení 25 otázek: Výběr podlahy 3, Vinylové podlahy 6, Pokládka vinylu 7, Odolnost a údržba vinylu 6, Nákup a služby 3. V testu ho ukazuje i FAQ stránka. Kód na konci test/sj-test.js, pro zákazníky beze změny.
- Testovací verze (?sjtest=1): na FAQ stránce přepínač Všechny / Vinyl / Guma / Plast / Dětská hřiště, sestavený z nadpisů sekcí (vybraná podlaha ukáže svoje sekce a obecné, adresa s #guma apod. ho rovnou přepne). Pro ukázku vymyšlené sekce Gumové podlahy, Plastové dlažby a Dětská hřiště, každá se 3 otázkami bez odpovědi a štítkem Ukázka, i v záložce u gumy, plastu a hřišť. Zmizí, až budou nadpisy na FAQ stránce.
- Přejmenované dostupnosti v administraci Shoptetu (Freelo 33265273, odsouhlasil Láďa): Skladem - externí sklad je teď Skladem, dosavadní Skladem (vlastní sklad, systémová) je Na skladě. Lhůty, barvy a hlášení pro Google beze změny. Od tohohle dne porovnávat přidání do košíku z detailu produktu před a po.
- Dostupnost a termín doručení před výběrem varianty pro všechny zákazníky (Freelo 33265273), dopoledne nejdřív v testovací verzi. U produktu s variantami ukazují řádky Dostupnost a Můžeme doručit do už před výběrem varianty dostupnost a termín varianty, kterou můžeme doručit nejdřív (místo Zvolte variantu). Po výběru varianty jsou vidět její skutečné hodnoty jako dřív, řádek Kód zůstává do výběru schovaný. U Triton Positron je to Skladem a 22. 12. 2026, i když 6 barev (světle zelená, burgundy, fialová, modrá elektra, světle modrá, bílá) je Na objednávku s termínem 13. 1. 2027. Kód je v js/simplejack.js a běží hned při načtení zápatí, ještě před prvním vykreslením stránky, takže Zvolte variantu na začátku neproblikne. Žádný soubor navíc.

## 9. 12. 2026

- Stavebnice popisů produktů (popisy/): stránka pro agenturu, SimpleJack a AI s bloky podle typu produktu, náhledy a HTML ke zkopírování, pravidla pro AI v popisy/pravidla.md. Generuje ji popisy/build_popisy.py.
- Testovací verze (?sjtest=1): facelift nechá ikonu, kterou autor popisu zadal sám (třída sjx-i-*), a ručně napsaný tooltip (details.sjx-benefit). Karta Skvěle se hodí na bez druhé karty je přes celou šířku.
- Stavebnice popisů 0.2 po testu s AI: pravidlo pro nadpis podle schváleného vzoru, karta se zárukou vždy celá (odznak, 2 body, poznámka), jinak se vynechá.
- Testovací verze (?sjtest=1): ikona v úvodní liště se řídí hlavním textem položky, malý text až když hlavní nic nenajde. Tooltip u pokládky se nepřidá u gumy a plastu.

## 7. 12. 2026

- Testovací verze (?sjtest=1): facelift popisů ze šablony sjx (46 produktů), bez úprav HTML v Shoptetu. Pro zákazníky beze změny, kód v test/sj-test.js a test/sj-test.css.
  - Rozložení a texty zůstávají. Úvodní lišta je místo pruhu s oranžovým okrajem 3 dlaždice s ikonou (od 801 px vedle sebe s ikonou nahoře, pod tím pod sebou).
  - Karta Skvěle se hodí na má místo šipek ikonu podle místa (garáž, posilovna, servis, sklad, prodejna), ostatní seznamy v kartách oranžovou fajfku.
  - Výhody mají místo kroužku s fajfkou ikonu podle textu (pokládka, údržba, výroba, protiskluz, teplo, vlhkost, vibrace, záruka...). Co nesedí, má fajfku.
  - Tooltip (i) u výhody pokládky vždy, u údržby jen když popis zmiňuje PUR lak, u odvětrávání jen když popis zmiňuje ventilační kanálky. Na počítači bublina po najetí myší nebo kliknutí, na mobilu se rozbalí pod položkou.
  - 35 setům Style, kterým v Shoptetu chybí obal <div class="sjx">, ho doplní na .basic-description. Mají pak petrolejové nadpisy jako ostatní popisy, dnes černé.

## 28. 10. 2026

- Záložka Časté dotazy na kartě vinylových produktů, hned za Popisem, je pro všechny zákazníky, předtím jen v testovací verzi. Kód je v js/simplejack.js, styly v css/simplejack.css.
  - Otázky a odpovědi bere ze stránky Nejčastější dotazy (/caste-dotazy-podlaha-simplejack-faq/), upravují se jen tam. Stránka musí zůstat na stejné adrese a dotazy na ní jako rozbalovací bloky. Nová návštěva vidí úpravu hned, rozjetá nejpozději do 6 hodin.
  - Stránku s dotazy stáhne jednou za návštěvu, až je produkt načtený (kvůli počtu dotazů v názvu záložky), při najetí na záložku dřív. Načítání produktu nezdržuje.
  - Rozvržení jako Popis: od 1200 px dotazy vlevo (2/3), vpravo panel Nenašli jste odpověď? s telefonem, e-mailem a tlačítkem chatu. Na mobilu položka v akordeonu.
  - Odkaz na stránku s dotazy v popisu produktu otevře záložku, adresa produktu s #faq ji otevře rovnou.
  - Do dataLayer posílá sj_faq_open, sj_faq_question (s textem otázky), sj_faq_phone, sj_faq_email a sj_faq_chat. Značky v GTM na ně zatím nejsou.
  - Jen u vinylu (podle názvu a kategorie produktu), dotazy jsou psané pro vinyl.
- Kratší názvy záložek na kartě produktu: Soubory místo Související soubory, SimpleJack místo Značka SimpleJack. V administraci Shoptetu je změnit nejde. Pod 1440 px mají záložky menší odsazení, od 1280 px se tak vejdou do jednoho řádku všechny.
- PoptIn (popup Kalkulace ZDARMA) se už neukazuje v košíku a v objednávce, vyloučené /kosik/ a /objednavka/ (bod 1 auditu, Freelo 32388178).
- Testovací verze (?sjtest=1) je zase prázdná, jen se štítkem.

## 24. 10. 2026

- Kalkulátor plochy, množstevní sleva, cena v bloku Do košíku a řádek Kód po výběru varianty jsou pro všechny zákazníky, předtím jen v testovací verzi. Kód je v js/simplejack.js, styly v css/simplejack.css.
  - Kalkulátor plochy místo staré kalkulačky ze sj.js: před výběrem barvy výzva, po výběru pole m² s - a + po 0,5 m² (vždy s desetinou), rychlá volba 10 až 100 m², 10% prořez a nápovědy. Kusy zapíše do množství v košíku. Kusy na m² a krok bere ze sj.js, stará kalkulačka tam dál běží schovaná a nesmí se vypnout.
  - Množstevní sleva místo tabulky Shoptetu, jen u produktů se slevou: lišta se zprávou podle množství, po rozkliknutí cenové hladiny, tip na další hladinu a tlačítko Nastavit X ks.
  - Cena v bloku Do košíku vypadá jako dřív, jen se počítá přesně se slevou. Po zadání plochy ukáže cenu celkem (Solum Skin 30 m² = 120 ks za 35 532 Kč, stará kalkulačka ukazovala 39 480 Kč bez slevy), pod ní cenu za m².
  - Řádek Kód v parametrech se ukáže až po výběru varianty.
  - Kalkulátor a lišta slevy se ukážou hned se stránkou a nečekají na sj.js. Kusy na m² se nejdřív vezmou z parametru Počet dlaždic na 1 m², přesná data ze sj.js je pak doplní a zadané kusy se případně samy přepočítají. Produkty bez toho parametru čekají na sj.js jako dřív.
- Testovací verze (?sjtest=1) je teď prázdná, jen se štítkem, a je připravená na další test.

## 23. 10. 2026

- Filtr v parametrických kategoriích (31 kategorií, např. /gumove-podlahy-do-garaze/) je ve výchozím stavu zavřený. Shoptet bral přednastavený filtr jako aktivní a sám ho otevíral. První produkty jsou teď na desktopu na 720 px (dřív 2 557 px) a na mobilu na 1 029 px (dřív 4 988 px). Běžné kategorie a stránky, kde si zákazník už něco vyfiltroval, se nemění. Skript je v js/simplejack.js (Freelo 33266225).
- Vlastní CSS a JS se načítají z tohoto repozitáře přes GitHub Pages: css/simplejack.css na posledním řádku záhlaví, js/simplejack.js na druhém řádku zápatí (pod sj.js). Staré kopie v repozitářích shoptet-css a shoptet-js SimpleJack už nenačítá.
- Testovací verze nového kalkulátoru plochy a množstevní slevy. Zapíná se jen parametrem ?sjtest=1 v adrese a platí jen v prohlížeči, kde se zapnula. Vypíná se přes ?sjtest=0 nebo odkazem ve štítku Testovací verze. Pro ostatní je web beze změny. Přepínač je v js/simplejack.js, testovací kód ve složce test/. V zápatí Shoptetu se simplejack.js zvedl z ?v=1 na ?v=2.
  - Kalkulátor plochy místo staré kalkulačky ze sj.js. Před výběrem barvy ukazuje výzvu, po výběru pole m² s - a +, rychlou volbu 10 až 100 m², 10% prořez a nápovědy v (i). Kusy zapíše do množství v košíku. Kusy na m² a krok množství bere ze sj.js, takže výsledek vyjde stejně jako se starou kalkulačkou. U nájezdů a rohů se neukáže, protože k nim sj.js nemá data o m².
  - Množstevní sleva místo tabulky Shoptetu, jen u produktů s nastavenou slevou. Zavřená lišta ukazuje zprávu podle množství. Po rozkliknutí jsou vidět cenové hladiny, tip na další hladinu a tlačítko Nastavit X ks.
  - Blok Do košíku ukazuje cenu celkem podle hladiny slevy a pod ní cenu za kus a za m². U akčních cen ukazuje přeškrtnutou cenu celkem.
  - Řádek Kód v parametrech se ukáže až po výběru varianty.
  - Úpravy po Davidově testu (večer): rámeček kolem variant po kliknutí na výzvu končí 10 px pod vzorky, aby nezasahoval do parametrů. Výzva kalkulátoru je na mobilu bez šipky. Poznámka pod cenovými hladinami slevy je odsazená 10 px od dlaždic a mezera pod ní se zmenšila.
