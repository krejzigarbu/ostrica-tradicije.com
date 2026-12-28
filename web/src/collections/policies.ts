import type { Field, GlobalConfig } from 'payload'

// Field names also serve as permanent anchors for links within the three pages.
export const policies = {
  returns: {
    title: ['Reklamacije', 'i povraćaj'],
    path: '/reklamacije-i-povracaj',
    intro: ['returnsIntro', 'Stigao ti je pogrešan ili oštećen proizvod? Prijavi reklamaciju. Ako si se predomislio, pogledaj kako da odustaneš od kupovine.'],
    sections: [
      ['reklamacija', 'Kako da prijaviš problem', 'Ako proizvod ima nedostatak, dobio si drugi model ili je cena pogrešno obračunata, javi nam se. Opiši šta se dogodilo, navedi proizvod i kako želiš da rešimo problem. Priloži račun ili drugi dokaz o kupovini. Broj porudžbine i fotografija mogu da pomognu. Originalna ambalaža nije uslov za reklamaciju.\n\nReklamaciju možeš podneti imejlom, telefonom, pisanim putem ili na mestu za prijem reklamacija. Bez odlaganja ćemo potvrditi prijem ili ti dati broj reklamacije.'],
      ['prava', 'Koja su tvoja prava', 'Za nedostatke zbog kojih proizvod ne odgovara ugovorenom prodavac odgovara dve godine od isporuke. Obavesti nas u roku od dva meseca od kada primetiš nedostatak, najkasnije dve godine od isporuke.\n\nAko se nedostatak pojavi u prvih 30 dana, možeš da izabereš zamenu, umanjenje cene ili raskid ugovora. Posle tog perioda po pravilu biraš popravku ili zamenu. Troškove otklanjanja nedostatka snosi prodavac. Ako rešenje izostane ili je nedostatak dovoljno ozbiljan, pod zakonskim uslovima možeš tražiti nižu cenu ili raskid. Za neznatan nedostatak raskid nije moguć.'],
      ['rokovi', 'Odgovor i rešavanje', 'Odgovorićemo pisanim ili elektronskim putem najkasnije osam dana od prijema reklamacije. Za noževe je rok za rešavanje 15 dana od podnošenja.\n\nNa naš predlog odgovori u roku od tri dana od prijema. Dok čekamo tvoje izjašnjenje, rok za rešavanje ne teče. Bez odgovora smatra se da predlog ne prihvataš. Iz objektivnih razloga rok možemo produžiti samo jednom, uz tvoju saglasnost i novi rok.'],
      ['odustanak', 'Odustanak od kupovine', 'Ako kupuješ kao potrošač preko interneta, možeš da odustaneš bez obrazloženja. Pošalji obrazac ili jasnu izjavu o odustanku u roku od 14 dana od prijema proizvoda. Ako artikli iz iste porudžbine stižu zasebno, rok počinje prijemom poslednjeg. Sačuvaj dokaz o slanju izjave.\n\nPostoje zakonski izuzeci. Na primer, pravo na odustanak ne važi za proizvod koji je posebno izrađen prema tvojim zahtevima ili jasno personalizovan.'],
      ['vracanje', 'Vraćanje proizvoda', 'Pošalji proizvod bez odlaganja, najkasnije 14 dana od slanja izjave. Zaštiti sečivo i upakuj proizvod tako da ne može da se pomera ili probije ambalažu. Sačuvaj potvrdu o slanju.\n\nKod odustanka plaćaš direktan trošak vraćanja, osim ako ga preuzmemo ili te o tome nismo unapred obavestili. Proizvod možeš pregledati. Ako ga koristiš više nego što je potrebno za proveru svojstava i rada, možeš odgovarati za umanjenje vrednosti.'],
      ['novac', 'Povraćaj novca', 'Kada odustaneš od cele kupovine, vraćamo uplaćeni iznos sa troškom standardne dostave najkasnije 14 dana od prijema izjave. Ako nismo ponudili da preuzmemo robu, povraćaj možemo zadržati do prijema robe ili dokaza da je poslata, šta god stigne prvo.\n\nNovac vraćamo istim načinom plaćanja. Drugi način možemo dogovoriti uz tvoju izričitu saglasnost i bez dodatnog troška za tebe.'],
      ['spor', 'Vansudsko rešavanje spora', 'Ako posle reklamacije ili prigovora ne postignemo dogovor, možeš pokrenuti postupak pred telom za vansudsko rešavanje potrošačkih sporova. Prodavac je po zakonu obavezan da učestvuje u tom postupku.'],
    ],
  },
  terms: {
    title: ['Uslovi', 'kupovine'],
    path: '/uslovi-kupovine',
    intro: ['termsIntro', 'Kako da poručiš, kada je kupovina potvrđena i šta da proveriš kada paket stigne.'],
    sections: [
      ['prodavac', 'O prodavnici', 'Ovi uslovi se odnose na kupovinu putem sajta ostrica-tradicije.com. Oštrica Tradicije bira i prodaje noževe drugih proizvođača. Za pitanja o poreklu, dimenzijama ili opremi određenog modela piši nam pre poručivanja.'],
      ['cene', 'Cene i dostupnost', 'Cene su prikazane u dinarima (RSD). Pre slanja porudžbine proveri izabrani model, količinu, cenu proizvoda, dostavu i ukupan iznos. Ako se cena ili dostupnost u međuvremenu promene, pregledaj novi obračun u korpi.'],
      ['porucivanje', 'Slanje porudžbine', 'Kupuješ bez registracije. Dodaj proizvode u korpu i unesi ime i prezime, telefon, ulicu i broj, poštanski broj i mesto. Imejl i napomena su opcioni. Pre slanja možeš promeniti količine, ukloniti proizvode i ispraviti podatke.'],
      ['potvrda', 'Potvrda kupovine', 'Slanjem porudžbine predlažeš kupovinu pod prikazanim uslovima. Sačuvaj broj koji se pojavi na ekranu. On znači da je porudžbina primljena i čeka proveru.\n\nUgovor je zaključen kada prodavac potvrdi porudžbinu telefonom ili elektronskim putem. Ako neki artikal nije dostupan, kontaktiraćemo te radi dogovora.'],
      ['isporuka', 'Dostava i plaćanje', 'Pakete dostavljamo kurirskom službom u Srbiji. Plaćaš isključivo pouzećem. Pri preuzimanju proveri stanje paketa i iznos koji kurir traži. Ako primetiš oštećenje ili odstupanje od dogovorene cene, prijavi to kuriru i javi nam se.'],
      ['zastita', 'Posle kupovine', 'Ako se predomisliš, kao potrošač po pravilu možeš odustati od kupovine u roku od 14 dana od prijema robe. Ako proizvod ne odgovara ugovorenom, podnesi reklamaciju. Prodavac je obavezan da učestvuje u vansudskom rešavanju potrošačkog spora.'],
    ],
  },
  privacy: {
    title: ['Politika', 'privatnosti'],
    path: '/politika-privatnosti',
    intro: ['privacyIntro', 'Koje podatke ostavljaš kada naručuješ ili nam pišeš, zašto ih koristimo i kako da zatražiš pristup ili ispravku.'],
    sections: [
      ['rukovalac', 'Ko obrađuje podatke', 'Za podatke koje dostavljaš prodavnici na sajtu ostrica-tradicije.com odgovoran je prodavac kao rukovalac podacima. Za pitanja o privatnosti možeš nam pisati na imejl ispod.'],
      ['podaci', 'Podaci o porudžbini', 'Za dostavu su nam potrebni ime i prezime, telefon, ulica i broj, poštanski broj i mesto. Bez njih ne možemo da obradimo porudžbinu. Imejl i napomenu možeš izostaviti. U napomenu unesi samo informacije važne za isporuku.\n\nBeležimo i broj porudžbine, proizvode, količine, cene, trošak dostave, tok obrade, podatke o pošiljci i status naplate. Plaćanje je pouzećem, pa na sajtu ne unosiš podatke sa kartice.'],
      ['svrha', 'Svrha i osnov obrade', 'Podatke koristimo za pripremu i izvršenje ugovora, uključujući proveru porudžbine, kontakt i isporuku. Kada se raspituješ o kupovini, koristimo tvoju poruku i kontakt da odgovorimo na zahtev.\n\nPodatke potrebne za izdavanje računa, vođenje propisanih evidencija i postupanje po reklamacijama obrađujemo radi ispunjavanja zakonskih obaveza.'],
      ['primaoci', 'Ko ima pristup', 'Ovlašćena lica u prodavnici obrađuju porudžbine. Kurirskoj službi prosleđujemo podatke potrebne za dostavu i naplatu pouzećem. Nadležnim organima dostavljamo podatke kada nas na to obavezuje zakon.\n\nAko nas kontaktiraš putem društvenih mreža, za obradu podataka na tim platformama važe i njihova pravila privatnosti.'],
      ['pregledac', 'Korpa i omiljeni proizvodi u pregledaču', [
        'Korpu i omiljene proizvode čuvamo u lokalnom skladištu pregledača (localStorage). Tako tvoj izbor ostaje dostupan kada osvežiš stranicu, otvoriš sajt u drugoj kartici ili se kasnije vratiš u isti pregledač na tom uređaju. Izbor se ne prenosi na druge uređaje.',
        'Za omiljene proizvode čuvamo samo oznake proizvoda. Za korpu čuvamo i količine i jedinstvenu oznaku zahteva koja pomaže da se ista porudžbina ne zabeleži dvaput. U ove zapise ne upisujemo ime, telefon, imejl ni adresu za dostavu.',
        'Kada se vratiš na sajt, pregledač šalje serveru oznake proizvoda radi provere ponude. Za korpu šalje i količine. Server proverava dostupnost i računa važeće cene i trošak dostave pre nego što prihvati porudžbinu.',
        'Korpa se briše kada je isprazniš ili uspešno pošalješ porudžbinu. Omiljeni proizvodi ostaju sačuvani i posle kupovine. Proizvod možeš da ukloniš ponovnim klikom na srce. Sa spiska uklanjamo i proizvode kojih više nema u javnom katalogu.',
        'Za ove zapise ne određujemo rok isteka. Ako želiš da ukloniš oba zapisa, u podešavanjima pregledača obriši podatke za ovaj sajt. Ako pregledač blokira čuvanje, izbor važi samo do osvežavanja ili zatvaranja stranice.',
      ].join('\n\n')],
      ['cuvanje', 'Čuvanje i zaštita', 'Rok čuvanja zavisi od svrhe. Za porudžbine uzimamo u obzir isporuku, ostvarivanje prava iz kupovine i obavezne rokove za poslovnu dokumentaciju. Evidenciju reklamacija čuvamo najmanje dve godine od podnošenja reklamacije.\n\nPristup porudžbinama u administraciji zahteva prijavu. U porukama nam nemoj slati lozinke, podatke sa kartice ili dokumenta koja nisu potrebna za rešavanje zahteva.'],
      ['zahtev', 'Tvoja prava', 'Možeš da zatražiš pristup podacima i ispravku grešaka. Kada su ispunjeni zakonski uslovi, možeš tražiti brisanje, ograničenje obrade ili prenos podataka, kao i uložiti prigovor. Ako je osnov obrade tvoj pristanak, možeš ga povući u bilo kom trenutku. Povlačenje ne utiče na zakonitost ranije obrade.\n\nNapiši na koje podatke se zahtev odnosi. Ako smatraš da su ti prava povređena, možeš podneti pritužbu Povereniku za informacije od javnog značaja i zaštitu podataka o ličnosti. Izmene ove politike objavljujemo na ovoj stranici.'],
    ],
  },
} as const

