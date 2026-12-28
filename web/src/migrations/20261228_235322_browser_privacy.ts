import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

const previous = sql`'Da bi korpa ostala dostupna posle osvežavanja stranice, u pregledaču čuvamo oznake proizvoda, količine i oznaku zahteva koja pomaže da ne dođe do dvostrukog poručivanja. U taj zapis ne upisujemo ime, telefon ni adresu.\n\nZapis se uklanja kada isprazniš korpu ili uspešno pošalješ porudžbinu. Možeš ga i samostalno obrisati u podešavanjima pregledača za ovaj sajt.'`
const current = sql`'Korpu i omiljene proizvode čuvamo u lokalnom skladištu pregledača (localStorage). Tako tvoj izbor ostaje dostupan kada osvežiš stranicu, otvoriš sajt u drugoj kartici ili se kasnije vratiš u isti pregledač na tom uređaju. Izbor se ne prenosi na druge uređaje.\n\nZa omiljene proizvode čuvamo samo oznake proizvoda. Za korpu čuvamo i količine i jedinstvenu oznaku zahteva koja pomaže da se ista porudžbina ne zabeleži dvaput. U ove zapise ne upisujemo ime, telefon, imejl ni adresu za dostavu.\n\nKada se vratiš na sajt, pregledač šalje serveru oznake proizvoda radi provere ponude. Za korpu šalje i količine. Server proverava dostupnost i računa važeće cene i trošak dostave pre nego što prihvati porudžbinu.\n\nKorpa se briše kada je isprazniš ili uspešno pošalješ porudžbinu. Omiljeni proizvodi ostaju sačuvani i posle kupovine. Proizvod možeš da ukloniš ponovnim klikom na srce. Sa spiska uklanjamo i proizvode kojih više nema u javnom katalogu.\n\nZa ove zapise ne određujemo rok isteka. Ako želiš da ukloniš oba zapisa, u podešavanjima pregledača obriši podatke za ovaj sajt. Ako pregledač blokira čuvanje, izbor važi samo do osvežavanja ili zatvaranja stranice.'`

async function replaceDefault(db:MigrateUpArgs['db'], from:typeof previous, to:typeof current) {
  // Prva migracija je uvukla i prazne redove. Sačuvaj sve naknadne uredničke izmene.
  await db.execute(sql`
    ALTER TABLE "policies" ALTER COLUMN "pregledac" SET DEFAULT ${to};
    UPDATE "policies" SET "pregledac" = DEFAULT, "updated_at" = now()
    WHERE "pregledac" IN (${from}, replace(${from}, '\n\n', '\n  \n  '));
  `)
}

export async function up({db}:MigrateUpArgs) {
  await replaceDefault(db, previous, current)
}

export async function down({db}:MigrateDownArgs) {
  await replaceDefault(db, current, previous)
}
