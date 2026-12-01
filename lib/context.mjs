// Konfigurasi + singleton backend (dipakai api/* dan server lokal).
// Env yang wajib:
//   CHALLENGE_SECRET    — rahasia HMAC challenge (acak, panjang, JAGA seperti private key)
//   SIGNER_PRIVATE_KEY  — kunci penanda voucher EIP-712 (0x...)
//   MINED_ADDRESS       — alamat kontrak HashMined (di-deploy)
//   CHAIN_ID            — 56 (BSC mainnet)
// Opsional:
//   KV_REST_API_URL / KV_REST_API_TOKEN — Vercel KV (wajib di produksi serverless)
import { ethers } from "ethers";
import { createStore } from "./store.mjs";

let ctx = null;

export function getContext() {
  if (ctx) return ctx;
  const secret = process.env.CHALLENGE_SECRET || "";
  const signerKey = process.env.SIGNER_PRIVATE_KEY || "";
  const minedAddress = process.env.MINED_ADDRESS || "";
  const chainId = Number(process.env.CHAIN_ID || 56);
  if (!secret) throw new Error("CHALLENGE_SECRET belum disetel");
  if (!signerKey) throw new Error("SIGNER_PRIVATE_KEY belum disetel");
  if (!ethers.isAddress(minedAddress)) throw new Error("MINED_ADDRESS belum disetel / tidak valid");
  ctx = {
    store: createStore(),
    secret,
    signer: new ethers.Wallet(signerKey),
    minedAddress,
    chainId,
  };
  return ctx;
}

/** Baca body JSON (Vercel sudah parse; server lokal diisi adapter). */
export function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  return {};
}

/** Kirim JSON + tangani error dengan pesan yang aman (tanpa stack). */
export function sendJson(res, status, obj) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.end(JSON.stringify(obj));
}

export function sendError(res, err) {
  const msg = err && err.message ? err.message : "error";
  // Pesan error operasional (validasi/rate limit) = 400; sisanya 500.
  const operational = /tidak valid|kedaluwarsa|terlalu|belum|wajib|farm|dipakai|baru/i.test(msg);
  sendJson(res, operational ? 400 : 500, { error: msg });
}