export type PolicyName = keyof typeof policies

function paragraph(name: string, label: string, defaultValue: string): Field {
  return { name, type: 'textarea', label, required: true, defaultValue }
}

export const Policies: GlobalConfig = {
  slug: 'policies', label: 'Pravila kupovine',
  admin: {
    group: 'Sadržaj',
    description: 'Nacrti za pregled. Unesi potvrđene podatke prodavca. Imejl dolazi iz odeljka Kontakt. Prazan red razdvaja pasuse.',
  },
  access: { read: () => true, update: ({ req }) => req.user?.collection === 'users' },
  fields: [{ type: 'tabs', tabs: [
    ...Object.values(policies).map(page => ({
      label: page.title.join(' '),
      fields: [
        paragraph(page.intro[0], 'Uvod', page.intro[1]),
        ...page.sections.map(([key, heading, body]) => paragraph(key, heading, body)),
      ],
    })),
    { label: 'Prodavac', fields: [
      { name: 'seller', type: 'text', label: 'Poslovno ime' },
      { name: 'office', type: 'text', label: 'Adresa sedišta' },
      { name: 'registration', type: 'text', label: 'Matični broj' },
      { name: 'taxId', type: 'text', label: 'PIB' },
      { name: 'phone', type: 'text', label: 'Telefon za kupce' },
      { name: 'returnAddress', type: 'text', label: 'Adresa za vraćanje proizvoda' },
    ] },
  ] }],
}
