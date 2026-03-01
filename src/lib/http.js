import { safeErr } from "./safeErr.js";

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

export async function httpJson(url, { method = "GET", headers = {}, body, timeoutMs = 15_000, retries = 2 } = {}) {
  const started = Date.now();

  for (let attempt = 1; attempt <= retries + 1; attempt++) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), timeoutMs);

    try {
      const r = await fetch(url, {
        method,
        headers: {
          "User-Agent": "InfoTrackerBot/1.0",
          ...headers,
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: ctrl.signal,
      });

      const text = await r.text();
      let json = null;
      try {
        json = JSON.parse(text);
      } catch {
        json = null;
      }

      if (!r.ok) {
        const msg = json?.error || json?.message || text || "HTTP_ERROR";
        const retryable = r.status === 429 || (r.status >= 500 && r.status < 600);

        if (attempt <= retries + 1 && retryable && attempt <= retries) {
          await sleep(300 * attempt);
          continue;
        }

        return { ok: false, status: r.status, json, text, error: String(msg), ms: Date.now() - started };
      }

      return { ok: true, status: r.status, json, text, error: null, ms: Date.now() - started };
    } catch (e) {
      const msg = e?.name === "AbortError" ? "HTTP_TIMEOUT" : safeErr(e);
      if (attempt <= retries) {
        await sleep(300 * attempt);
        continue;
      }
      return { ok: false, status: 0, json: null, text: "", error: String(msg), ms: Date.now() - started };
    } finally {
      clearTimeout(t);
    }
  }

  return { ok: false, status: 0, json: null, text: "", error: "HTTP_UNKNOWN", ms: Date.now() - started };
}
