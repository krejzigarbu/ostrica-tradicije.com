import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "about" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"intro" varchar DEFAULT '**Oštrica Tradicije** je porodična prodavnica specijalizovana za prodaju noževa svih vrsta, sa tradicijom dugom više od 10 godina.' NOT NULL,
  	"cover_id" integer,
  	"year" numeric DEFAULT 2013 NOT NULL,
  	"story" varchar DEFAULT 'Još od 2013. godine posvećeni smo tome da našim kupcima obezbedimo **pouzdan, kvalitetan i pažljivo odabran asortiman** – bilo da su u pitanju **kuhinjski, lovački, sportski** ili **noževi za svakodnevnu upotrebu**.' NOT NULL,
  	"selection" varchar DEFAULT 'Iako **ne proizvodimo noževe sami**, posvećeni smo izboru samo najkvalitetnijih proizvoda proverenih proizvođača. Svaki komad koji se nađe u našoj ponudi pažljivo je odabran prema kriterijumima izdržljivosti, ergonomije, estetike i pouzdanosti.' NOT NULL,
  	"photo_id" integer,
  	"belief" varchar DEFAULT 'Verujemo da je nož više od alata — to je **simbol preciznosti, veštine i tradicije**, zbog čega posebnu pažnju posvećujemo svakom detalju ponude.' NOT NULL,
  	"mission" varchar DEFAULT 'Naša misija je da kupac bude u potpunosti zadovoljan, kako kvalitetom proizvoda, tako i celokupnim iskustvom kupovine. Poverenje koje gradimo sa kupcima temelj je na kome gradimo našu priču.' NOT NULL,
  	"welcome" varchar DEFAULT 'Dobrodošli u svet oštrice i tradicije – dobrodošli u Oštricu Tradicije!' NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "about" ADD CONSTRAINT "about_cover_id_media_id_fk" FOREIGN KEY ("cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "about" ADD CONSTRAINT "about_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "about_cover_idx" ON "about" USING btree ("cover_id");
  CREATE INDEX "about_photo_idx" ON "about" USING btree ("photo_id");
  INSERT INTO "about" ("created_at", "updated_at") VALUES (now(), now());`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "about" CASCADE;`)
}
