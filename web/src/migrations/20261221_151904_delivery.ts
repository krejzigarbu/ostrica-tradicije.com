import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "delivery" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"intro" varchar DEFAULT 'Šaljemo kurirskom službom na adrese u Srbiji. Plaćanje je isključivo pouzećem, prilikom preuzimanja paketa.' NOT NULL,
  	"photo_id" integer,
  	"order" varchar DEFAULT 'Dodaj proizvode u korpu i proveri količine. Za kupovinu ti nije potreban nalog.' NOT NULL,
  	"address" varchar DEFAULT 'Unesi ime i prezime, telefon, ulicu i broj, mesto i poštanski broj. Ako je potrebno, dodaj ulaz i broj stana.' NOT NULL,
  	"payment" varchar DEFAULT 'Kada kurir donese paket, plati ukupan iznos iz pregleda porudžbine. Plaćanje unapred nije potrebno.' NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "delivery" ADD CONSTRAINT "delivery_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "delivery_photo_idx" ON "delivery" USING btree ("photo_id");
  INSERT INTO "delivery" ("created_at", "updated_at") VALUES (now(), now());`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "delivery" CASCADE;`)
}
