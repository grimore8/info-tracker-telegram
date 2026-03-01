import { cfg } from "../lib/config.js";
import { getDb } from "../lib/db.js";

export async function runWalletPollingCycle(bot) {
  if (String(cfg.WALLET_TRACKING_MODE || "off").toLowerCase() === "off") {
    return;
  }

  // Degrade gracefully if not configured
  if (String(cfg.WALLET_TRACKING_MODE || "").toLowerCase() === "covalent") {
    if (!cfg.COVALENT_API_KEY) {
      // Monitoring unavailable; we do not spam users each cycle.
      return;
    }

    // Placeholder for a real implementation.
    // You can add provider calls here; store lastSeenTx per watch doc to avoid duplicates.
    return;
  }

  // Unknown mode => do nothing
}

export async function monitoringUnavailableMessage() {
  const mode = String(cfg.WALLET_TRACKING_MODE || "off");
  if (mode === "off") {
    return (
      "Monitoring wallet lagi nonaktif di server.\n" +
      "Admin bisa aktifin via WALLET_TRACKING_MODE dan API key provider."
    );
  }

  if (mode === "covalent" && !cfg.COVALENT_API_KEY) {
    return (
      "Monitoring wallet belum bisa jalan karena COVALENT_API_KEY belum di-set.\n" +
      "Fitur watchlist tetap aman (list/add/remove), tapi alert belum aktif." 
    );
  }

  return "Monitoring wallet lagi unavailable. Coba lagi nanti ya.";
}
