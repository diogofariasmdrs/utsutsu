import { readFile } from "node:fs/promises";
import test from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";

// Real PostgreSQL engine in memory. Only Supabase-managed auth/storage scaffolding is replaced.
test("PostgreSQL migrations, seed, CRUD and RLS work together", async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      CREATE ROLE anon NOLOGIN;
      CREATE ROLE authenticated NOLOGIN;
      CREATE SCHEMA auth;
      CREATE TABLE auth.users(id uuid PRIMARY KEY);
      CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS
        $$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      GRANT USAGE ON SCHEMA auth TO anon, authenticated;
      GRANT EXECUTE ON FUNCTION auth.uid() TO anon, authenticated;
      CREATE SCHEMA storage;
      CREATE TABLE storage.buckets(id text PRIMARY KEY, name text, public boolean);
      CREATE TABLE storage.objects(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), bucket_id text);
      ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
    `);
    for (const file of [
      "migrations/001_store.sql",
      "migrations/002_catalog_interface.sql",
      "migrations/003_blouses_jackets.sql",
      "seed.sql",
      "migrations/004_three_models.sql",
    ])
      await db.exec(
        await readFile(new URL("../supabase/" + file, import.meta.url), "utf8"),
      );
    assert.equal(
      (await db.query("SELECT count(*)::int AS n FROM public.products")).rows[0]
        .n,
      4,
    );
    assert.equal(
      (await db.query("SELECT count(*)::int AS n FROM public.variants")).rows[0]
        .n,
      16,
    );
    await db.exec(
      "UPDATE public.products SET price_cents=19900 WHERE slug='jaqueta-akane'",
    );
    await db.exec(
      await readFile(new URL("../supabase/seed.sql", import.meta.url), "utf8"),
    );
    assert.equal(
      (
        await db.query(
          "SELECT price_cents FROM public.products WHERE slug='jaqueta-akane'",
        )
      ).rows[0].price_cents,
      19900,
      "reapplying seed must preserve edits",
    );
    await assert.rejects(
      db.exec("UPDATE public.variants SET stock=-1 WHERE sku='uts-101-moon-M'"),
      /check constraint/,
    );
    await db.exec(
      await readFile(
        new URL("../supabase/examples/crud.sql", import.meta.url),
        "utf8",
      ),
    );
    assert.equal(
      (await db.query("SELECT count(*)::int AS n FROM public.variants")).rows[0]
        .n,
      16,
      "exercises roll back their changes",
    );
    await db.exec(
      "UPDATE public.products SET published=false WHERE slug='jaqueta-akane-capuz'; SET ROLE anon;",
    );
    assert.equal(
      (await db.query("SELECT count(*)::int AS n FROM public.products")).rows[0]
        .n,
      3,
    );
    assert.equal(
      (
        await db.query(
          "SELECT count(*)::int AS n FROM public.variants WHERE sku LIKE 'uts-102-%'",
        )
      ).rows[0].n,
      0,
      "unpublished variants are private",
    );
    await assert.rejects(
      db.exec("UPDATE public.products SET price_cents=1"),
      /permission denied/,
    );
    await db.exec(`RESET ROLE;
      INSERT INTO auth.users(id) VALUES ('00000000-0000-4000-8000-000000000001'),('00000000-0000-4000-8000-000000000002');
      INSERT INTO public.orders(user_id,total_cents,items) VALUES
        ('00000000-0000-4000-8000-000000000001',19900,'[]'),
        ('00000000-0000-4000-8000-000000000002',20000,'[]');
      SET ROLE authenticated;
      SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
    `);
    assert.equal(
      (await db.query("SELECT count(*)::int AS n FROM public.orders")).rows[0]
        .n,
      1,
      "customers read only their own orders",
    );
    await db.exec(
      "UPDATE public.products SET price_cents=1 WHERE slug='jaqueta-akane'",
    );
    assert.equal(
      (
        await db.query(
          "SELECT price_cents FROM public.products WHERE slug='jaqueta-akane'",
        )
      ).rows[0].price_cents,
      19900,
      "non-admin update affects no rows",
    );
    await assert.rejects(
      db.exec(
        "INSERT INTO public.products(name,slug,category,price_cents) VALUES ('blocked','blocked','Camisetas',1)",
      ),
      /row-level security/,
    );
    await assert.rejects(
      db.exec(
        "INSERT INTO public.admin_roles(user_id) VALUES ('00000000-0000-4000-8000-000000000001')",
      ),
      /permission denied/,
    );
    await db.exec(`RESET ROLE;
      INSERT INTO public.admin_roles(user_id) VALUES ('00000000-0000-4000-8000-000000000001');
      SET ROLE authenticated;
      UPDATE public.products SET price_cents=20900 WHERE slug='jaqueta-akane';
    `);
    assert.equal(
      (
        await db.query(
          "SELECT price_cents FROM public.products WHERE slug='jaqueta-akane'",
        )
      ).rows[0].price_cents,
      20900,
    );
    assert.equal(
      (await db.query("SELECT count(*)::int AS n FROM public.products")).rows[0]
        .n,
      4,
      "admin can read draft products",
    );
    await db.exec("DELETE FROM public.variants WHERE sku='uts-101-moon-GG'");
    assert.equal(
      (
        await db.query(
          "SELECT count(*)::int AS n FROM public.variants WHERE sku='uts-101-moon-GG'",
        )
      ).rows[0].n,
      0,
    );
    await assert.rejects(
      db.exec("UPDATE public.orders SET status='paid'"),
      /permission denied/,
    );
  } finally {
    await db.close();
  }
});
