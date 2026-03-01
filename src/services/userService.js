import { cfg } from "../lib/config.js";
import { getDb } from "../lib/db.js";
import { safeErr } from "../lib/safeErr.js";

const COL = "users";

export async function upsertUserDefaults(userId) {
  const db = await getDb(cfg.MONGODB_URI);
  try {
    await db.collection(COL).updateOne(
      { userId: String(userId) },
      {
        $setOnInsert: {
          createdAt: new Date(),
          userId: String(userId),
          topic: "general",
          digestEnabled: false,
          thresholdUsd: cfg.WHALE_DEFAULT_THRESHOLD_USD,
          timezone: cfg.DEFAULT_TIMEZONE,
        },
        $set: { updatedAt: new Date() },
      },
      { upsert: true }
    );
  } catch (e) {
    console.error("[db] users upsertUserDefaults failed", { err: safeErr(e) });
    throw e;
  }
}

export async function getUser(userId) {
  const db = await getDb(cfg.MONGODB_URI);
  try {
    const u = await db.collection(COL).findOne({ userId: String(userId) });
    return u || null;
  } catch (e) {
    console.error("[db] users getUser failed", { err: safeErr(e) });
    return null;
  }
}

export async function setUserThreshold(userId, thresholdUsd) {
  const db = await getDb(cfg.MONGODB_URI);
  await db.collection(COL).updateOne(
    { userId: String(userId) },
    {
      $setOnInsert: { userId: String(userId) },
      $set: { thresholdUsd: Number(thresholdUsd), updatedAt: new Date() },
    },
    { upsert: true }
  );
}

export async function setUserTopic(userId, topic) {
  const db = await getDb(cfg.MONGODB_URI);
  await db.collection(COL).updateOne(
    { userId: String(userId) },
    {
      $setOnInsert: { userId: String(userId) },
      $set: { topic: String(topic), updatedAt: new Date() },
    },
    { upsert: true }
  );
}

export async function setDigestEnabled(userId, enabled) {
  const db = await getDb(cfg.MONGODB_URI);
  await db.collection(COL).updateOne(
    { userId: String(userId) },
    {
      $setOnInsert: { userId: String(userId) },
      $set: { digestEnabled: !!enabled, updatedAt: new Date() },
    },
    { upsert: true }
  );
}

export async function clearAllUserData(userId) {
  const db = await getDb(cfg.MONGODB_URI);
  const id = String(userId);

  try {
    await db.collection("watches").deleteMany({ userId: id });
    await db.collection("portfolios").deleteMany({ userId: id });
    await db.collection("users").deleteMany({ userId: id });
    await db.collection("digest_runs").deleteMany({ userId: id });
    await db.collection("memory_messages").deleteMany({ platform: "telegram", userId: id });
  } catch (e) {
    console.error("[db] clearAllUserData failed", { err: safeErr(e) });
    throw e;
  }
}
