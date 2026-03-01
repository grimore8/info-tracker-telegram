import { MongoClient } from "mongodb";
import { safeErr } from "./safeErr.js";

let _client = null;
let _db = null;

export async function getDb(mongoUri) {
  if (!mongoUri) return null;
  if (_db) return _db;

  try {
    _client = new MongoClient(mongoUri, { maxPoolSize: 5, ignoreUndefined: true });
    await _client.connect();
    _db = _client.db();
    console.log("[db] connected");

    // Indexes (non-_id only)
    try {
      await _db.collection("users").createIndex({ userId: 1 }, { unique: true });
      await _db.collection("watches").createIndex({ userId: 1, label: 1 }, { unique: true });
      await _db.collection("watches").createIndex({ userId: 1, createdAt: -1 });
      await _db.collection("portfolios").createIndex({ userId: 1, coin: 1 }, { unique: true });
      await _db.collection("portfolios").createIndex({ userId: 1, createdAt: -1 });
      await _db.collection("digest_runs").createIndex({ userId: 1, dateKey: 1 }, { unique: true });
    } catch (e) {
      console.warn("[db] ensureIndexes failed", { err: safeErr(e) });
    }

    return _db;
  } catch (e) {
    console.error("[db] connect failed", { err: safeErr(e) });
    throw e;
  }
}
