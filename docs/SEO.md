# SEO provere za novu aplikaciju

Izvor je priloženi PDF od 20. decembra 2026. Nalazi važe za pregledani uzorak starog sajta i služe kao primeri za testiranje novog.

- Dva URL-a su vratila 200 uz tekst greške i canonical ka početnoj. Testirati /noz/lovacki-noz-lr1-sa-jacom-gravurom i /noz/visenamenski-lovacki-noz prema stvarnom stanju artikala. /noz/japanski-lovacki-noz se u pregledaču otvorio, a PageSpeed je učitao grešku. Aktivni artikli moraju imati konzistentan HTML, cenu, stanje i canonical. Trajno uklonjen bez zamene vraća 404 ili 410, privremeni prekid odgovarajući 5xx.
- Šest članaka je navodilo canonical bez /blog/ ka stranicama 404. U listi su se pojavljivali URL-ovi sa /blog//. Proveriti podudarnost interne adrese, canonical, og:url i XML mape.
- /kategorije/lov-i-ribolov je imala 8 odmah prikazanih od 42 različita proizvoda. Omogućiti pristup svakoj grupi putem običnih linkova, zasebnog URL-a i ispravnog canonical-a. Ne zaključivati koliko je proizvoda bilo indeksirano bez Search Console.
- Mobilni test početne 98/100, kategorije 77/100 i CLS kategorije 0,651. Rezervisati prostor za kartice i ponoviti testove. Laboratorijski rezultati nisu podaci stvarnih korisnika.
- Uvesti smislen redosled naslova, sr-Latn, imenovane komande forme i jasne opise fotografija. Proveriti da se naziv brenda dodaje samo jednom.
- Proveriti kontakt podatke, .com domen, cenu isporuke i poreklo robe. U JSON-LD unositi samo proverljive podatke usklađene sa vidljivom stranicom.
- Potvrditi robots.txt i XML sitemap na javnom domenu. Po dobijanju ovlašćenja povezati Search Console i GA4 na nalozima klijenta. Izbeći dvostruko evidentiranje iste narudžbine.
- Plan od 30 dana u PDF-u odnosio se na popravku starog sajta. Za novi sajt koristiti nalaze kao kriterijume provere, uz poseban plan izrade i migracije.
