import { NEWS_TOPICS, normalizeTopic } from "../services/newsService.js";
import { setUserTopic } from "../services/userService.js";

export default function register(bot) {
  bot.command("topic", async (ctx) => {
    const text = String(ctx.message?.text || "").trim();
    const raw = text.split(/\s+/).slice(1).join(" ").trim();

    const t = normalizeTopic(raw);
    if (!t) {
      return ctx.reply(
        "Topik yang tersedia: " + NEWS_TOPICS.join(" | ") + "\nContoh: /topic bitcoin"
      );
    }

    const userId = String(ctx.from?.id || "");
    if (!userId) return ctx.reply("Gagal baca userId kamu. Coba lagi ya.");

    await setUserTopic(userId, t);
    await ctx.reply("Oke. Default topic news kamu: " + t + " 📰");
  });
}
