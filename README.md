# HASH — BNB Device Mining (deploy view)

Tampilan deploy Vercel dari proyek HASH. **Jangan edit langsung di repo ini.**
Source of truth: `~/workspace/hash` (kontrak, backend, situs, test).
Regenerasi: `node scripts/prepare-vercel-deploy.mjs` dari source, lalu push ulang.

- Token: HASH / $HASH — 0x039D7517930c5E1e9D5cBF712a9340fAee13DEA4
- mHASH (HashMined): 0x4252e07AAeEe58A2AC28aCdADfF0b50d4EfA23b0
- Owner: baw 0xf5C6EE4d1b236CCbBC1F950255Ea2dEb0A09d77A
- **STATUS: PREVIEW — mining BELUM dibuka untuk publik.**

Env yang wajib di Vercel: CHALLENGE_SECRET, SIGNER_PRIVATE_KEY,
MINED_ADDRESS, CHAIN_ID=56, KV_REST_API_URL, KV_REST_API_TOKEN.
