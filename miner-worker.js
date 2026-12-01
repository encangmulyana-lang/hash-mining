// Worker mining HASH (module worker).
// Pesan masuk:  { type: "start", challenge } | { type: "stop" }
// Pesan keluar: { type: "progress", hashes, hashrate } (tiap ~500 ms)
//               { type: "found", solution, hashes, ms }
import { proofDigest } from "./sha256.js";

let running = false;
let challenge = "";

self.onmessage = (e) => {
  const d = e.data || {};
  if (d.type === "start" && d.challenge) {
    challenge = d.challenge;
    running = true;
    mine();
  } else if (d.type === "stop") {
    running = false;
  }
};

function mine() {
  let solution = 0;
  let hashes = 0;
  const start = Date.now();
  let lastReport = 0;
  function chunk() {
    if (!running) return;
    const sliceEnd = Date.now() + 200; // kerja 200 ms, lalu yield
    while (Date.now() < sliceEnd) {
      if (proofDigest(challenge, solution).startsWith("00000")) {
        running = false;
        self.postMessage({ type: "found", solution, hashes: hashes + 1, ms: Date.now() - start });
        return;
      }
      solution++;
      hashes++;
    }
    if (Date.now() - lastReport > 500) {
      lastReport = Date.now();
      self.postMessage({
        type: "progress",
        hashes,
        hashrate: Math.round(hashes / Math.max(1, (Date.now() - start) / 1000)),
      });
    }
    setTimeout(chunk, 0);
  }
  chunk();
}
