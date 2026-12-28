# Oštrica Tradicije · lokalni razvoj

Next.js, TypeScript, Tailwind CSS, Motion i Payload dele jednu aplikaciju. Administracija je na [lokalnom panelu](http://127.0.0.1:3100/admin), a prodavnica na [početnoj strani](http://127.0.0.1:3100/).

## Probni sajt na Vercelu

Koren Vercel projekta je `web/`. Grana `main` pokreće Vercel Production za **probnu** prodavnicu, na zasebnoj adresi `vercel.app`. Za Vercel su potrebni `DATABASE_URL` iz Neon integracije, jak i stabilan `PAYLOAD_SECRET`, `SITE_URL` sa HTTPS adresom i `BLOB_READ_WRITE_TOKEN` iz javnog Vercel Blob skladišta za fotografije. Učitavati samo slike namenjene javnom prikazu. Lokalni razvoj bez Blob tokena i dalje koristi `web/media/`. Za postojeću lokalnu bazu pokrenuti `npm.cmd run migrate` pre korišćenja nove verzije.

Probni sajt koristi `OT_DEMO=1`, `ORDER_EMAIL_MODE=preview` i `DELIVERY_RSD=500`. U tom režimu server proverava obrazac, zatim u porudžbinu i preglede poruka upisuje izmišljene podatke umesto unetih podataka kupca. Isporuka imejlova je isključena. Ovaj režim nije predviđen za stvarnu prodaju.

Pri prvom pokretanju na novoj, izdvojenoj test bazi, privremena tajna `OT_INITIAL_PASSWORD` aktivira `scripts/prepare-vercel.ts` pre izgradnje. Potrebni su direktna Neon veza `DATABASE_URL_UNPOOLED`, odgovarajuća veza `DATABASE_URL` i uključeni fajlovi izvan korena aplikacije zbog slika iz `docs/dizajn/assets`. Skripta primenjuje migracije, pravi prvog probnog administratora ako korisnici ne postoje i dodaje probni katalog. Ne menja postojeću lozinku. Posle uspešne provere ukloniti privremenu promenljivu i ponoviti deploy. Redovan build bez ove promenljive ne pokreće migracije ili probni unos. Buduće migracije primeniti zasebno na odgovarajuću bazu pre puštanja promene.

Za proveru redovnog deploya otvoriti [probnu prodavnicu](https://web-seven-bice-96.vercel.app/) i [administraciju](https://web-seven-bice-96.vercel.app/admin). Proveriti slike, obračun korpe i prijavu. Podaci za prijavu se čuvaju izvan repozitorijuma. Vercel Preview za druge grane zahteva zasebna podešavanja.

## Pokretanje na ovom računaru

Za prvi pregled server je pokrenut u pozadini na ovom računaru. Ako se stranica već otvara, nije potrebno pokretati drugu instancu. Posle ponovnog pokretanja Windowsa u PowerShell-u iz korena projekta pokrenuti sledeće komande.

```powershell
Set-Location web
npm.cmd run db:start
npm.cmd run dev
```

Za prekid razvojnog servera iz terminala koristiti Ctrl+C. Za pregled izgrađene verzije umesto dev koristiti `npm.cmd run build` pa `npm.cmd start`. Prvi pozadinski pregled koristi upravo izgrađenu verziju. PID i dnevnici tog pokretanja su u lokalnoj fascikli OstricaTradicije u fajlovima web.pid, web.log i web-error.log. Baza radi zasebno. Posle zatvaranja aplikacije po potrebi pokrenuti `npm.cmd run db:stop`. Stanje se proverava sa `npm.cmd run db:status`.

Lokalni PostgreSQL sluša samo na 127.0.0.1, port 55432. Smešten je u `%LOCALAPPDATA%\OstricaTradicije\pgsql`, a baza u susednom direktorijumu `pgdata`. Pokreće se po potrebi u okviru Windows naloga. Aplikacija koristi ulogu ostrica i bazu ostrica_dev.

Konfiguracija na ovom računaru je u `%LOCALAPPDATA%\OstricaTradicije\development.env`. Prvi probni nalog je u `admin-local.txt` na istom mestu. Posle promene lozinke u panelu prvobitna lozinka prestaje da važi. Ove fajlove ne deliti i ne dodavati u Git.

## Katalog u panelu Čelik 2.0

Posle prijave na [administraciju](http://127.0.0.1:3100/admin) otvara se lista proizvoda. Proizvodi i kategorije koriste prilagođene prikaze. Fotografije, članci, korisnici i istorija verzija i dalje se uređuju kroz standardne ekrane Payload-a.

- Za nov artikal izaberi **Dodaj proizvod**. Za prvi nacrt dovoljan je naziv. Za objavu unesi i cenu u celim dinarima, opis, objavljenu kategoriju i fotografiju. Šifra i URL oznaka popunjavaju se automatski ako ih ostaviš prazne. Kod prenosa starih proizvoda proveri postojeću URL oznaku.
- Za akciju otvori proizvod, ostavi **Redovnu cenu u RSD** i upiši niži iznos u **Akcijska cena u RSD**. Na primer, ako je redovna cena 10.500 RSD, unesi 8900 za prodaju po 8.900 RSD. Klikni **Objavi izmene**. Za završetak klikni **Ukloni akciju** i ponovo **Objavi izmene**. Nacrt ne menja cenu na sajtu. Kopija proizvoda počinje bez akcije.
- U istom obrascu možeš objaviti **Novu kategoriju**. Nova kategorija se zatim sama označava. Urednik može dodeliti više kategorija jednom artiklu.
- Prevuci fotografije ili izaberi postojeće iz biblioteke. Prva fotografija je naslovna. Klikom na drugu sliku postavljaš je na prvo mesto. Uklanjanje slike iz obrasca čuva je u biblioteci. Opis otpremljene slike proveri u odeljku Fotografije.
- Za seriju proizvoda koristi **Objavi i dodaj sledeći**. Otvoriće se prazan obrazac sa istim kategorijama. Ikonica sa dva kvadrata kopira artikal u novi obrazac. Pre čuvanja proveri naziv, cenu i opis. Kopija dobija novu šifru i URL, bez isticanja na početnoj.
- Za grupnu izmenu označi artikle i izaberi **Razvrstaj**. Gornje polje za izbor označava jednu stranicu od najviše 20 proizvoda. Izbor ostaje pri listanju, a briše se promenom filtera ili pretrage. Proveri broj izmena pre potvrde. Izmene objavljenih proizvoda odmah se vide na lokalnom sajtu. Ako se obrada prekine, prethodno sačuvane izmene ostaju.
- U odeljku **Kategorije** klik na sliku ili naziv otvara proizvode u toj kategoriji, a olovka otvara podatke kategorije. U dodatnim podešavanjima postojećeg zapisa dostupna je istorija verzija.
- **Dostupnost** menjaš direktno prekidačem u redu proizvoda. Isključeni proizvod ostaje na sajtu sa oznakom „Nedostupno“ i ne može da se poruči. Ponovni klik vraća mogućnost poručivanja.
- **Na sajtu** prikazuje trenutnu vidljivost. Klikni na oko uz „Vidljiv“ da proizvod skloniš iz ponude. U kartici **Sakriveni** klikni na precrtano oko da ga vratiš. Dostupnost ostaje ista. Novi nacrt prvo objavi kroz obrazac. Oznaka „Izmene u nacrtu“ znači da uz objavljen proizvod postoji noviji nacrt. Prekidači menjaju odgovarajuće podešavanje obe verzije bez objave teksta nacrta.
- **Kanta** otvara potvrdu trajnog brisanja. Proveri naziv i šifru pre potvrde. Fotografije ostaju u biblioteci. Ako artikal može da se vrati u ponudu, koristi oko.
- Označi više artikala pa izaberi **Dostupno**, **Nedostupno** ili **Obriši**. Pregledaj ceo spisak i potvrdi. Ako obrada stane, osveži stranicu pre novog pokušaja. Promene se čuvaju u grupama do deset proizvoda.
- Za veliki slajder otvori **Sadržaj → [Naslovna strana](http://127.0.0.1:3100/admin/naslovna)**. Klikni **Izaberi nož** ili **Zameni**, potraži model po nazivu ili šifri i klikni na njega. U izboru su objavljeni i vidljivi proizvodi. Koristi strelice ili prevuci kartice za promenu redosleda. Klik na × uklanja nož iz slajdera. Na kraju klikni **Objavi izmene**.
- Prvi izabrani nož se prikazuje pri otvaranju. Prelazak mišem preko male slike ili dodir menja prikaz. Ako je izabran samo jedan nož, nema malih slika za promenu. Prazan izbor uklanja slajder. Polje **Redosled na početnoj** u dodatnim podešavanjima proizvoda i dalje uređuje isti redosled.

## Blog

U panelu otvori **Sadržaj → Blog**. [Uputstvo za uređivanje](../docs/vodici-celik/UREDJIVANJE.md) opisuje unos teksta, fotografija, proizvoda i istaknutih članaka. Javni pregled je na `/blog`.

Za novu lokalnu bazu primeni migracije sa `npm.cmd run migrate`, a probne sadržaje dodaj sa `npm.cmd run seed`. Na računaru na kome je migracija već primenjena nije potrebno ponavljati ove komande. Test `npm.cmd run test:guides` koristi lokalnu bazu i pokrenutu aplikaciju. Podrazumevana adresa je `http://127.0.0.1:3100`. Za zasebnu razvojnu verziju na portu 3101 postavi `$env:SITE_URL='http://127.0.0.1:3101'` u oba terminala. U prvom pokreni `node node_modules/next/dist/bin/next dev --hostname 127.0.0.1 --port 3101`, u drugom test.

## O nama

Stranica `/o-nama` koristi **Sadržaj → O nama** u panelu na `/admin/globals/about`. Sve izmene se prikazuju odmah po čuvanju. Deo teksta može se istaći pomoću `**dve zvezdice**`. Ako se promeni istaknuta godina, proveriti i godinu u tekstu „Naša priča“.

Za naslovnu sliku najbolje radi širok kadar sa motivom desno. Za sliku uz odabir noževa koristi kvadratni kadar. Dodaj opis svake fotografije u biblioteci. Prazna polja prikazuju početne slike iz `public/o-nama`. Migracija `20261220_235411_about` dodaje početni sadržaj prilikom kreiranja tabele.

## Kontakt

U odeljku **Sadržaj → Kontakt** na `/admin/globals/contact` menjaju se uvod, imejl, Instagram korisničko ime bez znaka @, pun link do Facebook stranice i fotografija. Sačuvaj izmene i osveži `/kontakt`. Podnožje prodavnice koristi isti imejl. Klik na adresu otvara program za pisanje poruke, a dugme pored nje kopira adresu.

Migracija `20261221_150702_contact` postavlja početne podatke. Ako nema odabrane slike, prikazuje se `public/kontakt/secivo.jpeg` iz `docs/dizajn/assets/slika-8.jpeg`.

## Dostava i plaćanje

U **Sadržaj → Dostava i plaćanje** na `/admin/globals/delivery` uredi uvod, fotografiju i tekst za svaki korak. Pregledaj izmene na `/dostava-i-placanje`. Ako nema odabrane slike, prikazuje se `public/dostava/paket.png`. Migracija `20261221_151904_delivery` upisuje početne podatke.

Prag dolazi iz `freeAbove`, a cena iz funkcije `delivery` koju koristi i korpa. U lokalnoj probnoj bazi bez podešenog `DELIVERY_RSD` prikazuje se oznaka „Probna tarifa“. Kad klijent potvrdi iznos, podesiti ga u okruženju i proveriti stranicu i korpu za 9.999, 10.000 i 10.001 RSD. Van lokalne baze, bez tarife, stranica upućuje na Kontakt.

## Pravila kupovine

U panelu izaberi **Sadržaj → Pravila kupovine** na `/admin/globals/policies`. Prve tri kartice sadrže uvod i tekst odeljaka. Praznim redom odvoji pasuse. Na kartici **Prodavac** unose se javni poslovni podaci i posebna adresa za povraćaj. Prazna polja se ne prikazuju. Imejl se uređuje u odeljku Kontakt. Sačuvaj promene i osveži javnu stranicu.

Lokalna migracija `20261221_154212_policies` pravi početni zapis. Polja i naslovi su u `src/collections/policies.ts`, zajednički prikaz u `src/app/(store)/_policies`. Oznaka nacrta u sadržaju ostaje do pregleda tekstova. [Provere pre puštanja](../docs/pravila-celik/PROVERA.md).

## Česta pitanja

U **Sadržaj → Česta pitanja** na `/admin/globals/faq` promeni uvod, dodaj ili ukloni pitanje i izaberi povezanu stranicu po potrebi. Koristi isti naziv teme za pitanja koja treba da budu u istoj grupi. Nov naziv stvara novu grupu. Prevlačenjem pitanja uređuješ redosled. Teme se prikazuju redom kojim se prvi put pojavljuju u listi.

U odgovoru za cenu dostave ostavi oznaku `[prag]` umesto konkretnog iznosa. Stranica ovde prikazuje vrednost `freeAbove` iz korpe u dinarima. Sačuvaj, osveži `/cesta-pitanja` i proveri pretragom. Početnih 13 pitanja dodaje migracija `20261221_155409_faq`.

## Podnožje prodavnice

Podnožje je zajedničko za javne stranice. Kontakti se menjaju u **Sadržaj → Kontakt**. Nazivi i veze kategorija prate objave u **Prodavnica → Kategorije**. Posle izmene osveži otvorenu stranicu prodavnice. Prag besplatne dostave preuzima se iz `freeAbove`.

Izaberi **Modeli i članci** da otvoriš pretragu svih objavljenih proizvoda i tekstova. Lokalna ruta `GET /api/indeks` pri otvaranju vraća samo njihove naslove i putanje. Za proveru probaj pretragu „celik“ bez kvačica. Korpa i omiljeni proizvodi koriste iste podatke kao u zaglavlju.

## Prva provera

1. Prijaviti se kao lokalni administrator i otvoriti Proizvodi.
2. Izabrati novi proizvod, upisati naziv, cenu u celim dinarima, kategoriju, opis i fotografiju. Šifra i URL oznaka se mogu generisati automatski. Sačuvati nacrt.
3. Objaviti artikal i proveriti da se vidi u kategoriji i na adresi `/noz/oznaka`. Na naslovnom slajderu se prikazuju najviše tri objavljena proizvoda sa najmanjim pozitivnim rednim brojem. Za prikaz novog modela postaviti mu jedinstveno mesto među prva tri.
4. Izmeniti cenu u panelu, objaviti i ponovo učitati javne stranice. Isprazniti polje redosleda i potvrditi da proizvod ostaje u katalogu.

## Katalog i kategorije

Na stranici [Svi proizvodi](http://127.0.0.1:3100/proizvodi) naslovna fotografija dolazi sa prvog izdvojenog proizvoda, a na [stranici kategorije](http://127.0.0.1:3100/kategorije/lov-i-ribolov) iz polja naslovne fotografije kategorije. Za promenu redosleda izdvojenih modela uredi polje „Redosled na početnoj“. Ostali proizvodi se prikazuju od najnovijeg.

Pretraga radi po nazivu i šifri, uključujući unos bez dijakritika. U filterima podesi cenu klizačima ili upisivanjem iznosa u dinarima, po potrebi uključi „Samo dostupni“ i izaberi „Primeni filtere“. Na telefonu prvo otvori „Filteri“. Brojevi uz kategorije odnose se na primenjenu pretragu, raspon cena i dostupnost. Izbor kategorije na računaru odmah otvara njenu stranicu.

Adresa čuva pretragu, cenu, dostupnost, sortiranje, način prikaza i broj stranice. [Primer sortiranja po ceni](http://127.0.0.1:3100/proizvodi?od=5000&do=9000&sort=jeftinije&prikaz=lista). Za pregled druge grupe od najviše 12 artikala postoje obične veze. Podaci za filtriranje i brojanje obrađuju se na serveru, a detalji sa slikama učitavaju za izabranu stranicu.

Uz pokrenute lokalne servise i probni katalog komanda `npm.cmd run test:listing` privremeno dodaje 15 lokalnih artikala. Proverava dve stranice, redosled, filtere, skriveni nacrt i grešku 404, pa uklanja probne zapise. Komanda `npm.cmd run test:catalog -- --http` proverava objavu i cenu na javnim stranicama.

## Pregled pojedinačnog proizvoda

Otvori [Crni Greben](http://127.0.0.1:3100/noz/crni-greben) za široku fotografiju ili [Senku](http://127.0.0.1:3100/noz/senka) za kvadratnu. Galerija prikazuje naslovnu i dodatne fotografije iz panela. Ako postoji samo jedna fotografija širine najmanje 1200 piksela, sličice sa lupom prikazuju uvećane delove istog snimka. Proveri kadriranje pri unosu. Za prikaze iz više uglova dodaj odgovarajuće fotografije u panelu.

Strelice na tastaturi menjaju prikaz kada je fokus u galeriji. Na telefonu prevuci sliku. Klikom ili dodirom otvori fotografiju preko celog ekrana, pa izaberi deo za uvećanje. Količina se prenosi u probnu korpu. Oznaka dostupnosti zavisi od polja „Može se poručiti“. Prvo se preporučuju dostupni proizvodi iz istih kategorija.

Za lokalni prikaz canonical i og:url koriste http://127.0.0.1:3100. Pre postavljanja na drugi domen podesi promenljivu SITE_URL na odgovarajuću osnovnu adresu sa protokolom i proveri indeksiranje.

## Probna kupovina i obrada porudžbine

1. Dodaj proizvod u korpu i izaberi **Nastavi na poručivanje**. Količine možeš menjati i u pregledu na [stranici za poručivanje](http://127.0.0.1:3100/porucivanje). Pregledač čuva samo identifikatore proizvoda, količine i jedinstveni ključ korpe.
2. Unesi izmišljeno ime, telefon, adresu, mesto i petocifreni poštanski broj. Imejl i napomena nisu obavezni. Klikni **Pošalji porudžbinu**. Broj na ekranu potvrđuje lokalni prijem. Ako se cena ili dostupnost promeni, proveri novi obračun i ponovi slanje.
3. Posle prijave otvori [Porudžbine](http://127.0.0.1:3100/admin/collections/orders). Pretraži broj, kupca, telefon, imejl, mesto ili broj pošiljke. Odeljak osvežava listu na 30 sekundi dok je kartica aktivna. Klik na red otvara detalje, istoriju i preglede poruka.
4. Status menjaj redom **Primljena → Potvrđena → Poslata → Isporučena**. Pre slanja je moguće otkazivanje, a posle slanja ili isporuke vraćanje. Broj pošiljke, internu belešku i naplatu evidentiraj odvojeno. Klikni **Sačuvaj izmene**. Ranije cene ostaju uz stavke i kada se u katalogu izmene.

Poštarina je nula kada je zbir proizvoda veći od 10.000 RSD. Do i uključujući taj iznos, bez podešene tarife, samo lokalna baza ostrica_dev koristi označenih probnih 500 RSD. Ako klijent potvrdi fiksni iznos, podesi DELIVERY_RSD kao pozitivan ceo broj izvan repozitorijuma i ponovo pokreni server. Pre javnog korišćenja potvrditi tarifnik, uslove kupovine i pravila obrade podataka.

Pokreni `npm.cmd run test:orders` uz pokrenutu lokalnu aplikaciju i probne podatke. Test privremeno dodaje artikal i porudžbinu, proverava prag dostave, promenu cene, količine, nedostupnost, istovremeno slanje, prava pristupa i preglede poruka, pa uklanja svoje zapise.

### Provera kupovine u Chromeu

Uz instaliran Chrome, lokalnu bazu `ostrica_dev` i pokrenut sajt na portu 3101 pokreni iz fascikle `web`

```powershell
npm.cmd run test:orders -- --preview
npm.cmd run test:purchase -- --preview
```

Bez `--preview` obe komande koriste port 3100. Proveri da izabrani server koristi istu lokalnu bazu i da je slanje poruka isključeno. Test kupovine koristi probne modele Crni Greben (9.900 RSD) na početnoj i Tara (5.900 RSD) među preklopnim noževima.

Playwright otvara dva odvojena profila u Chromeu, za računar i za simulaciju dodira na telefonu. Proverava kupovinu pouzećem, čuvanje korpe, unos i ispravku podataka, prekid veze, ponovljeno slanje i podudarnost potvrde sa zapisom u bazi. Snimci su u `.local/purchase/`. Test uklanja samo svoje probne porudžbine po završetku.

## Imejlovi porudžbina

U **Porudžbine → detalji → Imejlovi porudžbine** vide se zasebni pregledi i statusi. Prodavac na ostricatradicije@gmail.com dobija podatke za obradu i link do porudžbine iza prijave. Kupac dobija potvrdu prijema samo ako ostavi imejl. Odgovor kupca ide na isti Gmail. Slanje je odvojeno od sistemskih poruka Payload-a.

### Lokalna provera

- Primeniti `npm.cmd run migrate`. Podrazumevani režim je `ORDER_EMAIL_MODE=preview`. Lokalna baza ostrica_dev ne šalje ni uz postavljen ključ. Pregledi i stare porudžbine ne ulaze naknadno u red.
- `npm.cmd run test:mail` proverava lokalnu bazu i simulirani Resend bez slanja. Za vizuelnu proveru sa serverom na portu 3101 pokrenuti `npm.cmd run preview:mail -- --preview`. Test koristi lokalni Chrome, privremenog probnog administratora i izmišljenu porudžbinu. Snimci su u `.local/mail/`.

### Aktiviranje na hostingu uz odobrenje vlasnika

1. Na klijentovom Resend nalogu [verifikovati domen](https://resend.com/docs/dashboard/domains/introduction) ostrica-tradicije.com za pošiljaoca porudzbine@ostrica-tradicije.com. Proveriti da javne fotografije i panel rade preko HTTPS na tom domenu.
2. Primeniti migracije. U serverskom okruženju aplikacije i zakazanog zadatka postaviti `ORDER_EMAIL_MODE=resend` i `RESEND_API_KEY` sa dozvolom za slanje. Ključ držati izvan Git-a i klijentskog koda. Ne uključivati režim na razvojnom sajtu.
3. Na hostingu zakazati `npm run mail:run` iz direktorijuma web svakog minuta uz isti pristup bazi i serverskim promenljivama. Komanda koristi tsx iz razvojnih zavisnosti pa ga uključiti u okruženje zadatka. Proveravati izlazni kod zadatka i zaostale poruke u tabeli order_mail. Ako ključ nedostaje, poruke ostaju u redu. Za privremeni prekid isključiti slanje i na serveru i u zakazanom zadatku. Već zakazane poruke ostaju u redu.
4. Uz odobrenje testirati prijem kod oba primaoca, odgovaranje, fotografije i link iz poruke, kao i poručivanje bez imejla. Proveriti filtriranje neželjene pošte i odbijene poruke u Resend panelu.

Migracija `20261226_233600_order_mail` dodaje internu tabelu i okidač samo pri unosu porudžbine. Prvi pokušaj ide posle odgovora kupcu. Zakazani zadatak preuzima prekinute poslove i ponavlja privremene greške posle 1, 5, 30 i 120 minuta. Za isti pokušaj isporuke koristi se isti [ključ za sprečavanje duplikata](https://resend.com/docs/dashboard/emails/idempotency-keys). Automatsko ponavljanje prestaje posle pet pokušaja ili 23 sata od prvog pokušaja. Status „Resend je prihvatio poruku“ označava prijem na servisu. Pre ručnog ponavljanja proveriti prethodni pokušaj u Resend panelu. Dugme **Pošalji ponovo** pokreće novu kopiju originalne poruke sa novim ključem.

## Ponovna instalacija

Koristiti kompatibilan Node.js, na ovom računaru 26.13.1, i `npm.cmd ci` u web/. Za drugi računar pripremiti praznu lokalnu PostgreSQL bazu u vlasništvu korisnika aplikacije. Postaviti DATABASE_URL i PAYLOAD_SECRET izvan Git-a prema .env.example. Skripte db:* su za navedeni raspored Windows instalacije.

```powershell
npm.cmd run migrate
npm.cmd run seed
npm.cmd run test:catalog
npm.cmd run check
npm.cmd run lint
npm.cmd run build
```

Skripte seed i test:catalog su ograničene na lokalnu bazu ostrica_dev. Za seed su potrebni probni mediji iz ../docs/dizajn/assets i lokalna Windows fascikla OstricaTradicije. Priprema preskače već prisutne identifikatore. Test pravi samo privremeni probni artikal i uklanja ga na kraju. Uz pokrenut server i probni katalog, `npm.cmd run test:catalog -- --http` dodatno proverava cenu u HTML-u početne, kategorije i proizvoda. Prilikom izmena šeme regenerisati tipove i import mapu, napraviti i pregledati migraciju pa je primeniti. Automatski push šeme je isključen.

Probne fotografije se čuvaju u web/media/ van Git-a. Za vraćanje lokalnog stanja potrebne su i baza i fotografije. Fotografije su javne u okviru lokalne aplikacije, pa unositi samo probne materijale odobrene za prikaz. Crni Greben je generisan primer. Omiljeni artikli traju do osvežavanja stranice. Porudžbine su lokalne, bez slanja potvrda, stvarne isporuke, povezivanja domena ili objavljivanja.
