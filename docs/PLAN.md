# Oštrica Tradicije | Predlog arhitekture i plan razvoja

20. decembar 2026. · Usvojena arhitektura i plan razvoja

## 1. Usvojena tehnička osnova

Jedna Next.js aplikacija, jedan Git repozitorijum u korenu projekta i jedna PostgreSQL baza po okruženju. Javni sajt i prilagođeni Payload panel na `/admin` dele modele podataka. Pravila prodaje su zaseban deo iste aplikacije. Stara prodavnica radi do odobrenog prelaska. Način prenosa kataloga zavisi od provere WordPress izvoza.

**Potvrđeno** — nov sajt, klijentova kontrola nad projektom, samostalno uređivanje proizvoda, kategorija i bloga, Srbija, srpski latinicom i RSD. Klijent prema prethodnom razgovoru ima samo WordPress administraciju, bez koda i repozitorijuma starog sajta. Prema istom izvoru nema WooCommerce, Search Console ni Analytics. Pristupi nisu nezavisno provereni.

**Dopuna klijenta** — preko 200 proizvoda u ponudi, oko 40 na sajtu. Prioritet su brz unos i pregledna organizacija. Logo ostaje uz nov vizuelni identitet i originalne fotografije. Plaćanje je samo pouzećem. Dostava je kurirska i besplatna preko 10.000 RSD. Prethodne porudžbine se ne prenose.

**Predlog prve verzije** — kupovina kao gost, ručna obrada novih porudžbina u panelu, obaveštenja imejlom i ručna dostupnost artikla bez praćenja količine i varijanti. Odložiti naloge kupaca, direktnu integraciju sa kuririma, kupone i složene izveštaje.

**Šta bi promenilo preporuku** — ako su obavezni postojeći magacin, kartice, složene varijante ili fiskalna integracija, prvo proveriti dokumentaciju tih sistema i odrediti ko vodi cenu, stanje i porudžbinu. Ako nema budžeta za održavanje Node aplikacije, baze i medija, ponovo uporediti ukupan trošak sa standardnom prodavnicom na WooCommerce-u pre razvoja. Prilagođeni panel zahteva dugoročno tehničko održavanje.

## 2. Tehnički okvir

| Deo | Predlog i odgovornost |
| --- | --- |
| Javni sajt | Next.js App Router, TypeScript u strogom režimu i Tailwind CSS. Server isporučuje sadržaj, cenu, linkove i metapodatke. Interaktivni delovi su galerija, filteri i korpa. |
| Panel | Payload sa sopstvenim brendiranjem, nazivima polja na srpskom, pregledom pre objave, nacrtima, arhivom i prilagođenim prikazom porudžbina. Prijava zaposlenih kroz Payload. |
| Podaci | Zvanični adapter `@payloadcms/db-postgres` već koristi Drizzle. Šema polazi od Payload kolekcija i globalnih podešavanja. Verzije migracija i generisane TS tipove čuvati uz kod. Bez dodatnog ORM-a. |
| Pristup | Server koristi Payload Local API. Na javnim i korisničkim pozivima eksplicitno uključiti proveru dozvola kroz `overrideAccess: false` i proslediti identitet kada postoji. Ograničiti i direktni API. Nacrti, interni izvori i porudžbine nisu javni. |
| Prodaja | Predlog je namenski modul za pouzeće. Čuvati nove porudžbine u bazi, a promene statusa voditi u panelu. Ponovo proceniti Payload Ecommerce ako se proširi obim prodaje. |
| Slike i imejl | U razvoju probni mediji i presretanje testnih poruka. Za produkciju trajno skladište kompatibilno sa S3 i servis za transakcioni imejl pod kontrolom klijenta. Originali odvojeni od aplikacije. |
| Rad i održavanje | Lokalno, zaštićeno probno okruženje i produkcija imaju odvojene baze, medije i tajne. Predlog za produkciju je Node hosting sa upravljanim PostgreSQL-om. Izbor dobavljača sledi posle procene mesečnih troškova i podrške. |

