// Primitif kripto backend: SHA-256 + HMAC (Node crypto).
import { createHash, createHmac } from "node:crypto";

/** sha256 hex dari string UTF-8. */
export function sha256Hex(s) {
  return createHash("sha256").update(s, "utf8").digest("hex");
}

/** HMAC-SHA256 hex: HMAC(secret, data). */
export function hmacHex(secret, data) {
  return createHmac("sha256", secret).update(data, "utf8").digest("hex");
}

/**
 * Cek 20 bit nol di depan: 5 digit hex pertama harus "00000".
 * @param {string} hexDigest digest hex SHA-256
 */
export function has20LeadingZeroBits(hexDigest) {
  return hexDigest.startsWith("00000");
}

/** Hitung digest proof: sha256(challenge + ":" + solution). */
export function proofDigest(challenge, solution) {
  return sha256Hex(`${challenge}:${String(solution)}`);
}
