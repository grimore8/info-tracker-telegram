import { cfg } from "../lib/config.js";
import { getDb } from "../lib/db.js";
import { getCoinPrice } from "./marketService.js";

const COL = "portfolios";

export async function addHolding({ userId, coin, amount }) {
  const db = await getDb(cfg.MONGODB_URI);
  const c = String(coin || "").trim().toLowerCase();
  const a = Number(amount);

  await db.collection(COL).updateOne(
    { userId: String(userId), coin: c },
    {
      $setOnInsert: { createdAt: new Date() },
      $set: { userId: String(userId), coin: c, amount: a, updatedAt: new Date() },
    },
    { upsert: true }
  );

  return { ok: true, message: "Masuk ✅ " + c.toUpperCase() + " = " + a };
}

export async function removeHolding({ userId, coin }) {
  const db = await getDb(cfg.MONGODB_URI);
  const c = String(coin || "").trim().toLowerCase();
  const r = await db.collection(COL).deleteOne({ userId: String(userId), coin: c });
  return r.deletedCount
    ? { ok: true, message: "Dihapus ✅ " + c.toUpperCase() }
    : { ok: true, message: "Coin itu belum ada di portfolio kamu. Cek /portfolio" };
}

export async function listHoldings(userId) {
  const db = await getDb(cfg.MONGODB_URI);
  const rows = await db
    .collection(COL)
    .find({ userId: String(userId) })
    .sort({ })
    .toArray();

  if (!rows.length) {
    return {
      ok: true,
      text:
        "Portfolio kamu masih kosong 🧾\n" +
        "Coba: /portfolio add btc 0.1",
    };
  }

  // Valuation
  const priced = [];
  let total = 0;

  for (const r of rows) {
    const p = await getCoinPrice(r.coin);
    const usd = p.ok ? p.usd : 0;
    const ch = p.ok ? p.usd24hChange : 0;
    const value = Number(r.amount) * usd;
    total += value;
    priced.push({ coin: r.coin, amount: r.amount, usd, change24h: ch, value });
  }

  const sorted = priced.slice().sort((a, b) => b.change24h - a.change24h);
  const best = sorted[0];
  const worst = sorted[sorted.length - 1];

  const lines = priced
    .map((x) => {
      const v = "$" + Math.round(x.value).toLocaleString("en-US");
      const pct = (x.change24h >= 0 ? "+" : "") + Number(x.change24h).toFixed(2) + "%";
      return x.coin.toUpperCase() + ": " + x.amount + " ≈ " + v + " (24h " + pct + ")";
    })
    .join("\n");

  let movers = "";
  if (best && worst) {
    movers =
      "\n\nTop mover portfolio:\n" +
      "Naik: " + best.coin.toUpperCase() + " (" + (best.change24h >= 0 ? "+" : "") + Number(best.change24h).toFixed(2) + "%)\n" +
      "Turun: " + worst.coin.toUpperCase() + " (" + (worst.change24h >= 0 ? "+" : "") + Number(worst.change24h).toFixed(2) + "%)";
  }

  return {
    ok: true,
    text:
      "Portfolio kamu 🧾\n" +
      "Total ≈ $" +
      Math.round(total).toLocaleString("en-US") +
      "\n\n" +
      lines +
      movers,
  };
}
