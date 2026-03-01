import { NEWS_TOPICS, normalizeTopic, getNewsDigest } from "../services/newsService.js";
import { getUser } from "../services/userService.js";

export default function register(bot) {
  bot.command("news", async (ctx) => {
    const userId = String(ctx.from?.id || "");

    const text = String(ctx.message?.text || "").trim();
    const rawTopic = text.split(/\s+/).slice(1).join(" ").trim();

    let topic = normalizeTopic(rawTopic);
    if (!topic) {
      if (rawTopic) {
        return ctx.reply(
          "Topic gak valid. Pilih: " + NEWS_TOPICS.join(" | ") + "\nContoh: /news bitcoin"
        );
      }

      const u = userId ? await getUser(userId) : null;
      topic = u?.topic || "general";
    }

    const dig = await getNewsDigest({ topic, userId });
    if (!dig?.ok) return ctx.reply(dig?.message || "News lagi error. Coba lagi ya.");

    await ctx.reply(dig.text);
  });
}
