Info & Tracker Bot

Ini bot Telegram buat:
1) Cek harga crypto dan ringkasan market
2) Pantau aktivitas wallet (alert incoming/outgoing, whale threshold)
3) Lihat portfolio manual sederhana (estimasi USD)
4) Baca news digest singkat, plus daily digest

Perintah
1) /start
Intro + langkah setup cepat dan info data yang disimpan.

2) /help
Lihat semua command + contoh singkat.

3) /price <coin>
Cek harga coin.
Contoh:
/price btc
/price eth

4) /market
Ringkasan market + top movers.
Contoh:
/market

5) /watch add <address> <label>
Tambah wallet untuk dipantau.
Contoh:
/watch add 0x1234...abcd main
/watch add cosmos1abcd... whale
Jika chain tidak bisa ditebak, bot akan tanya satu kali: “Alamat ini EVM atau Cosmos?”

6) /watch list
Lihat daftar wallet yang dipantau.

7) /watch remove <label>
Hapus wallet watch berdasarkan label.
Contoh:
/watch remove main

8) /threshold <amountUSD>
Set batas whale alert per user (USD).
Contoh:
/threshold 10000

9) /portfolio add <coin> <amount>
Tambah holding manual.
Contoh:
/portfolio add btc 0.1
/portfolio add eth 1.25

10) /portfolio
Lihat holdings, estimasi nilai USD, total, dan top movers di portfolio.

11) /portfolio remove <coin>
Hapus holding.
Contoh:
/portfolio remove eth

12) /news [topic]
News digest terbaru, maksimum 5 poin.
Topic: general | bitcoin | ethereum | altcoins | regulation
Contoh:
/news
/news bitcoin

13) /digest on|off
Nyalakan/matikan daily digest.
Contoh:
/digest on
/digest off

14) /topic <topic>
Set preferensi topic news.
Contoh:
/topic altcoins

15) /reset
Hapus data kamu (watchlist, portfolio, preferensi, dan memory bot untuk chat).

Data yang disimpan
1) Watchlist wallet (alamat, label, chainType, lastSeenTx)
2) Portfolio holdings (coin, amount)
3) Preferensi user (topic news, digest on/off, timezone optional, whale threshold)

Cara hapus data
Gunakan /reset

Environment Variables
Wajib
1) TELEGRAM_BOT_TOKEN
Token bot Telegram.
2) MONGODB_URI
MongoDB connection string.

AI (opsional, untuk ringkasan market/news yang lebih rapi)
1) COOKMYBOTS_AI_ENDPOINT
Base URL, contoh: https://api.cookmybots.com/api/ai
2) COOKMYBOTS_AI_KEY
API key CookMyBots.

News provider (opsional)
1) NEWS_API_BASE_URL
Default: https://cryptopanic.com/api/v1/posts/
2) NEWS_API_KEY
Kalau kosong, /news dan /digest akan bilang news provider belum dikonfigurasi.

Market provider
1) COINGECKO_BASE_URL
Default: https://api.coingecko.com/api/v3

Wallet monitoring (opsional)
Kalau env API wallet tidak diisi, fitur /watch tetap jalan (CRUD), tapi monitoring & alert akan nonaktif dan bot akan jelasin cara konfigurasi.
1) WALLET_TRACKING_MODE
Default: off
Nilai: off | covalent
2) COVALENT_API_KEY
Wajib kalau WALLET_TRACKING_MODE=covalent

Scheduler
1) DIGEST_CRON
Default: 0 8 * * * (08:00 setiap hari)
2) DEFAULT_TIMEZONE
Default: Asia/Jakarta
3) WALLET_POLL_INTERVAL_MS
Default: 120000
4) WHALE_DEFAULT_THRESHOLD_USD
Default: 10000
