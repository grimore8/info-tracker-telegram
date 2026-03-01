import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export async function registerCommands(bot) {
  const dir = path.dirname(fileURLToPath(import.meta.url));

  const commandFiles = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".js") && f !== "loader.js" && !f.startsWith("_"))
    .sort();

  for (const file of commandFiles) {
    const mod = await import(pathToFileURL(path.join(dir, file)).href);
    const fn = mod?.default || mod?.register;
    if (typeof fn === "function") {
      await fn(bot);
    } else {
      console.warn("[commands] skipped (no default/register export)", { file });
    }
  }
}