**Kompatibilnost** — na dan provere [Payload navodi](https://payloadcms.com/docs/getting-started/installation) Node.js `^22.23.5 || ^24.22.3 || >=26.13.1`. Instalirani v26.13.1 odgovara, a [Node 26 je LTS](https://nodejs.org/en/about/previous-releases). Predlog je npm i podržano zakrpljeno izdanje Next.js 16 od 16.4.5 do ispod 17. Pri odobrenom pokretanju proveriti zahteve konkretnih izdanja Payload-a, Next-a, React-a i adaptera, uskladiti Payload pakete i sačuvati `package-lock.json`. Na ovom računaru su povezani Next.js 16.5.3, Payload 3.97.0 i PostgreSQL 18.7. Prošli su lokalna izgradnja, prijava i provera kataloga.

Tehnička osnova je opisana u dokumentaciji za [panel](https://payloadcms.com/docs/admin/overview), [prijavu](https://payloadcms.com/docs/authentication/overview), [Local API](https://payloadcms.com/docs/local-api/overview), [Postgres](https://payloadcms.com/docs/database/postgres), [transakcije](https://payloadcms.com/docs/database/transactions) i [Ecommerce](https://payloadcms.com/docs/ecommerce/overview).

## 3. Predložena struktura projekta

Lokalna aplikacija je u web/. Prikaz opisuje ciljne module. Stvarno stanje i komande proveriti u web/ i STATUS.md.

```text
ostrica-tradicije.com/
├── AGENTS.md
├── PROJEKAT.md
├── STATUS.md
├── docs/                           postojeća dokumentacija, plan i buduća uputstva
└── web/
    ├── public/                     statični elementi identiteta
    ├── src/
    │   ├── app/
    │   │   ├── (store)/            početna, kategorije, noz, blog, korpa i ostale rute
    │   │   ├── (payload)/          admin i API rute prema Payload šablonu
    │   │   ├── sitemap.ts
    │   │   └── robots.ts
    │   ├── components/             zajedničke komponente prikaza
    │   ├── collections/            definicije kolekcija
    │   ├── globals/                prodavac, navigacija i dostava
    │   ├── access/                 dozvole po ulozi i operaciji
    │   ├── modules/
    │   │   ├── catalog/            upiti, pretraga, filteri
    │   │   ├── commerce/           cene, dostava, porudžbine i statusi
    │   │   └── seo/                URL-ovi, metapodaci i strukturirani podaci
    │   ├── integrations/           mediji, imejl i odobreni spoljni servisi
    │   ├── migrations/             verzionisane promene baze
    │   └── payload.config.ts
    ├── scripts/                    ponovljiv uvoz i poređenje rezultata
    ├── tests/                      jedinični, integracioni i testovi kroz pregledač
    ├── .env.example                imena promenljivih bez tajnih vrednosti
    ├── package.json
    └── package-lock.json
```

## 4. Logički model baze

Ovo su poslovni entiteti. Fizičke tabele, odnose, verzije i pomoćne zapise proveriti u generisanoj migraciji.

| Kolekcija ili podešavanje | Polja, veze i pravila |
| --- | --- |
| `users` | Zaposleni sa prijavom. Vlasnik upravlja nalozima i podešavanjima, urednik sadržajem, operater porudžbinama. Ista osoba po potrebi ima više ovlašćenja. |
| `products` | Jedinstveni slug, naziv, opis, potvrđene specifikacije, poreklo, interni izvor tvrdnji, galerija, SEO, status objave i arhiva. Više kategorija po proizvodu i više proizvoda po kategoriji. |
| `categories` | Jedinstveni slug, naziv, uvod, slika, redosled i SEO. Nadređenu kategoriju dodati samo uz potvrđenu hijerarhiju. |
| Cena i dostupnost | Na proizvodu čuvati cenu u parama, jedinstvenu šifru i predloženu oznaku „Može se poručiti“. Internu šifru ponuditi automatski ako je klijent nema. Težinu tražiti za obračun samo ako je potrebna po tarifi. Bez modela varijanti i evidencije količina na lageru u prvoj verziji. |
| `media` | Ključ originalne datoteke, dimenzije, opis kadra, poreklo i potvrda prava. Istu sliku može koristiti više zapisa. |
| `posts` i `pages` | Slug, naslov, sadržaj, naslovna slika, SEO, datum i status. Članci mogu povezati kategorije i proizvode. Stranice pokrivaju kontakt, dostavu, uslove i privatnost. |
| `siteSettings`, `shippingSettings` | Zajednički podaci o prodavcu, navigacija, istaknuti sadržaj i potvrđena pravila isporuke. Na svim ekranima prikaz iz istog izvora. |
| `orders` | Jedinstven broj i jedinstven ključ za ponovljeno slanje zahteva, minimalni podaci za isporuku, iznosi, valuta, način i stanje plaćanja, status obrade i vreme. Indeks po statusu i datumu. |
| Stavke porudžbine | Svaka stavka čuva šifru, naziv, jediničnu cenu u trenutku poručivanja i količinu. Kasnija promena proizvoda ne menja prethodno primljenu porudžbinu. |
| `orderEvents` i `notifications` | Istorija promene statusa sa vremenom i izvršiocem. Evidencija slanja potvrde i ponovnih pokušaja po porudžbini i vrsti poruke. |
| `redirects` i podaci uvoza | Jedinstvena stara putanja, provereno odredište i status. Jedinstvena kombinacija izvora, tipa i starog ID-a sprečava duplikate pri ponovljenom uvozu. |

**Tok kupovine** — korpa gosta čuva šifre i količine. Server proverava objavu, ručnu dostupnost i tražene količine, ponovo računa iznose i prikazuje promene kupcu pre potvrde. U jednoj transakciji sačuvati porudžbinu, stavke i zadatak za imejl. Slanje sledi posle upisa. Ponovljeni zahtev sa istim ključem vraća istu porudžbinu. Obaveštenje o prijemu razlikovati od potvrde da prodavac može da pošalje robu.

**Dostava** — predlog je da se poredi zbir cena artikala pre dodavanja poštarine. U parama je uslov za besplatnu isporuku `zbirArtikala > 1000000`. Isti prag iz podešavanja koristiti za obaveštenje na sajtu, korpu, obračun na serveru i imejl. Način obračuna plaćene dostave je otvoren.

| Vrednost artikala | Isporuka |
| --- | --- |
| 9.999 RSD | Plaća se po tarifi |
| 10.000 RSD | Plaća se po tarifi |
| 10.001 RSD | Besplatna |

Predloženi tok obrade je primljena → potvrđena → poslata → isporučena, uz pravila za otkazanu i vraćenu. Naplatu evidentirati odvojeno od isporuke. Tačne prelaze potvrđuje osoba koja obrađuje porudžbine.

## 5. Vizuelni pravac i prva radna verzija | Čelik 2.0

[Čelik 2.0](Celik-2.0.html) je odabrani pravac. [Izvorni prototip](dizajn/celik-2.html) koristi grafitnu podlogu (#101113), svetli tekst (#F7F6F3), narandžaste akcente (#FF5C24), Oswald za naslove i Manrope za sadržaj. Postojeći logo ostaje u fontu Ubuntu Light. Sačuvati prototip za poređenje sa radnom aplikacijom.

Na početnoj zadržati krupne fotografije i dijagonalne prelaze kao polazište. Za katalog predlažemo mirnije animacije kako bi kupci lako uporedili cene i karakteristike. Proveriti kontrast, čitljivost i prikaz sa smanjenim kretanjem na širinama 320, 390 i 1440 px.

| Ekran | Redosled i odluka koju proveravamo |
| --- | --- |
| Početna | Logo, navigacija, pretraga i korpa → izdvojeni modeli sa cenom i „Pogledaj model“ → kategorije → proizvodi → vodiči → kontakt i isporuka. Urednik bira redosled izdvojenih modela. Naziv i cena dolaze iz istog zapisa kao na stranici proizvoda. |
| Kategorija | Putanja, naslov, broj artikala, filteri po stvarnim osobinama i sortiranje. Kartice sa jednakim prostorom za sliku, naziv, cenu i dostupnost. Paginacija radi i bez JavaScript-a. |
| Proizvod | Galerija, naziv, šifra, cena, dostupnost, očekivani trošak isporuke i „Dodaj u korpu“. Ispod su tabela specifikacija, sadržaj pakovanja, poreklo i uputstvo za održavanje. Proveriti i rasprodat artikal. |
| Korpa i poručivanje | Količine, ukupan iznos sa dostavom, minimalna polja za kupovinu kao gost, oznaka „Plaćanje pouzećem“ i potvrda sa brojem porudžbine. Predvideti praznu korpu, grešku i promenu cene. |
| Panel | Prikazati sliku, naziv, šifru, cenu, kategorije, dostupnost i status objave. Omogućiti brz unos sledećeg artikla i pronalaženje porudžbine. |

### Predlog rada sa katalogom od preko 200 proizvoda

1. **Pronalaženje** — pretraga po nazivu i šifri, filter po kategoriji i statusu, prikazi „Bez kategorije“ i „Bez fotografije“. Kategorije prikazuju broj povezanih proizvoda.
2. **Unos** — u prvom prikazu naziv, cena, kategorije i fotografije. Opis, specifikacije i SEO mogu se dopuniti u nacrtu. Više slika dodaje se odjednom i bira se naslovna. Dugme „Sačuvaj i dodaj sledeći“ zadržava poslednju kategoriju uz mogućnost promene.
3. **Slični artikli** — „Kopiraj u nacrt“ prenosi kategorije i zajedničke specifikacije. Proveriti cenu, naziv i fotografije, dodeliti novu šifru i URL pre objave. Kopija ne menja original.
4. **Organizacija** — izabrati više artikala i dodati ili ukloniti kategoriju uz pregled broja izmena. Sačuvati ostale kategorije i pojedinačne URL-ove. Promena kategorije sama po sebi ne menja putanju proizvoda.
5. **Provera** — na preko 200 izmišljenih artikala pronaći proizvod, napraviti sličan nacrt, grupno razvrstati deset artikala i proveriti da neizabrani ostaju isti. Urednik treba da može samostalno da završi posao.

### Prva demonstracija rada panela i sajta

Predlog je povezati unos proizvoda sa javnim prikazom već u prvoj radnoj verziji. Za početak koristiti izmišljeni artikal i jednu kategoriju. Pre izrade usaglasiti arhitekturu i osnovne ekrane za unos, kategoriju i proizvod.

1. Urednik se prijavljuje na `/admin`, otvara kategoriju i čuva proizvod sa nazivom, cenom u RSD, opisom i fotografijom kao nacrt. Posetilac ne vidi nacrt ni putem direktne adrese.
2. Urednik pregleda proizvod, objavljuje ga i bira za početnu stranicu. Posetilac otvara isti artikal sa početne i iz kategorije na adresi `/noz/[slug]`. Sadržaj i cena se vide u početnom HTML-u.
3. Urednik menja cenu jednom. Proveriti ažuriranje na početnoj, u kategoriji i na proizvodu bez ručnog menjanja koda. Uklanjanje sa početne ne sme da ukloni artikal iz kategorije.
4. Urednik kopira proizvod u novi nacrt. Original ostaje objavljen. Posle ponovnog pokretanja aplikacije proveriti da su zapisi i fotografije sačuvani.

Za ovu demonstraciju nisu potrebni pristup domenu, stvarni podaci kupaca, izvoz WordPressa ili konačna tarifa dostave. Tarifu potvrditi pre završetka obračuna porudžbine.

## 6. SEO i provere za prihvatanje

Polazište su [sažetak](SEO.md) i [izveštaj od sedam strana](Ostrica-Tradicije-SEO-analiza.pdf). To su zapažanja na uzorku starog sajta. Raniji plan od 30 dana nije rok za izradu. Broj indeksiranih URL-ova, stvarne posete i prihod ostaju nepoznati.

- Zadržati `/noz/[slug]`, `/kategorije/[slug]` i `/blog/[slug]`. Na tri sporna primera iz sažetka uporediti stvarno stanje sa HTTP odgovorom, naslovom, cenom i sadržajem, sa praznim i popunjenim kešom. Objavljen i rasprodat artikal vraća 200 uz jasnu nedostupnost. Trajno premešten dobija direktan 301/308, uklonjen bez zamene 404/410, a privremeni kvar bez pouzdane kopije 503. Proveriti status pre početka slanja HTML-a.
- Za svih šest članaka iz uzorka uskladiti link, canonical, og:url i XML mapu. Primer je `/blog/columbia-nozevi`. Isključiti duple kose crte, ponovljeni brend, preusmeravanja u krug i preusmeravanja svega na početnu.
- U uzorku kategorije bilo je vidljivo 8 od 42 artikla pre interakcije. Omogućiti obilazak običnim linkovima sa sopstvenom kanonskom adresom po strani, npr. `?page=2`. Porediti skup pronađenih artikala sa aktuelnom objavljenom ponudom. Broj 42 nije fiksni cilj.
- Prva grupa kartica stiže u HTML-u. Rezervisati prostor za slike i listu. Stari mobilni laboratorijski rezultat kategorije bio je 77/100 uz CLS 0,651. Ponoviti po tri testa po šablonu, uporediti medijane i proveriti da se učitao pravi sadržaj. Ciljevi iz izveštaja su CLS ≤ 0,1, LCP ≤ 2,5 s i INP ≤ 200 ms. Stvarne posete pratiti odvojeno na 75. percentilu kada postoje podaci.
- Jedan jasan H1, logični podnaslovi, `sr-Latn`, imenovane komande, vidljiv fokus, rad tastaturom i precizni opisi slika. Odvojiti link proizvoda od komande za korpu. Product, Offer i BreadcrumbList moraju odgovarati vidljivim i potvrđenim podacima.
- Proveriti robots.txt, XML mapu i pravila za filtere. Iz mape izostaviti panel, korpu, interne pretrage i nacrte. Probni sajt zaštititi prijavom i isključiti indeksiranje. Po odobrenju podesiti Search Console i GA4 na klijentovim nalozima. Događaj kupovine evidentirati jednom po dogovorenom trenutku i broju transakcije. Odvojeno pratiti otkazana i preuzeta pouzeća.

## 7. Redosled razvoja i uslovi završetka

| Faza | Posao | Kada je završena |
| --- | --- | --- |
| 0 · Analiza | Dokumentacija, SEO, lokalno okruženje, tehnička izvodljivost i predlog. | Završeno za potrebe planiranja. Nema instalacije ili aplikacije. |
| 1 · Obim i podaci | Utvrditi kategorije, način pripreme kataloga, tarifu dostave, obradu porudžbina, odgovornosti, trošak i rok. | Usaglašen obim i tok porudžbine, odluke u PROJEKAT.md. |
| 2 · Dizajn | Mapa stranica, skice za telefon i računar, izgled ključnih ekrana, stanja greške i tok urednika. | Vlasnik prolazi od kategorije do potvrde i od nacrta do objave na skicama. Odobreni izgled i obim pre početka koda. |
| 3 · Tehnička osnova | Odobreno 20. decembra 2026. Kreirati Git i web/, instalirati lokalni PostgreSQL, povezati Payload, dodati prvu migraciju, probne podatke i automatske provere. | Iz čistog preuzimanja rade pokretanje, prijava, provera tipova, lint, test i produkcijska izgradnja. |
| 4 · Panel i probni prenos | Proveriti unos i grupni rad na probnom katalogu. Probno preneti proizvod, kategoriju, članak i slike iz raspoloživog izvora. | Urednik sam završava unos. Šifre, slike, adrese, cene i veze su proverene. Ako postoji automatizovan uvoz, ponavljanje ne stvara duplikate. |
| 5 · Javni sajt | Katalog, pretraga, proizvod, blog, kontakt, informacije i tehnički SEO. | Prolaze testovi statusa, adresa, paginacije, prikaza na telefonu i tastature iz odeljka 6. |
| 6 · Kupovina | Korpa, obračun kurirske dostave, pouzeće, imejl i statusi. | Provereni primeri iz odeljka 4, dvostruki klik, promena cene, ručno isključivanje poručivanja, kvar imejla i otkazivanje. |
| 7 · Proba prelaska | Zaštićeno okruženje, prenos sadržaja bez starih porudžbina, mapa URL-ova, provera prava, performansi i rezervnih kopija. | Upoređeni broj artikala, cene, slike i veze. Dokumentovani izuzeci. Uspešno vraćeni baza i mediji i uvežban povratak. Klijent prihvatio probu. |
| 8 · Objavljivanje | Poseban nalog vlasnika. Po završetku projekta koordinisati predaju domena, sačuvati kopiju, uskladiti izmene kataloga i prebaciti DNS. Proveriti poručivanje, imejl i indeksiranje. | U svakom trenutku jedan sistem prima nove porudžbine. Stare se dovršavaju u postojećem procesu. Proveren je plan povratka uz očuvanje novih porudžbina. |
| 9 · Predaja i praćenje | Obuka, pristupi, izvoz, uputstvo za oporavak, nadzor grešaka i dogovor o održavanju. Posle 28 punih dana pregled dostupnih SEO i prodajnih podataka. | Vlasnik sam uređuje sadržaj, izvozi podatke, upravlja nalozima i ima imenovanu osobu za oporavak. |

Po svakoj fazi dopuniti STATUS.md datumom, promenama, proverama, ograničenjima i sledećim korakom. Rok i cenu proceniti nakon prve faze. Objavljivanje i promene DNS-a zahtevaju zaseban nalog.

## 8. Šta treba dobiti od klijenta

### Za dogovor o arhitekturi i dizajnu

1. Koja je cena dostave do i uključujući 10.000 RSD i od čega zavisi?
2. Koje grupe proizvoda postoje u celokupnoj ponudi? Da li postoji tabela sa nazivima, cenama, šiframa i nazivima fotografija? Ko priprema artikle za prvo objavljivanje i koliko ih ulazi u početnu ponudu?
3. Da li ostricatradicije@gmail.com, gde sada stižu poruke, treba da prima i obaveštenja o novim porudžbinama? Ko potvrđuje, otkazuje i prati isporuku?
4. Da li odgovara kupovina bez naloga i ručna oznaka da se artikal može poručiti?
5. Zatražiti postojeći logo, po mogućnosti vektorski, i nekoliko originalnih fotografija različitih kategorija. Koje osobine kupac poredi pri izboru?
6. Ko uređuje sadržaj i ko sme da obrađuje porudžbine? Da li klijent želi brendirani Payload panel ili potpuno posebno nacrtane ekrane za određene radnje?
7. Koliki su budžet izrade, mesečni budžet, željeni rok i raspoloživost osobe za održavanje? Ko odobrava obim, dizajn i objavu?

### Za migraciju i predaju

- Zatražiti anonimizovani prikaz jednog artikla, dodataka i opcije Tools → Export. Ako je izvoz moguć, mapirati samo odabrani sadržaj. U suprotnom pripremiti ručni unos ili tabelu za oko 40 postojećih artikala, uz očuvanje adresa i povezivanje sa originalnim fotografijama. Za ostale artikle koristiti brz unos ili, ako već postoji tabela, razmotriti jednokratni uvoz sa pregledom grešaka.
- Pristup domenu i hostingu ima prethodni programer. Posle završetka projekta dogovorena je predaja domena. Pre puštanja potvrditi registrara, DNS, zapise za imejl, pristup klijentovom nalogu i raspoloživost starog sajta za povratak. Prenos starog hostinga nije potvrđen. Novi nalozi, kod, baza, mediji i kopije treba da budu pod kontrolom klijenta. Dogovoriti učestalost kopija i vreme oporavka.
- Dobiti tačne podatke o prodavcu, kontakt, uslove isporuke, povrata, reklamacija, privatnosti i čuvanja podataka. Potvrditi poreklo, brendove, navode o replikama, prava na slike i stvarnu namenu proizvoda pre objave. Ne pripisivati ribolovačku namenu bez potvrde.
- Sve lokalne probe raditi sa izmišljenim podacima. Puni izvozi, tajne, kopije i podaci kupaca ostaju van repozitorijuma. Pristup tražiti pozivnicom na nalog, bez slanja lozinki kroz dokumentaciju.
