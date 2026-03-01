import { getMarketOverview } from "../services/marketService.js";
import { aiSummarizeMarket } from "../services/aiSummaries.js";

export default function register(bot) {
  bot.command("market", async (ctx) => {
    const ov = await getMarketOverview();
    if (!ov?.ok) {
      return ctx.reply(
        ov?.message || "Lagi gagal ambil market data. Coba lagi bentar ya."
      );
    }

    const g = ov.topGainers || [];
    const l = ov.topLosers || [];

    const movers =
      "Top movers (24h):\n" +
      "Gainers: " +
      g
        .slice(0, 5)
        .map((x) =>
          String(x.symbol).toUpperCase() + " " + (x.change24h >= 0 ? "+" : "") + Number(x.change24h).toFixed(2) + "%"
        )
        .join(", ") +
      "\n" +
      "Losers: " +
      l
        .slice(0, 5)
        .map((x) =>
          String(x.symbol).toUpperCase() + " " + (x.change24h >= 0 ? "+" : "") + Number(x.change24h).toFixed(2) + "%"
        )
        .join(", ");

    const ai = await aiSummarizeMarket(ov);
    const summary = ai || ov.highlight || "Market lagi mixed. Fokus ke risk & size posisi ya.";

    await ctx.reply("Market snapshot 📊\n" + summary + "\n\n" + movers);
  });
}
