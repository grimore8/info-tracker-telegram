import { clearAllUserData } from "../services/userService.js";
import { safeErr } from "../lib/safeErr.js";

export default function register(bot) {
  bot.command("reset", async (ctx) => {
    const userId = String(ctx.from?.id || "");
    if (!userId) return ctx.reply("Gagal baca userId kamu. Coba lagi ya.");

    try {
      await clearAllUserData(userId);
      await ctx.reply(
        "Oke, semua data kamu udah dihapus ✅\n\nKalau mau mulai lagi: /start"
      );
    } catch (e) {
      console.error("[reset] failed", { err: safeErr(e) });
      await ctx.reply("Hmm gagal reset sekarang. Coba lagi bentar ya.");
    }
  });
}
