import { cfg } from "../lib/config.js";
import { httpJson } from "../lib/http.js";

const priceCache = new Map();
const CACHE_TTL_MS = 20_000;

const COMMON = {
  btc: "bitcoin",
  bitcoin: "bitcoin",
  eth: "ethereum",
  ethereum: "ethereum",
  sol: "solana",
  solana: "solana",
  bnb: "binancecoin",
  ada: "cardano",
  xrp: "ripple",
  doge: "dogecoin",
  ton: "the-open-network",
  avax: "avalanche-2",
  dot: "polkadot",
  link: "chainlink",
  matic: "polygon",
  pol: "polygon",
};

function normCoinId(input) {
  const k = String(input || "").trim().toLowerCase();
  if (!k) return "";
  return COMMON[k] || k;
}

export async function getCoinPrice(input) {
  const id = normCoinId(input);
  if (!id) return { ok: false, message: "Pakai gini ya: /price btc" };

  const ck = "price:" + id;
  const now = Date.now();
  const cached = priceCache.get(ck);
  if (cached && now - cached.at < CACHE_TTL_MS) return cached.val;

  const url =
    cfg.COINGECKO_BASE_URL +
    "/simple/price?ids=" +
    encodeURIComponent(id) +
    "&vs_currencies=usd&include_24hr_change=true";

  const r = await httpJson(url, { timeoutMs: 12_000, retries: 2 });
  if (!r.ok) {
    const val = { ok: false, message: "Gagal ambil price. Coba lagi bentar ya." };
    priceCache.set(ck, { at: now, val });
    return val;
  }

  const row = r.json?.[id];
  const usd = row?.usd;
  const ch = row?.usd_24h_change;

  if (!Number.isFinite(usd)) {
    return {
      ok: false,
      message: "Coin-nya belum ketemu. Contoh: /price btc atau /price eth",
    };
  }

  const symbolGuess = String(input || id).slice(0, 10).toLowerCase();
  const val = {
    ok: true,
    id,
    symbol: symbolGuess,
    usd: Number(usd),
    usd24hChange: Number.isFinite(ch) ? Number(ch) : 0,
  };

  priceCache.set(ck, { at: now, val });
  return val;
}

export async function getMarketOverview() {
  const ck = "market:top";
  const now = Date.now();
  const cached = priceCache.get(ck);
  if (cached && now - cached.at < 45_000) return cached.val;

  const url =
    cfg.COINGECKO_BASE_URL +
    "/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=50&page=1&price_change_percentage=24h";

  const r = await httpJson(url, { timeoutMs: 15_000, retries: 2 });
  if (!r.ok || !Array.isArray(r.json)) {
    const val = { ok: false, message: "Gagal ambil market data dari provider." };
    priceCache.set(ck, { at: now, val });
    return val;
  }

  const rows = r.json
    .map((x) => ({
      id: x.id,
      symbol: x.symbol,
      name: x.name,
      change24h: Number(x.price_change_percentage_24h || 0),
      price: Number(x.current_price || 0),
      marketCap: Number(x.market_cap || 0),
    }))
    .filter((x) => x.symbol);

  const sorted = rows.slice().sort((a, b) => b.change24h - a.change24h);
  const topGainers = sorted.slice(0, 5);
  const topLosers = sorted.slice(-5).reverse();

  const val = {
    ok: true,
    topGainers,
    topLosers,
    sample: rows.slice(0, 15),
    highlight: "Market update: cek movers dulu, baru ambil keputusan pelan-pelan ya.",
  };

  priceCache.set(ck, { at: now, val });
  return val;
}
