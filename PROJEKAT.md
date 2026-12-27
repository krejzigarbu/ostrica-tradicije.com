# Oštrica Tradicije | Zahtevi i odluke

## Potvrđeno 20. decembra 2026.

- Klijent želi potpuno nov sajt i kontrolu nad njim. Postojeća prodavnica je https://ostrica-tradicije.com/ i cilja Srbiju, uz srpski jezik i cene u RSD.
- Klijent ima samo pristup administratorskom panelu WordPressa. Nema izvorni kod starog Next.js sajta niti pristup njegovom GitHub repozitorijumu.
- Prema korisniku, nema WooCommerce, Google Search Console ni Google Analytics. Stari javni sajt pokazuje tragove Next.js aplikacije i WordPress medija.
- Korisnik želi nastavak kroz Codex na računaru. Centralna ideja je da klijent samostalno uređuje proizvode, kategorije i blogove.
- Završena je javna SEO analiza. Lokalna aplikacija je u web/. Postojeći sajt ostaje aktivan do posebno odobrene zamene.

## Dopuna klijenta od 20. decembra 2026.

- Asortiman obuhvata preko 200 proizvoda. Na sajtu ih je po proceni klijenta oko 40. Prioritet su jednostavan unos ostalih artikala i organizacija proizvoda i kategorija. Vođenje zaliha i varijante trenutno nisu prioritet.
- Na ostricatradicije@gmail.com stižu poruke i odabrana je za nove porudžbine (odluka od 26. decembra).
- Plaćanje je isključivo pouzećem. Isporuka ide kurirskim službama. Besplatna dostava važi za porudžbine preko 10.000 RSD. Na tačno 10.000 RSD dostava se plaća. Tarifa do i uključujući prag još nije poznata.
- Postojeći logo ostaje. Klijent želi potpuno nov, moderniji vizuelni identitet oko tog znaka. Originalne fotografije postoje.
- Prethodni programer ima pristup domenu i hostingu. Prema dogovoru ustupiće domen posle završetka projekta. Prenos još nije obavljen. Preuzimanje starog hostinga nije dogovoreno.
- Mogućnost izvoza proizvoda iz WordPressa još nije potvrđena. Prethodne porudžbine se ne prenose.

## Vizuelni pravac | 20. decembar 2026.

Prema povratnoj informaciji korisnika, [Čelik 2.0](docs/Celik-2.0.html) odgovara onome što je klijent tražio. Usvojen je kao vizuelni pravac početne stranice i osnova za ostale javne ekrane. Zadržavamo postojeći logo. Klijent želi izradu prodavnice i administrativnog panela.

Korisnik je odabrao Čelik 2.0 i za administrativni panel. Prioritet su brz unos proizvoda i jednostavna organizacija kategorija sa računara i telefona.

Korisnik je preneo da je klijent zadovoljan panelom i zatražio isti vizuelni pravac za stranicu pojedinačnog proizvoda, sa naglaskom na fotografije i animacije. Konkretan prikaz detalja je lokalni predlog za pregled.

Korisnik želi Čelik 2.0 i za katalog i stranice kategorija, uz filtere, sortiranje i animacije. Lokalna verzija koristi kategorije, cenu, dostupnost i pretragu po nazivu ili šifri. Dodatne osobine za filtriranje, poput materijala, zavise od podataka koje klijent može da obezbedi.

Prototip prikazuje probne podatke i generisanu fotografiju modela Crni Greben. Za objavu treba odabrati stvarne proizvode i odobrene fotografije. Funkcije prototipa poput omiljenih proizvoda ostaju predlozi dok se ne usaglasi obim prve verzije.

## Usvojena arhitektura | 20. decembar 2026.

Korisnik je odobrio početak lokalnog razvoja. Jedna aplikacija u web/ koristi Next.js App Router, TypeScript, Tailwind CSS i Motion. Payload CMS pruža administraciju na /admin, prijavu i uređivanje sadržaja. PostgreSQL je baza, a šema i migracije se vode preko Payload adaptera. Za razvoj koristimo npm i lokalni Git u korenu projekta.

Za ovu Windows instalaciju PostgreSQL je u korisničkoj fascikli izvan projekta. Izbor produkcionog hostinga i skladišta slika ostaje otvoren. Vlasništvo nad nalozima, izvoz i proba vraćanja kopije su deo predaje.

