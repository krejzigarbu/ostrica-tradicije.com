import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Interni red za slanje. Poruke ostaju u orders.previews, bez dodatnih kopija kontakata.
export async function up({db}:MigrateUpArgs) {
  await db.execute(sql`
    CREATE TABLE order_mail (
      order_id integer NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      slot integer NOT NULL CHECK (slot IN (0,1)),
      state text NOT NULL DEFAULT 'pending' CHECK (state IN ('pending','sending','sent','failed')),
      generation integer NOT NULL DEFAULT 1,
      attempts integer NOT NULL DEFAULT 0,
      due_at timestamptz NOT NULL DEFAULT now(),
      started_at timestamptz,
      accepted_at timestamptz,
      provider_id text,
      problem text,
      PRIMARY KEY (order_id,slot)
    );
    CREATE INDEX order_mail_due ON order_mail(due_at) WHERE state IN ('pending','sending');
    CREATE FUNCTION queue_order_mail() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN
      INSERT INTO order_mail(order_id,slot)
      SELECT NEW.id, n FROM generate_series(0,1) AS n
      WHERE NEW.previews->n->>'delivery' = 'resend';
      RETURN NEW;
    END;
    $$;
    CREATE TRIGGER order_mail_insert AFTER INSERT ON orders
      FOR EACH ROW EXECUTE FUNCTION queue_order_mail();
  `)
}

export async function down({db}:MigrateDownArgs) {
  await db.execute(sql`
    DROP TRIGGER order_mail_insert ON orders;
    DROP FUNCTION queue_order_mail();
    DROP TABLE order_mail;
  `)
}
