// Konfigurasi situs HASH — PATCH DI TEMPAT, jangan generate ulang file ini.
// BACKEND_URL: "" = origin yang sama (site + api satu deploy Vercel).
//   Untuk dev lokal (node backend/server.mjs), biarkan "".
// HASH_ADDRESS / MHASH_ADDRESS: isi alamat kontrak SETELAH deploy BSC.
//   Kosong = kontrak belum di-deploy; situs menampilkan status itu dengan jujur.
window.HASH_CONFIG = {
  BACKEND_URL: "",
  CHAIN_ID: 56,
  HASH_ADDRESS: "0x039D7517930c5E1e9D5cBF712a9340fAee13DEA4",
  MHASH_ADDRESS: "0x4252e07AAeEe58A2AC28aCdADfF0b50d4EfA23b0",
};
