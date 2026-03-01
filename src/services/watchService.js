import { cfg } from "../lib/config.js";
import { getDb } from "../lib/db.js";

const COL = "watches";

export function parseAddressChainHint(address) {
  const a = String(address || "").trim();
  if (!a) return "";

  if (/^0x[a-fA-F0-9]{40}$/.test(a)) return "EVM";
  if (/^[a-z0-9]{1,15}1[0-9a-z]{20,90}$/.test(a)) return "COSMOS";

  return "";
}

function validateAddress(address, chainType) {
  const a = String(address || "").trim();
  if (chainType === "EVM") return /^0x[a-fA-F0-9]{40}$/.test(a);
  if (chainType === "COSMOS") return /^[a-z0-9]{1,15}1[0-9a-z]{20,90}$/.test(a);
  return false;
}

export async function addWatch({ userId, address, label, chainType }) {
  const ct = String(chainType || "").toUpperCase();
  const c = ct === "COSMOS" ? "COSMOS" : ct === "EVM" ? "EVM" : "";

  if (!c) {
    return {
      ok: false,
      message: "Chain type harus EVM atau Cosmos. Jawab: EVM atau Cosmos",
    };
  }

  if (!validateAddress(address, c)) {
    return {
      ok: false,
      message:
        "Alamatnya keliatan gak valid buat " +
        c +
        ". Contoh:\n" +
        (c === "EVM"
          ? "/watch add 0x1234...abcd main"
          : "/watch add cosmos1abcd... whale"),
    };
  }

  const db = await getDb(cfg.MONGODB_URI);

  const doc = {
    userId: String(userId),
    label: String(label),
    address: String(address),
    chainType: c,
  };

  await db.collection(COL).updateOne(
    { userId: doc.userId, label: doc.label },
    {
      $setOnInsert: { createdAt: new Date() },
      $set: { ...doc, updatedAt: new Date() },
    },
    { upsert: true }
  );

  return {
    ok: true,
    message:
      "Sip, watch ditambah ✅\n" +
      "Label: " +
      doc.label +
      "\nChain: " +
      doc.chainType +
      "\nAlamat: " +
      doc.address.slice(0, 8) +
      "..." +
      doc.address.slice(-6) +
      "\n\nCek list: /watch list",
  };
}

export async function listWatches(userId) {
  const db = await getDb(cfg.MONGODB_URI);
  const rows = await db
    .collection(COL)
    .find({ userId: String(userId) })
    .sort({ })
    .toArray();

  if (!rows.length) {
    return {
      ok: true,
      text:
        "Watchlist kamu kosong.\n" +
        "Contoh: /watch add 0x1234...abcd main",
    };
  }

  const thr = cfg.WHALE_DEFAULT_THRESHOLD_USD;
  const lines = rows
    .map((w, i) => {
      const short = String(w.address || "");
      const s = short ? short.slice(0, 8) + "..." + short.slice(-6) : "";
      return (
        String(i + 1) +
        ") " +
        w.label +
        " | " +
        w.chainType +
        " | " +
        s +
        " | whale >= $" +
        Math.round(thr).toLocaleString("en-US")
      );
    })
    .join("\n");

  return { ok: true, text: "Watchlist kamu 👀\n" + lines };
}

export async function removeWatch({ userId, label }) {
  const db = await getDb(cfg.MONGODB_URI);
  const r = await db.collection(COL).deleteOne({ userId: String(userId), label: String(label) });
  return r.deletedCount
    ? { ok: true, message: "Watch dihapus ✅ " + label }
    : { ok: true, message: "Label itu gak ketemu. Cek: /watch list" };
}
