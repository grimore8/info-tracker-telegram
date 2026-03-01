Info & Tracker (Telegram)

Bot Telegram buat cek harga crypto, ringkasan market, pantau aktivitas wallet, portfolio manual sederhana, dan news digest ringkas harian.

Fitur utama
1) /price: harga + 24h change + trend label
2) /market: ringkasan market + top movers
3) /watch: watchlist wallet (EVM/Cosmos-like) + alert aktivitas (jika provider on)
4) /portfolio: holdings manual + estimasi nilai
5) /news dan /digest: news digest ringkas + kirim harian

Setup cepat (local)
1) Install
   npm install
2) Copy env
   cp .env.sample .env
3) Isi minimal
   TELEGRAM_BOT_TOKEN=...
   MONGODB_URI=...
4) Run
   npm run dev

Deploy (Render)
1) Pastikan env di Render:
   TELEGRAM_BOT_TOKEN, MONGODB_URI
2) Opsional:
   COOKMYBOTS_AI_ENDPOINT, COOKMYBOTS_AI_KEY (buat ringkasan market/news lebih enak)
   NEWS_API_KEY (buat /news dan digest)
   WALLET_TRACKING_MODE + API key chain (buat wallet monitoring)
3) Start command: npm start

Troubleshooting
1) Bot tidak jalan: cek TELEGRAM_BOT_TOKEN sudah benar.
2) /news bilang provider belum dikonfigurasi: set NEWS_API_KEY.
3) Wallet monitoring belum aktif: set env wallet provider (lihat DOCS.md).

Catatan
Bot ini bukan financial advice. Cuma info & tracking.
