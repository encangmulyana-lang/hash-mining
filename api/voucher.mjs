// GET /api/voucher?wallet=0x... -> { wallet, cumulativeMined, deadline, signature }
// Voucher EIP-712 untuk klaim mHASH on-chain (HashMined.claim).
import { getContext, sendJson, sendError } from "../lib/context.mjs";
import { issueVoucher } from "../lib/mining.mjs";

export default async function handler(req, res) {
  try {
    if (req.method !== "GET") return sendJson(res, 405, { error: "method harus GET" });
    const wallet = req.query?.wallet || "";
    const { store, signer, chainId, minedAddress } = getContext();
    const out = await issueVoucher(store, signer, chainId, minedAddress, wallet);
    return sendJson(res, 200, out);
  } catch (err) {
    return sendError(res, err);
  }
}
