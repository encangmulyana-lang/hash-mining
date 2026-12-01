// GET /api/stats -> angka live (nyata dari store; nol kalau kosong).
import { getContext, sendJson, sendError } from "../lib/context.mjs";
import { getStats } from "../lib/mining.mjs";

export default async function handler(req, res) {
  try {
    if (req.method !== "GET") return sendJson(res, 405, { error: "method harus GET" });
    const { store } = getContext();
    return sendJson(res, 200, await getStats(store));
  } catch (err) {
    return sendError(res, err);
  }
}
