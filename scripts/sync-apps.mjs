#!/usr/bin/env node
// Pushes the foundation files of this checkout into every local app that uses
// the @lustre registry. Builds the registry into a temp directory, serves it
// on localhost and runs `shadcn add --overwrite` in each app, so it does not
// wait for (or depend on) the GitHub Pages deploy.
//
//   npm run apps:sync                 # every app found under the search roots
//   npm run apps:sync -- ../myapp     # only these apps
//
// Search roots: $LUSTRE_APPS (colon separated), default the parent directory
// of this repo. Only foundation items are overwritten; components under
// components/ui belong to the app and are left alone, except icon.tsx, which
// ships in the same item as the icon stylesheet.

import { execFile, execFileSync } from "node:child_process";
import { promisify } from "node:util";
import { createServer } from "node:http";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repo = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const shadcn = join(repo, "node_modules/.bin/shadcn");

// Foundation item -> a file whose presence means the app has it installed.
const FOUNDATION = {
  "lustre-glass": "styles/lustre.css",
  icon: "styles/lustre-icons.css",
  "tauri-window": "styles/lustre-window.css",
};

function usesLustre(dir) {
  try {
    const config = JSON.parse(readFileSync(join(dir, "components.json"), "utf8"));
    return Boolean(config.registries?.["@lustre"]);
  } catch {
    return false;
  }
}

function findApps() {
  const explicit = process.argv.slice(2).map((p) => resolve(p));
  if (explicit.length) return explicit;
  const roots = (process.env.LUSTRE_APPS || dirname(repo)).split(":").filter((root) => root && existsSync(root));
  return roots.flatMap((root) =>
    readdirSync(root, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => join(root, entry.name))
      .filter((dir) => dir !== repo && usesLustre(dir)),
  );
}

function installedItems(app) {
  return Object.entries(FOUNDATION)
    .filter(([, file]) => existsSync(join(app, "src", file)) || existsSync(join(app, file)))
    .map(([name]) => name);
}

function run(cmd, args, cwd) {
  execFileSync(cmd, args, { cwd, stdio: ["ignore", "pipe", "pipe"] });
}

// The registry is served from this process, so `shadcn add` must not block it.
const execFileAsync = promisify(execFile);
async function add(urls, app) {
  const child = execFileAsync(shadcn, ["add", ...urls, "--overwrite", "--yes", "--cwd", app], { cwd: repo, timeout: 120_000 });
  child.child.stdin.end();
  await child;
}

const apps = findApps();
if (!apps.length) {
  console.log("lustre: no apps to sync");
  process.exit(0);
}

const tmp = mkdtempSync(join(tmpdir(), "lustre-sync-"));
const served = join(tmp, "public");
const server = createServer((req, res) => {
  const file = normalize(join(served, decodeURIComponent(req.url.split("?")[0])));
  if (!file.startsWith(served) || !existsSync(file)) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { "content-type": "application/json" }).end(readFileSync(file));
});

let failed = 0;
try {
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  const base = `http://127.0.0.1:${server.address().port}`;

  run("node", ["scripts/build-icons.mjs"], repo);
  run("python3", ["scripts/build-registry.py", "tokens.json", join(tmp, "registry.json"), base], repo);
  run(shadcn, ["build", join(tmp, "registry.json"), "--output", join(served, "r")], repo);

  for (const app of apps) {
    const items = installedItems(app);
    if (!items.length) {
      console.log(`lustre: ${app}: no foundation files, skipped`);
      continue;
    }
    try {
      await add(items.map((n) => `${base}/r/${n}.json`), app);
      console.log(`lustre: ${app}: synced ${items.join(", ")}`);
    } catch (error) {
      failed++;
      console.error(`lustre: ${app}: failed\n${error.stderr || error.message}`);
    }
  }
} finally {
  server.close();
  rmSync(tmp, { recursive: true, force: true });
}
process.exit(failed ? 1 : 0);
