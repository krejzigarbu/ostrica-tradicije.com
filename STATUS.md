# Stanje projekta

## 29. decembar 2026. | Dopunjena politika privatnosti

- Na [probnom sajtu](https://web-seven-bice-96.vercel.app/politika-privatnosti#pregledac) objavljen je odeljak „Korpa i omiljeni proizvodi u pregledaču“. Objašnjava šta ostaje u pregledaču, šta se šalje serveru, kako se brišu zapisi i šta se dešava posle poručivanja ili blokiranja čuvanja. [GitHub](https://github.com/krejzigarbu/ostrica-tradicije.com/commit/9e9de65ab6299f8454f0b8c6a34a4fbb2a7d545d) i [Vercel](https://vercel.com/krejzigarbu/web/VdhcaRGsVVnXtWbkCixM51uqRyf8).
- Kopija `20261228T235156475Z` uspešno je probno vraćena. Migracija `20261228_235322_browser_privacy` primenjena je lokalno i na probnoj Neon bazi. Menja samo prethodni podrazumevani tekst polja `pregledac` i čuva uredničke izmene.
- Prošli su TypeScript, ESLint za `policies.ts`, proba migracije u oba smera i provera sadržaja, veze i prikaza u Chrome-u na 320, 390 i 1366 px lokalno i na Vercelu. Pre prelaska na domen ostaju pregled politike sa prodavcem i provera na fizičkom telefonu.

## 29. decembar 2026. | Korpa i omiljeni na probnom Vercel sajtu

- [Izmena na GitHubu](https://github.com/krejzigarbu/ostrica-tradicije.com/commit/122c27c12c6584847b6c8dd08bdfabbb26c01814) objavljena je sa grane `main` na [probnom sajtu](https://web-seven-bice-96.vercel.app/proizvodi). [Vercel je potvrdio objavu](https://vercel.com/krejzigarbu/web/GwMLwGnP4tvDWTMzUyLJ6nWPfCRA). Pregledač čuva samo oznake proizvoda, količine i ključ korpe. Server proverava dostupnost, cene i dostavu.
- U Chrome-u na 1366 i 390 px provereni su obnova posle osvežavanja, navigacija, drugi tab i uklanjanje. Za Giant Mamba server je obračunao 5.500 RSD za jedan i 10.500 RSD za dva komada sa dostavom. Podmetnuta cena je odbačena, a neispravni zapisi i nepostojeći omiljeni proizvod uklonjeni. Na Vercelu nije poslata porudžbina niti je menjan katalog.
- Lokalno su prošli TypeScript, ESLint bez `.local/`, `test:storage`, `test:orders` i `test:purchase` sa `--preview`. Bez lokalnog skladišta izmene traju do osvežavanja. Ostaje provera na fizičkom telefonu.

## 27. decembar 2026. | Probna prodavnica radi na Vercelu

- [Prodavnica](https://web-seven-bice-96.vercel.app/) i [panel](https://web-seven-bice-96.vercel.app/admin) su na Vercel projektu `krejzigarbu/web`. Grana `main` pokreće Production na test adresi. Postojeća prodavnica i DNS nisu menjani. Ne uključivati stvarne porudžbine ni imejlove.
- Commit `0246bdb` povezao je Payload sa Vercel Blob skladištem. Neon Free baza `neon-coral-window` ima 10 migracija, 9 probnih proizvoda, 3 kategorije, 6 članaka i 10 slika. Lokalno je primenjena migracija `20261227_110717_vercel_media`. Privremeni `OT_INITIAL_PASSWORD` je uklonjen uz odobrenje korisnika. Redovni build preskače unos podataka. [Uputstvo](web/README.md#probni-sajt-na-vercelu).
- Prošli su TypeScript, ESLint, lokalni `test:orders -- --preview` na portu 3101, `test:mail` i Vercel build. Provereni su prijava, odjava, pristup artiklima i porudžbinama, zabrana anonimnog čitanja porudžbina i svih deset fotografija. U pregledaču je proveren zbir 5.900 + 500 RSD i besplatna dostava za 11.800 RSD. Na Vercelu nije poslata porudžbina.
- Sledeće je pregledati probni sajt sa klijentom i proveriti unos sopstvenog artikla i fotografije u panelu. Posebni Preview deployi drugih grana nisu podešeni za testiranje. Tarifa, domen, slanje imejlova i prava na materijale za stvarnu prodaju ostaju otvoreni.

## 27. decembar 2026. | Vercel i test baza

- Prvi GitHub prenos je potvrđen. Lokalni i udaljeni `main` su na `0ba0590` sa 283 fajla. [Vercel log](https://vercel.com/krejzigarbu/web/A6ukfgdcJRBYHXt9pTSQDgP8qoM9) za projekat `web` pokazuje da je posle kompilacije i TypeScripta prilikom obrade `/api/checkout` i `/api/indeks` zaustavljena provera promenljivih `DATABASE_URL` i `PAYLOAD_SECRET`.
- Provera na izdvojenoj kopiji `web/` iz istog commita uz `npm.cmd ci` reprodukovala je grešku bez lokalnih podešavanja. Sa lokalnim podešavanjima `npm.cmd run build` je prošao bez izmene aplikacije. Provereno je i da izostavljanje bilo koje od dve promenljive prekida učitavanje konfiguracije.
- Za test je odabran Neon Free. Za novu bazu potrebne su migracije, a postojeći `npm.cmd run seed` je ograničen na lokalnu bazu. Pre javnog pristupa obezbediti administratorski nalog, zaštitu test okruženja i trajno skladište fotografija. Potvrditi probnu tarifu `DELIVERY_RSD` i zadržati `ORDER_EMAIL_MODE=preview`. Postojeća prodavnica i DNS nisu menjani.

## 27. decembar 2026. | Prvi prenos na GitHub

- Po odluci korisnika, [krejzigarbu/ostrica-tradicije.com](https://github.com/krejzigarbu/ostrica-tradicije.com) ostaje javan. Na grani `main` prvi commit `ead58ab` sadrži aplikaciju, migracije i deset slika za `npm.cmd run seed`. Drugi dodaje dokumentaciju, prototipove i prateće materijale. U `.gitattributes` PDF je označen kao binarni fajl.
- Prošli su `npm.cmd run check` i `npm.cmd run lint` u `web/` i `git fsck --no-dangling` u korenu. `git diff --check` je prijavio razmake u licencama fontova, CSS-u i generisanim migracijama. Nisu menjani. Proverena su pravila za izostavljanje lokalnih podataka, uključujući `development.env` i `admin-local.txt`. Build i instalacija iz čistog klona nisu ponavljani.
- Sledeće je proveriti instalaciju iz čistog klona prema [uputstvu](web/README.md), sa zasebnom probnom bazom. Produkcija i DNS nisu menjani.

## 26. decembar 2026. | Imejlovi nakon poručivanja

- Imejl kupca je opcion. Prodavac dobija obaveštenje na ostricatradicije@gmail.com. Lokalno je uključeno samo pregledanje u [Porudžbine](http://127.0.0.1:3101/admin/collections/orders) → detalji → Imejlovi porudžbine. Nisu slati stvarni imejlovi.
- Migracija `20261226_233600_order_mail` je primenjena lokalno. Red u PostgreSQL-u, slanje posle odgovora kupcu, automatski pokušaji i ručno ponavljanje iz panela opisani su u [uputstvu](web/README.md#imejlovi-porudžbina). Pregledi sa lokalne baze se ne šalju ni pri naknadnom uključivanju servisa.
- Prošli su TypeScript, ESLint, testovi porudžbina i simulacija Resend API-ja. Provereni primaoci, izostavljanje privatnih podataka iz poruke kupcu, zaštita HTML-a, ponavljanje posle prekida, ograničenje broja pokušaja i konkurentna obrada. Posle ispravke prikaza iznosa ponovljena je kupovina u Chromeu na računaru sa imejlom i u mobilnoj simulaciji bez imejla uz gubitak odgovora servera. Oba testa su prošla, probni zapisi su uklonjeni.
- Proveren je link do tačne porudžbine iza prijave i prikaz u Chromeu. Snimci poruke za kupca na [telefonu](docs/imejlovi/kupac-320.png) i [računaru](docs/imejlovi/kupac-580.png), poruke za prodavca na [telefonu](docs/imejlovi/prodavac-320.png) i [računaru](docs/imejlovi/prodavac-580.png) i [panela](docs/imejlovi/panel-390.png). Produkcioni build nije pokretan.
- **Sledeće** — na klijentovom nalogu uz ovlašćenje verifikovati domen, postaviti serverski ključ, uključiti slanje i zakazati `npm run mail:run` svakog minuta. Proveriti stvarni prijem i odgovaranje u imejl aplikacijama. Stara prodavnica, produkcija i DNS nisu menjani.

## 25. decembar 2026. | Provera kupovine od početne do potvrde

- Na [lokalnom sajtu](http://127.0.0.1:3101/) prošla su oba scenarija u Chromeu. Računar 1440 × 900, Crni Greben, 9.900 + probna dostava 500 = 10.400 RSD ([korpa](docs/provera-kupovine/racunar-korpa.jpg), [obrazac](docs/provera-kupovine/racunar-obrazac.jpg), [potvrda](docs/provera-kupovine/racunar-potvrda.jpg)). Mobilna simulacija dodira 390 × 844, meni → Preklopni noževi → 2 × Tara, ukupno 11.800 RSD sa besplatnom dostavom ([korpa](docs/provera-kupovine/telefon-korpa.jpg), [obrazac](docs/provera-kupovine/telefon-obrazac.jpg), [potvrda](docs/provera-kupovine/telefon-potvrda.jpg)).
- Provereni su prazna korpa, dve različite stavke, promena količine, uklanjanje, osvežavanje, obavezna polja, imejl i kupovina bez imejla, napomena, obračun, oporavak posle prekida veze i povratak u katalog. Provera širine obrasca od 320 do 1440 px. Isti broj i iznos na ekranu i u bazi, po jedan zapis sa statusom „Primljena“ i naplatom „Čeka naplatu“. Posle gubitka odgovora servera ponovni pokušaj vratio je istu potvrdu. Probne porudžbine su uklonjene.
- Ispravljeno rano aktiviranje korpe i mobilnog menija u zaglavlju. Obrazac i server dele proveru telefona, a greška se prikazuje uz polje i nestaje pri ispravci. Dodat `playwright-core` za ponavljanje testa. Iz `web` pokrenuti `npm.cmd run test:purchase -- --preview` i `npm.cmd run test:orders -- --preview` prema [uputstvu](web/README.md). Obe provere su prošle.
- **Sledeće** — proba na fizičkom telefonu i potvrda stvarne poštarine do i uključujući 10.000 RSD. Potvrda na ekranu označava prijem, prodavac tek treba da potvrdi porudžbinu. Slanje imejla, stvarna isporuka, naplata i novi produkcioni build nisu testirani. Postojeća prodavnica i DNS nisu menjani.

## 25. decembar 2026. | Lokalni pregled

- Ponovo pokrenut [razvojni sajt](http://127.0.0.1:3101/) iz fascikle `web` komandom `node node_modules/next/dist/bin/next dev --hostname 127.0.0.1 --port 3101`. PostgreSQL je već radio. Port 3100 prikazuje stariji lokalni build.
- Početna je otvorena u ugrađenom pregledu, stranica i fotografije vratile su HTTP 200. Prva priprema stranice trajala je 101 s. Turbopack je prijavio spor pristup disku i grešku radne niti. Sledeće proveriti da li se greška ponavlja pri narednom pokretanju. Nema promena u kodu aplikacije ili na produkciji.

## 21. decembar 2026. | Zajedničko zaglavlje Čelik 2.0

- [Lokalna prodavnica](http://127.0.0.1:3101/). U `Header.tsx`, `Navigation.tsx`, Store, Footer, layout i stilovima povezani su logo, aktivna stranica, kategorije sa fotografijama i brojači. Do 960 px meni se otvara sleva. Pretraga čuva omiljene tokom navigacije. Isključena je i animacija pozadine dijaloga kada su uključene smanjene animacije.
- [Računar](docs/header-celik/header-1440.jpg), [kategorije](docs/header-celik/header-categories.jpg), [telefon](docs/header-celik/header-390.jpg), [meni](docs/header-celik/header-menu.jpg), [otvorene kategorije](docs/header-celik/header-open.jpg) i [tablet](docs/header-celik/header-tablet.jpg).
- Prošli su TypeScript i ESLint. U Chromeu proverena 21 širina od 320 do 1920 px, tastatura, fokus, zatvaranje, promena širine, simulacija dodira, smanjene animacije, pretraga, korpa i omiljeni. Svih 13 različitih lokalnih adresa iz navigacije vratilo je HTTP 200.
- **Sledeće** — pregled na fizičkom telefonu i provera toka poručivanja sa novim zaglavljem. Za stvarne porudžbine treba potvrditi tarifu do i uključujući 10.000 RSD, primaoca i servis za obaveštenja. Novi produkcioni build nije pokretan. Postojeća prodavnica i DNS nisu menjani.

## 21. decembar 2026. | Zajedničko podnožje Čelik 2.0

- [Pregled podnožja](http://127.0.0.1:3101/#kontakt). U `web/src/components/Footer.tsx`, `Directory.tsx`, Store, layout i `footer.css` dodati su javni linkovi, aktivna stranica, objavljene kategorije, društvene mreže iz Kontakta, korpa, omiljeni, poručivanje i povratak na vrh. Crtež iz „O nama“ i ikone iz Kontakta izdvojeni su u `common.tsx`. „Modeli i članci“ učitava naslove i adrese objavljenih proizvoda i članaka preko `/api/indeks` tek pri otvaranju. Bez migracije.
- [Računar](docs/footer-celik/footer-1440.jpg), [tablet](docs/footer-celik/footer-768.jpg), [telefon](docs/footer-celik/footer-390.jpg), [spisak](docs/footer-celik/footer-directory.jpg) i [mobilna stranica proizvoda](docs/footer-celik/footer-product.jpg).
- Prošli su TypeScript i ESLint. Svih 29 jedinstvenih lokalnih adresa iz podnožja i spiska vratilo je HTTP 200 sa novim podnožjem. U Chromeu provereno 17 širina od 320 do 1920 px, iscrtavanje pri pomeranju, smanjene animacije, povratak na vrh, tastatura, pretraga bez kvačica, omiljeni, prazna i popunjena korpa i prelazak na poručivanje. Horizontalno prelivanje mreže iza crteža na telefonu je otklonjeno.
- **Sledeće** — pregled na fizičkom telefonu i provera otvaranja društvenih mreža. Novi produkcioni build nije pokretan. Lokalni prikaz zadržava napomenu o probnim porudžbinama. Postojeća prodavnica i DNS nisu menjani.

## 21. decembar 2026. | Česta pitanja u stilu Čelik 2.0

- [Česta pitanja](http://127.0.0.1:3101/cesta-pitanja) i [panel](http://127.0.0.1:3101/admin/globals/faq) rade lokalno. Sa [stare stranice](https://ostrica-tradicije.com/cesta-pitanja) preuzete su teme 13 pitanja. Odgovori su prilagođeni novoj korpi i kontaktima. Oznaku `[prag]` server zamenjuje iznosom iz `freeAbove`. Dodati su `web/src/app/(store)/cesta-pitanja`, crtež u Diagram, linkovi u podnožju, mobilnom meniju i Kontaktu, Payload global `faq`, tipovi i navigacija panela. Primenjena lokalna migracija `20261221_155409_faq`. [Uputstvo](web/README.md).
- Snimci za [računar](docs/pitanja-celik/faq-1440.jpg), [tablet](docs/pitanja-celik/faq-768.jpg), [telefon](docs/pitanja-celik/faq-390.jpg), [temu](docs/pitanja-celik/faq-dostava.jpg), [pretragu](docs/pitanja-celik/faq-search.jpg) i [panel](docs/pitanja-celik/faq-admin.jpg).
- Prošli su generisanje tipova, migracija, TypeScript i ESLint. U Chromeu provereni prikaz na 11 širina od 320 do 1440 px, Enter i razmak, pretraga bez kvačica, filteri, prazni rezultati i poništavanje pretrage, navigacija, smanjeno kretanje, canonical i og:url. Kroz panel je sačuvana probna izmena prvog odgovora i potvrđen prikaz. Vraćen je početni tekst i ponovo provereno svih 13 pitanja u HTML-u.
- **Sledeće** — potvrditi sa klijentom telefonsko poručivanje, izmene i otkazivanje, rokove, termine, inostranstvo, popuste i poreklo artikala. Nisu provereni fizički telefon, dodavanje i prevlačenje redova u panelu ni novi produkcioni build. Produkcija i DNS nisu menjani.

## 21. decembar 2026. | Reklamacije, uslovi kupovine i privatnost

- Na portu 3101 rade [Reklamacije i povraćaj](http://127.0.0.1:3101/reklamacije-i-povracaj), [Uslovi kupovine](http://127.0.0.1:3101/uslovi-kupovine) i [Politika privatnosti](http://127.0.0.1:3101/politika-privatnosti). Stara adresa `/uslovi-koriscenja` vraća 308 na nove uslove. U `web/src/app/(store)/_policies` su zajednički prikaz, animirani crteži, sadržaj sa praćenjem odeljka, linkovi i predlozi imejlova. Sve tri stranice su u podnožju i pre slanja porudžbine.
- [Panel](http://127.0.0.1:3101/admin/globals/policies) ima tri kartice za tekstove i četvrtu za podatke prodavca. Izmenjeni su Payload konfiguracija, tipovi, `collections/policies.ts`, navigacija panela, Store i Checkout. Primenjena lokalna migracija `20261221_154212_policies`. Snimci za računar i telefon u [docs/pravila-celik](docs/pravila-celik/).
- Prošli su generisanje tipova, migracija, TypeScript i ESLint. U Chromeu proverene sve tri stranice na 11 širina od 320 do 1440 px, linkovi do odeljaka, mobilna numeracija, smanjeno kretanje, canonical i og:url, preusmerenje, predlog imejla za odustanak i očuvanje probnog unosa pri otvaranju uslova iz poručivanja. Proverene su četiri kartice u panelu, upis i prikaz probne izmene i vraćanje početnog teksta.
- **Sledeće** — [potvrde klijenta i pravni pregled](docs/pravila-celik/PROVERA.md). Tekstovi su nacrti. Nisu provereni fizički telefon, štampa, slanje imejlova ni novi produkcioni build. Sajt ne evidentira reklamacije niti automatski šalje izjavu. Postojeća prodavnica i DNS nisu menjani.

## 21. decembar 2026. | Dostava i plaćanje u stilu Čelik 2.0

- [Stranica](http://127.0.0.1:3101/dostava-i-placanje) i [panel](http://127.0.0.1:3101/admin/globals/delivery) su na razvojnom portu 3101. Dodati su `web/src/app/(store)/dostava-i-placanje`, Payload global `delivery`, tipovi, migracija `20261221_151904_delivery` i linkovi iz trake za besplatnu dostavu, podnožja, mobilnog menija, detalja proizvoda i administracije. Uvod, fotografija i koraci se uređuju u panelu. Tabela koristi `delivery` i `freeAbove` iz obračuna korpe. [Uputstvo](web/README.md).
- [Računar](docs/dostava-celik/delivery-1440.jpg), [tablet](docs/dostava-celik/delivery-768.jpg), [telefon](docs/dostava-celik/delivery-390.jpg), [cene i koraci](docs/dostava-celik/delivery-steps.jpg), [mobilni koraci](docs/dostava-celik/delivery-steps-m.jpg), [panel](docs/dostava-celik/delivery-admin.jpg) i [poreklo ilustracije](docs/dostava-celik/SLIKE.md).
- Prošli su generisanje tipova, lokalna migracija, TypeScript i ESLint. Proveren obračun za 9.999, 10.000 i 10.001 RSD, sa probnom, nepodešenom i posebno zadatom tarifom. U Chromeu provereni prikaz na 11 širina 320–1440 px, slika, canonical i og:url, skok do cene tastaturom, mobilni meni, linkovi, smanjene animacije i upis probnog teksta kroz panel. Potvrđen prikaz izmene na stranici i vraćen početni tekst.
- **Sledeće** — od klijenta dobiti stvarnu tarifu do i uključujući 10.000 RSD i potvrdu naslovne slike. Podesiti `DELIVERY_RSD` i uporediti iznose u korpi i tabeli. Nisu provereni fizički telefon, zamena fotografije kroz panel ni novi produkcioni build. Stara prodavnica i DNS nisu menjani.

## 21. decembar 2026. | Kontakt u stilu Čelik 2.0

- [Kontakt](http://127.0.0.1:3101/kontakt) i [uređivanje](http://127.0.0.1:3101/admin/globals/contact) su na razvojnom portu 3101. U `web/src/app/(store)/kontakt` dodati su animacije fotografije, naslova i kontakata, kopiranje imejla, direktni linkovi, canonical i Open Graph. Navigacija prodavnice i panela uključuje Kontakt. Imejl u podnožju dolazi iz istog zapisa.
- Dodati su Payload global `contact`, tipovi i primenjena lokalna migracija `20261221_150702_contact`. Pokretanje je opisano u [README](web/README.md). Fotografija je iz `docs/dizajn/assets/slika-8.jpeg`. Snimci prikaza za [računar](docs/kontakt-celik/contact-1440.jpg), [tablet](docs/kontakt-celik/contact-768.jpg), [telefon](docs/kontakt-celik/contact-390.jpg) i [panel](docs/kontakt-celik/contact-admin.jpg).
- Prošli su `npm.cmd run types`, `npm.cmd run migrate`, `npm.cmd run check` i `npm.cmd run lint`. U Chromeu provereni prikaz na 11 širina od 320 do 1440 px, učitavanje slike, poravnanje dugmadi, adrese linkova, kopiranje tastaturom, mobilni meni, smanjeno kretanje, canonical, og:url i otvaranje popunjenog obrasca iz panela.
- Probna izmena uvoda sačuvana je kroz panel i potvrđena na javnoj lokalnoj stranici. Vraćen je početni tekst i proveren posle ponovnog učitavanja.
- **Sledeće** — potvrditi fotografiju i proveriti otvaranje društvenih mreža na fizičkom telefonu, posebno Facebook link za deljenje bez prijave. Nisu provereni slanje poruke iz lokalnog imejl programa ni novi produkcioni build. Stara prodavnica i DNS nisu menjani. Predlog za nastavak je stranica o dostavi i plaćanju. Tarifa do i uključujući 10.000 RSD još čeka potvrdu.

## 21. decembar 2026. | O nama u stilu Čelik 2.0

- [Stranica](http://127.0.0.1:3101/o-nama) i [panel](http://127.0.0.1:3101/admin/globals/about) rade na razvojnom portu 3101. U `web/src/app/(store)/o-nama` su prikaz, animacije, canonical i Open Graph. Dodati su linkovi u Store i Catalog, Payload global `about`, tipovi, slike i lokalna migracija `20261220_235411_about` koja unosi dostavljeni tekst. U panelu se menjaju tekstovi, godina i fotografije. Čuvanje izmena odmah menja lokalni prikaz.
- Snimci [naslova](docs/o-nama-celik/o-nama.jpg), [priče](docs/o-nama-celik/prica.jpg), [misije](docs/o-nama-celik/misija.jpg), [tableta](docs/o-nama-celik/tablet.jpg), [telefona](docs/o-nama-celik/telefon.jpg) i [uređivanja](docs/o-nama-celik/uredjivanje.jpg). [Izvori slika](docs/o-nama-celik/SLIKE.md) navode probnu generisanu ilustraciju i postojeću fotografiju.
- Prošli su generisanje tipova, lokalna migracija, `npm.cmd run check` i `npm.cmd run lint`. U Chromeu provereni sadržaj, naslov i canonical, učitavanje slika, širine 320–1440 px, mobilni meni sa bloga, linkovi na priču i katalog, osvežavanje, smanjeno kretanje i popunjena polja u prijavljenom panelu. Pri trenutnom osvežavanju usred navigacije razvojni server beležio je prekinut odgovor. Nakon učitavanja navigacija i osvežavanje prošli su bez greške.
- **Sledeće** — sa klijentom izabrati odobrene fotografije i proveriti njihovu zamenu i čuvanje kroz panel. Nisu provereni fizički uređaj ni novi produkcioni build. Stara prodavnica i DNS nisu menjani. Predlog za sledeću stranicu je Kontakt.

## 21. decembar 2026. | Naziv Blog

- Po zahtevu korisnika odeljak se zove „Blog“, a objave „članci“. Usklađeni su meni, početna, lista, dugmad, naslov stranice, panel i uputstvo. Adrese su ostale iste.
- Prošli su generisanje Payload tipova, TypeScript i Chrome provera početne, [bloga](http://127.0.0.1:3101/blog) i članka. Osveženi su snimci bloga i članka za 390 i 1440 px. Posle promene naziva panel nije ponovo pregledan. Sledeća provera je unos članka iz panela.

## 21. decembar 2026. | Blog i vodiči Čelik 2.0

- Na razvojnom serveru na portu **3101** rade [blog](http://127.0.0.1:3101/blog), [primer vodiča](http://127.0.0.1:3101/blog/izbor-preklopnog-noza) i [uređivanje](http://127.0.0.1:3101/admin/collections/posts). Port 3100 i dalje služi raniji build. Automatska provera je blokirala ponovno pokretanje u pozadini. Za ponovno pokretanje razvojnog pregleda iz web/ vidi [README](web/README.md). Produkcija nije menjana.
- Promenjeni su `web/src/app/(store)/blog`, početna, navigacija, `catalog.ts`, kolekcija posts, tipovi i probni podaci. Primenjena lokalna migracija `20261220_232450_guides`. Uz dva ranija teksta dodata su četiri primera. Teme, poglavlja, fotografije sa potpisima, saveti, redosled isticanja, povezani proizvodi i SEO uređuju se u panelu. [Uputstvo za klijenta](docs/vodici-celik/UREDJIVANJE.md).
- Snimci [bloga](docs/vodici-celik/blog.jpg), [vodiča](docs/vodici-celik/vodic.jpg), [poglavlja](docs/vodici-celik/poglavlje.jpg), [proizvoda](docs/vodici-celik/proizvodi.jpg), [panela](docs/vodici-celik/panel-proizvodi.jpg) i telefona za [blog](docs/vodici-celik/blog-telefon.jpg), [članak](docs/vodici-celik/vodic-telefon.jpg) i [jedan proizvod](docs/vodici-celik/proizvod-telefon.jpg).
- Prošli su `npm.cmd run check`, `npm.cmd run lint` i `npm.cmd run test:guides` uz SITE_URL na portu 3101. Test koristi lokalni Payload i HTTP za nacrte, objavu, izmene, SEO, sortiranje povezanih proizvoda, filtriranje, listanje i 404. U Chromeu na širinama 320–1440 px provereni su prelom stranice, promena vodiča, tastatura, skokovi na poglavlja, korpa, smanjene animacije i prikaz forme posle prijave. Playwright za lokalnu proveru je u ignorisanom web/.local/guides, bez novih zavisnosti aplikacije.
- **Sledeće** — pregled sa klijentom, proba unosa novog članka kroz sam obrazac i provera na fizičkom telefonu. Novi produkcioni build nije proveren. Pre objave zameniti probni sadržaj odobrenim tekstovima i fotografijama, proveriti adrese starih članaka i SITE_URL. Predlog za nastavak dizajna je stranica „O nama“.

## 21. decembar 2026. | Istovremene izmene porudžbine

- Posle provere prijave u `web/src/commerce/manage.ts`, funkcija u `web/src/commerce/save-order.ts` zaključava red pomoću `SELECT … FOR UPDATE`. Čitanje, provera `updatedAt` i čuvanje sa istorijom koriste istu Payload transakciju. Zastarela verzija vraća poruku o sukobu. Šema baze je nepromenjena.
- U `web/scripts/check-orders.ts` dva probna administratora menjaju istu verziju na lokalnom PostgreSQL-u. Pre ispravke oba upisa su uspevala. Sada jedan uspeva, drugi prijavljuje sukob, a dopuna posle osvežavanja čuva istoriju. Provereno je i napredovanje verzije kada sat servera zaostaje. Iz `web/` su prošli `npm.cmd run test:orders`, `npm.cmd run check` i `npm.cmd run lint`.
- **Sledeće** — pokrenuti novi lokalni build i proveriti poruku u dve prijavljene sesije panela. Test direktno poziva funkciju za čuvanje. Postojeći lokalni `next start` i produkcija ostali su nepromenjeni.

## 20. decembar 2026. | Faza 6 — lokalna korpa, poručivanje i obrada

- [Prodavnica](http://127.0.0.1:3100/proizvodi), [poručivanje](http://127.0.0.1:3100/porucivanje) i [panel za obradu](http://127.0.0.1:3100/admin/collections/orders) rade lokalno. Dodaj probni proizvod u korpu pre otvaranja obrasca. Koristi isključivo izmišljene podatke. Snimci [korpe](docs/porucivanje-celik/ot-korpa.jpg), [obrasca](docs/porucivanje-celik/ot-checkout.jpg), [potvrde](docs/porucivanje-celik/ot-success.jpg), [panela](docs/porucivanje-celik/ot-orders.jpg), [detalja](docs/porucivanje-celik/ot-order-detail.jpg) i [telefona](docs/porucivanje-celik/ot-mobile-processed.jpg).
- Dodati su web/src/commerce, kolekcija orders, migracija 20261220_224514_orders, ruta /api/checkout, komponente Cart, Checkout i OrderDesk sa stilovima i test scripts/check-orders.ts. Ažurirani su Payload konfiguracija i tipovi, prodavnica, navigacija panela, package.json, PROJEKAT.md i web/README.md. PostgreSQL migracija je primenjena. Nema novih paketa, objavljivanja ili izmena stare prodavnice.
- Korpa čuva ID proizvoda, količinu i ključ zahteva u pregledaču. Kupovina kao gost na jednoj strani, kurirska dostava i pouzeće. Server proverava cene i dostupnost, računa dostavu, traži novu potvrdu posle promene i sprečava dvostruki upis. Porudžbina čuva stavke i iznose u trenutku slanja. Panel ima pretragu, filtere, broj primljenih porudžbina, osvežavanje na 30 sekundi, statuse, zasebnu naplatu, broj pošiljke, beleške i istoriju.
- Prošli su Next build, TypeScript, ESLint, migrate:status i lokalni testovi `npm.cmd run test:orders`, `npm.cmd run test:catalog -- --http` i `npm.cmd run test:listing`. Provereni su 9.999, 10.000 i 10.001 RSD, promena cene, nedostupnost, nacrt, dva istovremena slanja, ograničen pristup i pregledi poruka. U Chromeu su provereni opstanak korpe posle osvežavanja, unos i prijem, pretraga i obrada kroz isporuku, naplatu, otkazivanje, vraćanje i povraćaj novca. Proverene su širine od 320 do 1440 px. Testni zapisi uklonjeni, u bazi 9 javnih proizvoda i 0 porudžbina.
- Lokalni next start je pokrenut na 127.0.0.1:3100. Posle restarta po potrebi iz web/ pokrenuti `npm.cmd run db:start` pa `npm.cmd run dev`. Podaci za prijavu ostaju izvan projekta.
- **Otvoreno** — dostava je besplatna samo preko 10.000 RSD. Iznos 500 RSD do i uključujući prag je probni samo u lokalnoj bazi. Primalac i servis za imejl nisu potvrđeni. Poruke su lokalni pregledi uz porudžbinu, bez slanja. Nema automatske komunikacije s kuririma ili stvarne naplate. Nisu provereni fizički telefon, istovremena obrada više administratora ili produkcija.
- **Sledeće** — potvrditi tarifnik i adresu primaoca, proći statuse sa klijentom, povezati transakcioni imejl i proveriti neuspešno slanje i ponavljanje. Pre puštanja usaglasiti uslove prodaje i čuvanje podataka, proveriti zaštitu od neželjenih porudžbina, pripremiti odobrene sadržaje i migraciju kataloga.

## 20. decembar 2026. | Faza 5 u toku — katalog i kategorije Čelik 2.0

- [Svi proizvodi](http://127.0.0.1:3100/proizvodi) i [Lov i ribolov](http://127.0.0.1:3100/kategorije/lov-i-ribolov) rade lokalno. Naslovnu fotografiju kategorije i uvod određuje urednik u panelu. Dodati su animirani naslovi i fotografije, prelazi pri promeni rezultata, mreža, lista, oznake aktivnih filtera i poseban panel za telefon. Sačuvani su snimci [kataloga](docs/katalog-celik/katalog.jpg), [kategorije](docs/katalog-celik/lov.jpg), [liste](docs/katalog-celik/lista.jpg) i [mobilnih filtera](docs/katalog-celik/filteri-mob.jpg).
- U web/src su prilagođeni catalog.ts, Listing.tsx, Store.tsx, common.tsx i rute za proizvode i kategorije. Dodati su catalog-options.ts, CatalogControls.tsx i catalog.css. Pretraga radi po nazivu i šifri bez obaveznih dijakritika. Kategorije imaju brojeve rezultata prema primenjenim filterima. Cena, dostupnost, redosled, upit, prikaz i broj strane se čuvaju u URL-u. Stranice imaju po 12 artikala i obične veze za listanje. Server koristi osnovne podatke objavljenih proizvoda za filtere, a fotografije i detalje samo za izabranu stranu.
- Prošli su Next build, TypeScript, ESLint, `npm.cmd run test:catalog -- --http` i novi `npm.cmd run test:listing` iz web/ uz pokrenutu aplikaciju. Test sa 15 privremenih artikala proverio je pretragu, redosled, cenu, dostupnost, dve strane, skrivene nacrte i grešku 404. Probni zapisi su uklonjeni. Ostalo je 9 javnih proizvoda. U Chromeu su proverene širine 320–1440 px, filteri mišem i tastaturom, meni na telefonu, promena prikaza, nevažeći raspon, prazna pretraga, istorija, korpa, omiljeni, canonical i og:url i prikaz sa smanjenim kretanjem.
- Pokrenut je lokalni next start na 127.0.0.1:3100. Po potrebi posle restarta iz web/ koristiti `npm.cmd run db:start`, zatim `npm.cmd run dev`. Dopunjeni su PROJEKAT.md i web/README.md. Nema novih paketa, migracija, promene DNS-a ili objave.
- **Ograničenja** — nema provere na fizičkom telefonu ili sa stvarnim asortimanom od preko 200 artikala. Pre produkcije proveriti performanse velikih fotografija i SITE_URL. Korpa i omiljeni su i dalje privremeni. Poručivanje i slanje imejla nisu povezani.
- **Sledeće** — pregled sa klijentom, pa trajna korpa i poručivanje pouzećem. Za obračun potvrditi iznos poštarine do i uključujući 10.000 RSD i adresu za obaveštenja. Za prenos i dalje nedostaju konačne kategorije, originalne fotografije i potvrda načina izvoza.

## 20. decembar 2026. | Čelik 2.0 — stranica pojedinačnog proizvoda

- Prema korisniku klijent je zadovoljan panelom. Novi [Crni Greben](http://127.0.0.1:3100/noz/crni-greben) i [Senka](http://127.0.0.1:3100/noz/senka) koriste isti šablon sa podacima iz Payload-a. Sačuvani su snimci [velikog ekrana](docs/proizvod-celik/model-greben.jpg), [detalja](docs/proizvod-celik/model-detalj.jpg) i [mobilnog prikaza](docs/proizvod-celik/model-mobile.jpg).
- U web/src su promenjeni app/(store)/noz/[slug]/page.tsx, catalog.ts, components/Store.tsx i common.tsx. Dodati su product.css i components/ProductDetails.tsx. Galerija ima prikaz preko celog ekrana, zumiranje, tastaturu, prevlačenje i animacije koje poštuju podešavanje za smanjenje pokreta. Uz jednu dovoljno veliku sliku dodatni prikazi su uvećani delovi iste fotografije. Količina i ukupan iznos se prenose u probnu korpu. Do četiri dostupna predloga daju prednost istim kategorijama.
- Dopunjeni su PROJEKAT.md, web/README.md i web/scripts/check-catalog.ts. Prošli su Next build, TypeScript, ESLint i `npm.cmd run test:catalog -- --http` iz web/. Provereni su nacrt i nepostojeća putanja sa statusom 404, cena posle objave, više slika, dugačak naziv, dostupnost, preporuke, canonical i og:url, omiljeni i dodavanje više komada. U Chromeu su proverene širine 320–1440 px, emulacija dodira i smanjenje pokreta. Privremeni proizvodi su uklonjeni, u javnom katalogu je 9 probnih proizvoda.
- Lokalna verzija radi na portu 3100. Posle restarta po potrebi iz web/ pokrenuti `npm.cmd run db:start`, pa `npm.cmd run dev`. Nema novih zavisnosti, migracija ili izmena produkcije. Pre produkcije podesiti SITE_URL, proveriti indeksiranje i zameniti probni sadržaj odobrenim fotografijama i opisima.
- **Ograničenja** — nije testirano na fizičkom telefonu. Korpa i omiljeni i dalje traju do osvežavanja stranice. Slanje porudžbine i imejla još nije omogućeno.
- **Sledeće** — pregledati stranicu sa klijentom, zatim uskladiti katalog i kategorije sa Čelik 2.0, uključujući filtere i sortiranje. Za migraciju još čekamo konačne kategorije, odobrene fotografije i proveru WordPress izvoza.

## 20. decembar 2026. | Faza 4 — katalog u panelu Čelik 2.0

- Na zahtev korisnika prilagođeni su [panel](http://127.0.0.1:3100/admin) i [kategorije](http://127.0.0.1:3100/admin/collections/categories). Posle prijave otvara se katalog proizvoda. U PROJEKAT.md je upisana odluka o dizajnu, a u [web/README.md](web/README.md) kratko uputstvo. Sačuvani su prikazi [liste](docs/panel-celik/panel-proizvodi.jpg), [uređivanja](docs/panel-celik/panel-unos.jpg), [kategorija](docs/panel-celik/panel-kategorije.jpg) i [mobilnog unosa](docs/panel-celik/panel-mali-unos.jpg).
- Prilagođeni prikazi u web/src/components/admin koriste Payload prijavu, kontrolu pristupa, REST API i postojeću bazu. Izmenjeni su stranica administracije, admin.css i payload.config.ts. Bez novih zavisnosti ili migracija. Fotografije, članci, administratori i detaljna istorija verzija zadržavaju standardne Payload ekrane u tamnoj temi.
- Pretraga po nazivu i šifri, status, filter kategorija, redosled, kopiranje i grupna dodela ili uklanjanje kategorija. Nacrt se može sačuvati samo sa nazivom. Urednik može da doda kategoriju bez izlaska iz obrasca, otpremi više fotografija, odabere naslovnu ili objavi i nastavi sa istim kategorijama.
- Prošli su Next build, TypeScript, ESLint i test:catalog -- --http. U Chromeu su provereni prijava, lista, nacrt, objava, kopiranje sa novom šifrom i URL oznakom, unos sledećeg artikla, nova kategorija iz obrasca, biblioteka, otpremanje dve slike i ponovno učitavanje, grupno dodavanje i zaštita poslednje kategorije. Proveren je uzak prikaz od 375 i 390 piksela. Dodatna proba sa 201 privremenim nacrtom obuhvatila je pretragu i grupnu dodelu kategorije za 40 označenih artikala na dve strane. Privremeni zapisi i otpremljene kopije fotografija su uklonjeni.
- Lokalni server je pokrenut na 127.0.0.1:3100. Posle restarta iz web/ pokrenuti `npm.cmd run db:start` i `npm.cmd run dev` ako servisi već ne rade. Nema izmena stare prodavnice ili DNS-a.
- **Ograničenja** — katalog učitava podatke svih zapisa za filtriranje na klijentu. Grupne izmene se čuvaju redom, bez zajedničkog poništavanja. Nisu provereni rad na fizičkom telefonu, istovremene izmene više urednika i stvarni WordPress izvoz.
- **Sledeće** — dati klijentu da prođe unos, kopiranje i razvrstavanje, prikupiti povratne informacije i konačan spisak kategorija. Potom probati prenos po jednog proizvoda, kategorije i članka uz očuvanje prethodnih URL oznaka.

## 20. decembar 2026. | Faza 3 — lokalni sajt, panel i PostgreSQL

- Korisnik je usvojio Next.js, TypeScript, Tailwind CSS, Motion, Payload CMS i PostgreSQL. Inicijalizovan je lokalni Git sa glavnom granom main. Ažurirani su .gitignore, PROJEKAT.md, docs/PLAN.md i STATUS.md. Aplikacija i [uputstvo za rad](web/README.md) su u web/. Raniji prototipovi su sačuvani.
- [Sajt Čelik 2.0](http://127.0.0.1:3100/) i [panel](http://127.0.0.1:3100/admin) pokrenuti su lokalno na portu 3100 jer je 3000 bio zauzet. Za pregled je pokrenut next start u pozadini. Lokalni probni pristup je u admin-local.txt u korisničkoj fascikli OstricaTradicije izvan repozitorijuma. Administracija koristi srpsku latinicu.
- PostgreSQL 18.7 za Windows iz EDB arhive sa proverenim SHA-256 je u %LOCALAPPDATA%/OstricaTradicije. Lokalni server koristi 127.0.0.1 i port 55432. Baza ostrica_dev ima posebnog korisnika. Pokretanje po potrebi nakon restarta iz web/ sa npm.cmd run db:start i npm.cmd run dev. Prvo proveriti da li sajt već radi.
- Next.js 16.5.3 i Payload 3.97.0. Prva migracija je primenjena. Učitano 9 probnih proizvoda, 3 kategorije, 10 fotografija i 2 članka. Dostupni su unos i objava u panelu, naslovni slajder, kategorije, pretraga, proizvodi i članci. Probne cene su celi dinari. Promena cene u panelu postaje vidljiva nakon objave i ponovnog učitavanja stranice.
- Prošli su izgradnja, TypeScript, ESLint, ponovljeni seed, test:catalog i test:catalog -- --http. Test je proverio nacrt, objavu, izmenu cene na tri javne stranice i ostanak proizvoda u kategoriji nakon uklanjanja sa slajdera. Provereni su prijava u panel i prikaz kataloga kroz Chrome na računaru, uži prikaz sajta, pretraga, blog i probna korpa.
- Nije proverena instalacija iz čistog klona, prenos iz WordPressa ili prikaz na fizičkom telefonu. Korpa i omiljeni traju do osvežavanja. Nema stvarnog poručivanja, slanja imejla, prenosa na GitHub ni promene produkcije. Javno indeksiranje je isključeno za razvoj. Testni podaci i generisani model Crni Greben nisu za objavu.
- **Sledeće** — faza 4. Sa klijentom proći unos i kopiranje artikla, potom grupno razvrstavanje na preko 200 probnih zapisa i probni prenos po jednog proizvoda, kategorije i članka. Za kasnije poručivanje potvrditi tarifu do i uključujući 10.000 RSD i primaoca obaveštenja.

## 20. decembar 2026. | Čelik 2.0 izabran za nastavak

- Korisnik potvrđuje da [Čelik 2.0](docs/Celik-2.0.html) odgovara klijentovoj zamisli. Cilj je prodavnica sa sopstvenim panelom. Ažurirani [PROJEKAT.md](PROJEKAT.md) i [plan prve demonstracije](docs/PLAN.md) u odeljku 5, kao i ovaj zapis.
- Na disku su dokumentacija i prototipovi. Node.js, npm i Git su dostupni. Komande psql i docker nisu na PATH-u. Provera obuhvata lokalne veze i boje prototipa. Nisu kreirani web/, Git repozitorijum ili baza, niti su instalirani paketi. Nema aplikacije za pokretanje.
- Sledeće usaglasiti predloženi skup tehnologija i početak lokalnog razvoja. Prva demonstracija povezuje nacrt, objavu i izmenu cene u panelu sa početnom, kategorijom i stranicom proizvoda. Ostaju otvoreni tarifa dostave, obaveštenja, priprema kataloga i predaja domena. Stara prodavnica ostaje aktivna.

## 20. decembar 2026. | Faza 2 u toku — Čelik 2.0

- Završen je [animirani predlog početne stranice](docs/Celik-2.0.html). Otvara se direktno u pregledaču bez mreže i instalacije. [Izvorni prototip](docs/dizajn/celik-2.html) koristi celik-2.css, celik-2.js, assets/greben-demo.png i postojeće lokalne materijale. Dodati su snimci za računar, tablet i telefon. Posle izmena ponovo pripremiti samostalni HTML. Ranije verzije i ZIP ostaju nepromenjeni.
- Provereno u Chrome-u na 15 širina od 320 do 1920 px za sva tri slajda. Prošli su provera sintakse, animacije, smanjeno kretanje, tastatura za slajdove, simulirani dodir, pretraga, filteri, sortiranje, uvećanje, omiljeni, vodiči i probna korpa sa pragom dostave. Samostalni HTML radi bez mreže sa svim slikama i fontovima.
- Model Crni Greben i njegova generisana slika služe za prikaz dizajna. Nazivi i cene su probni. Omiljeni i korpa traju do osvežavanja. Nema slanja porudžbina ili veze sa produkcijom. Nisu provereni drugi pregledači i fizički mobilni uređaji.
- Sledeće prikupiti utiske o Čeliku 2.0 i potvrditi naslovni proizvod i fotografije sa klijentom. Ostaje razrada zasebnih stranica kategorije i proizvoda i toka unosa u panelu pre početka razvoja.

## 20. decembar 2026. | Faza 2 u toku — korisnikov favorit je Čelik

- [Čelik](docs/dizajn/02-celik.html) je osnova za razradu javnog sajta. Čeka se odobrenje klijenta. Ažurirani su PROJEKAT.md, docs/PLAN.md i STATUS.md. Sva tri prototipa ostaju sačuvana.
- Provera obuhvata lokalne veze i podudaranje palete sa stilovima prototipa. Izgled i funkcionalnost nisu menjani ni ponovo testirani.
- Sledeće razraditi kategoriju i stranicu proizvoda za telefon i računar, a zatim brz unos u panelu. Arhitektura ostaje predlog. Bez instalacija i kreiranja aplikacije.

## 20. decembar 2026. | Faza 2 započeta — Tri animirana predloga

- [Poređenje za računar i telefon](docs/dizajn/index.html) otvara [Šumu](docs/dizajn/01-suma.html), [Čelik](docs/dizajn/02-celik.html) i [Studio](docs/dizajn/03-studio.html). Pokretanje je lokalno otvaranjem index.html, bez servera ili instalacije. [ZIP za pregled](docs/Ostrica-Tradicije-predlozi.zip) raspakovati pre otvaranja.
- Novo u docs/dizajn/ su HTML, CSS, JS, snimci prikaza, materijali i [uputstvo sa izvorima](docs/dizajn/PROCITAJ.md). Na postojećem sajtu logo je tekst. Sačuvani su HTML isečak, favicon i izveden [SVG sa ugrađenim fontom](docs/dizajn/assets/logo.svg). Fotografije su sa javnog sajta. Pre objave proveriti prava i tačne podatke o artiklima.
- Chrome bez mreže, širine 320, 390, 768 i 1440 px, bez horizontalnog preliva stranice i neuspelog učitavanja slika. Provereni animirani i smanjeni pokreti, promena slajdova, pretraga, filteri, članci, meni i privremena korpa. Provereni sadržaj ZIP-a i sintaksa skripte. Nisu testirani fizički telefoni i drugi pregledači. Ovo su prototipovi sa probnim podacima bez slanja porudžbina. Nema nove aplikacije, paketa ili izmene produkcije.
- **Sledeće** — izbor koncepta sa korisnikom i klijentom, zatim skice kategorije, proizvoda i unosa u panelu. Dizajn i tehnologije još nisu usvojeni. Otvorena pitanja faze 1 ostaju u PROJEKAT.md.

## 20. decembar 2026. | Faza 1 u toku — odgovori klijenta

- Ažurirani [zahtevi klijenta](PROJEKAT.md), [plan razvoja](docs/PLAN.md) i STATUS.md. Klijent ima preko 200 proizvoda, oko 40 na sajtu. Prioritet su unos i kategorije. Zalihe i varijante se odlažu. Logo ostaje uz novi identitet. Originalne fotografije postoje.
- Samo pouzeće i kurirska dostava. Besplatno preko 10.000 RSD, na samom pragu se plaća. Sadašnja adresa za poruke je u PROJEKAT.md. Nema prenosa starih porudžbina. Prethodni programer ima pristup domenu i hostingu i najavio je predaju domena nakon završetka projekta.
- Predlozi za dogovor su grupna dodela kategorija, kopiranje u nacrt, ručno uključivanje poručivanja i kupovina bez naloga. Arhitektura i konkretan dizajn čekaju usaglašavanje.
- Provere dokumentacije obuhvataju usklađenost zahteva, primere za prag dostave i lokalne veze. Nema aplikacije ni komande za pokretanje. Nisu provereni izvoz, tarifnik, tok imejla ili DNS. Bez instalacija, objavljivanja i izmena produkcije.
- **Sledeće** — zatražiti spisak kategorija i primer podataka o artiklima, logo i nekoliko fotografija. Skicirati listu i unos u panelu, mobilnu kategoriju i proizvod. Za obračun potvrditi cenu dostave do i uključujući 10.000 RSD.

## 20. decembar 2026. | Faza 0 završena — analiza i planiranje

**Sledeći korak je faza 1.** Potvrditi tok porudžbine, izvor zaliha i varijante, plaćanje i dostavu, mogućnost izvoza iz WordPressa, identitet brenda, budžet i održavanje. Potom usaglasiti mobilne skice kategorije i proizvoda. Bez instaliranja paketa i stvaranja aplikacije dok korisnik ne odobri početak razvoja.

- Pročitano svih šest početnih dokumenata, uključujući svih sedam strana SEO PDF-a. Pregledane su javna početna i isporuka i proverena tehnička dokumentacija Payload-a. Nije ponovljena cela SEO analiza.
- Dodat [radni plan](docs/PLAN.md) sa predlogom arhitekture, foldera, modela podataka, dizajna, testova, faza i pitanja za klijenta. Ažuriran je STATUS.md. PROJEKAT.md ostaje merodavan za potvrđene odluke. Predlog još nije usvojen.
- Windows 10 Pro 22H2 x64, PowerShell 7.7.0. Uspeli su `node --version` (v26.13.1), `npm --version` i `npm.cmd --version` (11.20.0) i `git --version` (2.56.1.windows.1). Node ispunjava objavljeni uslov Payload-a.
- `git rev-parse --show-toplevel` potvrđuje da trenutni direktorijum nije deo Git repozitorijuma. PostgreSQL i Docker nisu pronađeni preko PATH-a, servisa, proverenih lokacija i evidencije instalacija. WSL distribucije i udaljene baze nisu proveravane.
- Nema aplikacije ni komande za njeno pokretanje. Nisu instalirani paketi, kreirani Git ili baza, pokretani aplikacioni testovi ni menjani produkcija i DNS. Nisu provereni WordPress izvoz, vlasništvo nad nalozima i stvarni tok porudžbina.

## Prethodni zapis o prenosu (istorija)

20. decembar 2026. | Pripremljen prenos iz ChatGPT-a u Codex.

Završeno je istraživanje javnog sajta. Poslednja odluka korisnika je da se razvoj nastavlja u Codexu. Arhitektura i obim još nisu zaključeni. Originalni SEO izveštaj nalazi se u docs/.

## Prvi zadatak

Pročitaj AGENTS.md, PROJEKAT.md i docs/SEO.md. Pregledaj lokalnu fasciklu i proveri raspoložive Node.js, npm i Git verzije. Sažmi šta je potvrđeno, predloži prvi lokalni korak i izdvoji odluke koje menjaju izbor tehnologije. Za ovu inicijalnu proveru ne menjaj fajlove i ne instaliraj pakete.

## Zapis za naredni razgovor

Posle svakog većeg koraka dodaj datum, odluke, promenjene fajlove, komande za pokretanje, rezultate provera i sledeći zadatak. Navedi otvorena pitanja bez lozinki i podataka o kupcima.
