// GET /api/miner?wallet=0x... -> penghasilan + status online satu wallet.
import { getContext, sendJson, sendError } from "../lib/context.mjs";
import { getMiner } from "../lib/mining.mjs";

export default async function handler(req, res) {
  try {
    if (req.method !== "GET") return sendJson(res, 405, { error: "method harus GET" });
    const wallet = req.query?.wallet || "";
    const { store } = getContext();
    return sendJson(res, 200, await getMiner(store, wallet));
  } catch (err) {
    return sendError(res, err);
  }
}
