import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "contact" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"intro" varchar DEFAULT 'Treba ti pomoć pri izboru noža ili imaš pitanje o porudžbini? Javi nam se imejlom ili preko društvenih mreža.' NOT NULL,
  	"email" varchar DEFAULT 'ostricatradicije@gmail.com' NOT NULL,
  	"instagram" varchar DEFAULT 'ostrica.tradicije' NOT NULL,
  	"facebook" varchar DEFAULT 'https://www.facebook.com/share/1DJDWovg72/?mibextid=wwXIfr' NOT NULL,
  	"photo_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "contact" ADD CONSTRAINT "contact_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "contact_photo_idx" ON "contact" USING btree ("photo_id");
  INSERT INTO "contact" ("created_at", "updated_at") VALUES (now(), now());`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "contact" CASCADE;`)
}
