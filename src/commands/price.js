import { getCoinPrice } from "../services/marketService.js";
import { aiNoteForPrice } from "../services/aiSummaries.js";

function trendLabel(pct24h) {
  const v = Number(pct24h);
  if (!Number.isFinite(v)) return "Sideways";
  if (v >= 2) return "Bullish";
  if (v <= -2) return "Bearish";
  return "Sideways";
}

export default function register(bot) {
  bot.command("price", async (ctx) => {
    const text = String(ctx.message?.text || "").trim();
    const parts = text.split(/\s+/).slice(1);
    const coin = String(parts[0] || "").trim();

    if (!coin) {
      return ctx.reply("Pakai gini ya: /price btc\nContoh lain: /price eth");
    }

    const data = await getCoinPrice(coin);
    if (!data?.ok) {
      return ctx.reply(
        data?.message || "Coin-nya belum ketemu. Coba: /price btc atau /price eth"
      );
    }

    const sym = String(data.symbol || coin).toUpperCase();
    const price = data.usd;
    const pct = data.usd24hChange;
    const label = trendLabel(pct);

    const line1 =
      sym +
      ": $" +
      Number(price).toLocaleString("en-US", { maximumFractionDigits: 8 }) +
      " (24h: " +
      (pct >= 0 ? "+" : "") +
      Number(pct).toFixed(2) +
      "%) | Trend: " +
      label +
      (label === "Bullish" ? " 📈" : label === "Bearish" ? " 📉" : " 😐");

    let note = data.note || "";
    const aiNote = await aiNoteForPrice({ coinSymbol: sym, priceUsd: price, change24h: pct });
    if (aiNote) note = aiNote;
    if (!note) note = "Note: pergerakan 24 jam terakhir lumayan kerasa. Pantau risk ya.";

    await ctx.reply(line1 + "\n" + "Note: " + note);
  });
}
