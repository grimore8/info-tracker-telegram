import { setUserThreshold } from "../services/userService.js";

export default function register(bot) {
  bot.command("threshold", async (ctx) => {
    const text = String(ctx.message?.text || "").trim();
    const parts = text.split(/\s+/).slice(1);
    const v = Number(parts[0]);

    if (!Number.isFinite(v) || v <= 0) {
      return ctx.reply("Pakai gini ya: /threshold 10000");
    }

    const userId = String(ctx.from?.id || "");
    if (!userId) return ctx.reply("Gagal baca userId kamu. Coba lagi ya.");

    await setUserThreshold(userId, v);
    await ctx.reply(
      "Sip. Whale threshold kamu sekarang $" +
        Math.round(v).toLocaleString("en-US") +
        " 🐋\n" +
        "Alert bakal muncul kalau nilai transfer >= threshold ini."
    );
  });
}
