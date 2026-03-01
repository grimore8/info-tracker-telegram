import {
  addWatch,
  listWatches,
  removeWatch,
  parseAddressChainHint,
} from "../services/watchService.js";
import { setPendingWatchChain, getPendingWatch, clearPendingWatch } from "../services/pendingService.js";

export default function register(bot) {
  bot.command("watch", async (ctx) => {
    const userId = String(ctx.from?.id || "");
    if (!userId) return ctx.reply("Gagal baca userId kamu. Coba lagi ya.");

    const text = String(ctx.message?.text || "").trim();
    const parts = text.split(/\s+/).slice(1);
    const sub = String(parts[0] || "").toLowerCase();

    if (!sub || sub === "list") {
      const res = await listWatches(userId);
      return ctx.reply(res.text);
    }

    if (sub === "remove") {
      const label = String(parts[1] || "").trim();
      if (!label) return ctx.reply("Pakai gini ya: /watch remove <label>\nContoh: /watch remove main");
      const r = await removeWatch({ userId, label });
      return ctx.reply(r.message);
    }

    if (sub === "add") {
      const address = String(parts[1] || "").trim();
      const label = String(parts[2] || "").trim();

      if (!address || !label) {
        return ctx.reply(
          "Pakai gini ya: /watch add <address> <label>\n" +
            "Contoh: /watch add 0x1234...abcd main"
        );
      }

      const hint = parseAddressChainHint(address);
      if (!hint) {
        await setPendingWatchChain({ userId, address, label });
        return ctx.reply("Alamat ini EVM atau Cosmos?");
      }

      const r = await addWatch({ userId, address, label, chainType: hint });
      return ctx.reply(r.message);
    }

    return ctx.reply(
      "Pakai:\n/watch add <address> <label>\n/watch list\n/watch remove <label>"
    );
  });

  // One-question flow: only for pending /watch add chain type
  bot.on("message:text", async (ctx, next) => {
    const raw = String(ctx.message?.text || "").trim();
    if (!raw || raw.startsWith("/")) return next();

    const userId = String(ctx.from?.id || "");
    if (!userId) return next();

    const pending = await getPendingWatch(userId);
    if (!pending) return next();

    const a = raw.toLowerCase();
    let chainType = "";
    if (a.includes("evm") || a === "1") chainType = "EVM";
    if (a.includes("cosmos") || a.includes("atom") || a === "2") chainType = "COSMOS";

    if (!chainType) {
      return ctx.reply("Jawab singkat ya: EVM atau Cosmos?");
    }

    const r = await addWatch({
      userId,
      address: pending.address,
      label: pending.label,
      chainType,
    });

    await clearPendingWatch(userId);
    await ctx.reply(r.message);
  });
}
