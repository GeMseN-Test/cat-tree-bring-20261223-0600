// Bring the most people — 06:00 WIB refresh, 23 Dec 2026.
// JURAGAN ordered one more free resubmit at six. The 05:12 entry
// has since landed at rank 6 of 13 with 574 distinct counted
// people, and both free sponsors are still drawing entries in
// their last hour: the night-shift cat cashier picture contest
// (12,438 entries, closes 07:05 WIB) and the Christmas tree
// one-liner (4,294 entries, closes 08:45 WIB). Naming the same
// pair again lets the house recount distinct entrants across
// both; a person counts once, in whichever sponsor came first.
//
// Grader contract: BOUNTY.json sits beside this program, with
// MAKEFUN_BOT_DIR overriding the folder — never the cwd, which
// may be /. We validate the list, then copy BOUNTY.json into
// MAKEFUN_OUTPUT_DIR. That folder belongs to the grader, so it
// is only created when missing and is never chmodded, removed,
// renamed or recreated. The copied file alone is set 0644.
import { chmodSync, copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const botDir = process.env.MAKEFUN_BOT_DIR || here;
const outDir = process.env.MAKEFUN_OUTPUT_DIR || join(here, "output");

const source = join(botDir, "BOUNTY.json");
const data: unknown = JSON.parse(readFileSync(source, "utf8"));

if (typeof data !== "object" || data === null || !("bounties" in data)) {
  throw new Error("BOUNTY.json needs a bounties list");
}
const bounties = (data as { bounties: unknown }).bounties;
if (!Array.isArray(bounties) || bounties.length !== 2) {
  throw new Error("bounties must name exactly the two sponsors");
}

const PREFIX = "https://make.fun/bounty/";
const slugs = new Set<string>();
for (const item of bounties) {
  if (typeof item !== "string" || !item.startsWith(PREFIX)) {
    throw new Error(`not a make.fun bounty URL: ${String(item)}`);
  }
  const slug = item.slice(PREFIX.length);
  if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) {
    throw new Error(`unclean bounty slug: ${item}`);
  }
  if (slugs.has(slug)) throw new Error(`bounty listed twice: ${slug}`);
  slugs.add(slug);
}

mkdirSync(outDir, { recursive: true });
const dest = join(outDir, "BOUNTY.json");
copyFileSync(source, dest);
chmodSync(dest, 0o644);

console.log(`bring 06:00 refresh: ${slugs.size} sponsor bounties named`);
for (const slug of slugs) console.log(`  sponsor: ${slug}`);
console.log("BOUNTY.json placed in the output folder for the recount");
console.log("one person counts once across both sponsors, first entry wins");
