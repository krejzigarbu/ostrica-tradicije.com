import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "policies" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"returns_intro" varchar DEFAULT 'Stigao ti je pogrešan ili oštećen proizvod? Prijavi reklamaciju. Ako si se predomislio, pogledaj kako da odustaneš od kupovine.' NOT NULL,
  	"reklamacija" varchar DEFAULT 'Ako proizvod ima nedostatak, dobio si drugi model ili je cena pogrešno obračunata, javi nam se. Opiši šta se dogodilo, navedi proizvod i kako želiš da rešimo problem. Priloži račun ili drugi dokaz o kupovini. Broj porudžbine i fotografija mogu da pomognu. Originalna ambalaža nije uslov za reklamaciju.
  
  Reklamaciju možeš podneti imejlom, telefonom, pisanim putem ili na mestu za prijem reklamacija. Bez odlaganja ćemo potvrditi prijem ili ti dati broj reklamacije.' NOT NULL,
  	"prava" varchar DEFAULT 'Za nedostatke zbog kojih proizvod ne odgovara ugovorenom prodavac odgovara dve godine od isporuke. Obavesti nas u roku od dva meseca od kada primetiš nedostatak, najkasnije dve godine od isporuke.
  
  Ako se nedostatak pojavi u prvih 30 dana, možeš da izabereš zamenu, umanjenje cene ili raskid ugovora. Posle tog perioda po pravilu biraš popravku ili zamenu. Troškove otklanjanja nedostatka snosi prodavac. Ako rešenje izostane ili je nedostatak dovoljno ozbiljan, pod zakonskim uslovima možeš tražiti nižu cenu ili raskid. Za neznatan nedostatak raskid nije moguć.' NOT NULL,
  	"rokovi" varchar DEFAULT 'Odgovorićemo pisanim ili elektronskim putem najkasnije osam dana od prijema reklamacije. Za noževe je rok za rešavanje 15 dana od podnošenja.
  
  Na naš predlog odgovori u roku od tri dana od prijema. Dok čekamo tvoje izjašnjenje, rok za rešavanje ne teče. Bez odgovora smatra se da predlog ne prihvataš. Iz objektivnih razloga rok možemo produžiti samo jednom, uz tvoju saglasnost i novi rok.' NOT NULL,
  	"odustanak" varchar DEFAULT 'Ako kupuješ kao potrošač preko interneta, možeš da odustaneš bez obrazloženja. Pošalji obrazac ili jasnu izjavu o odustanku u roku od 14 dana od prijema proizvoda. Ako artikli iz iste porudžbine stižu zasebno, rok počinje prijemom poslednjeg. Sačuvaj dokaz o slanju izjave.
  
  Postoje zakonski izuzeci. Na primer, pravo na odustanak ne važi za proizvod koji je posebno izrađen prema tvojim zahtevima ili jasno personalizovan.' NOT NULL,
  	"vracanje" varchar DEFAULT 'Pošalji proizvod bez odlaganja, najkasnije 14 dana od slanja izjave. Zaštiti sečivo i upakuj proizvod tako da ne može da se pomera ili probije ambalažu. Sačuvaj potvrdu o slanju.
  
  Kod odustanka plaćaš direktan trošak vraćanja, osim ako ga preuzmemo ili te o tome nismo unapred obavestili. Proizvod možeš pregledati. Ako ga koristiš više nego što je potrebno za proveru svojstava i rada, možeš odgovarati za umanjenje vrednosti.' NOT NULL,
  	"novac" varchar DEFAULT 'Kada odustaneš od cele kupovine, vraćamo uplaćeni iznos sa troškom standardne dostave najkasnije 14 dana od prijema izjave. Ako nismo ponudili da preuzmemo robu, povraćaj možemo zadržati do prijema robe ili dokaza da je poslata, šta god stigne prvo.
  
  Novac vraćamo istim načinom plaćanja. Drugi način možemo dogovoriti uz tvoju izričitu saglasnost i bez dodatnog troška za tebe.' NOT NULL,
  	"spor" varchar DEFAULT 'Ako posle reklamacije ili prigovora ne postignemo dogovor, možeš pokrenuti postupak pred telom za vansudsko rešavanje potrošačkih sporova. Prodavac je po zakonu obavezan da učestvuje u tom postupku.' NOT NULL,
  	"terms_intro" varchar DEFAULT 'Kako da poručiš, kada je kupovina potvrđena i šta da proveriš kada paket stigne.' NOT NULL,
  	"prodavac" varchar DEFAULT 'Ovi uslovi se odnose na kupovinu putem sajta ostrica-tradicije.com. Oštrica Tradicije bira i prodaje noževe drugih proizvođača. Za pitanja o poreklu, dimenzijama ili opremi određenog modela piši nam pre poručivanja.' NOT NULL,
  	"cene" varchar DEFAULT 'Cene su prikazane u dinarima (RSD). Pre slanja porudžbine proveri izabrani model, količinu, cenu proizvoda, dostavu i ukupan iznos. Ako se cena ili dostupnost u međuvremenu promene, pregledaj novi obračun u korpi.' NOT NULL,
  	"porucivanje" varchar DEFAULT 'Kupuješ bez registracije. Dodaj proizvode u korpu i unesi ime i prezime, telefon, ulicu i broj, poštanski broj i mesto. Imejl i napomena su opcioni. Pre slanja možeš promeniti količine, ukloniti proizvode i ispraviti podatke.' NOT NULL,
  	"potvrda" varchar DEFAULT 'Slanjem porudžbine predlažeš kupovinu pod prikazanim uslovima. Sačuvaj broj koji se pojavi na ekranu. On znači da je porudžbina primljena i čeka proveru.
  
  Ugovor je zaključen kada prodavac potvrdi porudžbinu telefonom ili elektronskim putem. Ako neki artikal nije dostupan, kontaktiraćemo te radi dogovora.' NOT NULL,
  	"isporuka" varchar DEFAULT 'Pakete dostavljamo kurirskom službom u Srbiji. Plaćaš isključivo pouzećem. Pri preuzimanju proveri stanje paketa i iznos koji kurir traži. Ako primetiš oštećenje ili odstupanje od dogovorene cene, prijavi to kuriru i javi nam se.' NOT NULL,
  	"zastita" varchar DEFAULT 'Ako se predomisliš, kao potrošač po pravilu možeš odustati od kupovine u roku od 14 dana od prijema robe. Ako proizvod ne odgovara ugovorenom, podnesi reklamaciju. Prodavac je obavezan da učestvuje u vansudskom rešavanju potrošačkog spora.' NOT NULL,
  	"privacy_intro" varchar DEFAULT 'Koje podatke ostavljaš kada naručuješ ili nam pišeš, zašto ih koristimo i kako da zatražiš pristup ili ispravku.' NOT NULL,
  	"rukovalac" varchar DEFAULT 'Za podatke koje dostavljaš prodavnici na sajtu ostrica-tradicije.com odgovoran je prodavac kao rukovalac podacima. Za pitanja o privatnosti možeš nam pisati na imejl ispod.' NOT NULL,
  	"podaci" varchar DEFAULT 'Za dostavu su nam potrebni ime i prezime, telefon, ulica i broj, poštanski broj i mesto. Bez njih ne možemo da obradimo porudžbinu. Imejl i napomenu možeš izostaviti. U napomenu unesi samo informacije važne za isporuku.
  
  Beležimo i broj porudžbine, proizvode, količine, cene, trošak dostave, tok obrade, podatke o pošiljci i status naplate. Plaćanje je pouzećem, pa na sajtu ne unosiš podatke sa kartice.' NOT NULL,
  	"svrha" varchar DEFAULT 'Podatke koristimo za pripremu i izvršenje ugovora, uključujući proveru porudžbine, kontakt i isporuku. Kada se raspituješ o kupovini, koristimo tvoju poruku i kontakt da odgovorimo na zahtev.
  
  Podatke potrebne za izdavanje računa, vođenje propisanih evidencija i postupanje po reklamacijama obrađujemo radi ispunjavanja zakonskih obaveza.' NOT NULL,
  	"primaoci" varchar DEFAULT 'Ovlašćena lica u prodavnici obrađuju porudžbine. Kurirskoj službi prosleđujemo podatke potrebne za dostavu i naplatu pouzećem. Nadležnim organima dostavljamo podatke kada nas na to obavezuje zakon.
  
  Ako nas kontaktiraš putem društvenih mreža, za obradu podataka na tim platformama važe i njihova pravila privatnosti.' NOT NULL,
  	"pregledac" varchar DEFAULT 'Da bi korpa ostala dostupna posle osvežavanja stranice, u pregledaču čuvamo oznake proizvoda, količine i oznaku zahteva koja pomaže da ne dođe do dvostrukog poručivanja. U taj zapis ne upisujemo ime, telefon ni adresu.
  
  Zapis se uklanja kada isprazniš korpu ili uspešno pošalješ porudžbinu. Možeš ga i samostalno obrisati u podešavanjima pregledača za ovaj sajt.' NOT NULL,
  	"cuvanje" varchar DEFAULT 'Rok čuvanja zavisi od svrhe. Za porudžbine uzimamo u obzir isporuku, ostvarivanje prava iz kupovine i obavezne rokove za poslovnu dokumentaciju. Evidenciju reklamacija čuvamo najmanje dve godine od podnošenja reklamacije.
  
  Pristup porudžbinama u administraciji zahteva prijavu. U porukama nam nemoj slati lozinke, podatke sa kartice ili dokumenta koja nisu potrebna za rešavanje zahteva.' NOT NULL,
  	"zahtev" varchar DEFAULT 'Možeš da zatražiš pristup podacima i ispravku grešaka. Kada su ispunjeni zakonski uslovi, možeš tražiti brisanje, ograničenje obrade ili prenos podataka, kao i uložiti prigovor. Ako je osnov obrade tvoj pristanak, možeš ga povući u bilo kom trenutku. Povlačenje ne utiče na zakonitost ranije obrade.
  
  Napiši na koje podatke se zahtev odnosi. Ako smatraš da su ti prava povređena, možeš podneti pritužbu Povereniku za informacije od javnog značaja i zaštitu podataka o ličnosti. Izmene ove politike objavljujemo na ovoj stranici.' NOT NULL,
  	"seller" varchar,
  	"office" varchar,
  	"registration" varchar,
  	"tax_id" varchar,
  	"phone" varchar,
  	"return_address" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  INSERT INTO "policies" ("created_at","updated_at") VALUES (now(), now());`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "policies" CASCADE;`)
}
