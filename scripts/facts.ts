import { pendingFacts } from "../content/facts";

const pending = pendingFacts();
if (pending.length === 0) {
  console.log("Every fact is confirmed.");
} else {
  console.log(`${pending.length} facts are waiting for you (content/facts.ts):\n`);
  for (const { key, label, note } of pending) {
    console.log(`  ${key.padEnd(18)} ${label}${note ? `\n${" ".repeat(21)}${note}` : ""}`);
  }
}
