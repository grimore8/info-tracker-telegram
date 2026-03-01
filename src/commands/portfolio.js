import { addHolding, listHoldings, removeHolding } from "../services/portfolioService.js";

export default function register(bot) {
  bot.command("portfolio", async (ctx) => {
    const userId = String(ctx.from?.id || "");
    if (!userId) return ctx.reply("Gagal baca userId kamu. Coba lagi ya.");

    const text = String(ctx.message?.text || "").trim();
    const parts = text.split(/\s+/).slice(1);
    const sub = String(parts[0] || "").toLowerCase();

    if (!sub) {
      const res = await listHoldings(userId);
      return ctx.reply(res.text);
    }

    if (sub === "add") {
      const coin = String(parts[1] || "").trim();
      const amount = Number(parts[2]);
      if (!coin || !Number.isFinite(amount) || amount <= 0) {
        return ctx.reply("Pakai gini ya: /portfolio add eth 1.25");
      }
      const r = await addHolding({ userId, coin, amount });
      return ctx.reply(r.message);
    }

    if (sub === "remove") {
      const coin = String(parts[1] || "").trim();
      if (!coin) return ctx.reply("Pakai gini ya: /portfolio remove eth");
      const r = await removeHolding({ userId, coin });
      return ctx.reply(r.message);
    }

    return ctx.reply(
      "Subcommand gak dikenal. Coba:\n/portfolio\n/portfolio add <coin> <amount>\n/portfolio remove <coin>"
    );
  });
}
