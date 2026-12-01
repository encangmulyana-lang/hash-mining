// POST /api/proof { wallet, deviceId, nonce, expiry, solution }
// -> { accepted, creditWei, earnedWei, proofs, onlineUntil, block? }
import { getContext, readBody, sendJson, sendError } from "../lib/context.mjs";
import { submitProof } from "../lib/mining.mjs";

export default async function handler(req, res) {
  try {
    if (req.method !== "POST") return sendJson(res, 405, { error: "method harus POST" });
    const body = readBody(req);
    const { store, secret } = getContext();
    const out = await submitProof(store, secret, body);
    return sendJson(res, 200, out);
  } catch (err) {
    return sendError(res, err);
  }
}
