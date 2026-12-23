import "./env";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { facts } from "../content/facts";
import { setOwner } from "../lib/server/ownerAccount";

let hidden = false;
const screen = new Writable({
  write(chunk, _, done) {
    if (!hidden) process.stdout.write(chunk);
    done();
  },
});
const ask = createInterface({ input: process.stdin, output: screen, terminal: process.stdin.isTTY });

const email = process.env.OWNER_EMAIL || (await ask.question("Email to sign in with: "));
let password = process.env.OWNER_PASSWORD ?? "";
if (!password) {
  process.stdout.write("New password, at least 12 characters (it is not shown): ");
  hidden = true;
  password = await ask.question("");
  hidden = false;
  process.stdout.write("\n");
}
ask.close();

const result = await setOwner(email, password, facts.founder.value);
console.log(`${result === "made" ? "The owner account is ready" : "The password is changed, and every device is signed out"}. Sign in at /admin. Two-factor is set up on the first visit.`);
process.exit();
