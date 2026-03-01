import { cfg } from "../lib/config.js";
import { getDb } from "../lib/db.js";

const COL = "pending";

export async function setPendingWatchChain({ userId, address, label }) {
  const db = await getDb(cfg.MONGODB_URI);
  await db.collection(COL).updateOne(
    { userId: String(userId), type: "watch_chain" },
    {
      $setOnInsert: { createdAt: new Date() },
      $set: {
        userId: String(userId),
        type: "watch_chain",
        address: String(address),
        label: String(label),
        updatedAt: new Date(),
      },
    },
    { upsert: true }
  );
}

export async function getPendingWatch(userId) {
  const db = await getDb(cfg.MONGODB_URI);
  return await db.collection(COL).findOne({ userId: String(userId), type: "watch_chain" });
}

export async function clearPendingWatch(userId) {
  const db = await getDb(cfg.MONGODB_URI);
  await db.collection(COL).deleteOne({ userId: String(userId), type: "watch_chain" });
}
