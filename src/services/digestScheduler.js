import { cfg } from "../lib/config.js";
import { getDb } from "../lib/db.js";
import { getNewsDigest } from "./newsService.js";

function dateKeyInTz(d, tz) {
  try {
    const s = new Intl.DateTimeFormat("en-CA", {
      timeZone: tz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(d);
    return s; // YYYY-MM-DD
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function hourMinuteInTz(d, tz) {
  try {
    const s = new Intl.DateTimeFormat("en-GB", {
      timeZone: tz,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(d);
    return s; // HH:MM
  } catch {
    const x = new Date();
    return String(x.getHours()).padStart(2, "0") + ":" + String(x.getMinutes()).padStart(2, "0");
  }
}

function cronToHourMinute(cron) {
  // Very small cron parser: "m h * * *" only.
  const s = String(cron || "").trim();
  const parts = s.split(/\s+/);
  if (parts.length < 2) return "08:00";

  const m = Number(parts[0]);
  const h = Number(parts[1]);
  if (!Number.isFinite(m) || !Number.isFinite(h)) return "08:00";

  const mm = Math.max(0, Math.min(59, Math.floor(m)));
  const hh = Math.max(0, Math.min(23, Math.floor(h)));
  return String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0");
}

export async function runDigestCycle(bot) {
  if (!cfg.NEWS_API_KEY) return;

  const db = await getDb(cfg.MONGODB_URI);
  const users = await db
    .collection("users")
    .find({ digestEnabled: true })
    .project({ userId: 1, topic: 1, timezone: 1 })
    .limit(5000)
    .toArray();

  if (!users.length) return;

  const now = new Date();
  const targetHm = cronToHourMinute(cfg.DIGEST_CRON);

  for (const u of users) {
    const tz = String(u.timezone || cfg.DEFAULT_TIMEZONE || "Asia/Jakarta");
    const hm = hourMinuteInTz(now, tz);
    if (hm !== targetHm) continue;

    const dk = dateKeyInTz(now, tz);

    // Dedup per day
    const exists = await db.collection("digest_runs").findOne({ userId: String(u.userId), dateKey: dk });
    if (exists) continue;

    const topic = String(u.topic || "general");
    const dig = await getNewsDigest({ topic, userId: String(u.userId) });
    if (!dig?.ok) continue;

    await bot.api.sendMessage(String(u.userId), "Daily digest kamu 📰\n" + dig.text);

    await db.collection("digest_runs").updateOne(
      { userId: String(u.userId), dateKey: dk },
      { $setOnInsert: { createdAt: new Date() }, $set: { userId: String(u.userId), dateKey: dk, updatedAt: new Date() } },
      { upsert: true }
    );
  }
}
