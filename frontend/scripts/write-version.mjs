import { mkdirSync, writeFileSync } from "node:fs";

const sha = process.env.VERCEL_GIT_COMMIT_SHA || "dev";

mkdirSync("public", { recursive: true });
writeFileSync(
  "public/version.json",
  JSON.stringify({ sha, builtAt: new Date().toISOString() }, null, 2) + "\n"
);

console.log(`[version] public/version.json written for ${sha}`);
