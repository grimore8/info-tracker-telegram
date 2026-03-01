import { cfg } from "../lib/config.js";
import { safeErr } from "../lib/safeErr.js";
import { runWalletPollingCycle } from "../services/walletMonitor.js";
import { runDigestCycle } from "../services/digestScheduler.js";

let started = false;

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

export function registerSchedulers(bot) {
  if (started) return;
  started = true;

  const pollMs = cfg.WALLET_POLL_INTERVAL_MS;

  // Wallet polling loop (no overlap)
  (async () => {
    console.log("[walletPoll] loop start", { pollMs, mode: cfg.WALLET_TRACKING_MODE || "off" });

    let cycle = 0;
    while (true) {
      cycle++;
      try {
        if (cycle % 30 === 0) {
          const m = process.memoryUsage();
          console.log("[mem]", {
            rssMB: Math.round(m.rss / 1e6),
            heapUsedMB: Math.round(m.heapUsed / 1e6),
          });
        }

        console.log("[walletPoll] cycle", { cycle });
        await runWalletPollingCycle(bot);
      } catch (e) {
        console.error("[walletPoll] cycle failed", { err: safeErr(e) });
      }

      await sleep(pollMs);
    }
  })();

  // Digest loop (every minute)
  ;(async () => {
    console.log("[digest] loop start", { cron: cfg.DIGEST_CRON, tz: cfg.DEFAULT_TIMEZONE });
    let cycle = 0;
    while (true) {
      cycle++;
      try {
        if (cycle % 60 === 0) {
          const m = process.memoryUsage();
          console.log("[mem]", {
            rssMB: Math.round(m.rss / 1e6),
            heapUsedMB: Math.round(m.heapUsed / 1e6),
          });
        }

        await runDigestCycle(bot);
      } catch (e) {
        console.error("[digest] cycle failed", { err: safeErr(e) });
      }
      await sleep(60_000);
    }
  })();
}
