// Logika inti mining HASH (Fase 1).
// Aturan yang dikunci SPEC §4/§5 — jangan ubah tanpa keputusan Chang:
// - Emisi 1.000 $HASH/jam dibagi hashrate online; floor 4.000 TH/s.
// - Rig gratis 100 TH/s (v1: semua miner gratisan; rig berbayar = Fase 2).
// - 1 proof diterima = online 150 detik. Proof = SHA-256 20 bit nol.
// - Challenge HMAC kedaluwarsa 5 menit; min 50 detik antar proof per wallet.
// - Blok tiap 10 menit, hadiah 50 $HASH, undian berbobot hashrate.
// - Voucher EIP-712 kumulatif; kontrak hanya mencetak selisih.
import { randomBytes, randomInt } from "node:crypto";
import { ethers } from "ethers";
import { sha256Hex, hmacHex, has20LeadingZeroBits, proofDigest } from "./crypto.mjs";
import { voucherDomain, VOUCHER_TYPES } from "./eip712.mjs";

export const EMISSION_PER_HOUR_WEI = 1000n * 10n ** 18n;
export const FREE_RIG_HASHRATE = 100; // TH/s
export const FLOOR_HASHRATE = 4000; // TH/s
export const PROOF_ONLINE_SECONDS = 150;
export const MIN_PROOF_INTERVAL_MS = 50_000;
export const CHALLENGE_TTL_MS = 300_000;
export const CHALLENGE_RATE_LIMIT_MS = 10_000;
export const BLOCK_INTERVAL_MS = 600_000;
export const BLOCK_REWARD_WEI = 50n * 10n ** 18n;
export const VOUCHER_TTL_SECS = 600;
export const MIN_ACCOUNT_AGE_FOR_VOUCHER_MS = 60_000;
export const MAX_WALLETS_PER_DEVICE = 5;
export const MAX_DEVICES_PER_WALLET = 3;

function norm(wallet) {
  if (!ethers.isAddress(wallet)) throw new Error("alamat wallet tidak valid");
  return wallet.toLowerCase();
}

