/**
 * Starts a private Postgres for development and tests in .local/pg, on port
 * 54329. It needs Postgres installed; any other Postgres 15 or newer works too:
 * put its address in .env.local instead.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { chownSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import path from "node:path";

const port = 54329;
const home = path.resolve(process.env.LOCAL_DB_DIR ?? ".local");
const data = path.join(home, "pg");

function binaries(): string {
  const debian = "/usr/lib/postgresql";
  if (existsSync(debian)) {
    const newest = readdirSync(debian).sort((a, b) => Number(b) - Number(a))[0];
    if (newest) return path.join(debian, newest, "bin");
  }
  const found = spawnSync("pg_config", ["--bindir"], { encoding: "utf8" });
  if (found.status === 0) return found.stdout.trim();
  throw new Error("Postgres is not installed. Install it, or put any Postgres address in .env.local as DATABASE_URL.");
}

const bin = binaries();
// Postgres refuses to run as root, which is who a cloud session is.
const root = process.getuid?.() === 0;
const id = (flag: string) => Number(execFileSync("id", [flag, "postgres"], { encoding: "utf8" }));
const who = root ? { uid: id("-u"), gid: id("-g") } : {};
const run = (tool: string, ...args: string[]) =>
  spawnSync(path.join(bin, tool), args, { ...who, cwd: home, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });

mkdirSync(home, { recursive: true });
if (root) chownSync(home, who.uid!, who.gid!);

if (process.argv[2] === "stop") {
  console.log(run("pg_ctl", "-D", data, "-m", "fast", "stop").stdout.trim() || "It was not running.");
  process.exit();
}
if (!existsSync(data)) {
  const made = run("initdb", "-D", data, "-U", "postgres", "--auth=trust", "--encoding=UTF8");
  if (made.status !== 0) throw new Error(made.stderr);
}
if (run("pg_ctl", "-D", data, "status").status !== 0) {
  const options = `-p ${port} -c listen_addresses=127.0.0.1 -k ${home}`;
  // Output goes to a file: a server that kept this pipe open would never let the script end.
  const started = run("pg_ctl", "-D", data, "-w", "-l", path.join(home, "pg.log"), "-o", options, "start");
  if (started.status !== 0) throw new Error(started.stderr || started.stdout);
}
for (const name of ["infinity_dev", "infinity_test", "infinity_e2e"]) {
  run("createdb", "-h", "127.0.0.1", "-p", String(port), "-U", "postgres", name);
}
console.log(`Ready: postgres://postgres@127.0.0.1:${port}/infinity_dev`);
