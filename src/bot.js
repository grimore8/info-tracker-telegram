import { Bot } from "grammy";

import { registerCommands } from "./commands/loader.js";
import { registerAgent } from "./features/agent.js";
import { registerSchedulers } from "./features/schedulers.js";
import { safeErr } from "./lib/safeErr.js";

export function createBot(token) {
  const bot = new Bot(token);

  bot.catch((err) => {
    console.error("[bot] error", {
      updateId: err?.ctx?.update?.update_id,
      err: safeErr(err?.error || err),
    });
  });

  // Commands must be registered before catch-all handlers
  registerCommands(bot);

  // Agent/catch-all (non-command text only)
  registerAgent(bot);

  // Background loops (wallet polling, digest)
  registerSchedulers(bot);

  return bot;
}
