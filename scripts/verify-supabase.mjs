import { createClient } from "@supabase/supabase-js";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const envPath = path.join(root, ".env.local");

function loadEnvLocal() {
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const index = trimmed.indexOf("=");
    if (index === -1) continue;
    const key = trimmed.slice(0, index);
    const value = trimmed.slice(index + 1);
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.error("Missing Supabase env vars in .env.local");
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const { data, error, count } = await supabase
  .from("projects")
  .select("id,title,slug", { count: "exact" });

if (error) {
  console.error("Supabase is configured, but the projects table is missing.");
  console.error(error.message);
  console.error(
    "\nOpen SQL Editor and run supabase/setup.sql:\nhttps://supabase.com/dashboard/project/qegprityhlcsjlatakss/sql/new",
  );
  process.exit(1);
}

console.log(`Supabase connected. projects rows: ${count ?? data?.length ?? 0}`);
for (const row of data ?? []) {
  console.log(`- ${row.title} (${row.slug})`);
}
