import { setDigestEnabled } from "../services/userService.js";

export default function register(bot) {
  bot.command("digest", async (ctx) => {
    const text = String(ctx.message?.text || "").trim();
    const arg = String(text.split(/\s+/)[1] || "").toLowerCase();

    if (arg !== "on" && arg !== "off") {
      return ctx.reply("Pakai gini ya: /digest on atau /digest off");
    }

    const userId = String(ctx.from?.id || "");
    if (!userId) return ctx.reply("Gagal baca userId kamu. Coba lagi ya.");

    const enabled = arg === "on";
    await setDigestEnabled(userId, enabled);

    await ctx.reply(
      enabled
        ? "Daily digest aktif ✅\nNanti aku kirim 1x sehari sesuai jadwal server.\nTip: pilih topik pakai /topic"
        : "Daily digest dimatiin ✅"
    );
  });
}
