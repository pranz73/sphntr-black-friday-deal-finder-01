// Friday Find entrypoint: copy app/ and screenshots/ into the output
// directory and write dossier.json there with buildDossier from the
// vendored makefun-frontend library. Run as: node main.ts
// Output directory comes from MAKEFUN_OUTPUT_DIR, default /output.
// Paths resolve from this file's own location, never the working directory.
import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16 * 1024 * 1024,
  app_path_max_bytes: 1000,
};

mkdirSync(OUT, { recursive: true });
cpSync(join(ROOT, "app"), join(OUT, "app"), { recursive: true });
cpSync(join(ROOT, "screenshots"), join(OUT, "screenshots"), { recursive: true });
writeFileSync(join(OUT, "dossier.json"), buildDossier(OUT, CAPS));
console.log("Wrote " + OUT + "/dossier.json");
