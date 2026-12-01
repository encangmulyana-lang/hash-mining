// POST /api/challenge { wallet } -> { wallet, challenge, nonce, expiry }
import { getContext, readBody, sendJson, sendError } from "../lib/context.mjs";
import { issueChallenge } from "../lib/mining.mjs";

export default async function handler(req, res) {
  try {
    if (req.method !== "POST") return sendJson(res, 405, { error: "method harus POST" });
    const { wallet } = readBody(req);
    const { store, secret } = getContext();
    const out = await issueChallenge(store, secret, wallet);
    return sendJson(res, 200, out);
  } catch (err) {
    return sendError(res, err);
  }
}
