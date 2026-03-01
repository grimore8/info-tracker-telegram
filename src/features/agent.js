import { cfg } from "../lib/config.js";
import { safeErr } from "../lib/safeErr.js";
import { aiChatText } from "../services/aiSummaries.js";
import { BOT_PROFILE } from "../lib/botProfileRuntime.js";

const inFlightByChat = new Map();
let globalInFlight = 0;

export function registerAgent(bot) {
  bot.on("message:text", async (ctx, next) => {
    const raw = String(ctx.message?.text || "");
    if (!raw || raw.startsWith("/")) return next();

    const chatType = String(ctx.chat?.type || "private");
    const isPrivate = chatType === "private";

    const botUsername = (ctx.me && ctx.me.username) || bot.botInfo?.username || "";
    const replyTo = ctx.message?.reply_to_message;

    const isReplyToBot =
      !!replyTo?.from?.is_bot &&
      !!botUsername &&
      String(replyTo?.from?.username || "").toLowerCase() === String(botUsername).toLowerCase();

    const ents = Array.isArray(ctx.message?.entities) ? ctx.message.entities : [];
    const isMentioned = !!botUsername && ents.some((e) => {
      if (!e || e.type !== "mention") return false;
      const s = raw.slice(e.offset, e.offset + e.length);
      return s.toLowerCase() === ("@" + String(botUsername).toLowerCase());
    });

    if (!isPrivate && !isMentioned && !isReplyToBot) return next();

    let t = raw;
    if (botUsername) {
      const re = new RegExp("@" + String(botUsername).replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&") + "\\b", "ig");
      t = t.replace(re, "").trim();
    }

    if (!t) return ctx.reply("Gas, mau cek apa? 😄 Coba: /price btc");

    const chatId = String(ctx.chat?.id || "");
    if (!chatId) return next();

    if (inFlightByChat.get(chatId)) {
      return ctx.reply("Tunggu ya, aku masih ngerjain yang tadi dulu 🙏");
    }

    const cap = Number(process.env.AI_GLOBAL_CAP || 1);
    if (globalInFlight >= cap) {
      return ctx.reply("Lagi rame bentar. Coba lagi ya 🙏");
    }

    inFlightByChat.set(chatId, true);
    globalInFlight++;

    try {
      const system = BOT_PROFILE();
      const text = await aiChatText({
        system,
        userText: t,
        meta: { platform: "telegram", chatId, userId: String(ctx.from?.id || "") },
      });

      if (!text) {
        return ctx.reply(
          "Aku bisa bantu info & tracking crypto. Coba /help buat lihat command ya."
        );
      }

      await ctx.reply(text);
    } catch (e) {
      console.error("[agent] failed", { err: safeErr(e) });
      await ctx.reply("Ada error dikit. Coba lagi ya.");
    } finally {
      inFlightByChat.delete(chatId);
      globalInFlight = Math.max(0, globalInFlight - 1);
    }
  });
}
