export default function register(bot) {
  bot.command("help", async (ctx) => {
    const t =
      "Commands utama:\n" +
      "/price <coin>  - Harga + 24h% + trend 📈📉\n" +
      "  Contoh: /price btc\n" +
      "/market        - Ringkasan market + top movers\n" +
      "  Contoh: /market\n" +
      "/watch add <address> <label> - Pantau wallet\n" +
      "  Contoh: /watch add 0x1234...abcd main\n" +
      "/watch list    - List watchlist\n" +
      "/watch remove <label> - Hapus watch\n" +
      "  Contoh: /watch remove main\n" +
      "/threshold <amountUSD> - Whale alert threshold\n" +
      "  Contoh: /threshold 10000\n" +
      "/portfolio add <coin> <amount> - Add holding 🧾\n" +
      "  Contoh: /portfolio add eth 1.25\n" +
      "/portfolio     - Lihat portfolio\n" +
      "/portfolio remove <coin> - Hapus holding\n" +
      "  Contoh: /portfolio remove eth\n" +
      "/news [topic]  - News digest 📰\n" +
      "  Contoh: /news bitcoin\n" +
      "/topic <topic> - Set default topic news\n" +
      "  Contoh: /topic altcoins\n" +
      "/digest on|off - Daily digest\n" +
      "  Contoh: /digest on\n" +
      "/reset         - Hapus data kamu";

    await ctx.reply(t);
  });
}
