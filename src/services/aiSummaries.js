import { cfg } from "../lib/config.js";
import { aiCall } from "../lib/ai.js";
import { safeErr } from "../lib/safeErr.js";

function hasAi() {
  return !!cfg.COOKMYBOTS_AI_ENDPOINT && !!cfg.COOKMYBOTS_AI_KEY;
}

function extractChatContent(res) {
  return String(res?.json?.output?.content || "").trim();
}

export async function aiChatText({ system, userText, meta }) {
  if (!hasAi()) return "";

  const timeoutMs = Number(cfg.AI_TIMEOUT_MS || 600000);
  const retries = Number(cfg.AI_MAX_RETRIES || 2);

  console.log("[ai] chat start", { feature: "agent" });
  try {
    const res = await aiCall(
      cfg,
      "/chat",
      {
        messages: [
          { role: "system", content: String(system || "") },
          { role: "user", content: String(userText || "") },
        ],
        meta: meta || { platform: "telegram" },
      },
      { timeoutMs, retries }
    );

    if (!res.ok) {
      console.warn("[ai] chat fail", { err: res.error, status: res.status });
      return "";
    }

    const out = extractChatContent(res);
    console.log("[ai] chat ok", { chars: out.length });
    return out;
  } catch (e) {
    console.warn("[ai] chat exception", { err: safeErr(e) });
    return "";
  }
}

export async function aiSummarizeMarket(overview) {
  if (!hasAi()) return "";

  console.log("[ai] chat start", { feature: "market_summary" });

  const prompt =
    "Ringkas market crypto hari ini dalam Bahasa Indonesia (casual). 2-4 baris pendek. " +
    "Sebut highlight yang paling notable dari top gainers/losers. Jangan kasih financial advice. Emoji secukupnya.";

  const payload = {
    sample: overview?.sample || [],
    topGainers: overview?.topGainers || [],
    topLosers: overview?.topLosers || [],
  };

  const res = await aiCall(
    cfg,
    "/chat",
    {
      messages: [
        { role: "system", content: String(prompt) },
        { role: "user", content: JSON.stringify(payload).slice(0, 7000) },
      ],
      meta: { platform: "telegram", feature: "market_summary" },
    },
    { timeoutMs: cfg.AI_TIMEOUT_MS, retries: cfg.AI_MAX_RETRIES }
  );

  if (!res.ok) {
    console.warn("[ai] market_summary fail", { err: res.error, status: res.status });
    return "";
  }

  const out = extractChatContent(res);
  console.log("[ai] chat ok", { feature: "market_summary", chars: out.length });
  return out;
}

export async function aiNoteForPrice({ coinSymbol, priceUsd, change24h }) {
  if (!hasAi()) return "";

  console.log("[ai] chat start", { feature: "price_note" });

  const prompt =
    "Buat 1 kalimat note singkat Bahasa Indonesia (casual) soal pergerakan harga coin ini. " +
    "Jangan panjang, jangan kasih saran beli/jual. Emoji boleh 1.";

  const user = {
    coin: coinSymbol,
    priceUsd,
    change24h,
  };

  const res = await aiCall(
    cfg,
    "/chat",
    {
      messages: [
        { role: "system", content: prompt },
        { role: "user", content: JSON.stringify(user) },
      ],
      meta: { platform: "telegram", feature: "price_note" },
    },
    { timeoutMs: cfg.AI_TIMEOUT_MS, retries: cfg.AI_MAX_RETRIES }
  );

  if (!res.ok) {
    console.warn("[ai] price_note fail", { err: res.error, status: res.status });
    return "";
  }

  const out = extractChatContent(res);
  console.log("[ai] chat ok", { feature: "price_note", chars: out.length });
  return out;
}
