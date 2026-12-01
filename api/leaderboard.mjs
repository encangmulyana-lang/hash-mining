// GET /api/leaderboard -> 20 teratas by earnedWei (alamat dipotong di UI).
import { getContext, sendJson, sendError } from "../lib/context.mjs";
import { getLeaderboard } from "../lib/mining.mjs";

export default async function handler(req, res) {
  try {
    if (req.method !== "GET") return sendJson(res, 405, { error: "method harus GET" });
    const { store } = getContext();
    return sendJson(res, 200, { leaderboard: await getLeaderboard(store, 20) });
  } catch (err) {
    return sendError(res, err);
  }
}
