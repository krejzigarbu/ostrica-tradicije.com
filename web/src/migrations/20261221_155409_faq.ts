import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_faq_items_link" AS ENUM('catalog', 'contact', 'delivery', 'returns', 'terms', 'privacy');
  CREATE TABLE "faq_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"topic" varchar NOT NULL,
  	"question" varchar NOT NULL,
  	"answer" varchar NOT NULL,
  	"link" "enum_faq_items_link"
  );
  
  CREATE TABLE "faq" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"intro" varchar DEFAULT 'Pronađi odgovor o proizvodima, poručivanju, dostavi i plaćanju.' NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "faq_items" ADD CONSTRAINT "faq_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."faq"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "faq_items_order_idx" ON "faq_items" USING btree ("_order");
  CREATE INDEX "faq_items_parent_id_idx" ON "faq_items" USING btree ("_parent_id");

  WITH page AS (
    INSERT INTO faq (created_at, updated_at) VALUES (now(), now()) RETURNING id
  )
  INSERT INTO faq_items (_order, _parent_id, id, topic, question, answer, link)
  SELECT n, page.id, lpad(n::text, 24, '0'), topic, question, answer, link::enum_faq_items_link
  FROM page CROSS JOIN (VALUES
    (1, 'Poručivanje', 'Kako da poručim proizvod?',
     'Izaberi model, odredi količinu i dodaj ga u korpu. Otvori korpu i izaberi „Nastavi na poručivanje“. Unesi podatke za dostavu, proveri ukupan iznos i pošalji porudžbinu. Sačuvaj broj koji se pojavi na ekranu.', 'catalog'),
    (2, 'Poručivanje', 'Da li mi je potreban nalog?',
     'Ne. Kupuješ bez registracije. Za dostavu unesi ime i prezime, broj telefona i potpunu adresu sa mestom i poštanskim brojem. Imejl možeš da izostaviš.', 'privacy'),
    (3, 'Poručivanje', 'Mogu li da naručim telefonom?',
     'Porudžbinu možeš da pošalješ direktno iz korpe. Ako ti više odgovara razgovor, piši nam i navedi naziv ili šifru modela da proverimo mogućnost poručivanja telefonom.', 'contact'),
    (4, 'Poručivanje', 'Kako da izmenim ili otkažem porudžbinu?',
     'Javi nam se što pre sa brojem porudžbine i opiši šta želiš da promeniš. Proverićemo da li je paket već kod kurira i šta još možemo da izmenimo. Ako je paket poslat, pogledaj uputstvo za odustanak od kupovine.', 'returns'),
    (5, 'Dostava', 'Koliko plaćam dostavu?',
     'Dostava je besplatna za proizvode ukupne vrednosti preko [prag]. Ako je vrednost tačno [prag] ili manje, dostava se plaća. Obračun vidiš u korpi pre slanja porudžbine.', 'delivery'),
    (6, 'Dostava', 'Kada mogu da očekujem paket?',
     'Vreme isporuke zavisi od mesta dostave i rasporeda kurirske službe. Za procenu roka pošalji nam naziv proizvoda i mesto isporuke. Ako si već poručio, navedi broj porudžbine.', 'contact'),
    (7, 'Dostava', 'Da li šaljete pakete u inostranstvo?',
     'Na sajtu možeš da uneseš adresu u Srbiji. Za drugu zemlju pošalji nam upit pre poručivanja kako bismo proverili mogućnost slanja i troškove.', 'contact'),
    (8, 'Dostava', 'Mogu li da izaberem termin isporuke?',
     'U napomeni za prodavca napiši kada ti odgovara preuzimanje. Raspored određuje kurirska služba, pa tačan sat isporuke ne možemo da garantujemo.', 'delivery'),
    (9, 'Dostava', 'Šta ako paket ili proizvod stigne oštećen?',
     'Vidljivo oštećenje paketa prijavi kuriru pri preuzimanju. Ako primetiš oštećenje proizvoda, javi nam se sa opisom problema i dokazom o kupovini. Fotografije mogu da pomognu pri obradi reklamacije.', 'returns'),
    (10, 'Plaćanje', 'Kako mogu da platim porudžbinu?',
     'Plaćanje je isključivo pouzećem. Kuriru plaćaš pri preuzimanju paketa. Ukupan iznos u dinarima, zajedno sa eventualnim troškom dostave, vidiš pre nego što pošalješ porudžbinu.', 'delivery'),
    (11, 'Proizvodi i kontakt', 'Kako da stupim u kontakt sa vama?',
     'Piši nam imejlom ili preko Instagrama i Facebooka. Za pitanje o proizvodu navedi njegov naziv ili šifru, a za postojeću porudžbinu njen broj.', 'contact'),
    (12, 'Proizvodi i kontakt', 'Postoji li popust na veću količinu?',
     'Pošalji nam spisak modela i željene količine pre poručivanja. Proverićemo dostupnost i da li možemo da ponudimo povoljniju cenu.', 'contact'),
    (13, 'Proizvodi i kontakt', 'Da li su noževi originali ili replike?',
     'Na dosadašnjem sajtu proizvodi su opisani kao replike. Za proveru porekla konkretnog noža pošalji nam naziv ili šifru modela pre kupovine.', 'contact')
  ) AS item(n,topic,question,answer,link);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "faq_items" CASCADE;
  DROP TABLE "faq" CASCADE;
  DROP TYPE "public"."enum_faq_items_link";`)
}
