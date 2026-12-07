/**
 * Moves a Video through its Status: draft → in-review → approved | rejected → posted.
 * Usage: npm run status -- <id> <status> ["review note"]
 *        npm run status            (lists every Video with its Status)
 */
import { STATUSES } from "../src/schema";
import { listVideoIds, readScriptRaw, updateScript, type Status } from "./lib/scripts";

const [id, status, note] = process.argv.slice(2);

if (!id) {
  for (const v of listVideoIds()) {
    const raw = readScriptRaw(v);
    console.log(`${String(raw.status).padEnd(10)} ${v}  (${raw.template})`);
  }
  process.exit(0);
}
if (!STATUSES.includes(status as Status)) {
  console.error(`Status must be one of: ${STATUSES.join(", ")}`);
  process.exit(1);
}
const raw = readScriptRaw(id);
const notes = Array.isArray(raw.reviewNotes) ? (raw.reviewNotes as string[]) : [];
updateScript(id, { status, reviewNotes: note ? [...notes, note] : notes });
console.log(`${id}: ${raw.status} → ${status}`);
