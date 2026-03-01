import { cfg } from "../lib/config.js";
import { httpJson } from "../lib/http.js";
import { aiCall } from "../lib/ai.js";

export const NEWS_TOPICS = ["general", "bitcoin", "ethereum", "altcoins", "regulation"];

export function normalizeTopic(input) {
  const t = String(input || "").trim().toLowerCase();
  if (!t) return "";
  if (NEWS_TOPICS.includes(t)) return t;
  return "";
}

function topicQuery(topic) {
  if (topic === "bitcoin") return "bitcoin";
  if (topic === "ethereum") return "ethereum";
  if (topic === "altcoins") return "altcoin";
  if (topic === "regulation") return "regulation";
  return "";
}

function hasAi() {
  return !!cfg.COOKMYBOTS_AI_ENDPOINT && !!cfg.COOKMYBOTS_AI_KEY;
}

function extractChatContent(res) {
  return String(res?.json?.output?.content || "").trim();
}

export async function getNewsDigest({ topic = "general", userId = "" } = {}) {
  if (!cfg.NEWS_API_KEY) {
    return {
      ok: false,
      message:
        "News provider belum dikonfigurasi. Admin perlu set NEWS_API_KEY dulu.\n" +
        "Sementara kamu bisa pakai /price dan /market ya.",
    };
  }

  const q = topicQuery(topic);
  const url =
    cfg.NEWS_API_BASE_URL +
    "?auth_token=" +
    encodeURIComponent(cfg.NEWS_API_KEY) +
    "&public=true&kind=news" +
    (q ? "&currencies=" + encodeURIComponent(q) : "");

  const r = await httpJson(url, { timeoutMs: 15_000, retries: 2 });
  if (!r.ok) {
    return { ok: false, message: "Gagal ambil news. Coba lagi bentar ya." };
  }

  const items = Array.isArray(r.json?.results) ? r.json.results.slice(0, 10) : [];
  if (items.length === 0) {
    return { ok: true, text: "News lagi sepi buat topik ini. Coba /news general ya." };
  }

  const compact = items.map((x) => ({
    title: x?.title,
    url: x?.url,
    source: x?.source?.title,
    published_at: x?.published_at,
  }));

  if (!hasAi()) {
    const top5 = compact.slice(0, 5);
    const lines = top5
      .map((x, i) => {
        const link = x.url ? " (" + x.url + ")" : "";
        return String(i + 1) + ") " + String(x.title || "").slice(0, 140) + link;
      })
      .join("\n");

    return {
      ok: true,
      text: "News digest (" + topic + ") 📰\n" + lines,
    };
  }

  console.log("[ai] chat start", { feature: "news_digest" });

  const system =
    "Kamu meringkas berita crypto. Output harus Bahasa Indonesia (casual), maksimum 5 poin bernomor. " +
    "Tiap poin 1 kalimat pendek. Kalau ada link penting, boleh tempel 1 link di akhir poin. Emoji secukupnya.";

  const res = await aiCall(
    cfg,
    "/chat",
    {
      messages: [
        { role: "system", content: system },
        { role: "user", content: JSON.stringify({ topic, items: compact }).slice(0, 7000) },
      ],
      meta: { platform: "telegram", feature: "news_digest", userId },
    },
    { timeoutMs: cfg.AI_TIMEOUT_MS, retries: cfg.AI_MAX_RETRIES }
  );

  if (!res.ok) {
    return { ok: true, text: "News digest (" + topic + ") 📰\n" + compact.slice(0, 5).map((x, i) => String(i + 1) + ") " + String(x.title || "").slice(0, 140)).join("\n") };
  }

  const out = extractChatContent(res);
  const text = out || "News digest (" + topic + ") 📰\n" + compact.slice(0, 5).map((x, i) => String(i + 1) + ") " + String(x.title || "").slice(0, 140)).join("\n");
  return { ok: true, text: text.startsWith("News") ? text : "News digest (" + topic + ") 📰\n" + text };
}
