// Store pluggable untuk backend mining.
// - MemoryStore: lokal/dev + preview. Data hilang saat proses mati.
// - KvStore: Vercel KV (Upstash REST API) — WAJIB untuk deploy serverless,
//   karena function serverless tidak berbagi memori antar pemanggilan.
// Pilihan otomatis: kalau KV_REST_API_URL + KV_REST_API_TOKEN disetel,
// pakai KV; kalau tidak, pakai memori + peringatan keras di log.
//
// Interface: get(key) -> string|null, set(key, value, ttlSec?), del(key).
// Semua nilai disimpan sebagai string (JSON di level pemanggil).

class MemoryStore {
  constructor() {
    this.map = new Map(); // key -> { value, expiresAt }
  }
  async get(key) {
    const row = this.map.get(key);
    if (!row) return null;
    if (row.expiresAt && Date.now() > row.expiresAt) {
      this.map.delete(key);
      return null;
    }
    return row.value;
  }
  async set(key, value, ttlSec) {
    this.map.set(key, {
      value,
      expiresAt: ttlSec ? Date.now() + ttlSec * 1000 : 0,
    });
  }
  async del(key) {
    this.map.delete(key);
  }
}

class KvStore {
  constructor(url, token) {
    this.url = url.replace(/\/$/, "");
    this.token = token;
  }
  async _call(path, method = "GET") {
    const res = await fetch(`${this.url}${path}`, {
      method,
      headers: { Authorization: `Bearer ${this.token}` },
    });
    if (!res.ok) throw new Error(`KV ${method} ${path} -> HTTP ${res.status}`);
    return res.json();
  }
  async get(key) {
    const out = await this._call(`/get/${encodeURIComponent(key)}`);
    return out.result ?? null;
  }
  async set(key, value, ttlSec) {
    const q = ttlSec ? `?ex=${Math.floor(ttlSec)}` : "";
    await this._call(`/set/${encodeURIComponent(key)}/${encodeURIComponent(value)}${q}`);
  }
  async del(key) {
    await this._call(`/del/${encodeURIComponent(key)}`);
  }
}

let singleton = null;
export function createStore() {
  if (singleton) return singleton;
  const url = process.env.KV_REST_API_URL || "";
  const token = process.env.KV_REST_API_TOKEN || "";
  if (url && token) {
    console.log("[store] memakai Vercel KV");
    singleton = new KvStore(url, token);
  } else {
    console.warn(
      "[store] PERINGATAN: KV tidak dikonfigurasi — memakai memori lokal. " +
        "JANGAN pakai mode ini di produksi/serverless (data tidak dibagikan antar function)."
    );
    singleton = new MemoryStore();
  }
  return singleton;
}
