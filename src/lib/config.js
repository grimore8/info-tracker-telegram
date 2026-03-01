const num = (v, d) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : d;
};

export const cfg = {
  TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN,
  MONGODB_URI: process.env.MONGODB_URI || "",

  // AI gateway (optional)
  COOKMYBOTS_AI_ENDPOINT: process.env.COOKMYBOTS_AI_ENDPOINT || "",
  COOKMYBOTS_AI_KEY: process.env.COOKMYBOTS_AI_KEY || "",
  AI_DEBUG: String(process.env.AI_DEBUG || "0") === "1",
  AI_TIMEOUT_MS: num(process.env.AI_TIMEOUT_MS, 600_000),
  AI_MAX_RETRIES: num(process.env.AI_MAX_RETRIES, 2),
  AI_MODEL: process.env.AI_MODEL || "",

  // Market
  COINGECKO_BASE_URL: process.env.COINGECKO_BASE_URL || "https://api.coingecko.com/api/v3",

  // News
  NEWS_API_BASE_URL: process.env.NEWS_API_BASE_URL || "https://cryptopanic.com/api/v1/posts/",
  NEWS_API_KEY: process.env.NEWS_API_KEY || "",

  // Digest
  DIGEST_CRON: process.env.DIGEST_CRON || "0 8 * * *",
  DEFAULT_TIMEZONE: process.env.DEFAULT_TIMEZONE || "Asia/Jakarta",

  // Wallet tracking
  WALLET_POLL_INTERVAL_MS: num(process.env.WALLET_POLL_INTERVAL_MS, 120_000),
  WHALE_DEFAULT_THRESHOLD_USD: num(process.env.WHALE_DEFAULT_THRESHOLD_USD, 10_000),
  WALLET_TRACKING_MODE: process.env.WALLET_TRACKING_MODE || "off",
  COVALENT_API_KEY: process.env.COVALENT_API_KEY || "",
};