async function readJson(store, key, fallback) {
  const raw = await store.get(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

async function writeJson(store, key, value, ttlSec) {
  await store.set(key, JSON.stringify(value), ttlSec);
}

/** Daftar miner online (belum kedaluwarsa), sudah di-prune. */
async function onlineMiners(store, now) {
  const list = await readJson(store, "online", []);
  const live = list.filter((m) => m.onlineUntil > now);
  if (live.length !== list.length) await writeJson(store, "online", live);
  return live;
}

function creditPerProof(totalOnlineHashrate) {
  const effective = Math.max(totalOnlineHashrate, FLOOR_HASHRATE);
  // 1000/jam * (100/effective) * (150/3600) — hitung bulat BigInt.
  return (EMISSION_PER_HOUR_WEI * BigInt(FREE_RIG_HASHRATE) * BigInt(PROOF_ONLINE_SECONDS)) / (BigInt(effective) * 3600n);
}

/** Terbitkan challenge HMAC untuk satu wallet. */
export async function issueChallenge(store, secret, walletRaw) {
  const wallet = norm(walletRaw);
  const now = Date.now();
  const last = Number((await store.get(`lastChallenge:${wallet}`)) || 0);
  if (now - last < CHALLENGE_RATE_LIMIT_MS) throw new Error("challenge terlalu cepat — tunggu sebentar");
  const nonce = randomBytes(16).toString("hex");
  const expiry = now + CHALLENGE_TTL_MS;
  const challenge = hmacHex(secret, `${wallet}|${nonce}|${expiry}`);
  await store.set(`lastChallenge:${wallet}`, String(now), 60);
  return { wallet, challenge, nonce, expiry };
}

/** Undian blok (lazy: dipanggil saat ada proof masuk dan sudah waktunya). */
export async function drawBlock(store, now) {
  const global = await readJson(store, "global", { blockCount: 0, lastBlockAt: 0, prevBlockHash: "0".repeat(64), blocks: [], totalEarnedWei: "0" });
  // Jam blok mulai saat miner pertama online — blok pertama jatuh 10 menit
  // setelah itu, bukan langsung di proof pertama.
  if (!global.lastBlockAt) {
    global.lastBlockAt = now;
    await writeJson(store, "global", global);
    return null;
  }
  if (now - (global.lastBlockAt || 0) < BLOCK_INTERVAL_MS) return null;
  const live = await onlineMiners(store, now);
  if (!live.length) return null;
  const totalWeight = live.reduce((s, m) => s + m.hashrate, 0);
  let pick = randomInt(totalWeight);
  let winner = live[0];
  for (const m of live) {
    if (pick < m.hashrate) {
      winner = m;
      break;
    }
    pick -= m.hashrate;
  }
  const id = (global.blockCount || 0) + 1;
  const seed = sha256Hex(`${global.prevBlockHash}:${id}:${now}`);
  const block = { id, winner: winner.wallet, rewardWei: BLOCK_REWARD_WEI.toString(), seed, at: now };
  const miner = await readJson(store, `miner:${winner.wallet}`, null);
  if (miner) {
    miner.earnedWei = (BigInt(miner.earnedWei) + BLOCK_REWARD_WEI).toString();
    await writeJson(store, `miner:${winner.wallet}`, miner);
    await bumpLeaderboard(store, winner.wallet, miner.earnedWei);
  }
  global.blockCount = id;
  global.lastBlockAt = now;
  global.prevBlockHash = seed;
  global.blocks = [...(global.blocks || []), block].slice(-50);
  global.totalEarnedWei = (BigInt(global.totalEarnedWei || "0") + BLOCK_REWARD_WEI).toString();
  await writeJson(store, "global", global);
  return block;
}

async function bumpLeaderboard(store, wallet, earnedWei) {
  const board = await readJson(store, "leaderboard", []);
  const row = board.find((r) => r.wallet === wallet);
  if (row) row.earnedWei = earnedWei;
  else board.push({ wallet, earnedWei });
  board.sort((a, b) => (BigInt(b.earnedWei) > BigInt(a.earnedWei) ? 1 : -1));
  await writeJson(store, "leaderboard", board.slice(0, 50));
}

/** Verifikasi + catat satu proof. Kembalikan kredit & status. */
export async function submitProof(store, secret, input) {
  const wallet = norm(input.wallet);
  const deviceId = String(input.deviceId || "").slice(0, 128);
  if (!deviceId) throw new Error("deviceId wajib diisi");
  const nonce = String(input.nonce || "");
  const expiry = Number(input.expiry || 0);
  const solution = String(input.solution ?? "");
  const now = Date.now();
  if (!expiry || now > expiry) throw new Error("challenge kedaluwarsa — minta challenge baru");

  const challenge = hmacHex(secret, `${wallet}|${nonce}|${expiry}`);
  if (await store.get(`solved:${challenge}`)) throw new Error("challenge ini sudah dipakai");
  const digest = proofDigest(challenge, solution);
  if (!has20LeadingZeroBits(digest)) throw new Error("proof tidak valid (bukan 20 bit nol)");

  const lastProof = Number((await store.get(`lastProof:${wallet}`)) || 0);
  if (now - lastProof < MIN_PROOF_INTERVAL_MS) {
    throw new Error(`terlalu cepat — tunggu ${Math.ceil((MIN_PROOF_INTERVAL_MS - (now - lastProof)) / 1000)} detik`);
  }

  // Anti-farm dasar: satu perangkat untuk >5 wallet = farm.
  const device = await readJson(store, `device:${deviceId}`, { wallets: [] });
  if (!device.wallets.includes(wallet) && device.wallets.length >= MAX_WALLETS_PER_DEVICE) {
    throw new Error("perangkat ini ditandai farm (terlalu banyak wallet)");
  }

  const live = await onlineMiners(store, now);
  const alreadyOnline = live.some((m) => m.wallet === wallet);
  const totalHashrate = live.reduce((s, m) => s + m.hashrate, 0) + (alreadyOnline ? 0 : FREE_RIG_HASHRATE);
  const credit = creditPerProof(totalHashrate);

  const miner = await readJson(store, `miner:${wallet}`, null) || {
    wallet,
    earnedWei: "0",
    proofs: 0,
    firstSeen: now,
    deviceIds: [],
    flagged: null,
  };
  miner.earnedWei = (BigInt(miner.earnedWei) + credit).toString();
  miner.proofs += 1;
  miner.onlineUntil = now + PROOF_ONLINE_SECONDS * 1000;
  if (!miner.deviceIds.includes(deviceId)) miner.deviceIds.push(deviceId);
  if (miner.deviceIds.length > MAX_DEVICES_PER_WALLET && !miner.flagged) {
    miner.flagged = "wallet dipakai di terlalu banyak perangkat";
  }
  await writeJson(store, `miner:${wallet}`, miner);
  await bumpLeaderboard(store, wallet, miner.earnedWei);

  const next = live.filter((m) => m.wallet !== wallet);
  next.push({ wallet, hashrate: FREE_RIG_HASHRATE, onlineUntil: miner.onlineUntil });
  await writeJson(store, "online", next);

  if (!device.wallets.includes(wallet)) {
    device.wallets.push(wallet);
    await writeJson(store, `device:${deviceId}`, device);
  }
  await store.set(`solved:${challenge}`, "1", 600);
  await store.set(`lastProof:${wallet}`, String(now), 3600);

  const global = await readJson(store, "global", { blockCount: 0, lastBlockAt: 0, prevBlockHash: "0".repeat(64), blocks: [], totalEarnedWei: "0" });
  global.totalEarnedWei = (BigInt(global.totalEarnedWei || "0") + credit).toString();
  await writeJson(store, "global", global);

  const block = await drawBlock(store, now);
  return {
    accepted: true,
    creditWei: credit.toString(),
    earnedWei: miner.earnedWei,
    proofs: miner.proofs,
    onlineUntil: miner.onlineUntil,
    block,
  };
}

/** Terbitkan voucher EIP-712 untuk klaim on-chain. */
export async function issueVoucher(store, signer, chainId, minedAddress, walletRaw) {
  const wallet = norm(walletRaw);
  const now = Date.now();
  const miner = await readJson(store, `miner:${wallet}`, null);
  if (!miner || BigInt(miner.earnedWei) <= 0n) throw new Error("belum ada penghasilan untuk diklaim");
  if (now - miner.firstSeen < MIN_ACCOUNT_AGE_FOR_VOUCHER_MS) {
    throw new Error("akun terlalu baru — tunggu sebentar sebelum klaim pertama");
  }
  const deadline = Math.floor(now / 1000) + VOUCHER_TTL_SECS;
  const value = { wallet, cumulativeMined: BigInt(miner.earnedWei), deadline };
  const signature = await signer.signTypedData(voucherDomain(chainId, minedAddress), VOUCHER_TYPES, value);
  return {
    wallet,
    cumulativeMined: miner.earnedWei,
    deadline,
    signature,
  };
}

/** Statistik live (angka nyata dari store; nol kalau kosong). */
export async function getStats(store) {
  const now = Date.now();
  const live = await onlineMiners(store, now);
  const global = await readJson(store, "global", { blockCount: 0, lastBlockAt: 0, blocks: [], totalEarnedWei: "0" });
  return {
    minersOnline: live.length,
    totalHashrate: live.reduce((s, m) => s + m.hashrate, 0),
    totalEarnedWei: global.totalEarnedWei || "0",
    blocksMined: global.blockCount || 0,
    lastBlockAt: global.lastBlockAt || 0,
    emissionPerHour: "1000",
    floorHashrate: FLOOR_HASHRATE,
    updatedAt: now,
  };
}

export async function getLeaderboard(store, limit = 20) {
  const board = await readJson(store, "leaderboard", []);
  return board.slice(0, limit);
}

export async function getMiner(store, walletRaw) {
  const wallet = norm(walletRaw);
  const now = Date.now();
  const miner = await readJson(store, `miner:${wallet}`, null);
  if (!miner) return { wallet, earnedWei: "0", proofs: 0, online: false, onlineUntil: 0 };
  return {
    wallet,
    earnedWei: miner.earnedWei,
    proofs: miner.proofs,
    online: miner.onlineUntil > now,
    onlineUntil: miner.onlineUntil,
    flagged: miner.flagged || null,
  };
}