## GitHub | 27. decembar 2026.

Korisnik je odobrio slanje celog projekta, uključujući dokumentaciju i prototipove, u javni repozitorijum [krejzigarbu/ostrica-tradicije.com](https://github.com/krejzigarbu/ostrica-tradicije.com) na granu `main`. Lozinke, ključevi, lokalna baza, lični podaci kupaca i puni WordPress izvozi ostaju van Gita. Prilikom predaje proveriti da klijent ima kontrolu nad repozitorijumom. Objavljivanje sajta i promene DNS-a zahtevaju zaseban nalog.

## Probno okruženje na Vercelu | 27. decembar 2026.

Korisnik je izabrao zasebnu PostgreSQL bazu na besplatnom Neon planu za testiranje projekta `web` na Vercelu. Koristiti isključivo probne podatke. Lokalna baza ostaje na računaru, a tajne za test okruženje ostaju van repozitorijuma. Izbor produkcionog hostinga, trajnog skladišta fotografija i prelazak sa stare prodavnice ostaju odvojene odluke.

Korisnik je odobrio povezivanje i pokretanje probnog sajta na Vercelu. Projekat `web` koristi Neon `neon-coral-window` i za javne probne fotografije Vercel Blob `ostrica-tradicije-test`. Vercel okruženje Production za `main` ovde označava probni sajt na adresi `vercel.app`. Sajt na domenu klijenta ostaje aktivan. Probna tarifa je 500 RSD, bez stvarnog slanja imejlova i isporuke.

## Korpa i porudžbine | 20. decembar 2026.

Korisnik je odobrio razvoj korpe, poručivanja i upravljanja porudžbinama u stilu Čelik 2.0. Lokalno je primenjena kupovina bez registracije uz jedan obrazac, obavezne podatke za isporuku i opcioni imejl. Cena se računa na serveru u celim dinarima. Kurirska dostava je besplatna isključivo preko 10.000 RSD. Iznos od 500 RSD za manje porudžbine i za sam prag služi samo za probu u lokalnoj bazi. Čekamo potvrđenu tarifu.

Predloženi statusi obrade i zasebno praćenje naplate su dostupni za lokalnu proveru u panelu. Pravila obrade i politika čuvanja podataka još nisu potvrđeni.

## Imejlovi posle poručivanja | 26. decembar 2026.

Korisnik je potvrdio da imejl kupca ostaje opcion. Prodavac dobija obaveštenje o svakoj novoj porudžbini na ostricatradicije@gmail.com. Kupac koji ostavi adresu dobija potvrdu prijema. Prodavac naknadno potvrđuje porudžbinu. Izmena statusa ne pokreće novo slanje.

Lokalna implementacija koristi preglede poruka bez slanja. Za produkciju je predviđen Resend sa adresom porudzbine@ostrica-tradicije.com i odgovorima kupaca na postojeći Gmail. Za aktiviranje su potrebni klijentov nalog, verifikacija domena, serverska konfiguracija i odobrena proba. Produkcija i DNS ostaju zaseban posao.

## Blog | 21. decembar 2026.

Korisnik je izabrao naziv „Blog“ za sajt i panel. Pojedinačne objave su članci. Odobren je stil Čelik 2.0, uz animacije, povezane proizvode i samostalno uređivanje iz panela. Adrese su `/blog` i `/blog/[slug]`. Lokalni predlog koristi teme, redosled isticanja, poglavlja sa fotografijama i savetima, automatski sadržaj i proizvode koje urednik bira iz kataloga. Probne tekstove, fotografije i veze sa modelima treba potvrditi ili zameniti pre objave.

## O nama | 21. decembar 2026.

Korisnik je dostavio tekst za stranicu `/o-nama` i zatražio stil Čelik 2.0 sa animacijama. Oštrica Tradicije je porodična prodavnica koja od 2013. bira noževe proverenih proizvođača. Noževe ne proizvodi sama. U ponudi su kuhinjski, lovački, sportski i noževi za svakodnevnu upotrebu.

Lokalni predlog omogućava uređivanje teksta, istaknute godine i dve slike u panelu. Naslovna ilustracija je generisana, a druga fotografija je iz postojećih materijala. Pre objave sa klijentom odabrati odobrene fotografije.

## Kontakt | 21. decembar 2026.

Korisnik je zatražio stranicu Kontakt u stilu Čelik 2.0 sa animacijama. Dostavljeni javni kontakti su ostricatradicije@gmail.com, Instagram [@ostrica.tradicije](https://www.instagram.com/ostrica.tradicije/) i [Facebook stranica](https://www.facebook.com/share/1DJDWovg72/?mibextid=wwXIfr). Izmena javnog kontakta ne menja primaoca obaveštenja o porudžbinama.

Lokalni predlog na `/kontakt` omogućava direktno otvaranje aplikacije za imejl, kopiranje adrese i odlazak na društvene mreže. Uvod, kontakti i fotografija uređuju se u panelu. Fotografija je iz postojećih materijala. Pre objave potvrditi njen izbor i proveriti da li se dostavljeni Facebook link za deljenje otvara bez prijave.

## Dostava i plaćanje | 21. decembar 2026.

Korisnik je zatražio stranicu „Dostava i plaćanje“ u stilu Čelik 2.0 sa animacijama. Lokalna stranica `/dostava-i-placanje` opisuje kurirsku dostavu u Srbiji i plaćanje isključivo pouzećem. Iznos dostave računa se po istom pravilu kao u korpi. Na tačno 10.000 RSD dostava se plaća, a preko tog iznosa je besplatna.

Lokalni predlog sadrži tabelu cena i tri koraka od izbora proizvoda do preuzimanja. Uvod, opis koraka i naslovna slika uređuju se u panelu. Ilustracija paketa je generisana za prikaz dizajna. Potvrditi sliku i stvarnu tarifu pre objave. Rokovi isporuke i konkretna kurirska služba nisu potvrđeni.

## Reklamacije, uslovi i privatnost | 21. decembar 2026.

Korisnik je zatražio tri stranice po smernicama iz [starih uslova](https://ostrica-tradicije.com/uslovi-koriscenja) i [politike privatnosti](https://ostrica-tradicije.com/politika-privatnosti). Lokalni nacrti su na `/reklamacije-i-povracaj`, `/uslovi-kupovine` i `/politika-privatnosti`. Stara putanja `/uslovi-koriscenja` ima trajno preusmerenje na nove uslove. Podnožje i pregled porudžbine vode do sva tri dokumenta.

Predlog za panel je zajednički odeljak „Pravila kupovine“. Opšti imejl dolazi iz Kontakta. Tekstovi i postupak potvrde porudžbine su nacrti. Pre objave proveriti stvarne podatke prodavca, pravila prijema reklamacija i povraćaja, poreklo artikala i politiku čuvanja i deljenja podataka. [Izvori i spisak za proveru](docs/pravila-celik/PROVERA.md).

## Česta pitanja | 21. decembar 2026.

Korisnik je zatražio stranicu po smernicama sa [starog sajta](https://ostrica-tradicije.com/cesta-pitanja). Zadržana je adresa `/cesta-pitanja`. Lokalni predlog sadrži 13 pitanja u četiri teme sa pretragom, filterima, odgovorima na otvaranje i uređivanjem iz panela.

Stara stranica navodi prag od 8.000 RSD. Primenjen je potvrđeni prag iz korpe, sa besplatnom dostavom isključivo preko 10.000 RSD. Pre objave potvrditi rokove, poručivanje telefonom i porukama, mogućnost izmena i otkazivanja, inostrane isporuke, termine i količinske popuste. Na staroj stranici roba je opisana kao replike. Proveriti konkretne artikle i uskladiti odgovor sa potvrđenim podacima o poreklu.

## Zajedničko podnožje | 21. decembar 2026.

Korisnik je zatražio podnožje u stilu Čelik 2.0 sa animacijama i vezama ka svim izrađenim stranicama. Lokalni predlog prikazuje javne stranice, objavljene kategorije, kontakt kanale, korpu, omiljene proizvode i poručivanje. Pod „Modeli i članci“ otvara se pretraživ spisak svih objavljenih proizvoda i tekstova. Učitava se na zahtev, tako da rast kataloga ne produžava svaku stranicu. Podaci se uređuju u postojećim odeljcima panela.

## Zajedničko zaglavlje | 21. decembar 2026.

Korisnik je zatražio zaglavlje u stilu Čelik 2.0 sa animacijama i mobilnim menijem. Lokalni predlog na računaru otvara kategorije sa fotografijama iz kataloga, a do širine od 960 px prikazuje bočni meni sa pretragom, kategorijama i informacijama za kupce. Omiljeni proizvodi i korpa su dostupni na svim širinama. Zahtev ne menja uslove dostave ni funkcije administracije.

## Predloženi obim

1. Urednik samostalno dodaje, menja, pregleda i arhivira proizvode, kategorije i članke. Predlog za brži unos je kopiranje u nacrt, višestruko dodavanje slika, grupna dodela kategorija, pretraga i filteri. Slug i SEO vrednosti ponuditi automatski uz mogućnost izmene.
2. Javni sajt sadrži početnu, kategorije, detalj artikla, blog, pretragu, kontakt i informacije o prodavcu, dostavi i privatnosti. Urednik upravlja i zajedničkim kontakt podacima.
3. Predlog je kupovina kao gost, serverski obračun iznosa i dostave, beleženje novih porudžbina u panelu i potvrde imejlom. U prvoj verziji predlažemo ručni prekidač dostupnosti, bez brojanja zaliha, varijanti i direktne integracije sa kuririma.
4. Dodatne opcije za kasnije su pregled prometa, grupe korisničkih dozvola, akcije, zakazivanje objava, masovni uvoz, uređivanje početne i SEO provere.
5. Ponuda u ranijem razgovoru i rokovi bili su ilustrativni. Budžet, rok i detalji ostalih ekrana još su otvoreni.

## Migracija i kontrola

- Pre prelaska dogovoriti sa prethodnim programerom pristup registraru i DNS-u, kontrolu domena na klijentovom nalogu, očuvanje postojećih zapisa i privremeni rad starog sajta tokom prelaska. Razvoj može početi lokalno nakon usaglašavanja arhitekture i dizajna.
- Pregledati meni WordPressa, dodatke i strukturu artikla na anonimizovanom primeru. Utvrditi gde su proizvodi, kategorije, slike i cene. Custom post type i ACF su mogućnosti. Iz izvoza izostaviti porudžbine i podatke kupaca.
- Proveriti Tools > Export. Ako je izvoz upotrebljiv, probno preneti jedan proizvod, jednu kategoriju i jedan članak sa slikama. Ako nije, preneti postojeći katalog ručno ili iz pripremljene tabele. Uporediti sadržaj i URL-ove pre i posle prenosa. Odvojeno planirati unos ostatka asortimana.
- Zadržati domen i postojeće korisne putanje. Napraviti mapu URL-ova i proveriti promene, rezervnu kopiju i plan vraćanja pre produkcije. Testni sajt zaštititi od javnog indeksiranja.
- Klijent treba da kontroliše domen, naloge, Git repozitorijum, hosting, bazu, medije, analitiku i kopije. Dokumentovati lokalno pokretanje, isporuku, izvoz i postupak oporavka.
- Pre objavljivanja proveriti poreklo artikala, pravo korišćenja fotografija i tačnost navoda o robnim markama. Na starom sajtu FAQ i uslovi pominju replike.

## Otvorene odluke

- Koje kategorije pokrivaju ceo asortiman i postoji li spisak sa nazivima, šiframa, cenama i vezom do fotografija? Koliko proizvoda treba da bude dostupno pri pokretanju?
- Kako se određuje poštarina do i uključujući 10.000 RSD? Ko obrađuje nove porudžbine?
- Da li je moguć izvoz iz WordPressa? Ko vodi DNS i kako će se sprovesti predaja domena? Ko održava aplikaciju i koliki su budžet i rok?

## Dokumentacija

- docs/PLAN.md sadrži radni predlog arhitekture, dizajna i faza razvoja.
- docs/RAZGOVOR.md čuva početne poruke korisnika i sažetke odgovora.
- docs/SEO.md izdvaja provere za razvoj.
- docs/Ostrica-Tradicije-SEO-analiza.pdf sadrži originalni izveštaj sa linkovima.
- STATUS.md služi za nastavak rada kroz nove razgovore.
