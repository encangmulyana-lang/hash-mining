// Aplikasi mining Agent Hash (Fase 1). Static + ethers CDN, tanpa framework.
(function () {
  "use strict";
  const CFG = window.HASH_CONFIG || {};
  const BACKEND = (CFG.BACKEND_URL || "").replace(/\/$/, "");
  const CHAIN_ID = CFG.CHAIN_ID || 56;
  const MHASH_ADDRESS = CFG.MHASH_ADDRESS || "";
  const HASH_ADDRESS = CFG.HASH_ADDRESS || "";

  const $ = (id) => document.getElementById(id);
  const MIN_PROOF_WAIT_MS = 50_000;

  // ---------------- i18n ----------------
  const STR = {
    id: {
      connect: "Connect Wallet", previewTag: "PREVIEW",
      previewText: "Mining belum dibuka untuk publik. Halaman ini hanya untuk peninjauan.",
      heroTitle: "Mining dari perangkatmu. Dibayar Agent Hash.",
      heroSub: "HP atau laptop biasa ikut: perangkat membuktikan kerja (puzzle SHA-256 di browser), dibayar mHASH yang bisa diklaim on-chain. Bukan staking — bayar kerja.",
      liveTitle: "Live", stMiners: "Miner online", stHashrate: "Hashrate online",
      stEarned: "Total mHASH ditambang", stBlocks: "Blok",
      emissionNote: "Emisi 1.000 $HASH/jam dibagi hashrate online. Floor 4.000 TH/s. Blok tiap 10 menit, hadiah 50 $HASH.",
      mineTitle: "Mining", connectHint: "Connect wallet untuk mulai mining dengan rig gratis 100 TH/s.",
      walletNote: "Butuh wallet browser (MetaMask / Bitget Wallet / Binance Wallet) di BNB Chain.",
      wallet: "Wallet", rig: "Rig", rigFree: "Gratis — 100 TH/s", status: "Status",
      myHashrate: "Hashrate perangkat", myProofs: "Proof diterima", myEarned: "Penghasilan (mHASH)",
      myClaimed: "Sudah diklaim on-chain", startMining: "Mulai Mining", stopMining: "Berhenti Mining",
      claim: "Klaim mHASH", lbTitle: "Leaderboard", lbWallet: "Wallet", lbEarned: "mHASH",
      howTitle: "Cara kerja",
      how1: "Connect wallet — kamu dapat rig gratis 100 TH/s.",
      how2: "Perangkatmu menyelesaikan puzzle SHA-256 di browser (background worker, ~25% satu core).",
      how3: "Tiap proof diterima = rig online 150 detik. Penghasilanmu tercatat di server.",
      how4: "Klaim kapan saja: server menandatangani voucher, kontrak mencetak mHASH ke walletmu (cuma bayar gas).",
      howNote: "mHASH itu soulbound: tidak bisa ditransfer, dijual, atau dipindah. Halaman mining harus tetap terbuka — tutup halaman, mining berhenti ~2 menit.",
      tokenTitle: "Token", tSupply: "Supply tetap", tMiner: "Miner (device mining)", tLiq: "Liquidity",
      tMkt: "Marketing & kemitraan", tStake: "Staking rewards", tSale: "Early sale (Fase 2)", tEco: "Ecosystem / hibah",
      contracts: "Kontrak (BSC)", noPriceNote: "$HASH belum punya harga — belum ada pool + pembeli. Jangan jadikan janji nilai.",
      footer: "Agent Hash — BNB device mining, Fase 1. Tanpa token tim. Server memverifikasi proof; chain mencatat klaim.",
      stIdle: "Berhenti", stMining: "Mining…", stWaiting: "Menunggu proof berikutnya",
      stSubmitting: "Mengirim proof…", stChallenge: "Meminta challenge…",
      notDeployed: "belum di-deploy", claimNoContract: "Kontrak mHASH belum di-deploy — klaim dibuka setelah deploy.",
      claimReady: "Klaim mencetak selisih penghasilanmu sebagai mHASH (bayar gas BNB).",
      claimOk: "Klaim berhasil.", claimFail: "Klaim gagal: ",
      needWallet: "Pasang wallet browser dulu (MetaMask / Bitget / Binance Wallet).",
      wrongChain: "Wallet kamu bukan di BNB Chain — klaim butuh BNB Chain.",
      nextProof: "Proof berikutnya dalam", hashesTried: "hash dicoba",
      blockReward: "hadiah 50 $HASH/blok", noMiners: "Belum ada miner.",
      nextBlock: "Blok berikutnya", freeBadge: "RIG GRATIS · 100 TH/s",
      netOk: "Terhubung ke backend", netFail: "Backend tidak terjangkau",
      demoTitle: "Coba Mining — Demo",
      demoDesc: "Tanpa wallet, tanpa hadiah: perangkatmu mencoba puzzle SHA-256 sungguhan selama 10 detik. Cuma bukti kerja.",
      demoStart: "Coba Mining 10 Detik", demoStop: "Berhenti", demoRetry: "Coba Lagi (10 Detik)",
      demoSearching: "Mencari proof 20-bit…", demoFound: "PROOF DITEMUKAN!",
      demoFoundNote: "Hash {d}… diawali 00000 — proof asli dari perangkatmu. Di mining sungguhan, proof seperti ini dikirim ke server.",
      demoMissed: "Belum ketemu — {n} hash dicoba dalam 10 detik. Proof 20-bit butuh ~1 juta percobaan rata-rata.",
      demoHashes: "hash dicoba", demoLastHash: "hash terakhir dicek", demoRate: "Kecepatan", demoSec: "dtk",
      chainTitle: "Rantai blok", chainEmpty: "Belum ada blok — rantai mulai saat miner pertama online.",
      howGuide: "Ikuti Goldi — 4 langkah saja.",
    },
    en: {
      connect: "Connect Wallet", previewTag: "PREVIEW",
      previewText: "Mining is not open to the public yet. This page is for review only.",
      heroTitle: "Mine from your own device. Get paid in Agent Hash.",
      heroSub: "Any phone or laptop can join: your device proves work (a SHA-256 puzzle in the browser) and earns mHASH you can claim on-chain. Not staking — pay for work.",
      liveTitle: "Live", stMiners: "Miners online", stHashrate: "Online hashrate",
      stEarned: "Total mHASH mined", stBlocks: "Blocks",
      emissionNote: "Emission 1,000 $HASH/hour split by online hashrate. 4,000 TH/s floor. A block every 10 minutes, 50 $HASH reward.",
      mineTitle: "Mining", connectHint: "Connect your wallet to start mining with the free 100 TH/s rig.",
      walletNote: "Needs a browser wallet (MetaMask / Bitget Wallet / Binance Wallet) on BNB Chain.",
      wallet: "Wallet", rig: "Rig", rigFree: "Free — 100 TH/s", status: "Status",
      myHashrate: "Device hashrate", myProofs: "Proofs accepted", myEarned: "Earned (mHASH)",
      myClaimed: "Claimed on-chain", startMining: "Start Mining", stopMining: "Stop Mining",
      claim: "Claim mHASH", lbTitle: "Leaderboard", lbWallet: "Wallet", lbEarned: "mHASH",
      howTitle: "How it works",
      how1: "Connect your wallet — you get a free 100 TH/s rig.",
      how2: "Your device solves SHA-256 puzzles in the browser (background worker, ~25% of one core).",
      how3: "Each accepted proof = rig online for 150 seconds. Your earnings are recorded by the server.",
      how4: "Claim anytime: the server signs a voucher, the contract mints mHASH to your wallet (gas only).",
      howNote: "mHASH is soulbound: it cannot be transferred, sold, or moved. Keep the mining page open — close it and mining stops in ~2 minutes.",
      tokenTitle: "Token", tSupply: "Fixed supply", tMiner: "Miners (device mining)", tLiq: "Liquidity",
      tMkt: "Marketing & partnerships", tStake: "Staking rewards", tSale: "Early sale (Phase 2)", tEco: "Ecosystem / grants",
      contracts: "Contracts (BSC)", noPriceNote: "$HASH has no price yet — no pool and no buyers. Do not treat it as a promise of value.",
      footer: "Agent Hash — BNB device mining, Phase 1. No team tokens. The server verifies proofs; the chain records claims.",
      stIdle: "Stopped", stMining: "Mining…", stWaiting: "Waiting for next proof",
      stSubmitting: "Submitting proof…", stChallenge: "Requesting challenge…",
      notDeployed: "not deployed yet", claimNoContract: "The mHASH contract is not deployed yet — claiming opens after deploy.",
      claimReady: "Claiming mints your unclaimed earnings as mHASH (BNB gas only).",
      claimOk: "Claim successful.", claimFail: "Claim failed: ",
      needWallet: "Install a browser wallet first (MetaMask / Bitget / Binance Wallet).",
      wrongChain: "Your wallet is not on BNB Chain — claiming needs BNB Chain.",
      nextProof: "Next proof in", hashesTried: "hashes tried",
      blockReward: "50 $HASH/block reward", noMiners: "No miners yet.",
      nextBlock: "Next block", freeBadge: "FREE RIG · 100 TH/s",
      netOk: "Connected to backend", netFail: "Backend unreachable",
      demoTitle: "Try Mining — Demo",
      demoDesc: "No wallet, no reward: your device tries a real SHA-256 puzzle for 10 seconds. Just proof of work.",
      demoStart: "Try Mining — 10 Seconds", demoStop: "Stop", demoRetry: "Try Again (10 Seconds)",
      demoSearching: "Hunting a 20-bit proof…", demoFound: "PROOF FOUND!",
      demoFoundNote: "Hash {d}… starts with 00000 — a real proof from your device. In real mining, a proof like this goes to the server.",
      demoMissed: "Not found — {n} hashes tried in 10 seconds. A 20-bit proof takes ~1 million tries on average.",
      demoHashes: "hashes tried", demoLastHash: "last hash checked", demoRate: "Speed", demoSec: "s",
      chainTitle: "Block chain", chainEmpty: "No blocks yet — the chain starts when the first miner comes online.",
      howGuide: "Follow Goldi — just 4 steps.",
    },
    ja: {
      connect: "ウォレット接続", previewTag: "プレビュー",
      previewText: "マイニングはまだ一般公開されていません。このページは確認用です。",
      heroTitle: "自分のデバイスでマイニング。Agent Hashで報酬。",
      heroSub: "スマホやノートPCで参加可能。デバイスが作業を証明（ブラウザ内のSHA-256パズル）し、オンチェーンで請求できるmHASHを獲得。ステーキングではなく、作業への報酬。",
      liveTitle: "ライブ", stMiners: "オンラインマイナー", stHashrate: "オンラインハッシュレート",
      stEarned: "採掘済みmHASH総量", stBlocks: "ブロック",
      emissionNote: "排出量は毎時1,000 $HASHをオンラインハッシュレートで分配。下限4,000 TH/s。10分ごとにブロック、報酬50 $HASH。",
      mineTitle: "マイニング", connectHint: "無料の100 TH/sリグでマイニングを始めるにはウォレットを接続してください。",
      walletNote: "ブラウザウォレット（MetaMask / Bitget Wallet / Binance Wallet）がBNBチェーンで必要です。",
      wallet: "ウォレット", rig: "リグ", rigFree: "無料 — 100 TH/s", status: "状態",
      myHashrate: "デバイスのハッシュレート", myProofs: "承認されたプルーフ", myEarned: "獲得（mHASH）",
      myClaimed: "オンチェーン請求済み", startMining: "マイニング開始", stopMining: "マイニング停止",
      claim: "mHASHを請求", lbTitle: "リーダーボード", lbWallet: "ウォレット", lbEarned: "mHASH",
      howTitle: "仕組み",
      how1: "ウォレットを接続 — 無料の100 TH/sリグを獲得。",
      how2: "デバイスがブラウザでSHA-256パズルを解く（バックグラウンドワーカー、1コアの約25%）。",
      how3: "承認されたプルーフ1件＝リグが150秒オンライン。収益はサーバーに記録される。",
      how4: "いつでも請求可能。サーバーがバウチャーに署名し、コントラクトがmHASHをウォレットに発行（ガスのみ）。",
      howNote: "mHASHはソウルバウンド：譲渡・売却・移動はできません。マイニングページを開いたままにしてください。閉じると約2分で停止します。",
      tokenTitle: "トークン", tSupply: "固定供給量", tMiner: "マイナー（デバイスマイニング）", tLiq: "流動性",
      tMkt: "マーケティング＆提携", tStake: "ステーキング報酬", tSale: "早期販売（フェーズ2）", tEco: "エコシステム / 助成金",
      contracts: "コントラクト（BSC）", noPriceNote: "$HASHにまだ価格はありません。プールも買い手もありません。価値の約束ではありません。",
      footer: "Agent Hash — BNBデバイスマイニング、フェーズ1。チームトークンなし。サーバーがプルーフを検証し、チェーンが請求を記録。",
      stIdle: "停止中", stMining: "マイニング中…", stWaiting: "次のプルーフを待機中",
      stSubmitting: "プルーフ送信中…", stChallenge: "チャレンジ要求中…",
      notDeployed: "未デプロイ", claimNoContract: "mHASHコントラクトは未デプロイです。請求はデプロイ後に開始します。",
      claimReady: "請求すると未請求の収益がmHASHとして発行されます（BNBガスのみ）。",
      claimOk: "請求が完了しました。", claimFail: "請求に失敗しました：",
      needWallet: "まずブラウザウォレットをインストールしてください（MetaMask / Bitget / Binance Wallet）。",
      wrongChain: "ウォレットがBNBチェーンではありません。請求にはBNBチェーンが必要です。",
      nextProof: "次のプルーフまで", hashesTried: "試行ハッシュ数",
      blockReward: "50 $HASH/ブロック報酬", noMiners: "マイナーはまだいません。",
      nextBlock: "次のブロック", freeBadge: "無料リグ · 100 TH/s",
      netOk: "バックエンドに接続済み", netFail: "バックエンドに到達できません",
      demoTitle: "マイニングを試す — デモ",
      demoDesc: "ウォレット不要、報酬なし。デバイスが本物のSHA-256パズルに10秒間挑戦します。作業の証明だけ。",
      demoStart: "10秒マイニングを試す", demoStop: "停止", demoRetry: "もう一度試す（10秒）",
      demoSearching: "20ビットのプルーフを探しています…", demoFound: "プルーフ発見！",
      demoFoundNote: "ハッシュ {d}… は00000で始まる — あなたのデバイスによる本物のプルーフです。本番のマイニングでは、このようなプルーフがサーバーに送られます。",
      demoMissed: "見つかりませんでした — 10秒で{n}ハッシュを試行。20ビットのプルーフは平均約100万回の試行が必要です。",
      demoHashes: "試行ハッシュ数", demoLastHash: "最後に確認したハッシュ", demoRate: "速度", demoSec: "秒",
      chainTitle: "ブロックチェーン", chainEmpty: "まだブロックはありません — 最初のマイナーがオンラインになるとチェーンが始まります。",
      howGuide: "ゴールディについてきて — 4ステップだけ。",
    },
    zh: {
      connect: "连接钱包", previewTag: "预览",
      previewText: "挖矿尚未向公众开放。本页仅供预览。",
      heroTitle: "用你自己的设备挖矿，赚取 Agent Hash。",
      heroSub: "任何手机或笔记本电脑都可以参与：设备通过证明工作（浏览器内的 SHA-256 谜题）赚取 mHASH，可在链上领取。不是质押——按工作付费。",
      liveTitle: "实时", stMiners: "在线矿工", stHashrate: "在线算力",
      stEarned: "已挖 mHASH 总量", stBlocks: "区块",
      emissionNote: "每小时释放 1,000 $HASH，按在线算力分配。下限 4,000 TH/s。每 10 分钟一个区块，奖励 50 $HASH。",
      mineTitle: "挖矿", connectHint: "连接钱包，使用免费的 100 TH/s 矿机开始挖矿。",
      walletNote: "需要在 BNB 链上使用浏览器钱包（MetaMask / Bitget Wallet / Binance Wallet）。",
      wallet: "钱包", rig: "矿机", rigFree: "免费 — 100 TH/s", status: "状态",
      myHashrate: "设备算力", myProofs: "已接受证明", myEarned: "收益（mHASH）",
      myClaimed: "链上已领取", startMining: "开始挖矿", stopMining: "停止挖矿",
      claim: "领取 mHASH", lbTitle: "排行榜", lbWallet: "钱包", lbEarned: "mHASH",
      howTitle: "工作原理",
      how1: "连接钱包——获得一台免费的 100 TH/s 矿机。",
      how2: "你的设备在浏览器中解 SHA-256 谜题（后台 worker，约占用 25% 单核）。",
      how3: "每个被接受的证明 = 矿机在线 150 秒。收益由服务器记录。",
      how4: "随时领取：服务器签署凭证，合约将 mHASH 铸造到你的钱包（仅需 gas）。",
      howNote: "mHASH 是灵魂绑定：不可转让、出售或移动。请保持挖矿页面打开——关闭后约 2 分钟停止。",
      tokenTitle: "代币", tSupply: "固定供应量", tMiner: "矿工（设备挖矿）", tLiq: "流动性",
      tMkt: "营销与合作", tStake: "质押奖励", tSale: "早期销售（第二阶段）", tEco: "生态 / 资助",
      contracts: "合约（BSC）", noPriceNote: "$HASH 目前没有价格——还没有资金池和买家。请勿视为价值承诺。",
      footer: "Agent Hash — BNB 设备挖矿，第一阶段。没有团队代币。服务器验证证明，链上记录领取。",
      stIdle: "已停止", stMining: "挖矿中…", stWaiting: "等待下一个证明",
      stSubmitting: "提交证明中…", stChallenge: "请求挑战中…",
      notDeployed: "尚未部署", claimNoContract: "mHASH 合约尚未部署——部署后开放领取。",
      claimReady: "领取会将你未领取的收益铸造为 mHASH（仅需 BNB gas）。",
      claimOk: "领取成功。", claimFail: "领取失败：",
      needWallet: "请先安装浏览器钱包（MetaMask / Bitget / Binance Wallet）。",
      wrongChain: "你的钱包不在 BNB 链上——领取需要 BNB 链。",
      nextProof: "下一个证明还需", hashesTried: "已尝试哈希",
      blockReward: "每区块奖励 50 $HASH", noMiners: "暂无矿工。",
      nextBlock: "下一个区块", freeBadge: "免费矿机 · 100 TH/s",
      netOk: "已连接后端", netFail: "无法连接后端",
      demoTitle: "试试挖矿——演示",
      demoDesc: "无需钱包，没有奖励：你的设备用 10 秒尝试一个真实的 SHA-256 谜题。只是工作证明。",
      demoStart: "试挖 10 秒", demoStop: "停止", demoRetry: "再试一次（10 秒）",
      demoSearching: "正在寻找 20 位证明…", demoFound: "找到证明！",
      demoFoundNote: "哈希 {d}… 以 00000 开头——是你设备算出的真实证明。在真实挖矿中，这样的证明会发送到服务器。",
      demoMissed: "没有找到——10 秒内尝试了 {n} 个哈希。20 位证明平均需要约 100 万次尝试。",
      demoHashes: "已尝试哈希", demoLastHash: "上次检查的哈希", demoRate: "速度", demoSec: "秒",
      chainTitle: "区块链接", chainEmpty: "暂无区块——第一位矿工上线后，链条开始。",
      howGuide: "跟着 Goldi 走——只需 4 步。",
    },
    ko: {
      connect: "지갑 연결", previewTag: "미리보기",
      previewText: "채굴은 아직 일반에 공개되지 않았습니다. 이 페이지는 검토용입니다.",
      heroTitle: "내 기기로 채굴하고 Agent Hash로 받으세요.",
      heroSub: "휴대폰이나 노트북으로 참여할 수 있습니다. 기기가 작업 증명(브라우저 내 SHA-256 퍼즐)을 수행하면 온체인에서 청구 가능한 mHASH를 얻습니다. 스테이킹이 아니라 작업에 대한 보상입니다.",
      liveTitle: "실시간", stMiners: "온라인 채굴자", stHashrate: "온라인 해시레이트",
      stEarned: "채굴된 mHASH 총량", stBlocks: "블록",
      emissionNote: "시간당 1,000 $HASH 배출을 온라인 해시레이트로 나눕니다. 하한 4,000 TH/s. 10분마다 블록, 보상 50 $HASH.",
      mineTitle: "채굴", connectHint: "무료 100 TH/s 리그로 채굴을 시작하려면 지갑을 연결하세요.",
      walletNote: "BNB 체인에서 브라우저 지갑(MetaMask / Bitget Wallet / Binance Wallet)이 필요합니다.",
      wallet: "지갑", rig: "리그", rigFree: "무료 — 100 TH/s", status: "상태",
      myHashrate: "기기 해시레이트", myProofs: "승인된 증명", myEarned: "수익(mHASH)",
      myClaimed: "온체인 청구 완료", startMining: "채굴 시작", stopMining: "채굴 중지",
      claim: "mHASH 청구", lbTitle: "리더보드", lbWallet: "지갑", lbEarned: "mHASH",
      howTitle: "작동 방식",
      how1: "지갑 연결 — 무료 100 TH/s 리그를 받습니다.",
      how2: "기기가 브라우저에서 SHA-256 퍼즐을 풉니다(백그라운드 워커, 싱글 코어의 약 25%).",
      how3: "승인된 증명 1건 = 리그 150초 온라인. 수익은 서버에 기록됩니다.",
      how4: "언제든 청구 가능. 서버가 바우처에 서명하면 컨트랙트가 mHASH를 지갑에 발행합니다(가스만 부담).",
      howNote: "mHASH는 소울바운드입니다. 양도·판매·이동할 수 없습니다. 채굴 페이지를 열어 두세요. 닫으면 약 2분 뒤 중단됩니다.",
      tokenTitle: "토큰", tSupply: "고정 공급량", tMiner: "채굴자(기기 채굴)", tLiq: "유동성",
      tMkt: "마케팅 및 제휴", tStake: "스테이킹 보상", tSale: "얼리 세일(2단계)", tEco: "생태계 / 보조금",
      contracts: "컨트랙트(BSC)", noPriceNote: "$HASH는 아직 가격이 없습니다. 풀도 구매자도 없습니다. 가치 약속이 아닙니다.",
      footer: "Agent Hash — BNB 기기 채굴, 1단계. 팀 토큰 없음. 서버가 증명을 검증하고 체인이 청구를 기록합니다.",
      stIdle: "중지됨", stMining: "채굴 중…", stWaiting: "다음 증명 대기 중",
      stSubmitting: "증명 제출 중…", stChallenge: "챌린지 요청 중…",
      notDeployed: "미배포", claimNoContract: "mHASH 컨트랙트가 아직 배포되지 않았습니다. 배포 후 청구가 열립니다.",
      claimReady: "청구하면 미청구 수익이 mHASH로 발행됩니다(BNB 가스만 부담).",
      claimOk: "청구가 완료되었습니다.", claimFail: "청구 실패: ",
      needWallet: "먼저 브라우저 지갑을 설치하세요(MetaMask / Bitget / Binance Wallet).",
      wrongChain: "지갑이 BNB 체인이 아닙니다. 청구에는 BNB 체인이 필요합니다.",
      nextProof: "다음 증명까지", hashesTried: "시도한 해시",
      blockReward: "블록당 50 $HASH 보상", noMiners: "아직 채굴자가 없습니다.",
      nextBlock: "다음 블록", freeBadge: "무료 리그 · 100 TH/s",
      netOk: "백엔드에 연결됨", netFail: "백엔드에 연결할 수 없음",
      demoTitle: "채굴 체험 — 데모",
      demoDesc: "지갑도 보상도 없습니다. 기기가 10초 동안 진짜 SHA-256 퍼즐에 도전합니다. 작업 증명만으로 충분합니다.",
      demoStart: "10초 채굴 체험", demoStop: "중지", demoRetry: "다시 시도 (10초)",
      demoSearching: "20비트 증명을 찾는 중…", demoFound: "증명 발견!",
      demoFoundNote: "해시 {d}…는 00000으로 시작합니다 — 당신 기기가 만든 진짜 증명입니다. 실제 채굴에서는 이런 증명이 서버로 전송됩니다.",
      demoMissed: "찾지 못했습니다 — 10초 동안 {n}개의 해시를 시도했습니다. 20비트 증명은 평균 약 100만 번의 시도가 필요합니다.",
      demoHashes: "시도한 해시", demoLastHash: "마지막으로 확인한 해시", demoRate: "속도", demoSec: "초",
      chainTitle: "블록 체인", chainEmpty: "아직 블록이 없습니다 — 첫 채굴자가 온라인이 되면 체인이 시작됩니다.",
      howGuide: "Goldi를 따라오세요 — 단 4단계.",
    },
  };

  let lang = "id";
  function t(key) {
    return (STR[lang] && STR[lang][key]) || STR.en[key] || STR.id[key] || key;
  }
  function applyLang(l) {
    lang = STR[l] ? l : "id";
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    const sel = $("lang");
    if (sel) sel.value = lang;
    try { localStorage.setItem("hash-lang", lang); } catch (e) { /* abaikan */ }
    renderStatic();
    renderDemoStatic();
  }

  // ---------------- util ----------------
  function fmtHash(n) {
    const v = typeof n === "bigint" ? Number(window.ethers ? window.ethers.formatEther(n) : 0) : Number(n || 0);
    if (!isFinite(v)) return "—";
    return v.toLocaleString("id-ID", { maximumFractionDigits: 4 });
  }
  function fmtInt(n) {
    return Number(n || 0).toLocaleString("id-ID");
  }
  function trunc(addr) {
    return addr ? addr.slice(0, 6) + "…" + addr.slice(-4) : "—";
  }
  function showError(msg) {
    const el = $("mineError");
    el.textContent = msg;
    el.style.display = msg ? "block" : "none";
    if (msg) setTimeout(() => { el.style.display = "none"; }, 8000);
  }
  function showOk(msg) {
    const el = $("mineOk");
    el.textContent = msg;
    el.style.display = msg ? "block" : "none";
    if (msg) setTimeout(() => { el.style.display = "none"; }, 8000);
  }
  async function api(path, opts) {
    const r = await fetch(BACKEND + path, opts);
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.error || ("HTTP " + r.status));
    return data;
  }
  function deviceId() {
    try {
      let id = localStorage.getItem("hash-device-id");
      if (!id) {
        id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : ("dev-" + Math.random().toString(36).slice(2) + Date.now().toString(36));
        localStorage.setItem("hash-device-id", id);
      }
      return id;
    } catch (e) {
      return "dev-" + Math.random().toString(36).slice(2);
    }
  }

  // ---------------- state ----------------
  let address = null;
  let provider = null;
  let signer = null;
  let mining = false;
  let mineState = "idle"; // idle | challenge | mining | submitting | waiting
  let worker = null;
  let lastAcceptedAt = 0;
  let lastHashes = 0;
  let lastHashrate = 0;
  let myProofs = 0;
  let myEarnedWei = 0n;
  let waitTimer = null;
  let chainOk = false;
  let lastBlockAtMs = 0; // dari /api/stats — jam blok mulai saat miner pertama online

  function renderStatic() {
    $("hashAddr").textContent = HASH_ADDRESS || t("notDeployed");
    $("minedAddr").textContent = MHASH_ADDRESS || t("notDeployed");
    $("stBlockSub").textContent = t("blockReward");
    $("claimNote").textContent = MHASH_ADDRESS ? t("claimReady") : t("claimNoContract");
    $("claimBtn").disabled = !MHASH_ADDRESS || !address;
    renderChain(lastBlocksMined < 0 ? 0 : lastBlocksMined);
    renderMine();
  }

  function renderMine() {
    const statusEl = $("mineStatus");
    const map = { idle: t("stIdle"), challenge: t("stChallenge"), mining: t("stMining"), submitting: t("stSubmitting"), waiting: t("stWaiting") };
    statusEl.textContent = map[mineState] || mineState;
    $("myHashrate").textContent = mineState === "mining" && lastHashrate ? fmtInt(lastHashrate) + " H/s" : "—";
    $("myProofs").textContent = fmtInt(myProofs);
    $("myEarned").textContent = fmtHash(myEarnedWei);
    $("mineBtn").textContent = mining ? t("stopMining") : t("startMining");
    $("mineBtn").disabled = !address;
  }

  function renderWait() {
    if (mineState !== "waiting") return;
    const remain = Math.max(0, Math.ceil((MIN_PROOF_WAIT_MS - (Date.now() - lastAcceptedAt)) / 1000));
    $("mineNote").textContent = t("nextProof") + " " + remain + "s — " + fmtInt(lastHashes) + " " + t("hashesTried");
    $("mineBar").style.width = Math.min(100, ((Date.now() - lastAcceptedAt) / MIN_PROOF_WAIT_MS) * 100) + "%";
    if (remain <= 0) {
      clearInterval(waitTimer);
      waitTimer = null;
      mineCycle();
    }
  }

  // Countdown blok berikutnya — blok jatuh 10 menit setelah blok terakhir
  // (lastBlockAt dari /api/stats); kalau belum pernah ada blok, tampilkan "—".
  function renderBlockTimer() {
    const el = $("blockTimer");
    const bar = $("blockTimerBar");
    if (!el) return;
    if (!lastBlockAtMs) {
      el.textContent = "—";
      if (bar) bar.style.width = "0%";
      return;
    }
    const remain = Math.max(0, lastBlockAtMs + 600_000 - Date.now());
    const m = Math.floor(remain / 60000);
    const s = Math.floor((remain % 60000) / 1000);
    el.textContent = m + ":" + String(s).padStart(2, "0");
    if (bar) bar.style.width = Math.min(100, ((Date.now() - lastBlockAtMs) / 600_000) * 100) + "%";
  }

  // ---------------- stats + leaderboard ----------------
  async function refreshStats() {
    try {
      const s = await api("/api/stats");
      $("stMiners").textContent = fmtInt(s.minersOnline);
      $("stHashrate").textContent = fmtInt(s.totalHashrate);
      $("stEarned").textContent = fmtHash(BigInt(s.totalEarnedWei || "0"));
      $("stBlocks").textContent = fmtInt(s.blocksMined);
      renderChain(Number(s.blocksMined || 0));
      lastBlockAtMs = Number(s.lastBlockAt || 0);
      renderBlockTimer();
      $("netDot").className = "dot";
      $("netStatus").textContent = t("netOk");
      // Visual saja: isi ring gauge hero + kilau angka saat nilai berubah.
      const arc = $("gaugeArc");
      if (arc) {
        const frac = Math.min(1, Math.max(0.04, Number(s.totalHashrate || 0) / 4000));
        arc.style.strokeDashoffset = (527.79 * (1 - frac)).toFixed(1);
      }
      ["stMiners", "stHashrate", "stEarned", "stBlocks"].forEach((id) => {
        const el = $(id);
        if (el) { el.classList.remove("tick"); void el.offsetWidth; el.classList.add("tick"); }
      });
    } catch (e) {
      $("netDot").className = "dot off";
      $("netStatus").textContent = t("netFail");
    }
  }
  async function refreshLeaderboard() {
    try {
      const { leaderboard } = await api("/api/leaderboard");
      const body = $("lbBody");
      if (!leaderboard || !leaderboard.length) {
        body.innerHTML = '<tr><td colspan="3" class="muted">' + t("noMiners") + "</td></tr>";
        return;
      }
      body.innerHTML = leaderboard.map((r, i) =>
        "<tr><td>" + (i + 1) + "</td><td class=\"mono\">" + trunc(r.wallet) + "</td><td>" + fmtHash(BigInt(r.earnedWei || "0")) + "</td></tr>"
      ).join("");
    } catch (e) { /* diam — stats sudah menunjukkan status backend */ }
  }
  async function refreshMiner() {
    if (!address) return;
    try {
      const m = await api("/api/miner?wallet=" + address);
      myProofs = m.proofs || 0;
      myEarnedWei = BigInt(m.earnedWei || "0");
      renderMine();
    } catch (e) { /* diam */ }
  }
  async function refreshClaimed() {
    if (!address || !MHASH_ADDRESS || !provider) {
      $("myClaimed").textContent = "—";
      return;
    }
    try {
      const abi = ["function claimed(address) view returns (uint256)", "function balanceOf(address) view returns (uint256)"];
      const c = new window.ethers.Contract(MHASH_ADDRESS, abi, provider);
      const claimed = await c.claimed(address);
      $("myClaimed").textContent = fmtHash(claimed);
    } catch (e) {
      $("myClaimed").textContent = "—";
    }
  }

  // ---------------- mining loop ----------------
  function ensureWorker() {
    if (worker) return worker;
    worker = new Worker("miner-worker.js", { type: "module" });
    worker.onmessage = async (e) => {
      const d = e.data || {};
      if (d.type === "progress") {
        lastHashes = d.hashes;
        lastHashrate = d.hashrate;
        $("mineNote").textContent = fmtInt(d.hashes) + " " + t("hashesTried") + " — " + fmtInt(d.hashrate) + " H/s";
        renderMine();
      } else if (d.type === "found") {
        lastHashes = d.hashes;
        await submitProof(d.solution);
      }
    };
    worker.onerror = () => showError("Worker mining error.");
    return worker;
  }

  async function mineCycle() {
    if (!mining || !address) return;
    try {
      mineState = "challenge";
      renderMine();
      $("mineNote").textContent = t("stChallenge");
      const ch = await api("/api/challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wallet: address }),
      });
      if (!mining) return;
      mineState = "mining";
      renderMine();
      ensureWorker().postMessage({ type: "start", challenge: ch.challenge });
      // Simpan challenge aktif untuk submit.
      mineCycle._ch = ch;
    } catch (e) {
      showError(e.message || String(e));
      mineState = "idle";
      renderMine();
      if (mining) setTimeout(mineCycle, 10000);
    }
  }

  async function submitProof(solution) {
    if (!mining || !address) return;
    const ch = mineCycle._ch;
    if (!ch) return;
    try {
      mineState = "submitting";
      renderMine();
      const out = await api("/api/proof", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wallet: address, deviceId: deviceId(), nonce: ch.nonce, expiry: ch.expiry, solution }),
      });
      if (out.accepted) {
        lastAcceptedAt = Date.now();
        myEarnedWei = BigInt(out.earnedWei || "0");
        myProofs = out.proofs || myProofs;
        mineState = "waiting";
        renderMine();
        refreshClaimed();
        if (waitTimer) clearInterval(waitTimer);
        waitTimer = setInterval(renderWait, 1000);
        renderWait();
      }
    } catch (e) {
      showError(e.message || String(e));
      mineState = "idle";
      renderMine();
      if (mining) setTimeout(mineCycle, 10000);
    }
  }

  function startMining() {
    if (!address) return;
    stopDemo(); // mining sungguhan mengambil alih
    mining = true;
    lastAcceptedAt = 0;
    mineCycle();
  }
  function stopMining() {
    mining = false;
    mineState = "idle";
    if (worker) worker.postMessage({ type: "stop" });
    if (waitTimer) { clearInterval(waitTimer); waitTimer = null; }
    $("mineNote").textContent = "—";
    $("mineBar").style.width = "0%";
    renderMine();
  }

  // ---------------- demo mining (interaktif, tanpa wallet) ----------------
  // Demo memakai worker SHA-256 yang SAMA dengan mining sungguhan, tapi
  // challenge-nya lokal (acak, tidak pernah dikirim ke server) dan tidak
  // ada yang di-submit / di-mint / diklaim. Murni sandbox bukti kerja.
  let demoWorker = null;
  let demoRunning = false;
  let demoChallenge = "";
  let demoEndsAt = 0;
  let demoHashes = 0;
  let demoRounds = 0;
  let demoFoundCount = 0;
  let demoTickInt = null;
  let lastBlocksMined = -1;

  function demoRandomHex(n) {
    const b = new Uint8Array(n);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(b);
    else for (let i = 0; i < n; i++) b[i] = Math.floor(Math.random() * 256);
    return Array.from(b).map((x) => x.toString(16).padStart(2, "0")).join("");
  }

  function renderDemoStatic() {
    const btn = $("demoBtn");
    if (!btn) return;
    btn.textContent = demoRunning ? t("demoStop") : (demoRounds > 0 || demoFoundCount > 0 ? t("demoRetry") : t("demoStart"));
    btn.classList.toggle("running", demoRunning);
  }

  function ensureDemoWorker() {
    if (demoWorker) return demoWorker;
    demoWorker = new Worker("miner-worker.js", { type: "module" });
    demoWorker.onmessage = (e) => {
      const d = e.data || {};
      if (!demoRunning) return;
      if (d.type === "progress") {
        demoHashes = d.hashes;
        $("demoAttempts").textContent = fmtInt(d.hashes);
        $("demoRateEl").textContent = fmtInt(d.hashrate) + " H/s";
        // Hash terakhir yang dicek — dihitung ulang di main thread dari
        // nonce yang baru dicoba (nyata, bukan animasi palsu).
        try {
          if (window.__proofDigest) {
            $("demoHash").textContent = window.__proofDigest(demoChallenge, Math.max(0, d.hashes - 1)).slice(0, 12) + "…";
          }
        } catch (err) { /* abaikan */ }
      } else if (d.type === "found") {
        demoProofFound(d.solution, d.hashes, d.ms);
      }
    };
    demoWorker.onerror = () => stopDemo();
    return demoWorker;
  }

  function demoTick() {
    if (!demoRunning) return;
    const remain = demoEndsAt - Date.now();
    if (remain <= 0) {
      finishDemoRound(false);
      return;
    }
    $("demoBar").style.width = Math.max(0, (remain / 10000) * 100) + "%";
    $("demoStatus").textContent = t("demoSearching") + " " + Math.ceil(remain / 1000) + " " + t("demoSec");
  }

  function startDemo() {
    if (demoRunning) return;
    demoChallenge = "demo-" + demoRandomHex(8);
    demoHashes = 0;
    demoRunning = true;
    demoEndsAt = Date.now() + 10000;
    $("demoLive").hidden = false;
    $("demoResult").hidden = true;
    $("demoResult").className = "demo-result";
    $("demoAttempts").textContent = "0";
    $("demoRateEl").textContent = "—";
    $("demoHash").textContent = demoChallenge.slice(0, 12) + "…";
    $("demoBar").style.width = "100%";
    renderDemoStatic();
    ensureDemoWorker().postMessage({ type: "start", challenge: demoChallenge });
    if (demoTickInt) clearInterval(demoTickInt);
    demoTickInt = setInterval(demoTick, 100);
    demoTick();
  }

  function stopDemo() {
    if (!demoRunning && !demoTickInt) { renderDemoStatic(); return; }
    demoRunning = false;
    if (demoTickInt) { clearInterval(demoTickInt); demoTickInt = null; }
    if (demoWorker) demoWorker.postMessage({ type: "stop" });
    $("demoStatus").textContent = "";
    renderDemoStatic();
  }

  function finishDemoRound(found) {
    if (found) return; // jalur proof ditangani demoProofFound
    stopDemo();
    demoRounds++;
    const res = $("demoResult");
    res.className = "demo-result missed";
    res.hidden = false;
    res.innerHTML = "";
    const note = document.createElement("div");
    note.className = "demo-missed-note";
    note.textContent = t("demoMissed").replace("{n}", fmtInt(demoHashes));
    res.appendChild(note);
    renderDemoStatic();
  }

  function demoProofFound(solution, hashes, ms) {
    // Rayakan HANYA proof asli: verifikasi digest di main thread dulu.
    let digest = "";
    try {
      if (window.__proofDigest) digest = window.__proofDigest(demoChallenge, solution);
    } catch (e) { /* abaikan */ }
    if (!digest || !digest.startsWith("00000")) return;
    demoFoundCount++;
    stopDemo();
    demoRounds++;
    const res = $("demoResult");
    res.className = "demo-result found";
    res.hidden = false;
    res.innerHTML = "";
    const title = document.createElement("div");
    title.className = "demo-found-title";
    title.textContent = t("demoFound");
    const hash = document.createElement("div");
    hash.className = "demo-found-hash";
    hash.textContent = digest.slice(0, 20) + "…";
    const meta = document.createElement("div");
    meta.className = "demo-found-note";
    meta.textContent = "nonce " + solution + " · " + fmtInt(hashes) + " " + t("demoHashes") + " · " + (ms / 1000).toFixed(1) + " " + t("demoSec");
    const note = document.createElement("div");
    note.className = "demo-found-note";
    note.textContent = t("demoFoundNote").replace("{d}", digest.slice(0, 12));
    res.append(title, hash, meta, note);
    // Goldi merayakan.
    const g = $("goldi");
    if (g) {
      g.classList.remove("celebrate");
      void g.offsetWidth;
      g.classList.add("celebrate");
      setTimeout(() => g.classList.remove("celebrate"), 3400);
    }
    renderDemoStatic();
  }

  // Jalur uji (dipakai Playwright): challenge demo saat ini + handler proof
  // yang SELALU memverifikasi digest — tidak bisa dipakai memalsukan proof.
  window.__hashDemo = {
    challenge: () => demoChallenge,
    found: (solution, hashes, ms) => demoProofFound(solution, hashes, ms || 0),
  };

  // ---------------- rantai blok (visual hidup) ----------------
  function renderChain(total) {
    const box = $("chainSlots");
    if (!box) return;
    const N = 5;
    const start = Math.max(1, total - N + 1);
    const increased = lastBlocksMined >= 0 && total > lastBlocksMined;
    let html = "";
    for (let i = 0; i < N; i++) {
      const num = start + i;
      if (num <= total) {
        html += '<div class="chain-slot filled' + (increased && num === total ? " just-mined" : "") + '">#' + num + "</div>";
      } else {
        html += '<div class="chain-slot empty">?</div>';
      }
    }
    box.innerHTML = html;
    $("chainNote").textContent = total === 0 ? t("chainEmpty") : "";
    lastBlocksMined = total;
  }

  // ---------------- wallet + klaim ----------------
  async function connect() {
    try {
      stopDemo(); // mining sungguhan mengambil alih
      if (!window.ethereum) {
        showError(t("needWallet"));
        return;
      }
      provider = new window.ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      signer = await provider.getSigner();
      address = await signer.getAddress();
      const net = await provider.getNetwork();
      chainOk = Number(net.chainId) === CHAIN_ID;
      if (!chainOk) {
        try {
          await window.ethereum.request({ method: "wallet_switchEthereumChain", params: [{ chainId: "0x38" }] });
          chainOk = true;
        } catch (e) {
          showError(t("wrongChain"));
        }
      }
      $("noWallet").style.display = "none";
      $("hasWallet").style.display = "block";
      $("myAddr").textContent = trunc(address);
      $("connectBtn").textContent = trunc(address);
      renderStatic();
      refreshMiner();
      refreshClaimed();
    } catch (e) {
      showError(e.message || String(e));
    }
  }

  async function claim() {
    if (!address || !MHASH_ADDRESS || !signer) return;
    try {
      $("claimBtn").disabled = true;
      const v = await api("/api/voucher?wallet=" + address);
      const abi = ["function claim(uint256 cumulativeMined, uint256 deadline, bytes signature)"];
      const c = new window.ethers.Contract(MHASH_ADDRESS, abi, signer);
      const tx = await c.claim(BigInt(v.cumulativeMined), v.deadline, v.signature);
      await tx.wait();
      showOk(t("claimOk"));
      refreshMiner();
      refreshClaimed();
    } catch (e) {
      showError(t("claimFail") + (e.message || String(e)));
    } finally {
      $("claimBtn").disabled = false;
    }
  }

  // ---------------- init ----------------
  document.addEventListener("DOMContentLoaded", () => {
    let saved = "id";
    try { saved = localStorage.getItem("hash-lang") || ""; } catch (e) { /* abaikan */ }
    if (!saved) {
      const nav = (navigator.language || "id").slice(0, 2).toLowerCase();
      saved = STR[nav] ? nav : "id";
    }
    applyLang(saved);
    $("lang").addEventListener("change", (e) => applyLang(e.target.value));
    $("connectBtn").addEventListener("click", connect);
    $("connectBtn2").addEventListener("click", connect);
    $("mineBtn").addEventListener("click", () => (mining ? stopMining() : startMining()));
    $("claimBtn").addEventListener("click", claim);
    $("demoBtn").addEventListener("click", () => (demoRunning ? stopDemo() : startDemo()));
    // Demo berhenti bersih saat pengunjung scroll menjauh dari hero…
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        if (demoRunning && entries[0] && !entries[0].isIntersecting) stopDemo();
      }, { threshold: 0 });
      io.observe($("demoPanel"));
    }
    // …atau saat tab disembunyikan.
    document.addEventListener("visibilitychange", () => { if (document.hidden) stopDemo(); });
    refreshStats();
    refreshLeaderboard();
    setInterval(refreshStats, 10000);
    setInterval(renderBlockTimer, 1000);
    setInterval(refreshLeaderboard, 30000);
    setInterval(() => { if (address) refreshMiner(); }, 15000);
  });
})();
