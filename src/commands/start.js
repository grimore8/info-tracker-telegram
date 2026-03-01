import { upsertUserDefaults } from "../services/userService.js";
import { safeErr } from "../lib/safeErr.js";

export default function register(bot) {
  bot.command("start", async (ctx) => {
    try {
      const userId = String(ctx.from?.id || "");
      if (userId) await upsertUserDefaults(userId);
    } catch (e) {
      console.warn("[start] upsertUserDefaults failed", { err: safeErr(e) });
    }

    const base = "Info & Tracker siap bantu kamu pantau crypto cepat 😄";
    const steps =
      "Setup cepat:\n" +
      "1) Coba /price btc\n" +
      "2) Tambah watch wallet: /watch add <address> <label>\n" +
      "3) Set whale threshold: /threshold 10000\n" +
      "4) Add portfolio: /portfolio add eth 1.25\n" +
      "5) Nyalain digest: /digest on";

    const data =
      "\n\nData yang disimpan: watchlist wallet, portfolio kamu, preferensi topic news, digest on/off, dan whale threshold.\n" +
      "Kalau mau hapus semuanya: /reset";

    const note =
      "\n\nTip: kalau kamu minta saran buy/sell, aku bakal jawab pakai disclaimer ya.";

    await ctx.reply(base + "\n\n" + steps + data + note);
  });
}
