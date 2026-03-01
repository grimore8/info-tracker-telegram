import "dotenv/config";

import { safeErr } from "./lib/safeErr.js";

process.on("unhandledRejection", (r) => {
  console.error("[process] UnhandledRejection:", safeErr(r));
  process.exit(1);
});
process.on("uncaughtException", (e) => {
  console.error("[process] UncaughtException:", safeErr(e));
  process.exit(1);
});

async function boot() {
  console.log("[boot] start");

  try {
    const { cfg } = await import("./lib/config.js");
    const { createBot } = await import("./bot.js");

    console.log("[boot] env", {
      TELEGRAM_BOT_TOKEN_set: !!cfg.TELEGRAM_BOT_TOKEN,
      MONGODB_URI_set: !!cfg.MONGODB_URI,
      COOKMYBOTS_AI_ENDPOINT_set: !!cfg.COOKMYBOTS_AI_ENDPOINT,
      COOKMYBOTS_AI_KEY_set: !!cfg.COOKMYBOTS_AI_KEY,
      NEWS_API_KEY_set: !!cfg.NEWS_API_KEY,
      WALLET_TRACKING_MODE: cfg.WALLET_TRACKING_MODE || "off",
    });

    if (!cfg.TELEGRAM_BOT_TOKEN) {
      console.error(
        "TELEGRAM_BOT_TOKEN is required. Add it to your env (.env or Render env vars) and redeploy."
      );
      process.exit(1);
    }

    if (!cfg.MONGODB_URI) {
      console.error(
        "MONGODB_URI is required for persistence. Add it to your env (.env or Render env vars) and redeploy."
      );
      process.exit(1);
    }

    const bot = createBot(cfg.TELEGRAM_BOT_TOKEN);

    try {
      await bot.init();
    } catch (e) {
      console.warn("[boot] bot.init failed", { err: safeErr(e) });
    }

    try {
      await bot.api.deleteWebhook({ drop_pending_updates: true });
      console.log("[boot] webhook cleared");
    } catch (e) {
      console.warn("[boot] deleteWebhook failed", { err: safeErr(e) });
    }

    // Expose commands in Telegram UI
    try {
      await bot.api.setMyCommands([
        { command: "start", description: "Mulai & setup" },
        { command: "help", description: "Lihat cara pakai" },
        { command: "price", description: "Cek harga coin" },
        { command: "market", description: "Ringkasan market" },
        { command: "watch", description: "Pantau wallet" },
        { command: "threshold", description: "Set whale threshold" },
        { command: "portfolio", description: "Portfolio sederhana" },
        { command: "news", description: "News digest" },
        { command: "digest", description: "Daily digest on/off" },
        { command: "topic", description: "Set topik news" },
        { command: "reset", description: "Hapus data kamu" },
      ]);
    } catch (e) {
      console.warn("[boot] setMyCommands failed", { err: safeErr(e) });
    }

    console.log("[boot] starting polling");
    await bot.start();
  } catch (e) {
    console.error("[boot] fatal", { err: safeErr(e) });
    process.exit(1);
  }
}

boot();
